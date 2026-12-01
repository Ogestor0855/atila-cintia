import { useEffect, useRef } from 'react';
import heroBg from '../assets/backgrounds/hero-garden-sunset.webp';
import { siteConfig } from '../config/site';
import { MonogramWreath, RingsDivider } from '../components/Decor';
import { useGuestName } from '../hooks/useGuestName';

export function Hero({ onNavigate }: { onNavigate: (id: string) => void }) {
  const bgRef = useRef<HTMLImageElement>(null);
  const guestName = useGuestName();

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const el = bgRef.current;
    if (reduceMotion || !hasFinePointer || !el) return;

    const handleMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.transform = `scale(1.06) translate3d(${x * -14}px, ${y * -14}px, 0)`;
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <section id="inicio" className="bg-navy-gradient relative min-h-[100svh] overflow-hidden">
      <img
        ref={bgRef}
        src={heroBg}
        alt=""
        aria-hidden="true"
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[50%_32%] will-change-transform"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-deep/60 via-navy-deep/10 to-navy-deep/90" />

      <div
        className="relative z-10 flex min-h-[100svh] flex-col items-center px-6 text-center"
        style={{
          paddingTop: 'max(1.75rem, env(safe-area-inset-top))',
          paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
        }}
      >
        <p className="hero-stage hero-stage-1 font-script text-2xl text-gold-light sm:text-3xl">
          <MonogramWreath>{siteConfig.monogram}</MonogramWreath>
        </p>

        {guestName && (
          <p className="hero-stage hero-stage-1 font-display mt-2 text-xs tracking-[0.2em] text-offwhite/75">
            Especialmente para {guestName}
          </p>
        )}

        <div className="flex flex-1 flex-col items-center justify-center">
          <h1 className="hero-stage hero-stage-2 font-script text-shimmer text-7xl leading-none sm:text-8xl">
            {siteConfig.coupleNames.groom} &amp; {siteConfig.coupleNames.bride}
          </h1>
          <p className="hero-stage hero-stage-3 font-display mt-4 text-xs tracking-[0.4em] text-offwhite/90 sm:text-sm">
            NOSSO CASAMENTO
          </p>

          <div className="hero-stage hero-stage-3 mt-6 w-full">
            <RingsDivider />
          </div>

          <p className="hero-stage hero-stage-4 font-display mt-6 max-w-xs text-lg italic leading-relaxed text-offwhite/90 sm:max-w-sm sm:text-xl">
            {siteConfig.tagline}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('historia')}
          aria-label="Ver nossa história"
          className="hero-stage hero-stage-5 mt-5 flex flex-col items-center text-gold/70 transition-transform active:scale-90"
        >
          <ChevronDown />
          <ChevronDown className="-mt-3" />
        </button>
      </div>
    </section>
  );
}

function ChevronDown({ className = '' }: { className?: string }) {
  return (
    <svg
      width="26"
      height="16"
      viewBox="0 0 26 16"
      fill="none"
      aria-hidden="true"
      className={`motion-safe:animate-bounce ${className}`}
    >
      <path d="M2 2l11 11L24 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
