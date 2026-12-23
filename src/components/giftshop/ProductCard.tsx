import { useEffect, useRef, useState } from 'react';
import { Check, Clock, Gift as GiftIcon, Heart, Minus, Plus, Star } from 'lucide-react';
import type { Gift } from '../../types';
import { CATEGORY_LABELS } from '../../data/gifts';
import { GiftPhoto } from './GiftPhoto';
import { resolveGiftPhoto } from '../../utils/giftPhoto';
import { useCart } from '../../context/CartContext';
import { useGiftInventory } from '../../context/GiftInventoryContext';
import { useToast } from '../../context/ToastContext';
import { formatBRL } from '../../utils/currency';

export function ProductCard({
  gift,
  favorite,
  featured = false,
  viewMode = 'grid',
  onToggleFavorite,
  onOpenCart,
}: {
  gift: Gift;
  favorite: boolean;
  featured?: boolean;
  viewMode?: 'grid' | 'list';
  onToggleFavorite: () => void;
  onOpenCart: () => void;
}) {
  const [justAdded, setJustAdded] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const flyingLockRef = useRef(false);
  const addedTimerRef = useRef<number | null>(null);
  const photoWrapRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const { items, addItemWithFly, setQuantity } = useCart();
  const { isReservedByOther } = useGiftInventory();
  const { showToast } = useToast();
  const hasPhoto = Boolean(gift.photo);
  const inCartQty = items.find((item) => item.gift.id === gift.id)?.quantity ?? 0;
  const reservedByOther = isReservedByOther(gift.id);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
      flyingLockRef.current = false;
    };
  }, []);

  /** Adiciona 1 unidade diretamente ao carrinho com animação de voo + feedback imediato. */
  const handleAddOne = () => {
    if (flyingLockRef.current || reservedByOther) return;
    flyingLockRef.current = true;
    setIsFlying(true);

    const nextQty = inCartQty + 1;
    const sourceEl = hasPhoto ? photoWrapRef.current : cardRef.current;
    const imageSrc = resolveGiftPhoto(gift.photo);

    const started = addItemWithFly(gift, 1, sourceEl, imageSrc, () => {
      flyingLockRef.current = false;
      setIsFlying(false);
      showToast({
        title: 'Presente adicionado ao carrinho!',
        description: `${gift.name} (${nextQty}x no carrinho)`,
        tone: 'success',
        actions: [
          { label: 'Continuar', onClick: () => {} },
          { label: 'Ver carrinho', onClick: onOpenCart },
        ],
      });
    });

    if (!started) {
      flyingLockRef.current = false;
      setIsFlying(false);
      return;
    }

    setJustAdded(true);
    if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      addedTimerRef.current = null;
    }, 900);
  };

  /** Diminui 1 unidade diretamente no carrinho (remove quando chega a 0). */
  const handleDecreaseOne = () => {
    if (inCartQty <= 0) return;
    setQuantity(gift.id, inCartQty - 1);
  };

  /** Controle direto do carrinho (botão "+ Adicionar" ou contador ao vivo "- N +"). */
  const renderCartAction = (compact = false) => {
    if (reservedByOther) {
      return (
        <span
          className={`inline-flex cursor-not-allowed items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-accent-gold/50 bg-beige-soft font-display font-semibold text-subtitle ${
            compact ? 'h-9 w-full px-3 text-[13px] sm:h-10 sm:text-[14.5px]' : 'h-9 px-4 text-[14px]'
          }`}
        >
          <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>Em finalização</span>
        </span>
      );
    }

    if (inCartQty > 0) {
      return (
        <div
          role="group"
          aria-label={`Quantidade de ${gift.name} no carrinho`}
          className={`inline-flex items-center justify-between rounded-full border-[1.5px] border-accent-gold bg-gradient-to-b from-[#49352C] to-[#38251F] p-1 text-pure-white shadow-[0_8px_18px_-10px_rgba(56,37,31,0.45)] ${
            compact ? 'h-9 w-full sm:h-10' : 'h-9 min-w-[138px]'
          }`}
        >
          <button
            type="button"
            onClick={handleDecreaseOne}
            aria-label={
              inCartQty === 1
                ? `Remover ${gift.name} do carrinho`
                : `Diminuir quantidade de ${gift.name} no carrinho`
            }
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-pure-white/15 text-pure-white transition-colors hover:bg-pure-white/25 active:scale-92 sm:h-8 sm:w-8"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2.3} />
          </button>

          <span
            data-testid={`card-qty-${gift.id}`}
            className="font-display min-w-[2.2rem] text-center text-[15px] font-semibold lining-nums tabular-nums text-pure-white sm:text-[16px]"
          >
            {inCartQty}
          </span>

          <button
            type="button"
            onClick={handleAddOne}
            disabled={isFlying}
            aria-busy={isFlying}
            aria-label={`Adicionar mais uma unidade de ${gift.name} ao carrinho`}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-pure-white/15 text-pure-white transition-colors hover:bg-pure-white/25 active:scale-92 disabled:opacity-65 sm:h-8 sm:w-8"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.3} />
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={handleAddOne}
        disabled={isFlying}
        aria-busy={isFlying}
        aria-label={`Adicionar ${gift.name} ao carrinho`}
        className={`gift-choose-btn inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-display font-semibold ${
          compact
            ? 'h-9 w-full px-3 text-[13.5px] min-[390px]:text-[14px] sm:h-10 sm:px-4 sm:text-[15.5px]'
            : 'h-9 px-4 text-[14.5px]'
        } ${isFlying ? 'pointer-events-none opacity-95' : ''}`}
      >
        <Plus className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
        <span>Adicionar</span>
      </button>
    );
  };

  if (viewMode === 'list') {
    return (
      <article
        ref={cardRef}
        className="gift-luxury-card group flex flex-col gap-3 rounded-[20px] p-3.5 text-body-ink sm:flex-row sm:items-center sm:gap-4 sm:p-4"
      >
        {hasPhoto ? (
          <div
            ref={photoWrapRef}
            className="relative h-40 w-full shrink-0 overflow-hidden rounded-[14px] border border-beige-border bg-offwhite sm:h-24 sm:w-32"
          >
            <GiftPhoto
              gift={gift}
              className="h-full w-full transition-transform duration-500 group-hover:scale-105"
            />
            {featured && (
              <span className="gift-featured-ribbon absolute left-0 top-2 inline-flex items-center gap-1 py-0.5 pl-2 pr-3 font-display text-[11px] font-semibold">
                <Star className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                <span>Destaque</span>
              </span>
            )}
          </div>
        ) : (
          <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-[16px] border border-beige-border bg-beige-soft text-icon-wood sm:flex">
            <GiftIcon className="h-7 w-7" strokeWidth={1.35} aria-hidden="true" />
          </div>
        )}

        <div className="min-w-0 flex-1 text-left">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="font-cinzel text-[9.5px] font-semibold tracking-[0.18em] text-aux-ink uppercase">
                {CATEGORY_LABELS[gift.category]}
              </span>
              <h2 className="font-display mt-0.5 text-[1.2rem] font-semibold leading-tight text-title sm:text-[1.28rem]">
                {gift.name}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-desc-ink">{gift.description}</p>
            </div>

            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={favorite}
              aria-label={favorite ? `Remover ${gift.name} dos favoritos` : `Adicionar ${gift.name} aos favoritos`}
              className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-transform active:scale-90 ${
                favorite
                  ? 'border-title bg-beige-soft text-title'
                  : 'border-beige-border bg-offwhite text-icon-wood hover:border-accent-gold hover:text-title'
              }`}
            >
              <Heart
                className={favorite ? 'heart-pop h-4 w-4' : 'h-4 w-4'}
                fill={favorite ? 'currentColor' : 'none'}
                strokeWidth={1.65}
              />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
            <p className="font-display lining-nums tabular-nums text-[1.35rem] font-semibold leading-none text-title sm:text-[1.48rem]">
              {formatBRL(gift.price)}
            </p>

            <div className="flex items-center gap-2">{renderCartAction(false)}</div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      ref={cardRef}
      className="gift-luxury-card group flex flex-col overflow-hidden rounded-[18px] text-body-ink sm:rounded-[22px]"
    >
      {hasPhoto ? (
        <div
          ref={photoWrapRef}
          className="relative aspect-[4/3] w-full overflow-hidden border-b border-beige-border/75 bg-offwhite sm:aspect-[16/10.5]"
        >
          <GiftPhoto
            gift={gift}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
          {justAdded && (
            <span
              aria-hidden="true"
              className="card-launch-glow pointer-events-none absolute inset-0 z-10 border-2 border-accent-gold"
            />
          )}

          {featured && (
            <span className="gift-featured-ribbon absolute left-0 top-2 inline-flex items-center gap-0.5 py-0.5 pl-1.5 pr-3 font-display text-[10px] font-semibold tracking-[0.02em] sm:top-3 sm:gap-1 sm:py-1 sm:pl-2.5 sm:pr-4 sm:text-[12px]">
              <Star className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" strokeWidth={1.7} aria-hidden="true" />
              <span>Destaque</span>
            </span>
          )}

          {reservedByOther && (
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 inline-flex items-center gap-1 rounded-full border border-accent-gold/65 bg-[#FAF7F2]/95 px-2 py-0.5 text-[10px] font-semibold text-subtitle shadow-sm backdrop-blur-sm sm:bottom-2 sm:left-2 sm:px-2.5 sm:text-[11px]">
              <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" strokeWidth={2.2} aria-hidden="true" />
              <span>Reservado</span>
            </span>
          )}

          {!reservedByOther && inCartQty > 0 && (
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 inline-flex items-center gap-1 rounded-full border border-beige-border bg-title/95 px-2 py-0.5 text-[10px] font-semibold text-pure-white shadow-sm backdrop-blur-sm sm:bottom-2 sm:left-2 sm:px-2.5 sm:text-[11px]">
              <Check className="h-2.5 w-2.5 text-[#FAF7F2] sm:h-3 sm:w-3" strokeWidth={2.5} aria-hidden="true" />
              <span>{inCartQty > 1 ? `No carrinho (${inCartQty})` : 'No carrinho'}</span>
            </span>
          )}

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={favorite}
            aria-label={favorite ? `Remover ${gift.name} dos favoritos` : `Adicionar ${gift.name} aos favoritos`}
            className={`absolute right-1.5 top-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm transition-transform active:scale-90 sm:right-2.5 sm:top-2.5 sm:h-9 sm:w-9 ${
              favorite
                ? 'border-title bg-pure-white/95 text-title shadow-xs'
                : 'border-beige-border bg-pure-white/90 text-icon-wood hover:border-accent-gold hover:text-title'
            }`}
          >
            <Heart
              className={favorite ? 'heart-pop h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]' : 'h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]'}
              fill={favorite ? 'currentColor' : 'none'}
              strokeWidth={1.65}
            />
          </button>
        </div>
      ) : (
        <div className="relative flex flex-col items-center border-b border-beige-border/75 bg-beige-soft/60 px-2.5 pb-2 pt-2.5 sm:px-4 sm:pb-2.5 sm:pt-3.5">
          <div className="flex w-full items-center justify-between gap-1.5">
            <span className="truncate font-cinzel text-[8.5px] font-semibold tracking-[0.14em] text-aux-ink uppercase sm:text-[9.5px] sm:tracking-[0.16em]">
              {CATEGORY_LABELS[gift.category]}
            </span>
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={favorite}
              aria-label={favorite ? `Remover ${gift.name} dos favoritos` : `Adicionar ${gift.name} aos favoritos`}
              className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-transform active:scale-90 sm:h-8 sm:w-8 ${
                favorite
                  ? 'border-title bg-pure-white text-title'
                  : 'border-beige-border bg-pure-white/90 text-icon-wood hover:border-accent-gold hover:text-title'
              }`}
            >
              <Heart
                className={favorite ? 'heart-pop h-3.5 w-3.5 sm:h-4 sm:w-4' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'}
                fill={favorite ? 'currentColor' : 'none'}
                strokeWidth={1.65}
              />
            </button>
          </div>

          <div className="mt-1.5 flex w-full items-center justify-center gap-2 sm:mt-2 sm:gap-3">
            <span className="h-px flex-1 bg-beige-border" />
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-beige-border bg-pure-white text-icon-wood sm:h-11 sm:w-11">
              <GiftIcon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.35} aria-hidden="true" />
            </span>
            <span className="h-px flex-1 bg-beige-border" />
          </div>
        </div>
      )}

      {/* Corpo editorial com tipografia marrom profundo e controle direto do carrinho */}
      <div className="flex flex-1 flex-col px-2.5 pb-3 pt-2.5 text-center sm:px-4 sm:pb-4.5 sm:pt-3.5">
        <h2 className="font-display line-clamp-2 min-h-[2.35em] text-[14.5px] font-semibold leading-[1.18] text-title min-[390px]:text-[15.5px] sm:text-[1.28rem]">
          {gift.name}
        </h2>
        <p className="mt-0.5 line-clamp-1 text-[11.5px] leading-[1.35] text-desc-ink sm:mt-1 sm:line-clamp-2 sm:min-h-[2.4em] sm:text-[13px]">
          {gift.description}
        </p>

        <p className="font-display lining-nums tabular-nums mt-1.5 text-[1.18rem] font-semibold leading-none text-title min-[390px]:text-[1.28rem] sm:mt-2 sm:text-[1.52rem]">
          {formatBRL(gift.price)}
        </p>

        <div className="mt-auto pt-2.5 sm:pt-3.5">{renderCartAction(true)}</div>
      </div>
    </article>
  );
}
