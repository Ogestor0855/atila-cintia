import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { gifts } from '../data/gifts';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import {
  fetchInventorySnapshot,
  getOrCreateSessionReservationToken,
  processLocalPaymentWebhook,
  recordGuestDeclaredPixSent,
  reserveGiftsForCheckout,
  restoreGiftToAvailable,
  subscribeInventoryRealtime,
  type InventorySnapshot,
  type ReserveCheckoutResult,
  type WebhookResult,
} from '../services/giftInventoryRepository';
import type {
  GiftAdminAuditEntry,
  GiftAvailabilityRecord,
  GiftAvailabilityStatus,
  GiftDeliveryMethod,
  GiftPurchaseOrder,
  PaymentStatus,
} from '../types';

interface GiftInventoryContextValue {
  mode: 'supabase' | 'local';
  sessionToken: string;
  records: Record<number, GiftAvailabilityRecord>;
  orders: GiftPurchaseOrder[];
  audit: GiftAdminAuditEntry[];
  getRecord: (giftId: number) => GiftAvailabilityRecord | undefined;
  getStatus: (giftId: number) => GiftAvailabilityStatus;
  isPurchased: (giftId: number) => boolean;
  isReservedByOther: (giftId: number) => boolean;
  isReservedByMe: (giftId: number) => boolean;
  availableCount: number;
  reservedCount: number;
  purchasedCount: number;
  refresh: () => Promise<void>;
  reserveForCheckout: (params: {
    giftIds: number[];
    quantities?: Record<number, number>;
    buyerName: string;
    buyerWhatsapp: string;
    deliveryMethod?: GiftDeliveryMethod;
    giftMessage?: string;
  }) => Promise<ReserveCheckoutResult>;
  declarePixPaymentSent: (orderId: string) => Promise<{ ok: boolean; error?: string }>;
  confirmOrderPayment: (orderId: string, status: PaymentStatus) => Promise<WebhookResult>;
  restoreGift: (giftId: number, reason?: string) => Promise<{ ok: boolean; error?: string }>;
}

const GiftInventoryContext = createContext<GiftInventoryContextValue | null>(null);

const EMPTY_SNAPSHOT: InventorySnapshot = {
  records: {},
  orders: [],
  audit: [],
};

export function GiftInventoryProvider({ children }: { children: ReactNode }) {
  const [sessionToken] = useState(() => getOrCreateSessionReservationToken());
  const [snapshot, setSnapshot] = useState<InventorySnapshot>(EMPTY_SNAPSHOT);

  const refresh = useCallback(async () => {
    const next = await fetchInventorySnapshot();
    setSnapshot(next);
  }, []);

  useEffect(() => {
    void refresh();
    const unsubscribe = subscribeInventoryRealtime(() => {
      void refresh();
    });
    // Varredura periódica para liberar reservas temporárias expiradas automaticamente
    const interval = window.setInterval(() => {
      void refresh();
    }, 15_000);

    return () => {
      unsubscribe();
      window.clearInterval(interval);
    };
  }, [refresh]);

  const getRecord = useCallback(
    (giftId: number) => snapshot.records[giftId],
    [snapshot.records],
  );

  const getStatus = useCallback(
    (giftId: number): GiftAvailabilityStatus => {
      const rec = snapshot.records[giftId];
      if (!rec) return 'available';
      if (rec.status === 'reserved' && rec.reservedUntil) {
        if (new Date(rec.reservedUntil).getTime() <= Date.now()) {
          return 'available';
        }
      }
      return rec.status;
    },
    [snapshot.records],
  );

  const isPurchased = useCallback((giftId: number) => getStatus(giftId) === 'purchased', [getStatus]);

  const isReservedByOther = useCallback(
    (giftId: number) => {
      const rec = snapshot.records[giftId];
      return getStatus(giftId) === 'reserved' && rec?.reservationToken !== sessionToken;
    },
    [getStatus, sessionToken, snapshot.records],
  );

  const isReservedByMe = useCallback(
    (giftId: number) => {
      const rec = snapshot.records[giftId];
      return getStatus(giftId) === 'reserved' && rec?.reservationToken === sessionToken;
    },
    [getStatus, sessionToken, snapshot.records],
  );

  const counts = useMemo(() => {
    let available = 0;
    let reserved = 0;
    let purchased = 0;
    for (const gift of gifts) {
      const st = getStatus(gift.id);
      if (st === 'purchased') purchased += 1;
      else if (st === 'reserved') reserved += 1;
      else available += 1;
    }
    return { available, reserved, purchased };
  }, [getStatus]);

  const reserveForCheckout = useCallback(
    async (params: {
      giftIds: number[];
      quantities?: Record<number, number>;
      buyerName: string;
      buyerWhatsapp: string;
      deliveryMethod?: GiftDeliveryMethod;
      giftMessage?: string;
    }) => {
      const result = await reserveGiftsForCheckout({
        giftIds: params.giftIds,
        quantities: params.quantities,
        buyerName: params.buyerName,
        buyerWhatsapp: params.buyerWhatsapp,
        reservationToken: sessionToken,
        deliveryMethod: params.deliveryMethod,
        giftMessage: params.giftMessage,
      });
      setSnapshot(result.snapshot);
      return result;
    },
    [sessionToken],
  );

  const declarePixPaymentSent = useCallback(async (orderId: string) => {
    const result = await recordGuestDeclaredPixSent(orderId);
    setSnapshot(result.snapshot);
    return { ok: result.ok, error: result.error };
  }, []);

  const confirmOrderPayment = useCallback(async (orderId: string, status: PaymentStatus) => {
    const eventId = `evt_${orderId}_${status}`;
    const result = await processLocalPaymentWebhook({
      eventId,
      orderId,
      status,
    });
    setSnapshot(result.snapshot);
    return result;
  }, []);

  const restoreGift = useCallback(async (giftId: number, reason?: string) => {
    const result = await restoreGiftToAvailable(giftId, reason);
    setSnapshot(result.snapshot);
    return { ok: result.ok, error: result.error };
  }, []);

  const value = useMemo<GiftInventoryContextValue>(
    () => ({
      mode: isSupabaseConfigured ? 'supabase' : 'local',
      sessionToken,
      records: snapshot.records,
      orders: snapshot.orders,
      audit: snapshot.audit,
      getRecord,
      getStatus,
      isPurchased,
      isReservedByOther,
      isReservedByMe,
      availableCount: counts.available,
      reservedCount: counts.reserved,
      purchasedCount: counts.purchased,
      refresh,
      reserveForCheckout,
      declarePixPaymentSent,
      confirmOrderPayment,
      restoreGift,
    }),
    [
      counts.available,
      counts.purchased,
      counts.reserved,
      confirmOrderPayment,
      declarePixPaymentSent,
      getRecord,
      getStatus,
      isPurchased,
      isReservedByMe,
      isReservedByOther,
      refresh,
      reserveForCheckout,
      restoreGift,
      sessionToken,
      snapshot.audit,
      snapshot.orders,
      snapshot.records,
    ],
  );

  return <GiftInventoryContext.Provider value={value}>{children}</GiftInventoryContext.Provider>;
}

export function useGiftInventory() {
  const ctx = useContext(GiftInventoryContext);
  if (!ctx) throw new Error('useGiftInventory deve ser usado dentro de GiftInventoryProvider');
  return ctx;
}
