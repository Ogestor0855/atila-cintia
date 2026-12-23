import { useEffect, useId, useRef, useState } from 'react';
import { resolveSectionNavTarget, type SectionId } from '../utils/sectionFlow';

export interface SectionNavArrowProps {
  /** ID da seção atual para resolver automaticamente a próxima seção. */
  currentSectionId: SectionId;
  /** Callback de navegação do site (recebe o ID da seção destino). */
  onNavigate: (id: string) => void;
  /** Exibe legenda sutil com o nome da próxima seção (falso no Hero para preservar a arte original). */
  showCaption?: boolean;
  /** Sobrescreve o tempo de reação luminosa ao toque antes de navegar (ms). */
  transitionDelayMs?: number;
  /** Callback opcional executado imediatamente ao tocar na seta. */
  onBeforeNavigate?: () => void;
  /** Classes utilitárias opcionais para margem e posicionamento. */
  className?: string;
}

/**
 * Seta editorial em marrom café e bege champagne padronizada em todas as seções.
 */
export function SectionNavArrow({
  currentSectionId,
  onNavigate,
  showCaption = true,
  transitionDelayMs = 220,
  onBeforeNavigate,
  className = '',
}: SectionNavArrowProps) {
  const chevronGradId = useId();
  const [activating, setActivating] = useState(false);
  const navTimerRef = useRef<number | null>(null);

  const { targetId, targetLabel, direction } = resolveSectionNavTarget(currentSectionId);
  const isUp = direction === 'up';

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    if (activating) return;
    setActivating(true);
    onBeforeNavigate?.();
    navTimerRef.current = window.setTimeout(() => {
      navTimerRef.current = null;
      onNavigate(targetId);
    }, transitionDelayMs);
  };

  const ariaLabel = isUp
    ? 'Voltar ao início do site'
    : `Continuar para a próxima seção: ${targetLabel}`;

  const chevronVisual = (
    <span className="relative flex h-13 w-18 items-center justify-center">
      {/* Subtle warm champagne halo */}
      <span
        aria-hidden="true"
        className="hero-chevron-aura section-nav-aura pointer-events-none absolute inset-1 rounded-full transition-all duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(240, 231, 220, 0.72) 0%, rgba(181, 138, 80, 0.22) 55%, transparent 76%)',
        }}
      />

      {/* Tap reaction ring */}
      {activating && (
        <span
          aria-hidden="true"
          className="hero-chevron-tap-flare pointer-events-none absolute inset-1 rounded-full border border-brown-light"
          style={{
            boxShadow: '0 0 18px rgba(177, 138, 104, 0.45)',
          }}
        />
      )}

      {/* Refined Coffee-Brown Double Chevron */}
      <span
        className={`${
          isUp ? 'hero-chevron-float-up' : 'hero-chevron-float'
        } relative flex items-center justify-center transition-transform duration-200 ${
          isUp ? 'group-hover:-translate-y-1' : 'group-hover:translate-y-1'
        } ${activating ? (isUp ? '-translate-y-1.5 scale-110' : 'translate-y-1.5 scale-110') : ''}`}
      >
        <svg
          width="34"
          height="30"
          viewBox="0 0 36 32"
          fill="none"
          aria-hidden="true"
          className={`transition-transform duration-300 ${isUp ? 'rotate-180' : ''}`}
        >
          <defs>
            <linearGradient id={chevronGradId} x1="6" y1="4" x2="30" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#70452E" />
              <stop offset="100%" stopColor="#442416" />
            </linearGradient>
          </defs>
          <path
            d="M7 6L18 16.5L29 6"
            stroke={`url(#${chevronGradId})`}
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 15.5L18 24.5L27 15.5"
            stroke={`url(#${chevronGradId})`}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
        </svg>

        <svg
          width="34"
          height="30"
          viewBox="0 0 36 32"
          fill="none"
          aria-hidden="true"
          className={`hero-chevron-sheen pointer-events-none absolute inset-0 ${isUp ? 'rotate-180' : ''}`}
        >
          <path
            d="M7 6L18 16.5L29 6"
            stroke="#B58A50"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 15.5L18 24.5L27 15.5"
            stroke="#B58A50"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </span>
  );

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        data-section-nav-arrow={currentSectionId}
        data-target-section={targetId}
        data-direction={direction}
        className="group relative inline-flex cursor-pointer flex-col items-center justify-center rounded-full px-3 py-1 transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brown-medium focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite active:scale-95"
      >
        {showCaption && !isUp && (
          <span className="font-cinzel -mb-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-subtitle transition-colors duration-200 group-hover:text-title">
            {targetLabel}
          </span>
        )}

        {chevronVisual}

        {showCaption && isUp && (
          <span className="font-cinzel -mt-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-subtitle transition-colors duration-200 group-hover:text-title">
            {targetLabel}
          </span>
        )}
      </button>
    </div>
  );
}
