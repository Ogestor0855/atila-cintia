// Supabase Edge Function: admin-auth
// Autenticação administrativa segura (bcrypt via pgcrypto RPC + token SHA-256 de 256 bits).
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

function generateSecureToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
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

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ ok: false, error: 'Servidor não configurado.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return new Response(JSON.stringify({ ok: false, error: 'Corpo JSON inválido.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  const action = String((body as Record<string, unknown>).action ?? '');

  if (action === 'login') {
    const username = String((body as Record<string, unknown>).username ?? '').trim();
    const password = String((body as Record<string, unknown>).password ?? '');
    if (!username || !password) {
      return new Response(JSON.stringify({ ok: false, error: 'Informe login e senha.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: userId, error } = await supabase.rpc('verify_admin_login', {
      p_username: username,
      p_password: password,
    });
    if (error || !userId) {
      return new Response(JSON.stringify({ ok: false, error: 'Login ou senha inválidos.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: userRow } = await supabase
      .from('admin_users')
      .select('username')
      .eq('id', userId)
      .maybeSingle();
    const canonicalUsername = userRow?.username ?? username;

    const rawToken = generateSecureToken();
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString();

    const { error: insertErr } = await supabase.from('admin_sessions').insert({
      admin_user_id: userId,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });
    if (insertErr) {
      return new Response(JSON.stringify({ ok: false, error: 'Falha ao iniciar sessão.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await supabase.from('admin_operations_log').insert({
      admin_username: canonicalUsername,
      action: 'login',
      details: { detail: 'Sessão administrativa iniciada' },
    });

    return new Response(JSON.stringify({ ok: true, token: rawToken, username: canonicalUsername, expiresAt }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Aceita token exclusivamente via cabeçalho HTTP (nunca no body JSON)
  const rawToken = req.headers.get('x-admin-token') ?? '';
  if (!rawToken) {
    return new Response(JSON.stringify({ ok: false, authenticated: false }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const tokenHash = await sha256Hex(rawToken);
  const { data: session } = await supabase
    .from('admin_sessions')
    .select('id, admin_user_id, expires_at, admin_users(username)')
    .eq('token_hash', tokenHash)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (!session) {
    return new Response(JSON.stringify({ ok: false, authenticated: false }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const username =
    (session as unknown as { admin_users?: { username?: string } })?.admin_users?.username ?? 'Administrador';

  if (action === 'session') {
    const { data: ops } = await supabase
      .from('admin_operations_log')
      .select('id, admin_username, action, details, created_at')
      .order('created_at', { ascending: false })
      .limit(25);

    const operations = (ops ?? []).map((row) => ({
      id: row.id,
      username: row.admin_username,
      action: row.action,
      at: row.created_at,
      detail:
        typeof (row.details as { detail?: unknown } | null)?.detail === 'string'
          ? (row.details as { detail: string }).detail
          : undefined,
    }));

    return new Response(
      JSON.stringify({
        ok: true,
        authenticated: true,
        username,
        expiresAt: session.expires_at,
        operations,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }

  if (action === 'logout') {
    await supabase.from('admin_sessions').delete().eq('id', session.id);
    await supabase.from('admin_operations_log').insert({
      admin_username: username,
      action: 'logout',
      details: { detail: 'Sessão encerrada' },
    });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (action === 'change-password') {
    const currentPassword = String((body as Record<string, unknown>).currentPassword ?? '');
    const newPassword = String((body as Record<string, unknown>).newPassword ?? '');
    const { data: updated, error: pwdErr } = await supabase.rpc('update_admin_password', {
      p_admin_user_id: session.admin_user_id,
      p_current_password: currentPassword,
      p_new_password: newPassword,
    });
    if (pwdErr || !updated) {
      return new Response(JSON.stringify({ ok: false, error: 'Senha atual incorreta ou nova senha muito curta.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    // Revoga todas as demais sessões ativas do mesmo usuário
    await supabase
      .from('admin_sessions')
      .delete()
      .eq('admin_user_id', session.admin_user_id)
      .neq('id', session.id);

    await supabase.from('admin_operations_log').insert({
      admin_username: username,
      action: 'change_password',
      details: { detail: 'Senha administrativa atualizada e demais sessões revogadas' },
    });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ ok: false, error: 'Ação inválida.' }), {
    status: 400,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
