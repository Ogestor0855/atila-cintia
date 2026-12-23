import { gifts } from '../data/gifts';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';
import { getStoredSupabaseAdminToken } from './adminAuthService';
import { recordActivityEvent } from './weddingDataHub';
import type {
  GiftAdminAuditEntry,
  GiftAvailabilityRecord,
  GiftDeliveryMethod,
  GiftPurchaseOrder,
  PaymentStatus,
} from '../types';

export const RESERVATION_TTL_MINUTES = 15;

const STORAGE_KEYS = {
  inventory: 'casamento:presentes:disponibilidade:v1',
  orders: 'casamento:pedidos:v2',
  webhooks: 'casamento:presentes:webhooks:v1',
  audit: 'casamento:presentes:audit:v1',
} as const;

const REALTIME_CHANNEL_NAME = 'casamento:gifts-realtime';

export interface InventorySnapshot {
  records: Record<number, GiftAvailabilityRecord>;
  orders: GiftPurchaseOrder[];
  audit: GiftAdminAuditEntry[];
}

export interface ReserveCheckoutInput {
  giftIds: number[];
  quantities?: Record<number, number>;
  buyerName: string;
  buyerWhatsapp: string;
  reservationToken: string;
  deliveryMethod?: GiftDeliveryMethod;
  giftMessage?: string;
}

export type ReserveCheckoutResult =
  | {
      ok: true;
      order: GiftPurchaseOrder;
      snapshot: InventorySnapshot;
    }
  | {
      ok: false;
      code: 'GIFT_UNAVAILABLE' | 'VALIDATION_ERROR' | 'SERVER_ERROR';
      unavailableGiftIds: number[];
      error: string;
      snapshot: InventorySnapshot;
    };

export interface WebhookResult {
  ok: boolean;
  idempotentReplay?: boolean;
  status?: 'purchased' | 'released' | 'pending';
  error?: string;
  snapshot: InventorySnapshot;
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage indisponível
  }
}

function broadcastLocalChange(): void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const channel = new BroadcastChannel(REALTIME_CHANNEL_NAME);
    channel.postMessage({ type: 'INVENTORY_UPDATED', at: Date.now() });
    channel.close();
  } catch {
    // BroadcastChannel opcional
  }
}

function parseTimestamp(iso?: string): number | null {
  if (!iso) return null;
  const ms = new Date(iso).getTime();
  return Number.isNaN(ms) ? null : ms;
}

/** Libera reservas expiradas de forma imutável no snapshot local. */
function releaseExpiredLocal(snapshot: InventorySnapshot, nowMs = Date.now()): {
  snapshot: InventorySnapshot;
  changed: boolean;
} {
  let changed = false;
  const nowIso = new Date(nowMs).toISOString();

  const nextOrders = snapshot.orders.map((order) => {
    const expMs = parseTimestamp(order.expiresAt);
    if (order.paymentStatus === 'pending' && (expMs === null || expMs <= nowMs)) {
      changed = true;
      return { ...order, paymentStatus: 'expired' as const, updatedAt: nowIso };
    }
    return order;
  });

  const nextRecords: Record<number, GiftAvailabilityRecord> = {};
  for (const [key, rec] of Object.entries(snapshot.records)) {
    const giftId = Number(key);
    const untilMs = parseTimestamp(rec.reservedUntil);
    if (rec.status === 'reserved' && (untilMs === null || untilMs <= nowMs)) {
      changed = true;
      nextRecords[giftId] = {
        giftId,
        status: 'available',
        updatedAt: nowIso,
      };
    } else {
      nextRecords[giftId] = rec;
    }
  }

  return {
    changed,
    snapshot: changed ? { ...snapshot, records: nextRecords, orders: nextOrders } : snapshot,
  };
}

function readLocalSnapshot(): InventorySnapshot {
  const rawRecords = readJson<unknown>(STORAGE_KEYS.inventory, {});
  const safeRecords =
    rawRecords && typeof rawRecords === 'object' && !Array.isArray(rawRecords)
      ? (rawRecords as Record<number, GiftAvailabilityRecord>)
      : {};
  const rawOrders = readJson<GiftPurchaseOrder[]>(STORAGE_KEYS.orders, []);
  const rawAudit = readJson<GiftAdminAuditEntry[]>(STORAGE_KEYS.audit, []);

  const { snapshot, changed } = releaseExpiredLocal({
    records: safeRecords,
    orders: Array.isArray(rawOrders) ? rawOrders : [],
    audit: Array.isArray(rawAudit) ? rawAudit : [],
  });

  if (changed) {
    writeJson(STORAGE_KEYS.inventory, snapshot.records);
    writeJson(STORAGE_KEYS.orders, snapshot.orders);
  }
  return snapshot;
}

function persistLocalSnapshot(snapshot: InventorySnapshot): void {
  writeJson(STORAGE_KEYS.inventory, snapshot.records);
  writeJson(STORAGE_KEYS.orders, snapshot.orders);
  writeJson(STORAGE_KEYS.audit, snapshot.audit);
  broadcastLocalChange();
}

export async function fetchInventorySnapshot(): Promise<InventorySnapshot> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return readLocalSnapshot();
  }

  try {
    // Lê apenas disponibilidade pública sem PII (view segura gifts_public_availability)
    const { data, error } = await supabase
      .from('gifts_public_availability')
      .select('gift_id, status, reserved_until, purchased_at, updated_at');

    if (error || !data) {
      return readLocalSnapshot();
    }

    const records: Record<number, GiftAvailabilityRecord> = {};
    for (const row of data) {
      records[row.gift_id] = {
        giftId: row.gift_id,
        status: row.status,
        reservedUntil: row.reserved_until ?? undefined,
        purchasedAt: row.purchased_at ?? undefined,
        updatedAt: row.updated_at,
      };
    }

    const local = readLocalSnapshot();
    return {
      records,
      orders: local.orders,
      audit: local.audit,
    };
  } catch {
    return readLocalSnapshot();
  }
}

export async function reserveGiftsForCheckout(
  input: ReserveCheckoutInput,
): Promise<ReserveCheckoutResult> {
  const uniqueIds = Array.from(new Set(input.giftIds)).filter((id) =>
    gifts.some((g) => g.id === id),
  );
  const buyerName = input.buyerName.trim();
  const buyerWhatsapp = input.buyerWhatsapp.trim();

  if (uniqueIds.length === 0) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      unavailableGiftIds: [],
      error: 'Seu carrinho está vazio.',
      snapshot: readLocalSnapshot(),
    };
  }

  if (!buyerName) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      unavailableGiftIds: [],
      error: 'Informe seu nome completo para reservar o presente.',
      snapshot: readLocalSnapshot(),
    };
  }

  // Modo produção (Supabase Edge Function com SELECT ... FOR UPDATE atômico no Postgres)
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const deliveryMethod: GiftDeliveryMethod = input.deliveryMethod ?? 'pix';
      const { data, error } = await supabase.functions.invoke('create-gift-checkout', {
        body: {
          giftIds: uniqueIds,
          quantities: input.quantities ?? {},
          deliveryMethod,
          giftMessage: input.giftMessage?.trim() || '',
          buyerName,
          buyerWhatsapp,
          reservationToken: input.reservationToken,
        },
      });

      const refreshed = await fetchInventorySnapshot();
      if (error || !data?.ok) {
        let parsedError: { code?: string; unavailableGiftIds?: number[]; error?: string } | null = null;
        if (error && typeof (error as { context?: { json?: () => Promise<unknown> } }).context?.json === 'function') {
          try {
            parsedError = (await (error as { context: { json: () => Promise<unknown> } }).context.json()) as {
              code?: string;
              unavailableGiftIds?: number[];
              error?: string;
            };
          } catch {
            // resposta não-JSON
          }
        }
        const errCode = parsedError?.code ?? data?.code;
        const unavailable = parsedError?.unavailableGiftIds ?? data?.unavailableGiftIds;
        const errMsg = parsedError?.error ?? data?.error ?? error?.message;
        return {
          ok: false,
          code: errCode === 'GIFT_UNAVAILABLE' ? 'GIFT_UNAVAILABLE' : 'SERVER_ERROR',
          unavailableGiftIds: Array.isArray(unavailable) ? unavailable : [],
          error: errMsg || 'Não foi possível reservar os presentes.',
          snapshot: refreshed,
        };
      }

      const orderItems = uniqueIds.map((giftId) => {
        const g = gifts.find((item) => item.id === giftId);
        const qty = Math.min(20, Math.max(1, Math.trunc(Number(input.quantities?.[giftId] ?? 1) || 1)));
        return {
          giftId,
          giftName: g?.name ?? `Presente #${giftId}`,
          unitPrice: g?.price ?? 0,
          quantity: qty,
        };
      });
      const nowIso = new Date().toISOString();
      const order: GiftPurchaseOrder = {
        id: String(data.orderId ?? createId('ord')),
        reservationToken: input.reservationToken,
        buyerName,
        buyerWhatsapp,
        deliveryMethod,
        giftMessage: input.giftMessage?.trim() || undefined,
        items: orderItems,
        totalAmount:
          typeof data.totalAmountCents === 'number'
            ? data.totalAmountCents / 100
            : orderItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
        paymentStatus: deliveryMethod === 'in_person' ? 'in_person_announced' : 'pending',
        gatewayProvider: deliveryMethod === 'in_person' ? 'presencial' : 'pix-supabase',
        createdAt: nowIso,
        expiresAt:
          typeof data.expiresAt === 'string'
            ? data.expiresAt
            : new Date(Date.now() + RESERVATION_TTL_MINUTES * 60_000).toISOString(),
        updatedAt: nowIso,
      };
      return { ok: true, order, snapshot: refreshed };
    } catch (err) {
      return {
        ok: false,
        code: 'SERVER_ERROR',
        unavailableGiftIds: [],
        error: err instanceof Error ? err.message : 'Erro ao conectar ao servidor de reservas.',
        snapshot: readLocalSnapshot(),
      };
    }
  }

  // Modo local atômico (libera vencidos -> valida disponibilidade -> reserva com TTL)
  const current = readLocalSnapshot();
  const conflicts: number[] = [];

  for (const giftId of uniqueIds) {
    const rec = current.records[giftId];
    const isAvailable = !rec || rec.status === 'available';
    const isOwnReservation =
      rec?.status === 'reserved' && rec.reservationToken === input.reservationToken;

    if (!isAvailable && !isOwnReservation) {
      conflicts.push(giftId);
    }
  }

  if (conflicts.length > 0) {
    return {
      ok: false,
      code: 'GIFT_UNAVAILABLE',
      unavailableGiftIds: conflicts,
      error:
        conflicts.length === 1
          ? 'Este presente acabou de ser reservado ou escolhido por outro convidado.'
          : 'Alguns presentes do seu carrinho não estão mais disponíveis.',
      snapshot: current,
    };
  }

  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const expiresAtIso = new Date(now + RESERVATION_TTL_MINUTES * 60_000).toISOString();
  const orderId = createId('ord');
  const deliveryMethod: GiftDeliveryMethod = input.deliveryMethod ?? 'pix';
  const giftMessage = input.giftMessage?.trim() ?? '';
  const isInPerson = deliveryMethod === 'in_person';

  const items = uniqueIds.map((giftId) => {
    const g = gifts.find((item) => item.id === giftId)!;
    const qty = Math.max(1, Math.trunc(input.quantities?.[giftId] ?? 1));
    return { giftId: g.id, giftName: g.name, unitPrice: g.price, quantity: qty };
  });
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const order: GiftPurchaseOrder = {
    id: orderId,
    reservationToken: input.reservationToken,
    buyerName,
    buyerWhatsapp,
    items,
    totalAmount,
    paymentStatus: isInPerson ? 'in_person_announced' : 'pending',
    deliveryMethod,
    giftMessage: giftMessage || undefined,
    gatewayProvider: isInPerson ? 'in_person' : 'pix-local',
    gatewayPaymentId: isInPerson ? `PRESENCIAL-${orderId.slice(-6).toUpperCase()}` : undefined,
    createdAt: nowIso,
    expiresAt: expiresAtIso,
    paidAt: undefined,
    updatedAt: nowIso,
  };

  const nextRecords: Record<number, GiftAvailabilityRecord> = { ...current.records };
  for (const item of items) {
    nextRecords[item.giftId] = isInPerson
      ? {
          giftId: item.giftId,
          status: 'purchased',
          activeOrderId: orderId,
          reservationToken: input.reservationToken,
          purchasedAt: nowIso,
          buyerName,
          buyerWhatsapp,
          quantity: item.quantity,
          paidAmount: item.unitPrice * item.quantity,
          paymentStatus: 'in_person_announced',
          deliveryMethod: 'in_person',
          updatedAt: nowIso,
        }
      : {
          giftId: item.giftId,
          status: 'reserved',
          activeOrderId: orderId,
          reservationToken: input.reservationToken,
          reservedUntil: expiresAtIso,
          buyerName,
          buyerWhatsapp,
          quantity: item.quantity,
          paidAmount: item.unitPrice * item.quantity,
          paymentStatus: 'pending',
          deliveryMethod: 'pix',
          updatedAt: nowIso,
        };
  }

  const nextSnapshot: InventorySnapshot = {
    ...current,
    records: nextRecords,
    orders: [order, ...current.orders],
  };
  persistLocalSnapshot(nextSnapshot);
  const giftListLabel = items.map((i) => i.giftName).join(', ');
  recordActivityEvent({
    type: isInPerson ? 'gift_payment_approved' : 'gift_reserved',
    actorName: buyerName,
    summary: isInPerson
      ? `${buyerName} reservou ${giftListLabel} para presentear pessoalmente.`
      : `${buyerName} reservou ${giftListLabel} via PIX (aguardando pagamento).`,
    amount: totalAmount,
  });

  if (giftMessage) {
    try {
      const existingMsgs = readJson<Array<{ id: string; name: string; text: string; approved: boolean; isFavorite?: boolean; source?: string; createdAt: string }>>('casamento:mensagens', []);
      writeJson('casamento:mensagens', [
        {
          id: createId('gmsg'),
          name: buyerName,
          text: giftMessage,
          approved: true,
          isFavorite: false,
          source: 'messages',
          createdAt: nowIso,
        },
        ...(Array.isArray(existingMsgs) ? existingMsgs : []),
      ]);
      recordActivityEvent({
        type: 'message_received',
        actorName: buyerName,
        summary: `${buyerName} deixou uma mensagem especial ao presentear.`,
      });
    } catch {
      // segue normalmente
    }
  }

  return { ok: true, order, snapshot: nextSnapshot };
}

/**
 * Registra que o convidado informou ter feito o PIX, SEM aprovar manualmente o pagamento.
 * O pedido permanece em `pending` e os itens permanecem em `reserved` aguardando confirmação real do gateway.
 */
export async function recordGuestDeclaredPixSent(
  orderId: string,
): Promise<{ ok: boolean; error?: string; snapshot: InventorySnapshot }> {
  const current = readLocalSnapshot();
  const order = current.orders.find((o) => o.id === orderId);
  if (!order) {
    return { ok: false, error: 'Pedido não encontrado.', snapshot: current };
  }

  const nowIso = new Date().toISOString();
  const nextOrders = current.orders.map((o) =>
    o.id === orderId ? { ...o, guestDeclaredPaidAt: nowIso, updatedAt: nowIso } : o,
  );

  const nextSnapshot: InventorySnapshot = {
    ...current,
    orders: nextOrders,
  };
  persistLocalSnapshot(nextSnapshot);

  const giftListLabel = order.items.map((i) => `${i.giftName} (${i.quantity}x)`).join(', ');
  recordActivityEvent({
    type: 'gift_reserved',
    actorName: order.buyerName,
    summary: `${order.buyerName} informou o envio do PIX para ${giftListLabel} (aguardando confirmação do gateway).`,
    amount: order.totalAmount,
  });

  return { ok: true, snapshot: nextSnapshot };
}

/**
 * Processa evento de pagamento idempotente (somente `approved` marca como COMPRADO;
 * `rejected` | `cancelled` | `expired` devolve para DISPONÍVEL).
 */
export async function processLocalPaymentWebhook(params: {
  eventId: string;
  orderId: string;
  status: PaymentStatus;
  gatewayPaymentId?: string;
}): Promise<WebhookResult> {
  const current = readLocalSnapshot();
  const rawProcessed = readJson<unknown>(STORAGE_KEYS.webhooks, []);
  const processedIds = Array.isArray(rawProcessed) ? (rawProcessed as string[]) : [];

  if (processedIds.includes(params.eventId)) {
    return { ok: true, idempotentReplay: true, snapshot: current };
  }

  const order = current.orders.find((o) => o.id === params.orderId);
  if (!order) {
    return { ok: false, error: 'Pedido não encontrado.', snapshot: current };
  }

  // Impede rebaixar pedido já aprovado
  if (order.paymentStatus === 'approved') {
    writeJson(STORAGE_KEYS.webhooks, [...processedIds, params.eventId]);
    return { ok: true, idempotentReplay: true, status: 'purchased', snapshot: current };
  }

  const nowIso = new Date().toISOString();
  const nextRecords: Record<number, GiftAvailabilityRecord> = { ...current.records };

  if (params.status === 'approved') {
    // Confere integridade: nenhum item do pedido pode já ter sido comprado por outro pedido
    const alreadyBoughtElsewhere = order.items.some((item) => {
      const rec = current.records[item.giftId];
      return rec?.status === 'purchased' && rec.activeOrderId !== order.id;
    });
    if (alreadyBoughtElsewhere) {
      return {
        ok: false,
        error: 'Um dos itens já foi adquirido em outro pedido confirmado.',
        snapshot: current,
      };
    }

    for (const item of order.items) {
      nextRecords[item.giftId] = {
        giftId: item.giftId,
        status: 'purchased',
        activeOrderId: order.id,
        reservationToken: order.reservationToken,
        purchasedAt: nowIso,
        buyerName: order.buyerName,
        buyerWhatsapp: order.buyerWhatsapp,
        quantity: item.quantity,
        deliveryMethod: order.deliveryMethod ?? 'pix',
        paidAmount: item.unitPrice * item.quantity,
        paymentStatus: 'approved',
        updatedAt: nowIso,
      };
    }

    const nextOrders = current.orders.map((o) =>
      o.id === order.id
        ? {
            ...o,
            paymentStatus: 'approved' as const,
            gatewayPaymentId: params.gatewayPaymentId ?? createId('pay'),
            paidAt: nowIso,
            updatedAt: nowIso,
          }
        : o,
    );

    const nextSnapshot: InventorySnapshot = {
      ...current,
      records: nextRecords,
      orders: nextOrders,
    };
    persistLocalSnapshot(nextSnapshot);
    writeJson(STORAGE_KEYS.webhooks, [...processedIds, params.eventId]);
    const giftListLabel = order.items.map((i) => i.giftName).join(', ');
    recordActivityEvent({
      type: 'gift_payment_approved',
      actorName: order.buyerName,
      summary: `Pagamento de ${order.buyerName} aprovado — ${giftListLabel}.`,
      amount: order.totalAmount,
    });
    return { ok: true, status: 'purchased', snapshot: nextSnapshot };
  }

  if (params.status === 'rejected' || params.status === 'cancelled' || params.status === 'expired') {
    for (const item of order.items) {
      const rec = current.records[item.giftId];
      if (rec && rec.status === 'reserved' && rec.activeOrderId === order.id) {
        nextRecords[item.giftId] = {
          giftId: item.giftId,
          status: 'available',
          updatedAt: nowIso,
        };
      }
    }

    const nextOrders = current.orders.map((o) =>
      o.id === order.id
        ? { ...o, paymentStatus: params.status, updatedAt: nowIso }
        : o,
    );

    const nextSnapshot: InventorySnapshot = {
      ...current,
      records: nextRecords,
      orders: nextOrders,
    };
    persistLocalSnapshot(nextSnapshot);
    writeJson(STORAGE_KEYS.webhooks, [...processedIds, params.eventId]);
    const giftListLabel = order.items.map((i) => i.giftName).join(', ');
    recordActivityEvent({
      type: 'gift_payment_failed',
      actorName: order.buyerName,
      summary: `Reserva de ${order.buyerName} (${giftListLabel}) liberada (${params.status}).`,
    });
    return { ok: true, status: 'released', snapshot: nextSnapshot };
  }

  return { ok: true, status: 'pending', snapshot: current };
}

/** Restaura manualmente um presente comprado/reservado para DISPONÍVEL preservando o histórico de pedidos. */
export async function restoreGiftToAvailable(
  giftId: number,
  reason = 'Restaurado manualmente no Painel dos Noivos',
): Promise<{ ok: boolean; error?: string; snapshot: InventorySnapshot }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const adminToken = getStoredSupabaseAdminToken();
    if (!adminToken) {
      return {
        ok: false,
        error: 'Sessão administrativa expirada. Faça login novamente.',
        snapshot: await fetchInventorySnapshot(),
      };
    }
    try {
      const { data, error } = await supabase.functions.invoke('admin-restore-gift', {
        body: { giftId, reason },
        headers: { 'x-admin-token': adminToken },
      });
      const refreshed = await fetchInventorySnapshot();
      if (error || !data?.ok) {
        return {
          ok: false,
          error: data?.error || error?.message || 'Não foi possível restaurar o presente.',
          snapshot: refreshed,
        };
      }
      return { ok: true, snapshot: refreshed };
    } catch {
      return {
        ok: false,
        error: 'Erro de conexão ao restaurar presente no servidor.',
        snapshot: await fetchInventorySnapshot(),
      };
    }
  }

  const current = readLocalSnapshot();
  const prev = current.records[giftId];
  const nowIso = new Date().toISOString();

  const auditEntry: GiftAdminAuditEntry = {
    id: createId('aud'),
    giftId,
    previousOrderId: prev?.activeOrderId,
    action: 'restore_to_available',
    reason,
    createdAt: nowIso,
  };

  const nextRecords: Record<number, GiftAvailabilityRecord> = {
    ...current.records,
    [giftId]: {
      giftId,
      status: 'available',
      updatedAt: nowIso,
    },
  };

  // Mantém current.orders intacto para preservar o registro histórico completo
  const nextSnapshot: InventorySnapshot = {
    records: nextRecords,
    orders: current.orders,
    audit: [auditEntry, ...current.audit],
  };
  persistLocalSnapshot(nextSnapshot);
  const giftName = gifts.find((g) => g.id === giftId)?.name ?? `Presente #${giftId}`;
  recordActivityEvent({
    type: 'gift_restored',
    actorName: 'Admin',
    summary: `Presente "${giftName}" restaurado manualmente para disponível.`,
  });
  return { ok: true, snapshot: nextSnapshot };
}

/** Inscreve-se em atualizações em tempo real (Supabase Realtime ou BroadcastChannel + Storage). */
export function subscribeInventoryRealtime(onUpdate: () => void): () => void {
  const cleanups: Array<() => void> = [];

  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.inventory ||
        e.key === STORAGE_KEYS.orders ||
        e.key === STORAGE_KEYS.audit
      ) {
        onUpdate();
      }
    };
    window.addEventListener('storage', onStorage);
    cleanups.push(() => window.removeEventListener('storage', onStorage));

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const channel = new BroadcastChannel(REALTIME_CHANNEL_NAME);
        channel.onmessage = () => onUpdate();
        cleanups.push(() => channel.close());
      } catch {
        // fallback já coberto por storage event
      }
    }
  }

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const rtChannel = supabase
      .channel('public:gifts_catalog')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gifts_catalog' },
        () => onUpdate(),
      )
      .subscribe();
    cleanups.push(() => {
      void supabase.removeChannel(rtChannel);
    });
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

export function getOrCreateSessionReservationToken(): string {
  if (typeof window === 'undefined') return 'ssr_session';
  const key = 'casamento:session-token';
  try {
    const existing = window.sessionStorage.getItem(key);
    if (existing) return existing;
    const token = createId('sess');
    window.sessionStorage.setItem(key, token);
    return token;
  } catch {
    return createId('sess');
  }
}
