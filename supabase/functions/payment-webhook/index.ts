// Supabase Edge Function: payment-webhook
// Recebe notificações do gateway, valida assinatura HMAC + UUID + idempotência no banco
// e atualiza os presentes para COMPRADO somente quando status === 'approved'.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function verifySignature(rawBody: string, signatureHeader: string | null, secret: string): Promise<boolean> {
  if (!signatureHeader || !secret) return false;
  const normalizedSig = signatureHeader.trim().replace(/^sha256=/i, '').toLowerCase();
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  const expected = Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  if (expected.length !== normalizedSig.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ normalizedSig.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const webhookSecret = Deno.env.get('PAYMENT_WEBHOOK_SECRET');

    if (!supabaseUrl || !serviceRoleKey || !webhookSecret) {
      return new Response(JSON.stringify({ ok: false, error: 'Webhook não configurado.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const rawBody = await req.text();
    const signature = req.headers.get('x-webhook-signature');
    const validSig = await verifySignature(rawBody, signature, webhookSecret);
    if (!validSig) {
      return new Response(JSON.stringify({ ok: false, error: 'Assinatura inválida.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return new Response(JSON.stringify({ ok: false, error: 'JSON inválido.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const provider = String(payload?.provider ?? 'pix-gateway').slice(0, 60);
    const providerEventId = String(payload?.eventId ?? payload?.id ?? '').trim().slice(0, 140);
    const orderId = String(payload?.orderId ?? payload?.external_reference ?? '').trim();
    const paymentStatus = String(payload?.status ?? '');
    const gatewayPaymentId = payload?.paymentId ? String(payload.paymentId).slice(0, 140) : null;

    if (
      !providerEventId ||
      !UUID_REGEX.test(orderId) ||
      !['approved', 'rejected', 'cancelled', 'expired', 'pending'].includes(paymentStatus)
    ) {
      return new Response(JSON.stringify({ ok: false, error: 'Payload de webhook inválido.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const { data, error } = await supabase.rpc('confirm_gift_payment_webhook', {
      p_provider: provider,
      p_provider_event_id: providerEventId,
      p_order_id: orderId,
      p_payment_status: paymentStatus,
      p_gateway_payment_id: gatewayPaymentId,
      p_payload: payload,
    });

    if (error) {
      console.error('[payment-webhook] RPC error:', error.message);
      return new Response(JSON.stringify({ ok: false, error: 'Erro ao processar webhook.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const httpStatus = data?.ok ? 200 : data?.code === 'GIFT_ALREADY_SOLD' ? 409 : 422;
    return new Response(JSON.stringify(data), {
      status: httpStatus,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Erro interno no webhook.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
