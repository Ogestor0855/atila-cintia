import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { CartItem, Gift } from '../types';
import { gifts } from '../data/gifts';
import { useGiftInventory } from './GiftInventoryContext';
import { useToast } from './ToastContext';
import {
  FlyingCartOverlay,
  type FlyingCartTask,
  type FlyingRect,
} from '../components/giftshop/FlyingCartOverlay';

interface StoredLine {
  giftId: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  totalPrice: number;
  removedUnavailableNames: string[];
  dismissRemovedNotice: () => void;
  addItem: (gift: Gift, quantity: number) => boolean;
  addItemWithFly: (
    gift: Gift,
    quantity: number,
    sourceEl: HTMLElement | null,
    imageSrc?: string,
    onConfirmed?: () => void,
  ) => boolean;
  removeItem: (giftId: number) => void;
  setQuantity: (giftId: number, quantity: number) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  cartIconRef: RefObject<HTMLButtonElement | null>;
  cartPulseId: number;
  lastAddedQty: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useLocalStorage<StoredLine[]>('casamento:carrinho', []);
  const [isOpen, setIsOpen] = useState(false);
  const [cartPulseId, setCartPulseId] = useState(0);
  const [lastAddedQty, setLastAddedQty] = useState(1);
  const [flyingTasks, setFlyingTasks] = useState<FlyingCartTask[]>([]);
  const [removedUnavailableNames, setRemovedUnavailableNames] = useState<string[]>([]);

  const { isPurchased, isReservedByOther, records, sessionToken } = useGiftInventory();
  const { showToast } = useToast();

  const cartIconRef = useRef<HTMLButtonElement | null>(null);
  const flightCounterRef = useRef(0);

  // Reconcilia automaticamente o carrinho caso outro convidado conclua a compra de um item presente nele
  useEffect(() => {
    const purchasedInCart: Array<{ id: number; name: string }> = [];
    for (const line of lines) {
      const rec = records[line.giftId];
      if (rec?.status === 'purchased') {
        const gift = gifts.find((g) => g.id === line.giftId);
        // Só exibe aviso de "comprado por outra pessoa" quando não foi comprado por esta própria sessão
        if (gift && rec.reservationToken !== sessionToken) {
          purchasedInCart.push({ id: gift.id, name: gift.name });
        }
      }
    }

    const anyPurchasedIds = new Set(
      lines
        .filter((line) => records[line.giftId]?.status === 'purchased')
        .map((line) => line.giftId),
    );

    if (anyPurchasedIds.size === 0) return;

    setLines((prev) => prev.filter((line) => !anyPurchasedIds.has(line.giftId)));

    if (purchasedInCart.length > 0) {
      const names = purchasedInCart.map((p) => p.name);
      setRemovedUnavailableNames((prev) => Array.from(new Set([...prev, ...names])));
      showToast({
        tone: 'info',
        title:
          names.length === 1
            ? 'Presente acabou de ser escolhido'
            : 'Alguns presentes não estão mais disponíveis',
        description:
          names.length === 1
            ? `"${names[0]}" foi adquirido por outro convidado e removido do seu carrinho. Continue escolhendo outros presentes!`
            : `${names.join(', ')} foram adquiridos por outros convidados e removidos do seu carrinho.`,
      });
    }
  }, [lines, records, sessionToken, setLines, showToast]);

  const items: CartItem[] = useMemo(
    () =>
      lines
        .filter((line) => !isPurchased(line.giftId))
        .map((line) => {
          const gift = gifts.find((g) => g.id === line.giftId);
          return gift ? { gift, quantity: line.quantity } : null;
        })
        .filter((x): x is CartItem => x !== null),
    [isPurchased, lines],
  );

  const addItem = useCallback(
    (gift: Gift, quantity: number): boolean => {
      if (isPurchased(gift.id)) {
        showToast({
          tone: 'info',
          title: 'Presente indisponível',
          description: `"${gift.name}" já foi escolhido por outro convidado.`,
        });
        return false;
      }
      if (isReservedByOther(gift.id)) {
        showToast({
          tone: 'info',
          title: 'Presente em reserva temporária',
          description: 'Outro convidado está finalizando este presente agora. Tente novamente em instantes.',
        });
        return false;
      }

      const safeQty = Math.max(1, Math.trunc(quantity));
      setLines((prev) => {
        const existing = prev.find((l) => l.giftId === gift.id);
        if (existing) {
          return prev.map((l) =>
            l.giftId === gift.id ? { ...l, quantity: l.quantity + safeQty } : l,
          );
        }
        return [...prev, { giftId: gift.id, quantity: safeQty }];
      });
      return true;
    },
    [isPurchased, isReservedByOther, setLines, showToast],
  );

  const removeFlyingTask = useCallback((id: number) => {
    setFlyingTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addItemWithFly = useCallback(
    (
      gift: Gift,
      quantity: number,
      sourceEl: HTMLElement | null,
      imageSrc?: string,
      onConfirmed?: () => void,
    ): boolean => {
      if (isPurchased(gift.id) || isReservedByOther(gift.id)) {
        addItem(gift, quantity);
        return false;
      }

      const safeQty = Math.max(1, Math.trunc(quantity));
      const commitAddition = () => {
        const added = addItem(gift, safeQty);
        if (!added) return;
        setLastAddedQty(safeQty);
        setCartPulseId((n) => n + 1);
        onConfirmed?.();
      };

      const targetEl = cartIconRef.current;
      if (!sourceEl || !targetEl || typeof window === 'undefined') {
        commitAddition();
        return true;
      }

      const sr = sourceEl.getBoundingClientRect();
      const tr = targetEl.getBoundingClientRect();
      if (sr.width === 0 || sr.height === 0 || tr.width === 0 || tr.height === 0) {
        commitAddition();
        return true;
      }

      const from: FlyingRect = { left: sr.left, top: sr.top, width: sr.width, height: sr.height };
      const to: FlyingRect = { left: tr.left, top: tr.top, width: tr.width, height: tr.height };
      const id = ++flightCounterRef.current;

      setFlyingTasks((prev) => [
        ...prev,
        {
          id,
          imageSrc,
          label: gift.name,
          quantity: safeQty,
          from,
          to,
          getLiveTarget: () => {
            const el = cartIconRef.current;
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0
              ? { left: r.left, top: r.top, width: r.width, height: r.height }
              : null;
          },
          onArrive: commitAddition,
        },
      ]);
      return true;
    },
    [addItem, isPurchased, isReservedByOther],
  );

  const removeItem = useCallback(
    (giftId: number) => {
      setLines((prev) => prev.filter((l) => l.giftId !== giftId));
    },
    [setLines],
  );

  const setQuantity = useCallback(
    (giftId: number, quantity: number) => {
      if (quantity <= 0) {
        removeItem(giftId);
        return;
      }
      setLines((prev) => prev.map((l) => (l.giftId === giftId ? { ...l, quantity } : l)));
    },
    [removeItem, setLines],
  );

  const clear = useCallback(() => setLines([]), [setLines]);
  const dismissRemovedNotice = useCallback(() => setRemovedUnavailableNames([]), []);

  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.quantity * i.gift.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        totalPrice,
        removedUnavailableNames,
        dismissRemovedNotice,
        addItem,
        addItemWithFly,
        removeItem,
        setQuantity,
        clear,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        cartIconRef,
        cartPulseId,
        lastAddedQty,
      }}
    >
      {children}
      <FlyingCartOverlay tasks={flyingTasks} onComplete={removeFlyingTask} />
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider');
  return ctx;
}
