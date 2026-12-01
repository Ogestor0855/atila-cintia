import { useState } from 'react';
import { Check, Heart, ShoppingCart } from 'lucide-react';
import type { Gift } from '../../types';
import { GiftPhoto } from './GiftPhoto';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function ProductCard({
  gift,
  favorite,
  onToggleFavorite,
  onOpenCart,
}: {
  gift: Gift;
  favorite: boolean;
  onToggleFavorite: () => void;
  onOpenCart: () => void;
}) {
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();
  const { showToast } = useToast();

  const handleAdd = () => {
    addItem(gift, qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
    showToast({
      title: 'Presente adicionado ao carrinho!',
      description: `${gift.name} (${qty}x)`,
      actions: [
        { label: 'Continuar escolhendo', onClick: () => {} },
        { label: 'Ver carrinho', onClick: onOpenCart },
      ],
    });
    setQty(1);
  };

  return (
    <article className="gold-frame overflow-hidden rounded-2xl bg-offwhite text-navy-deep">
      <div className="relative h-36 w-full sm:h-40">
        <GiftPhoto gift={gift} className="h-full w-full" />
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-pressed={favorite}
          aria-label={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur transition-transform active:scale-75"
        >
          <Heart
            className={favorite ? 'countdown-tick h-4 w-4' : 'h-4 w-4'}
            fill={favorite ? 'currentColor' : 'none'}
            strokeWidth={1.75}
          />
        </button>
      </div>
      <div className="p-3">
        <h3 className="font-display line-clamp-2 min-h-[2.5em] text-sm font-semibold leading-tight">{gift.name}</h3>
        <p className="font-display truncate text-xs italic text-navy-deep/60">{gift.description}</p>
        <p className="mt-1 font-display text-lg font-bold text-gold-deep">{formatBRL(gift.price)}</p>

        <div className="mt-2 flex items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-full border border-navy-deep/20">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
              className="px-2.5 py-1 text-navy-deep/70"
            >
              −
            </button>
            <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Aumentar quantidade"
              className="px-2.5 py-1 text-navy-deep/70"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-all active:scale-95 ${
              justAdded ? 'bg-gradient-to-b from-[#3fae60] to-[#1f7a3d] text-white' : 'bg-gradient-to-b from-navy to-ink text-gold-light'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} /> Adicionado
              </>
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" strokeWidth={2} /> Adicionar
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export { formatBRL };
