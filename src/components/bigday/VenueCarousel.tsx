import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import loungeFachada from '../../assets/bigday/lounge-realizart.webp';
import venue01 from '../../assets/venue/venue-01-passarela-caramanchon.webp';
import venue02 from '../../assets/venue/venue-02-estrutura-madeira-mar.webp';
import venue03 from '../../assets/venue/venue-03-noite-mesas-gramado.webp';
import venue04 from '../../assets/venue/venue-04-cerimonia-ar-livre.webp';
import venue05 from '../../assets/venue/venue-05-cenario-bolo-jardim.webp';
import venue06 from '../../assets/venue/venue-06-portal-madeira.webp';
import venue07 from '../../assets/venue/venue-07-caminho-cerimonia.webp';
import venue08 from '../../assets/venue/venue-08-palco-bolo-mar.webp';
import venue09 from '../../assets/venue/venue-09-gramado-arvore-branca.webp';
import venue10 from '../../assets/venue/venue-10-entrada-cadeiras-gramado.webp';

export interface VenueSlide {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly objectPosition?: string;
}

const VENUE_SLIDES: readonly VenueSlide[] = [
  {
    id: 'fachada',
    src: loungeFachada,
    alt: 'Fachada principal do Lounge Realizart em Fortaleza',
    objectPosition: 'object-center',
  },
  {
    id: 'passarela-caramanchon',
    src: venue01,
    alt: 'Passarela da cerimônia com caramanchão florido de frente para o mar no Lounge Realizart',
    objectPosition: 'object-center',
  },
  {
    id: 'estrutura-madeira-mar',
    src: venue02,
    alt: 'Estrutura em madeira rústica à beira-mar no Lounge Realizart',
    objectPosition: 'object-center',
  },
  {
    id: 'cerimonia-ar-livre',
    src: venue04,
    alt: 'Cerimônia ao ar livre no gramado com vista para o mar',
    objectPosition: 'object-center',
  },
  {
    id: 'caminho-cerimonia',
    src: venue07,
    alt: 'Caminho florido da cerimônia cercado por coqueiros e vista para o mar',
    objectPosition: 'object-[50%_58%]',
  },
  {
    id: 'portal-madeira',
    src: venue06,
    alt: 'Portal de madeira com arranjos florais na entrada do gramado',
    objectPosition: 'object-[50%_42%]',
  },
  {
    id: 'palco-bolo-mar',
    src: venue08,
    alt: 'Cenário da mesa do bolo em frente ao mar no Lounge Realizart',
    objectPosition: 'object-center',
  },
  {
    id: 'cenario-bolo-jardim',
    src: venue05,
    alt: 'Decoração floral do cenário do bolo no jardim',
    objectPosition: 'object-center',
  },
  {
    id: 'gramado-arvore-branca',
    src: venue09,
    alt: 'Espaço do gramado com árvore iluminada e decoração de casamento',
    objectPosition: 'object-center',
  },
  {
    id: 'entrada-cadeiras-gramado',
    src: venue10,
    alt: 'Entrada e área de cadeiras no gramado do Lounge Realizart',
    objectPosition: 'object-center',
  },
  {
    id: 'noite-mesas-gramado',
    src: venue03,
    alt: 'Recepção noturna iluminada com mesas no gramado do Lounge Realizart',
    objectPosition: 'object-center',
  },
];

const AUTOPLAY_INTERVAL_MS = 4800;
const RESUME_AFTER_INTERACTION_MS = 10000;

/** Calcula o menor deslocamento circular entre `index` e `active` no intervalo [-floor(n/2), +floor(n/2)]. */
function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function VenueCarousel() {
  const total = VENUE_SLIDES.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isHorizontalSwipe = useRef<boolean | null>(null);
  const resumeTimerRef = useRef<number | null>(null);

  const pauseTemporarily = useCallback(() => {
    setIsPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
      resumeTimerRef.current = null;
    }, RESUME_AFTER_INTERACTION_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const goPrev = useCallback(
    (userInitiated = true) => {
      if (userInitiated) pauseTemporarily();
      setActiveIndex((prev) => (prev - 1 + total) % total);
    },
    [pauseTemporarily, total],
  );

  const goNext = useCallback(
    (userInitiated = true) => {
      if (userInitiated) pauseTemporarily();
      setActiveIndex((prev) => (prev + 1) % total);
    },
    [pauseTemporarily, total],
  );

  const goTo = useCallback(
    (index: number) => {
      pauseTemporarily();
      setActiveIndex(((index % total) + total) % total);
    },
    [pauseTemporarily, total],
  );

  // Reprodução automática suave, pausada em interação/hover e desativada se prefers-reduced-motion
  useEffect(() => {
    if (isPaused || isHovered || isDragging) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [isPaused, isHovered, isDragging, total]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
    isHorizontalSwipe.current = null;
    setIsDragging(true);
    pauseTemporarily();
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch || touchStartX.current === null || touchStartY.current === null) return;
    const dx = touch.clientX - touchStartX.current;
    const dy = touch.clientY - touchStartY.current;

    if (isHorizontalSwipe.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      isHorizontalSwipe.current = Math.abs(dx) > Math.abs(dy);
    }

    if (isHorizontalSwipe.current) {
      const clamped = Math.max(-110, Math.min(110, dx));
      setDragOffsetPx(clamped);
    }
  };

  const handleTouchEnd = () => {
    if (isHorizontalSwipe.current) {
      if (dragOffsetPx <= -42) {
        goNext(true);
      } else if (dragOffsetPx >= 42) {
        goPrev(true);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    isHorizontalSwipe.current = null;
    setDragOffsetPx(0);
    setIsDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev(true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext(true);
    }
  };

  const currentSlide = VENUE_SLIDES[activeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carrossel"
      aria-label="Galeria cinematográfica do Lounge Realizart"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      className="relative w-full select-none focus:outline-none"
    >
      {/* Palco cinematográfico com profundidade, escala e desfoque progressivo nas laterais */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="relative mx-auto flex h-[222px] w-full items-center justify-center overflow-hidden py-3 min-[390px]:h-[246px] sm:h-[330px] md:h-[385px] lg:h-[420px]"
      >
        {VENUE_SLIDES.map((slide, idx) => {
          const offset = getCircularOffset(idx, activeIndex, total);
          const abs = Math.abs(offset);
          const isVisible = abs <= 2;

          if (!isVisible) return null;

          const isCenter = offset === 0;
          const isAdjacent = abs === 1;

          // Posicionamento fluido com deslocamento responsivo + resposta ao arraste no toque
          const baseShiftPct = offset === 0 ? 0 : offset === -1 ? -66 : offset === 1 ? 66 : offset < 0 ? -122 : 122;
          const scale = isCenter ? 1 : isAdjacent ? 0.84 : 0.72;
          const opacity = isCenter ? 1 : isAdjacent ? 0.74 : 0;
          const blurPx = isCenter ? 0 : isAdjacent ? 3.5 : 7;
          const zIndex = isCenter ? 30 : isAdjacent ? 20 : 10;

          return (
            <div
              key={slide.id}
              data-venue-slide={slide.id}
              data-slide-offset={offset}
              aria-hidden={!isCenter}
              onClick={isAdjacent ? () => goTo(idx) : undefined}
              className={`venue-carousel-slide absolute aspect-[16/10] w-[78%] max-w-[600px] overflow-hidden rounded-[18px] bg-[#EFE8DD] sm:w-[68%] sm:rounded-[22px] md:w-[64%] ${
                isCenter
                  ? 'border-[1.8px] border-accent-gold shadow-[0_20px_38px_-14px_rgba(56,37,31,0.34),0_4px_12px_-4px_rgba(164,123,69,0.22)]'
                  : 'cursor-pointer border border-accent-gold/55 shadow-[0_14px_28px_-16px_rgba(56,37,31,0.26)]'
              }`}
              style={{
                zIndex,
                opacity,
                filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                transform: `translate3d(calc(${baseShiftPct}% + ${isDragging ? dragOffsetPx : 0}px), 0, 0) scale(${scale})`,
                transition: isDragging
                  ? 'none'
                  : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 580ms ease, filter 620ms ease, box-shadow 520ms ease',
                pointerEvents: isCenter || isAdjacent ? 'auto' : 'none',
              }}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                loading="eager"
                fetchPriority={isCenter ? 'high' : 'auto'}
                decoding="sync"
                draggable={false}
                className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
                  slide.objectPosition ?? 'object-center'
                } ${isCenter ? 'scale-[1.01]' : 'scale-100'}`}
              />
              {/* Véu sutil nas fotos laterais para destacar ainda mais a nitidez da foto central */}
              {!isCenter && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#F5F1E9]/22 transition-opacity duration-500"
                />
              )}
            </div>
          );
        })}

        {/* Suavização elegante nas extremidades laterais no desktop para integrar ao fundo branco-gelo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[35] hidden w-16 sm:block md:w-24"
          style={{ background: 'linear-gradient(90deg, #FAF7F2 0%, rgba(250, 247, 242, 0) 100%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-[35] hidden w-16 sm:block md:w-24"
          style={{ background: 'linear-gradient(270deg, #FAF7F2 0%, rgba(250, 247, 242, 0) 100%)' }}
        />

        {/* Setas laterais elegantes de navegação */}
        <button
          type="button"
          onClick={() => goPrev(true)}
          aria-label="Foto anterior do Lounge Realizart"
          className="absolute left-2 top-1/2 z-40 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-accent-gold/70 bg-[#FAF7F2]/92 text-title shadow-[0_8px_20px_-8px_rgba(56,37,31,0.38)] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-accent-gold hover:bg-[#FFFFFF] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-title sm:left-4 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => goNext(true)}
          aria-label="Próxima foto do Lounge Realizart"
          className="absolute right-2 top-1/2 z-40 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-accent-gold/70 bg-[#FAF7F2]/92 text-title shadow-[0_8px_20px_-8px_rgba(56,37,31,0.38)] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-accent-gold hover:bg-[#FFFFFF] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-title sm:right-4 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Indicadores de posição abaixo do carrossel */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5 sm:mt-3 sm:gap-2">
        {VENUE_SLIDES.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Ver foto ${idx + 1} de ${total}: ${slide.alt}`}
              aria-current={active ? 'true' : undefined}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-title focus-visible:ring-offset-1 focus-visible:ring-offset-offwhite ${
                active
                  ? 'w-6 bg-title shadow-xs'
                  : 'w-2 bg-accent-gold/45 hover:bg-icon-wood/80'
              }`}
            />
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Foto {activeIndex + 1} de {total}: {currentSlide.alt}
      </p>
    </div>
  );
}
