// Supabase Edge Function: admin-restore-gift
// Autenticada exclusivamente via sessão administrativa (x-admin-token -> admin_sessions).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

function buildCorsHeaders(req: Request): Record<string, string> {
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN');
  const origin = req.headers.get('origin') ?? '';
  const allowOrigin = allowedOrigin ? (origin === allowedOrigin ? origin : allowedOrigin) : '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-token',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

async function sha256Hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Método não permitido.' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ ok: false, error: 'Configuração administrativa ausente.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const rawToken = req.headers.get('x-admin-token') ?? '';
    if (!rawToken) {
      return new Response(JSON.stringify({ ok: false, error: 'Não autorizado.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const tokenHash = await sha256Hex(rawToken);
    const { data: session } = await supabase
      .from('admin_sessions')
      .select('id, admin_users(username)')
      .eq('token_hash', tokenHash)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (!session) {
      return new Response(JSON.stringify({ ok: false, error: 'Sessão inválida ou expirada.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminUsername =
      (session as unknown as { admin_users?: { username?: string } })?.admin_users?.username ?? 'admin';

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return new Response(JSON.stringify({ ok: false, error: 'Payload inválido.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const giftId = Number((body as Record<string, unknown>).giftId);
    const reason =
      typeof (body as Record<string, unknown>).reason === 'string'
        ? String((body as Record<string, unknown>).reason).trim().slice(0, 240)
        : 'Restaurado manualmente pelo administrador';

    if (!Number.isInteger(giftId) || giftId <= 0) {
      return new Response(JSON.stringify({ ok: false, error: 'giftId inválido.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data, error } = await supabase.rpc('admin_restore_gift_to_available', {
      p_gift_id: giftId,
      p_reason: reason,
      p_admin_username: adminUsername,
    });

    if (error) {
      console.error('[admin-restore-gift] RPC error:', error.message);
      return new Response(JSON.stringify({ ok: false, error: 'Erro ao restaurar presente.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (data?.ok) {
      await supabase.from('admin_operations_log').insert({
        admin_username: adminUsername,
        action: 'restore_gift',
        details: { giftId, detail: `Presente #${giftId} restaurado para disponível` },
      });
    }

    return new Response(JSON.stringify(data), {
      status: data?.ok ? 200 : 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Erro interno.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
