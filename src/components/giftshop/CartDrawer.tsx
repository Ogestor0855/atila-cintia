import { AlertCircle, ArrowRight, Clock, Gift, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useGiftInventory } from '../../context/GiftInventoryContext';
import { GiftPhoto } from './GiftPhoto';
import { formatBRL } from '../../utils/currency';
import { ModalSheet } from '../ui';

export function CartDrawer({
  open,
  onClose,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}) {
  const {
    items,
    totalQuantity,
    totalPrice,
    setQuantity,
    removeItem,
    removedUnavailableNames,
    dismissRemovedNotice,
  } = useCart();
  const { isReservedByOther } = useGiftInventory();

  const hasReservedByOther = items.some((item) => isReservedByOther(item.gift.id));

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Seu Carrinho"
      subtitle={
        totalQuantity > 0
          ? `${totalQuantity} ${totalQuantity === 1 ? 'presente selecionado' : 'presentes selecionados'}`
          : 'Nenhum presente ainda'
      }
      ariaLabel="Carrinho de presentes"
      maxWidthClass="max-w-lg"
    >
      {/* Aviso elegante caso algum item do carrinho tenha sido comprado por outro convidado */}
      {removedUnavailableNames.length > 0 && (
        <div
          role="status"
          className="mb-3 flex items-start gap-2.5 rounded-2xl border border-[#B58A50]/65 bg-[#F0E7DC] p-3.5 text-left text-[#442416]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#70452E]" strokeWidth={1.9} />
          <div className="min-w-0 flex-1 text-xs leading-relaxed">
            <p className="font-semibold">
              {removedUnavailableNames.length === 1
                ? 'Um presente não está mais disponível'
                : 'Alguns presentes não estão mais disponíveis'}
            </p>
            <p className="mt-0.5 text-desc-ink">
              {removedUnavailableNames.join(', ')} acabou de ser escolhido por outro convidado e foi removido do seu
              carrinho. Você pode continuar escolhendo outros presentes normalmente.
            </p>
          </div>
          <button
            type="button"
            onClick={dismissRemovedNotice}
            aria-label="Dispensar aviso"
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FAF7F2] text-[#442416] hover:bg-[#E8DCCE]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent-gold/45 bg-beige-soft text-icon-wood">
            <ShoppingCart className="h-6 w-6" strokeWidth={1.65} />
          </span>
          <p className="mt-4 font-display text-lg font-semibold text-title">Seu carrinho está vazio</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-desc-ink">
            Escolha um presente disponível na lista oficial para Átila &amp; Cíntia.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="wedding-btn-outline mt-5 inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full px-5 text-xs font-semibold"
          >
            Continuar explorando presentes
          </button>
        </div>
      ) : (
        <div className="space-y-4 pb-2">
          <ul className="space-y-2.5">
            {items.map(({ gift, quantity }) => {
              const reservedOther = isReservedByOther(gift.id);
              return (
                <li
                  key={gift.id}
                  className={`lux-dark-tile flex items-center gap-3 rounded-2xl p-3 ${
                    reservedOther ? 'border-[#8A2E24]/45 opacity-85' : ''
                  }`}
                >
                  {gift.photo ? (
                    <GiftPhoto gift={gift} className="h-16 w-16 shrink-0 rounded-xl border border-[#E8DCCE]" />
                  ) : (
                    <span
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#E8DCCE] bg-[#FFFFFF] text-[#70452E]"
                      aria-hidden="true"
                    >
                      <Gift className="h-6 w-6" strokeWidth={1.6} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-semibold text-title">{gift.name}</p>
                    <p className="text-xs font-medium tabular-nums text-desc-ink">
                      {formatBRL(gift.price)} un.
                    </p>
                    {reservedOther && (
                      <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] px-2 py-0.5 text-[10.5px] font-semibold text-[#8A2E24]">
                        <Clock className="h-3 w-3" />
                        <span>Em reserva temporária por outro convidado</span>
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2.5">
                      <div className="inline-flex items-center rounded-full border border-[#B58A50]/40 bg-[#FFFFFF] p-0.5">
                        <button
                          type="button"
                          onClick={() => setQuantity(gift.id, quantity - 1)}
                          aria-label={quantity === 1 ? `Remover ${gift.name}` : `Diminuir quantidade de ${gift.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#442416] hover:bg-[#F0E7DC]"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={2.2} />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#442416]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(gift.id, quantity + 1)}
                          aria-label={`Aumentar quantidade de ${gift.name}`}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#442416] hover:bg-[#F0E7DC]"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(gift.id)}
                        aria-label={`Remover ${gift.name}`}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#70452E] hover:text-[#442416] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[#70452E]" strokeWidth={1.8} />
                        <span>Remover</span>
                      </button>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-aux-ink">
                      Subtotal
                    </span>
                    <p className="font-display text-lg font-bold tabular-nums text-title">
                      {formatBRL(gift.price * quantity)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="rounded-xl border border-beige-border bg-[#FAF7F2] px-3 py-2 text-[11.5px] leading-relaxed text-desc-ink">
            Os itens só são reservados ao iniciar o checkout e só saem definitivamente da lista após a confirmação do
            pagamento.
          </p>

          <div className="flex items-center justify-between rounded-2xl border border-accent-gold/45 bg-beige-soft px-4 py-3.5">
            <span className="font-cinzel text-xs font-semibold tracking-[0.18em] text-subtitle">TOTAL</span>
            <span className="font-display text-2xl font-bold tabular-nums text-title">
              {formatBRL(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            disabled={hasReservedByOther}
            className="btn-lux-gold flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 font-display text-lg font-semibold disabled:cursor-not-allowed disabled:opacity-55"
          >
            <span>{hasReservedByOther ? 'Remova itens em reserva para continuar' : 'Finalizar presente'}</span>
            {!hasReservedByOther && <ArrowRight className="h-4 w-4" strokeWidth={2.2} />}
          </button>
        </div>
      )}
    </ModalSheet>
  );
}
