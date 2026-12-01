import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Heart } from 'lucide-react';

export function MonogramWreath({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2" aria-hidden="false">
      <LaurelBranch />
      <span>{children}</span>
      <LaurelBranch flip />
    </span>
  );
}

function LaurelBranch({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="30"
      height="20"
      viewBox="0 0 30 20"
      fill="none"
      aria-hidden="true"
      className="text-gold"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M29 10C20 10 10 6 2 2" stroke="currentColor" strokeWidth="1.1" />
      {[2, 6, 10, 14, 18, 22].map((x, i) => (
        <ellipse
          key={x}
          cx={x}
          cy={2 + i * 1.4}
          rx="3.2"
          ry="1.6"
          fill="currentColor"
          opacity={0.85}
          transform={`rotate(${-30 - i * 4} ${x} ${2 + i * 1.4})`}
        />
      ))}
    </svg>
  );
}

export function RingsDivider() {
  return (
    <div className="flex items-center justify-center gap-3 text-gold">
      <span className="gold-divider w-10" />
      <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true">
        <circle cx="10" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="16" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <span className="gold-divider w-10" />
    </div>
  );
}

const DEFAULT_DIVIDER_ICON = <Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />;

export function GoldDivider({ icon = DEFAULT_DIVIDER_ICON }: { icon?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-xs items-center gap-3 text-gold">
      <span className="gold-divider flex-1" />
      <span aria-hidden="true">{icon}</span>
      <span className="gold-divider flex-1" />
    </div>
  );
}

export function ScrollDownHint() {
  return (
    <div className="flex justify-center pb-2 pt-6" aria-hidden="true">
      <svg
        className="motion-safe:animate-bounce text-gold/80"
        width="28"
        height="20"
        viewBox="0 0 28 20"
        fill="none"
      >
        <path d="M2 2l12 12L26 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 10l12 8 12-8" stroke="currentColor" strokeWidth="2" opacity="0.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function SwipeHint({
  label = 'Deslize para o lado',
  className = 'text-offwhite/50',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <p className={`mt-2 flex items-center justify-center gap-1.5 text-xs ${className}`} aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="motion-safe:animate-pulse">
        <path d="M14 7l5 5-5 5M19 12H4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </p>
  );
}

export function CarouselArrow({
  direction,
  onClick,
  disabled,
}: {
  direction: 'left' | 'right';
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === 'left' ? 'Anterior' : 'Próximo'}
      className="gold-frame flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/70 text-offwhite backdrop-blur disabled:opacity-30"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d={direction === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export function DotIndicator({
  count,
  active,
  inactiveClassName = 'bg-offwhite/30',
}: {
  count: number;
  active: number;
  inactiveClassName?: string;
}) {
  return (
    <div className="flex justify-center gap-1.5" role="tablist" aria-label="Posição no carrossel">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          role="tab"
          aria-selected={i === active}
          className={`h-1.5 rounded-full transition-all ${i === active ? 'w-5 bg-gold' : `w-1.5 ${inactiveClassName}`}`}
        />
      ))}
    </div>
  );
}

/**
 * Navegação padronizada de encerramento de seção: Voltar (esquerda) / Continuar (direita).
 * Omita `onBack` ou `onContinue` para mostrar só um lado — o outro mantém o espaço (lado fixo).
 */
export function SectionNav({
  onBack,
  onContinue,
  backLabel = 'Voltar',
  continueLabel = 'Continuar',
  stepLabel,
  tone = 'light',
}: {
  onBack?: () => void;
  onContinue?: () => void;
  backLabel?: string;
  continueLabel?: string;
  stepLabel?: string;
  tone?: 'light' | 'dark';
}) {
  if (!onBack && !onContinue) return null;
  return (
    <div className="relative mx-auto mt-10 max-w-xl">
      <div className="flex items-center justify-between gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="gold-frame flex items-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-semibold text-offwhite transition-all hover:bg-navy-light active:scale-[0.97]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} /> {backLabel}
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
        {onContinue ? (
          <button
            type="button"
            onClick={onContinue}
            className="gold-frame flex items-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold-deep px-5 py-3 text-sm font-semibold text-navy-deep shadow-[0_10px_24px_-10px_rgba(227,187,109,0.65)] transition-all hover:brightness-105 active:scale-[0.97]"
          >
            {continueLabel} <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
      </div>
      {stepLabel && (
        <p
          className={`mt-2 text-center text-[11px] uppercase tracking-[0.2em] ${
            tone === 'dark' ? 'text-navy-deep/45' : 'text-offwhite/40'
          }`}
        >
          {stepLabel}
        </p>
      )}
    </div>
  );
}
