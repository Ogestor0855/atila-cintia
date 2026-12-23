import { useCallback, useEffect, useMemo, useState } from 'react';
import { useGiftInventory } from '../context/GiftInventoryContext';
import { useMessages } from '../context/MessagesContext';
import { gifts } from '../data/gifts';
import {
  buildUnifiedGuests,
  collectAllRealMessages,
  readActivities,
  readFavoriteMessageIds,
  readRsvps,
  subscribeWeddingHubRealtime,
  toggleFavoriteMessageId,
} from '../services/weddingDataHub';

export function useAdminWeddingData() {
  const inventory = useGiftInventory();
  const { messages: storedMessages, approveMessage, rejectMessage } = useMessages();

  const [rsvps, setRsvps] = useState(() => readRsvps());
  const [activities, setActivities] = useState(() => readActivities());
  const [favoriteIds, setFavoriteIds] = useState(() => readFavoriteMessageIds());
  const [lastUpdatedAt, setLastUpdatedAt] = useState(() => new Date());

  const refreshHub = useCallback(() => {
    setRsvps(readRsvps());
    setActivities(readActivities());
    setFavoriteIds(readFavoriteMessageIds());
    setLastUpdatedAt(new Date());
  }, []);

  const { refresh: refreshInventory } = inventory;

  useEffect(() => {
    const unsub = subscribeWeddingHubRealtime(() => {
      refreshHub();
      void refreshInventory();
    });
    return unsub;
  }, [refreshHub, refreshInventory]);

  const allMessages = useMemo(
    () => collectAllRealMessages(rsvps, storedMessages, favoriteIds),
    [favoriteIds, rsvps, storedMessages],
  );

  const unifiedGuests = useMemo(
    () => buildUnifiedGuests(rsvps, inventory.orders),
    [inventory.orders, rsvps],
  );

  const purchasedGiftsList = useMemo(() => {
    return gifts
      .map((gift) => ({
        gift,
        status: inventory.getStatus(gift.id),
        record: inventory.getRecord(gift.id),
      }))
      .filter((item) => item.status === 'purchased')
      .sort((a, b) => {
        const ta = a.record?.purchasedAt ? new Date(a.record.purchasedAt).getTime() : 0;
        const tb = b.record?.purchasedAt ? new Date(b.record.purchasedAt).getTime() : 0;
        return tb - ta;
      });
  }, [inventory]);

  const metrics = useMemo(() => {
    const confirmedRsvps = rsvps.filter((r) => r.attending);
    const declinedRsvps = rsvps.filter((r) => !r.attending);
    const totalConfirmedPeople = confirmedRsvps.reduce((sum, r) => sum + Math.max(1, r.guestsCount), 0);
    const totalCompanions = confirmedRsvps.reduce((sum, r) => sum + Math.max(0, r.guestsCount - 1), 0);
    const totalRsvpResponses = rsvps.length;
    const confirmationRate =
      totalRsvpResponses > 0 ? Math.round((confirmedRsvps.length / totalRsvpResponses) * 100) : 0;

    const totalRevenue = inventory.orders
      .filter((o) => o.paymentStatus === 'approved' && o.deliveryMethod !== 'in_person')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const paidPixGiftsCount = purchasedGiftsList.filter(
      (item) => item.record?.deliveryMethod !== 'in_person' && item.record?.paymentStatus === 'approved',
    ).length;

    const physicalAnnouncedCount = purchasedGiftsList.filter(
      (item) => item.record?.deliveryMethod === 'in_person' || item.record?.paymentStatus === 'in_person_announced',
    ).length;

    return {
      totalGuestsRegistered: unifiedGuests.length,
      confirmedResponsesCount: confirmedRsvps.length,
      totalConfirmedPeople,
      declinedCount: declinedRsvps.length,
      totalCompanions,
      confirmationRate,
      purchasedGiftsCount: inventory.purchasedCount,
      paidPixGiftsCount,
      physicalAnnouncedCount,
      reservedGiftsCount: inventory.reservedCount,
      availableGiftsCount: inventory.availableCount,
      totalRevenue,
      totalMessages: allMessages.length,
    };
  }, [allMessages.length, inventory, purchasedGiftsList, rsvps, unifiedGuests.length]);

  const handleToggleFavorite = useCallback((id: string) => {
    const next = toggleFavoriteMessageId(id);
    setFavoriteIds(next);
    setLastUpdatedAt(new Date());
  }, []);

  return {
    rsvps,
    activities,
    allMessages,
    unifiedGuests,
    purchasedGiftsList,
    metrics,
    lastUpdatedAt,
    inventory,
    approveMessage,
    rejectMessage,
    toggleFavoriteMessage: handleToggleFavorite,
    refreshAll: () => {
      refreshHub();
      void inventory.refresh();
    },
  };
}
