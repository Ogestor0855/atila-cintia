import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';
import type {
  GiftPurchaseOrder,
  GuestMessage,
  RsvpSubmission,
  UnifiedGuestRecord,
  WeddingActivityEvent,
  WeddingActivityType,
} from '../types';

const KEYS = {
  rsvps: 'casamento:rsvps',
  activities: 'casamento:atividades:v1',
  favoriteMessages: 'casamento:mensagens:favoritas:v1',
  messages: 'casamento:mensagens',
} as const;

const HUB_CHANNEL = 'casamento:realtime-hub';

function createEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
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

export function broadcastHubUpdate(topic: string): void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const ch = new BroadcastChannel(HUB_CHANNEL);
    ch.postMessage({ topic, at: Date.now() });
    ch.close();
  } catch {
    // BroadcastChannel opcional
  }
}

export function readRsvps(): RsvpSubmission[] {
  const list = readJson<RsvpSubmission[]>(KEYS.rsvps, []);
  return Array.isArray(list) ? list : [];
}

export function readActivities(): WeddingActivityEvent[] {
  const list = readJson<WeddingActivityEvent[]>(KEYS.activities, []);
  return Array.isArray(list) ? list : [];
}

export function readFavoriteMessageIds(): string[] {
  const list = readJson<string[]>(KEYS.favoriteMessages, []);
  return Array.isArray(list) ? list : [];
}

export function toggleFavoriteMessageId(id: string): string[] {
  const current = readFavoriteMessageIds();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  writeJson(KEYS.favoriteMessages, next);
  broadcastHubUpdate('favorites');
  return next;
}

export function recordActivityEvent(params: {
  type: WeddingActivityType;
  actorName: string;
  summary: string;
  amount?: number;
}): WeddingActivityEvent {
  const event: WeddingActivityEvent = {
    id: createEventId(),
    type: params.type,
    actorName: params.actorName,
    summary: params.summary,
    amount: params.amount,
    createdAt: new Date().toISOString(),
  };

  const current = readActivities();
  const next = [event, ...current].slice(0, 200);
  writeJson(KEYS.activities, next);
  broadcastHubUpdate('activity');
  return event;
}

/**
 * Registra uma confirmação de presença real do site público e publica no feed em tempo real.
 */
export function recordRsvpSubmission(submission: RsvpSubmission): void {
  const current = readRsvps();
  writeJson(KEYS.rsvps, [...current, submission]);

  const companions = submission.attending ? Math.max(0, submission.guestsCount - 1) : 0;
  const companionText =
    companions > 0
      ? ` (+${companions} ${companions === 1 ? 'acompanhante' : 'acompanhantes'})`
      : '';

  recordActivityEvent({
    type: submission.attending ? 'rsvp_confirmed' : 'rsvp_declined',
    actorName: submission.name,
    summary: submission.attending
      ? `${submission.name} confirmou presença${companionText}.`
      : `${submission.name} informou que não poderá comparecer.`,
  });

  if (submission.message.trim()) {
    recordActivityEvent({
      type: 'message_received',
      actorName: submission.name,
      summary: `${submission.name} deixou uma mensagem especial na confirmação.`,
    });
  }

  broadcastHubUpdate('rsvp');

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    void supabase
      .from('rsvps')
      .insert({
        name: submission.name,
        whatsapp: submission.whatsapp,
        attending: submission.attending,
        guests_count: submission.guestsCount,
        message: submission.message,
      })
      .then(({ error }) => {
        if (error) {
          console.warn('[weddingDataHub] Falha ao sincronizar RSVP com Supabase:', error.message);
        }
      });
  }
}

/**
 * Agrega todas as mensagens reais deixadas pelos convidados (mural + mensagens da confirmação RSVP).
 */
export function collectAllRealMessages(
  rsvps: RsvpSubmission[],
  storedMessages: GuestMessage[],
  favoriteIds: string[],
): GuestMessage[] {
  const favSet = new Set(favoriteIds);
  const fromRsvp: GuestMessage[] = rsvps
    .filter((r) => Boolean(r.message?.trim()))
    .map((r, idx) => {
      const id = `rsvp-msg-${r.submittedAt}-${idx}`;
      return {
        id,
        name: r.name,
        text: r.message.trim(),
        approved: true,
        isFavorite: favSet.has(id),
        source: 'rsvp' as const,
        createdAt: r.submittedAt,
      };
    });

  const fromStore: GuestMessage[] = storedMessages.map((m) => ({
    ...m,
    isFavorite: favSet.has(m.id) || Boolean(m.isFavorite),
    source: 'messages' as const,
  }));

  return [...fromRsvp, ...fromStore].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

/**
 * Consolida a Lista de Convidados real cruzando RSVPs e pedidos de presentes.
 */
export function buildUnifiedGuests(
  rsvps: RsvpSubmission[],
  orders: GiftPurchaseOrder[],
): UnifiedGuestRecord[] {
  const map = new Map<string, UnifiedGuestRecord>();

  const normalizeKey = (name: string, whatsapp: string): string => {
    let digits = (whatsapp || '').replace(/\D/g, '');
    if (digits.length >= 12 && digits.startsWith('55')) {
      digits = digits.slice(2);
    }
    if (digits.length >= 10) return `wa:${digits}`;
    return `nm:${(name || '').trim().toLowerCase()}`;
  };

  for (const rsvp of rsvps) {
    const key = normalizeKey(rsvp.name, rsvp.whatsapp);
    const companions = rsvp.attending ? Math.max(0, rsvp.guestsCount - 1) : 0;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        key,
        name: rsvp.name,
        whatsapp: rsvp.whatsapp,
        attendance: rsvp.attending ? 'confirmed' : 'declined',
        companions,
        gifts: [],
        totalSpent: 0,
        messages: rsvp.message.trim()
          ? [{ text: rsvp.message.trim(), date: rsvp.submittedAt, source: 'rsvp' }]
          : [],
        lastInteractionAt: rsvp.submittedAt,
      });
    } else {
      existing.attendance = rsvp.attending ? 'confirmed' : 'declined';
      existing.companions = companions;
      if (rsvp.whatsapp && !existing.whatsapp) existing.whatsapp = rsvp.whatsapp;
      if (rsvp.message.trim()) {
        existing.messages.push({ text: rsvp.message.trim(), date: rsvp.submittedAt, source: 'rsvp' });
      }
      if (new Date(rsvp.submittedAt).getTime() > new Date(existing.lastInteractionAt).getTime()) {
        existing.lastInteractionAt = rsvp.submittedAt;
      }
    }
  }

  for (const order of orders) {
    const key = normalizeKey(order.buyerName, order.buyerWhatsapp);
    let guest = map.get(key);
    if (!guest) {
      guest = {
        key,
        name: order.buyerName,
        whatsapp: order.buyerWhatsapp,
        attendance: 'gift_only',
        companions: 0,
        gifts: [],
        totalSpent: 0,
        messages: [],
        lastInteractionAt: order.paidAt ?? order.createdAt,
      };
      map.set(key, guest);
    }

    for (const item of order.items) {
      const amount = item.unitPrice * item.quantity;
      guest.gifts.push({
        giftName: item.giftName,
        amount,
        status: order.paymentStatus,
        date: order.paidAt ?? order.createdAt,
      });
      if (order.paymentStatus === 'approved') {
        guest.totalSpent += amount;
      }
    }

    const orderTime = order.paidAt ?? order.createdAt;
    if (new Date(orderTime).getTime() > new Date(guest.lastInteractionAt).getTime()) {
      guest.lastInteractionAt = orderTime;
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.lastInteractionAt).getTime() - new Date(a.lastInteractionAt).getTime(),
  );
}

/** Exporta confirmações para CSV compatível com Microsoft Excel (UTF-8 com BOM), protegido contra CSV Formula Injection. */
export function exportRsvpsToCsv(rsvps: RsvpSubmission[]): void {
  const header = ['Nome Completo', 'WhatsApp', 'Status', 'Total Pessoas', 'Acompanhantes', 'Mensagem', 'Data e Horário'];
  const escapeCsv = (val: string | number) => {
    const str = String(val);
    const safe = /^\s*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const formatSafeDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  };

  const rows = rsvps.map((r) => [
    r.name,
    r.whatsapp || '—',
    r.attending ? 'Confirmado' : 'Não comparecerá',
    r.attending ? r.guestsCount : 0,
    r.attending ? Math.max(0, r.guestsCount - 1) : 0,
    r.message || '',
    formatSafeDate(r.submittedAt),
  ]);

  const csvContent =
    '\uFEFF' + [header, ...rows].map((cols) => cols.map(escapeCsv).join(';')).join('\r\n');

  const now = new Date();
  const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `confirmacoes-atila-cintia-${localDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Inscreve-se em atualizações em tempo real de RSVPs, atividades, mensagens e favoritos. */
export function subscribeWeddingHubRealtime(onUpdate: () => void): () => void {
  const cleanups: Array<() => void> = [];

  if (typeof window !== 'undefined') {
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === KEYS.rsvps ||
        e.key === KEYS.activities ||
        e.key === KEYS.favoriteMessages ||
        e.key === KEYS.messages
      ) {
        onUpdate();
      }
    };
    window.addEventListener('storage', onStorage);
    cleanups.push(() => window.removeEventListener('storage', onStorage));

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel(HUB_CHANNEL);
        ch.onmessage = () => onUpdate();
        cleanups.push(() => ch.close());
      } catch {
        // fallback já coberto
      }
    }
  }

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const rt = supabase
      .channel('public:wedding_admin_hub')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rsvps' }, () => onUpdate())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wedding_activity_log' }, () => onUpdate())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'guest_messages' }, () => onUpdate())
      .subscribe();
    cleanups.push(() => {
      void supabase.removeChannel(rt);
    });
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}
