import type { ReactNode } from 'react';
import { siteConfig } from '../config/site';

/** Brasão A ♡ C em marrom principal (#442416) cercado por ramos de louro em dourado envelhecido (#B58A50). */
export function MonogramLaurel() {
  return (
    <div className="inline-flex items-center justify-center gap-1.5" aria-label={siteConfig.monogram}>
      <LaurelSvg />
      <span className="font-script inline-flex items-center gap-1 text-[2.35rem] leading-none tracking-wide text-title">
        <span>A</span>
        <svg width="16" height="15" viewBox="0 0 24 22" fill="none" className="-mt-0.5 text-accent-gold" aria-hidden="true">
          <path
            d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
            stroke="currentColor"
            strokeWidth="1.7"
          />
        </svg>
        <span>C</span>
      </span>
      <LaurelSvg flip />
    </div>
  );
}

function LaurelSvg({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="30"
      height="50"
      viewBox="0 0 32 54"
      fill="none"
      aria-hidden="true"
      className="text-[#B58A50]"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M26 50C12 43 7 28 14 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />
      {[
        [13, 10, -35],
        [9, 18, -50],
        [8, 27, -65],
        [11, 36, -80],
        [17, 44, -100],
      ].map(([x, y, rot], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="4.6"
          ry="2"
          fill="currentColor"
          opacity="0.86"
          transform={`rotate(${rot} ${x} ${y})`}
        />
      ))}
      {[
        [17, 13, 30],
        [14, 22, 18],
        [14, 31, 6],
        [17, 39, -12],
      ].map(([x, y, rot], i) => (
        <ellipse
          key={`in-${i}`}
          cx={x}
          cy={y}
          rx="3.8"
          ry="1.7"
          fill="currentColor"
          opacity="0.62"
          transform={`rotate(${rot} ${x} ${y})`}
        />
      ))}
    </svg>
  );
}

/** Alianças entrelaçadas com pequeno coração no topo em dourado envelhecido (#B58A50) e marrom (#70452E). */
export function WeddingRingsCrest({ withLines = false, className = '' }: { withLines?: boolean; className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-[#70452E] ${className}`} aria-hidden="true">
      {withLines && <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#B58A50] sm:w-16" />}
      <svg width="46" height="34" viewBox="0 0 46 34" fill="none" className="shrink-0">
        <path
          d="M23 10.6S19.3 8 19.3 5.5A2.2 2.2 0 0 1 23 4.3a2.2 2.2 0 0 1 3.7 1.2c0 2.5-3.7 5.1-3.7 5.1Z"
          fill="#B58A50"
        />
        <circle cx="17.2" cy="21" r="8.6" stroke="currentColor" strokeWidth="2" />
        <circle cx="28.8" cy="21" r="8.6" stroke="currentColor" strokeWidth="2" />
      </svg>
      {withLines && <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#B58A50] sm:w-16" />}
    </div>
  );
}

/** Cabeçalho oficial reutilizável: Alianças + Átila & Cíntia + ——— NOSSO CASAMENTO ———. */
export function WeddingCoupleHeader({ className = '' }: { className?: string }) {
  return (
    <div className={`flex w-full flex-col items-center ${className}`}>
      <WeddingRingsCrest />
      <p className="font-display mt-1 text-[2.05rem] italic font-medium leading-[1.06] tracking-[0.02em] text-title min-[390px]:text-[2.35rem] sm:text-[2.8rem]">
        {siteConfig.coupleNames.groom} <span className="font-normal">&amp;</span> {siteConfig.coupleNames.bride}
      </p>
      <div className="mt-1 flex w-full max-w-[260px] items-center justify-center gap-2.5 sm:max-w-[300px]">
        <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-accent-gold" />
        <span className="font-cinzel whitespace-nowrap text-[10.5px] font-semibold tracking-[0.28em] text-subtitle min-[390px]:text-[11px] sm:text-xs">
          NOSSO CASAMENTO
        </span>
        <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-accent-gold" />
      </div>
    </div>
  );
}

/** Cabeçalho compacto: ÁTILA & CÍNTIA em marrom principal + alianças em dourado envelhecido. */
export function CoupleHeaderMark({ onHome }: { onHome?: () => void }) {
  const inner = (
    <div className="flex flex-col items-center">
      <span className="font-cinzel text-[13px] font-semibold tracking-[0.26em] text-title sm:text-sm">
        ÁTILA &amp; CÍNTIA
      </span>
      <div className="mt-1 flex items-center justify-center gap-2">
        <span className="hairline-gold w-12" />
        <InterlockingRings size={22} />
        <span className="hairline-gold w-12" />
      </div>
    </div>
  );

  if (onHome) {
    return (
      <button type="button" onClick={onHome} aria-label="Voltar ao início" className="cursor-pointer transition-opacity hover:opacity-80">
        {inner}
      </button>
    );
  }
  return inner;
}

export function InterlockingRings({ size = 24 }: { size?: number }) {
  const h = Math.round(size * 0.62);
  return (
    <svg width={size} height={h} viewBox="0 0 32 20" fill="none" aria-hidden="true" className="text-[#B58A50]">
      <circle cx="12" cy="10" r="7" stroke="currentColor" strokeWidth="1.65" />
      <circle cx="20" cy="10" r="7" stroke="currentColor" strokeWidth="1.65" />
    </svg>
  );
}

/** Divisor fino em dourado envelhecido (#B58A50) com coração centralizado. */
export function HeartFiligreeDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex w-full max-w-[260px] items-center justify-center gap-3 text-[#B58A50] ${className}`} aria-hidden="true">
      <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#B58A50]/65 to-[#B58A50]" />
      <svg width="18" height="16" viewBox="0 0 24 22" fill="none" className="shrink-0">
        <path
          d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#B58A50]/65 to-[#B58A50]" />
    </div>
  );
}

/** Traço orgânico delicado em dourado envelhecido abaixo de subtítulos. */
export function GoldSwoosh({ width = 180 }: { width?: number }) {
  return (
    <svg
      width={width}
      height="12"
      viewBox="0 0 180 12"
      fill="none"
      aria-hidden="true"
      className="mx-auto text-[#B58A50]/85"
    >
      <path d="M4 8C42 2 108 10 176 4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

/** Selo circular marrom principal (#442416) com aro dourado (#B58A50) e alianças + coração. */
export function GoldWaxSeal({ size = 62 }: { size?: number }) {
  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full border-2 border-[#FAF7F2]"
      style={{
        width: size,
        height: size,
        background: 'radial-gradient(circle at 32% 28%, #70452e 0%, #522d1c 56%, #442416 100%)',
        boxShadow:
          '0 0 0 1.5px rgba(181, 138, 80, 0.72), inset 0 2px 4px rgba(255,255,255,0.22), inset 0 -3px 7px rgba(28,14,7,0.45), 0 8px 18px -6px rgba(68,36,22,0.45)',
      }}
      aria-hidden="true"
    >
      <div
        className="flex items-center justify-center rounded-full border border-[#B58A50]/75"
        style={{
          width: size * 0.8,
          height: size * 0.8,
        }}
      >
        <svg width={size * 0.56} height={size * 0.44} viewBox="0 0 42 32" fill="none" className="text-[#FAF7F2]">
          <path
            d="M21 9.2S17.8 7 17.8 4.8A1.9 1.9 0 0 1 21 3.7a1.9 1.9 0 0 1 3.2 1.1c0 2.2-3.2 4.4-3.2 4.4Z"
            fill="#FAF7F2"
          />
          <circle cx="15.8" cy="19.5" r="7.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="26.2" cy="19.5" r="7.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </div>
    </div>
  );
}

/** Onda editorial elegante em marrom escuro (#442416), bege (#F0E7DC) e fio dourado (#B58A50). */
export function SilkWaveFooter({ doubleHeart = false }: { doubleHeart?: boolean }) {
  return (
    <div className="pointer-events-none relative mt-6 w-full overflow-hidden pt-4" aria-hidden="true">
      {doubleHeart && (
        <div className="mb-2 flex items-center justify-center gap-3">
          <span className="hairline-gold w-20" />
          <svg width="34" height="24" viewBox="0 0 38 26" fill="none" className="text-[#B58A50]">
            <path
              d="M15 23S5.5 16.8 5.5 10.4a5.2 5.2 0 0 1 9.5-2.9 5.2 5.2 0 0 1 9.5 2.9C24.5 16.8 15 23 15 23Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M23 23S13.5 16.8 13.5 10.4a5.2 5.2 0 0 1 9.5-2.9 5.2 5.2 0 0 1 9.5 2.9C32.5 16.8 23 23 23 23Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <span className="hairline-gold w-20" />
        </div>
      )}
      <svg viewBox="0 0 430 64" fill="none" preserveAspectRatio="none" className="block h-12 w-full sm:h-14">
        <path d="M0 30C95 8 170 58 285 32C350 18 395 20 430 10V64H0V30Z" fill="#F0E7DC" />
        <path d="M0 32C95 10 170 60 285 34C350 20 395 22 430 12" stroke="#B58A50" strokeWidth="1.45" opacity="0.72" />
        <path d="M0 44C115 24 190 62 305 42C365 32 400 32 430 24" stroke="#70452E" strokeWidth="0.9" opacity="0.28" />
      </svg>
    </div>
  );
}

/** Ícone geométrico do PIX em marrom café (#70452E) + palavra pix em marrom principal (#442416). */
export function PixGoldLogo() {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label="Pix">
      <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="12" y="2" width="8" height="8" rx="2.2" transform="rotate(45 16 6)" fill="#70452E" />
        <rect x="12" y="22" width="8" height="8" rx="2.2" transform="rotate(45 16 26)" fill="#70452E" />
        <rect x="2" y="12" width="8" height="8" rx="2.2" transform="rotate(45 6 16)" fill="#B58A50" />
        <rect x="22" y="12" width="8" height="8" rx="2.2" transform="rotate(45 26 16)" fill="#B58A50" />
      </svg>
      <span className="text-lg font-semibold tracking-wide text-title">pix</span>
    </span>
  );
}

/**
 * Flores brancas delicadas com folhagens marrons e ondas sutis nos cantos,
 * padronizadas com a nova identidade visual global do convite.
 */
export function CornerFloral({
  position,
  className = '',
  withWave = true,
}: {
  src?: string;
  position: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
  withWave?: boolean;
}) {
  const posClasses = {
    tl: 'left-0 top-0',
    tr: 'right-0 top-0 -scale-x-100',
    bl: 'left-0 bottom-0 -scale-y-100',
    br: 'right-0 bottom-0 -scale-x-100 -scale-y-100',
  }[position];

  const isTopRightWave = withWave && (position === 'tr' || position === 'bl' || position === 'br');

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-[2] h-28 w-28 select-none sm:h-36 sm:w-36 md:h-40 md:w-40 ${posClasses} ${className}`}
    >
      <svg
        viewBox="0 0 180 180"
        fill="none"
        className="wedding-botanical-sway h-full w-full origin-top-left"
      >
        {isTopRightWave && (
          <>
            <path d="M0 0H122C82 14 26 52 0 112V0Z" fill="#442416" opacity="0.92" />
            <path
              d="M128 0C86 16 30 56 0 120"
              stroke="#B58A50"
              strokeWidth="2.1"
              fill="none"
              opacity="0.88"
            />
          </>
        )}

        {/* Folhagens em tons quentes de marrom (#70452E / #442416) */}
        <path d="M18 148C26 106 54 62 118 22" stroke="#70452E" strokeWidth="1.5" strokeLinecap="round" opacity="0.72" />
        <ellipse cx="78" cy="24" rx="18" ry="6.2" transform="rotate(-18 78 24)" fill="#70452E" opacity="0.82" />
        <ellipse cx="104" cy="36" rx="16" ry="5.4" transform="rotate(-32 104 36)" fill="#442416" opacity="0.74" />
        <ellipse cx="122" cy="14" rx="14" ry="4.6" transform="rotate(-12 122 14)" fill="#B58A50" opacity="0.58" />
        <ellipse cx="22" cy="86" rx="18" ry="6.2" transform="rotate(74 22 86)" fill="#70452E" opacity="0.82" />
        <ellipse cx="42" cy="108" rx="16" ry="5.4" transform="rotate(52 42 108)" fill="#442416" opacity="0.74" />
        <ellipse cx="14" cy="126" rx="13" ry="4.4" transform="rotate(82 14 126)" fill="#B58A50" opacity="0.56" />

        {/* Flor branca principal com centro dourado */}
        <g transform="translate(42 42)">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-19"
              rx="10.5"
              ry="19"
              fill="#FFFFFF"
              stroke="#E8DCCE"
              strokeWidth="1"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="6" fill="#F0E7DC" />
          <circle cx="0" cy="0" r="3" fill="#B58A50" />
        </g>

        {/* Pequeno botão floral complementar */}
        <g transform="translate(88 34) scale(0.42)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-18"
              rx="10.5"
              ry="18.5"
              fill="#FFFFFF"
              stroke="#B58A50"
              strokeWidth="0.9"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="#B58A50" />
        </g>
      </svg>
    </div>
  );
}

/** Container padrão de página do convite em off-white quente e marrom principal. */
export function LuxuryPageShell({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`wedding-canvas-surface relative min-h-[100svh] w-full overflow-x-clip text-body-ink ${className}`}>
      {children}
    </div>
  );
}
