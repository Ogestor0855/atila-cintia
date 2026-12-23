// Supabase Edge Function: create-gift-checkout
// Valida disponibilidade no servidor, executa reserva atômica no Postgres (SELECT ... FOR UPDATE)
// e retorna os dados do pedido criado (PIX pendente ou presente físico anunciado).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

function buildCorsHeaders(req: Request): Record<string, string> {
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN');
  const origin = req.headers.get('origin') ?? '';
  const allowOrigin = allowedOrigin ? (origin === allowedOrigin ? origin : allowedOrigin) : '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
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
      return new Response(
        JSON.stringify({ ok: false, error: 'Configuração do servidor ausente.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return new Response(JSON.stringify({ ok: false, error: 'Corpo JSON inválido.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const raw = body as Record<string, unknown>;
    const giftIds: number[] = Array.isArray(raw.giftIds)
      ? Array.from(
          new Set(
            raw.giftIds
              .map((id: unknown) => Number(id))
              .filter((id: number) => Number.isInteger(id) && id > 0),
          ),
        )
      : [];
    const buyerName = typeof raw.buyerName === 'string' ? raw.buyerName.trim().slice(0, 120) : '';
    const buyerWhatsapp = typeof raw.buyerWhatsapp === 'string' ? raw.buyerWhatsapp.trim().slice(0, 30) : '';
    const reservationToken =
      typeof raw.reservationToken === 'string' ? raw.reservationToken.trim().slice(0, 120) : '';
    const deliveryMethod = raw.deliveryMethod === 'in_person' ? 'in_person' : 'pix';
    const giftMessage = typeof raw.giftMessage === 'string' ? raw.giftMessage.trim().slice(0, 500) : '';

    if (giftIds.length === 0 || giftIds.length > 20 || !buyerName || !reservationToken) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Dados obrigatórios ausentes ou limite de itens excedido.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const { data, error } = await supabase.rpc('reserve_gifts_for_checkout', {
      p_gift_ids: giftIds,
      p_buyer_name: buyerName,
      p_buyer_whatsapp: buyerWhatsapp,
      p_reservation_token: reservationToken,
      p_ttl_minutes: 15,
      p_delivery_method: deliveryMethod,
      p_gift_message: giftMessage,
    });

    if (error) {
      console.error('[create-gift-checkout] RPC error:', error.message);
      return new Response(
        JSON.stringify({ ok: false, error: 'Não foi possível concluir a reserva no momento.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const status = data?.ok ? 200 : data?.code === 'GIFT_UNAVAILABLE' ? 409 : 400;
    return new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Erro interno.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
