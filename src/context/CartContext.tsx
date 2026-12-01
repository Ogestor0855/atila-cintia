import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { CartItem, Gift } from '../types';
import { gifts } from '../data/gifts';

interface StoredLine {
  giftId: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  totalPrice: number;
  addItem: (gift: Gift, quantity: number) => void;
  removeItem: (giftId: number) => void;
  setQuantity: (giftId: number, quantity: number) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useLocalStorage<StoredLine[]>('casamento:carrinho', []);
  const [isOpen, setIsOpen] = useState(false);

  const items: CartItem[] = useMemo(
    () =>
      lines
        .map((line) => {
          const gift = gifts.find((g) => g.id === line.giftId);
          return gift ? { gift, quantity: line.quantity } : null;
        })
        .filter((x): x is CartItem => x !== null),
    [lines],
  );

  const addItem = (gift: Gift, quantity: number) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.giftId === gift.id);
      if (existing) {
        return prev.map((l) =>
          l.giftId === gift.id ? { ...l, quantity: l.quantity + quantity } : l,
        );
      }
      return [...prev, { giftId: gift.id, quantity }];
    });
  };

  const removeItem = (giftId: number) => {
    setLines((prev) => prev.filter((l) => l.giftId !== giftId));
  };

  const setQuantity = (giftId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(giftId);
      return;
    }
    setLines((prev) => prev.map((l) => (l.giftId === giftId ? { ...l, quantity } : l)));
  };

  const clear = () => setLines([]);

  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.quantity * i.gift.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        totalPrice,
        addItem,
        removeItem,
        setQuantity,
        clear,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider');
  return ctx;
}
