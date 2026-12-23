import { useState } from 'react';
import {
  CalendarHeart,
  CheckCircle2,
  Gift,
  Heart,
  Home,
  Images,
  ShoppingCart,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { siteConfig } from '../config/site';
import { useCart } from '../context/CartContext';
import { ModalSheet } from './ui';
import { CoupleHeaderMark } from './LuxuryOrnaments';

const STEP_META: Record<string, { shortLabel: string; subtitle: string; icon: LucideIcon }> = {
  inicio: { shortLabel: 'Início', subtitle: 'Abertura do convite', icon: Home },
  galeria: { shortLabel: 'Galeria', subtitle: 'Ensaio e fotos', icon: Images },
  'grande-dia': { shortLabel: 'O Grande Dia', subtitle: 'Data, local e mapa', icon: CalendarHeart },
  presentes: { shortLabel: 'Presentes', subtitle: '120 itens oficiais', icon: Gift },
  rsvp: { shortLabel: 'RSVP', subtitle: 'Confirmar presença', icon: CheckCircle2 },
  final: { shortLabel: 'Encerramento', subtitle: 'Resumo e painel dos noivos', icon: Sparkles },
};

export function NavMenu({
  activeId,
  onNavigate,
  steps,
}: {
  activeId: string;
  onNavigate: (id: string) => void;
  steps: Array<{ id: string; label: string }>;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { totalQuantity, openCart, cartIconRef, cartPulseId, lastAddedQty } = useCart();

  const goTo = (id: string) => {
    setSheetOpen(false);
    onNavigate(id);
  };

  const isHero = activeId === 'inicio';
  const hasOwnHeader =
    isHero ||
    activeId === 'grande-dia' ||
    activeId === 'presentes' ||
    activeId === 'galeria' ||
    activeId === 'rsvp' ||
    activeId === 'final';
  const showCart =
    !isHero && (activeId === 'grande-dia' || activeId === 'presentes' || totalQuantity > 0);

  return (
    <>
      {/* Minimalist floating editorial header */}
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-40"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6">
          {/* Top-left menu circle button */}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-label="Abrir menu de navegação"
            aria-expanded={sheetOpen}
            className="lux-circle-btn pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-brown-coffee"
          >
            <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
              <path
                d="M2 2.5h16M2 8h16M2 13.5h16"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Top-center ÁTILA & CÍNTIA + interlocking rings on sections without their own crest */}
          {!hasOwnHeader ? (
            <div className="pointer-events-auto rounded-full bg-pure-white/80 px-4 py-1.5 backdrop-blur-md">
              <CoupleHeaderMark onHome={() => goTo('inicio')} />
            </div>
          ) : (
            <span aria-hidden="true" />
          )}

          {/* Top-right cart button with dynamic impact bounce & warm champagne glow */}
          <div className="flex w-11 justify-end">
            {showCart && (
              <button
                ref={cartIconRef}
                type="button"
                onClick={openCart}
                aria-label={`Abrir carrinho, ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'itens'}`}
                className="lux-circle-btn pointer-events-auto relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-brown-coffee"
              >
                {cartPulseId > 0 && (
                  <>
                    <span
                      key={`glow-${cartPulseId}`}
                      aria-hidden="true"
                      className="cart-impact-glow pointer-events-none absolute -inset-1.5 rounded-full border border-brown-light"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(229, 213, 193, 0.72) 0%, rgba(177, 138, 104, 0.22) 55%, transparent 78%)',
                        boxShadow: '0 0 20px rgba(137, 100, 71, 0.35)',
                      }}
                    />
                    <span
                      key={`plus-${cartPulseId}`}
                      aria-hidden="true"
                      className="cart-plus-float pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-beige-champagne bg-brown-coffee px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-pure-white shadow-sm"
                    >
                      +{lastAddedQty}
                    </span>
                  </>
                )}

                <span
                  key={`icon-${cartPulseId}`}
                  className={
                    cartPulseId > 0
                      ? 'cart-impact-bounce relative flex items-center justify-center'
                      : 'relative flex items-center justify-center'
                  }
                >
                  <ShoppingCart className="h-[19px] w-[19px]" strokeWidth={1.7} />
                </span>

                <span
                  key={`badge-${cartPulseId}-${totalQuantity}`}
                  data-cart-count={totalQuantity}
                  className={`${
                    cartPulseId > 0 ? 'cart-badge-pop ' : ''
                  }absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brown-coffee px-1 text-[11px] font-semibold tabular-nums text-pure-white shadow-sm`}
                >
                  {totalQuantity}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Navigation Sheet */}
      <ModalSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={`${siteConfig.coupleNames.groom} & ${siteConfig.coupleNames.bride}`}
        subtitle={`${siteConfig.weddingDateLabel} · ${siteConfig.venueName}, ${siteConfig.venueCityState}`}
        ariaLabel="Menu do convite"
      >
        <div className="hairline-gold mb-3" />
        <ul className="space-y-1.5 pb-2">
          {steps.map((s, idx) => {
            const meta = STEP_META[s.id];
            const Icon = meta?.icon ?? Heart;
            const isActive = activeId === s.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goTo(s.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border px-3.5 py-3 text-left transition-all active:scale-[0.98] ${
                    isActive
                      ? 'border-accent-gold bg-gradient-to-b from-[#49352C] to-[#38251F] text-[#FFFFFF] shadow-sm'
                      : 'border-beige-border bg-[#FFFFFF] text-title hover:border-accent-gold hover:bg-beige-soft/75'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                      isActive
                        ? 'border-accent-gold/70 bg-[#FFFFFF]/15 text-[#FFFFFF]'
                        : 'border-accent-gold/40 bg-offwhite text-icon-wood'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-tight">{s.label}</span>
                    {meta?.subtitle && (
                      <span
                        className={`mt-0.5 block truncate text-xs ${
                          isActive ? 'text-[#F5F1E9]' : 'text-desc-ink'
                        }`}
                      >
                        {meta.subtitle}
                      </span>
                    )}
                  </span>
                  <span
                    className={`font-cinzel text-[11px] font-semibold ${
                      isActive ? 'text-[#F5F1E9]' : 'text-aux-ink'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </ModalSheet>
    </>
  );
}
