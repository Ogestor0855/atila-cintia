import { ShoppingCart, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { GiftPhoto } from './GiftPhoto';
import { formatBRL } from './ProductCard';

export function CartDrawer({
  open,
  onClose,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}) {
  const { items, totalPrice, setQuantity, removeItem } = useCart();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
      <button type="button" aria-label="Fechar carrinho" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="gold-frame relative max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-navy p-5 sm:max-w-md sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-xl text-offwhite">
            <ShoppingCart className="h-5 w-5" strokeWidth={1.75} /> Seu Carrinho
          </h3>
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-offwhite/70 hover:text-offwhite">
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="py-10 text-center text-sm text-offwhite/70">
            Seu carrinho está vazio. Escolha um presente especial para Átila &amp; Cíntia!
          </p>
        ) : (
          <>
            <ul className="space-y-3">
              {items.map(({ gift, quantity }) => (
                <li key={gift.id} className="flex gap-3 rounded-xl bg-ink/40 p-2">
                  <GiftPhoto gift={gift} className="h-16 w-16 shrink-0 rounded-lg" />
                  <div className="flex-1">
                    <p className="font-display text-sm font-semibold text-offwhite">{gift.name}</p>
                    <p className="text-xs text-offwhite/60">{formatBRL(gift.price)} cada</p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex items-center overflow-hidden rounded-full border border-gold/40">
                        <button
                          type="button"
                          onClick={() => setQuantity(gift.id, quantity - 1)}
                          aria-label="Diminuir quantidade"
                          className="px-2 py-0.5 text-offwhite/80"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-xs text-offwhite tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(gift.id, quantity + 1)}
                          aria-label="Aumentar quantidade"
                          className="px-2 py-0.5 text-offwhite/80"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(gift.id)}
                        className="text-xs text-rose underline"
                      >
                        remover
                      </button>
                    </div>
                  </div>
                  <p className="font-display text-sm font-semibold text-gold-light">
                    {formatBRL(gift.price * quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between border-t border-gold/20 pt-3">
              <span className="font-display text-offwhite/80">Total</span>
              <span className="font-display text-xl font-bold text-gold-light">{formatBRL(totalPrice)}</span>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="gold-frame mt-4 w-full rounded-full bg-gradient-to-b from-gold-light to-gold-deep py-3 font-display font-semibold text-navy-deep transition-transform active:scale-[0.98]"
            >
              Continuar para Revisão ›
            </button>
          </>
        )}
      </div>
    </div>
  );
}
