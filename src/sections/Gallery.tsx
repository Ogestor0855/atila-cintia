import { useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  X,
} from 'lucide-react';
import gallerySectionBg from '../assets/section-bgs/section-bg-04-gallery.webp';
import carousel01 from '../assets/gallery/carousel-01.webp';
import carousel02 from '../assets/gallery/carousel-02.webp';
import carousel03 from '../assets/gallery/carousel-03.webp';
import carousel04 from '../assets/gallery/carousel-04.webp';
import carousel05 from '../assets/gallery/carousel-05.webp';
import carousel06 from '../assets/gallery/carousel-06.webp';
import carousel07 from '../assets/gallery/carousel-07.webp';
import carousel08 from '../assets/gallery/carousel-08.webp';
import carousel09 from '../assets/gallery/carousel-09.webp';
import { FilmstripShowcase } from '../components/gallery/FilmstripShowcase';
import { CornerFloral, HeartFiligreeDivider, WeddingCoupleHeader } from '../components/LuxuryOrnaments';
import { SectionNavArrow } from '../components/SectionNavArrow';
import { SectionPhotoBackdrop } from '../components/SectionPhotoBackdrop';
import { useReveal } from '../hooks/useReveal';

interface GalleryPhotoItem {
  src: string;
  alt: string;
  objectPosition?: string;
}

/** Ramo de louro minimalista em dourado envelhecido (#B58A50) emoldurando o título "Nossa Galeria". */
function GoldenLaurelSprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="28"
      height="42"
      viewBox="0 0 28 42"
      fill="none"
      aria-hidden="true"
      className="h-7 w-5 shrink-0 text-accent-gold sm:h-9 sm:w-6"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M22 39C11 33 7 21 12 4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.9" />
      {[
        [11, 8, -32],
        [8, 15, -48],
        [8, 22, -62],
        [10, 29, -76],
        [15, 35, -94],
        [15, 11, 28],
        [13, 18, 16],
        [13, 25, 4],
        [16, 31, -12],
      ].map(([cx, cy, rot], idx) => (
        <ellipse
          key={idx}
          cx={cx}
          cy={cy}
          rx="4.2"
          ry="1.75"
          fill="currentColor"
          opacity={idx < 5 ? 0.9 : 0.65}
          transform={`rotate(${rot} ${cx} ${cy})`}
        />
      ))}
    </svg>
  );
}

/** Moldura perimetral discreta em bege champagne. */
function GalleryEditorialFrame() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-[10px] z-[4] rounded-[20px] border border-beige-champagne/80 sm:inset-[16px] sm:rounded-[26px]"
    />
  );
}

// Todas as fotografias reais do ensaio enviadas pelo casal para o primeiro carrossel da galeria
const PHOTOS: GalleryPhotoItem[] = [
  {
    src: carousel01,
    alt: 'Átila e Cíntia sorrindo abraçados nas dunas ao pôr do sol',
    objectPosition: 'object-[50%_20%]',
  },
  {
    src: carousel02,
    alt: 'Átila e Cíntia caminhando de mãos dadas junto às falésias',
    objectPosition: 'object-[50%_24%]',
  },
  {
    src: carousel03,
    alt: 'Átila e Cíntia andando de mãos dadas em direção às falésias',
    objectPosition: 'object-[50%_38%]',
  },
  {
    src: carousel04,
    alt: 'Caminhando de mãos dadas à beira-mar deixando pegadas na areia',
    objectPosition: 'object-[50%_48%]',
  },
  {
    src: carousel05,
    alt: 'Abraço carinhoso nas dunas ao pôr do sol com a aliança em destaque',
    objectPosition: 'object-[50%_22%]',
  },
  {
    src: carousel06,
    alt: 'Átila e Cíntia abraçados nas falésias com vista para o mar',
    objectPosition: 'object-[48%_50%]',
  },
  {
    src: carousel09,
    alt: 'Momento espontâneo dançando de mãos dadas na beira-mar diante das falésias',
    objectPosition: 'object-[78%_58%]',
  },
  {
    src: carousel07,
    alt: 'Momento espontâneo correndo de mãos dadas na praia ao lado das falésias',
    objectPosition: 'object-center',
  },
  {
    src: carousel08,
    alt: 'Dançando de mãos dadas na beira-mar sob o sol',
    objectPosition: 'object-[50%_36%]',
  },
];

export function Gallery({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedPhotos, setLikedPhotos] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxTouchStartX = useRef<number | null>(null);
  const carouselTouchStartX = useRef<number | null>(null);
  const filmstripReveal = useReveal<HTMLDivElement>(0.1);

  const photos = PHOTOS;
  const safeActive = photos.length > 0 ? activeIndex % photos.length : 0;

  const isLightboxOpen = lightboxIndex !== null;
  const photosLength = photos.length;
  useEffect(() => {
    if (!isLightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : Math.min(photosLength - 1, i + 1)));
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)));
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isLightboxOpen, photosLength]);

  const handlePrev = () => {
    if (photos.length <= 1) return;
    setActiveIndex((i) => (i - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    if (photos.length <= 1) return;
    setActiveIndex((i) => (i + 1) % photos.length);
  };

  const handleCarouselTouchStart = (e: TouchEvent) => {
    carouselTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleCarouselTouchEnd = (e: TouchEvent) => {
    if (carouselTouchStartX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? carouselTouchStartX.current) - carouselTouchStartX.current;
    if (delta < -38) handleNext();
    else if (delta > 38) handlePrev();
    carouselTouchStartX.current = null;
  };

  const handleLightboxTouchStart = (e: TouchEvent) => {
    lightboxTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleLightboxTouchEnd = (e: TouchEvent) => {
    if (lightboxTouchStartX.current === null || lightboxIndex === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? lightboxTouchStartX.current) - lightboxTouchStartX.current;
    if (delta < -45) {
      setLightboxIndex((i) => (i === null ? null : Math.min(photos.length - 1, i + 1)));
    } else if (delta > 45) {
      setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)));
    }
    lightboxTouchStartX.current = null;
  };

  const toggleLike = (src: string) => {
    setLikedPhotos((prev) => (prev.includes(src) ? prev.filter((s) => s !== src) : [...prev, src]));
  };

  const getIndexAtOffset = (offset: number) => {
    if (photos.length === 0) return 0;
    return (safeActive + offset + photos.length * 4) % photos.length;
  };

  const fanOffsets =
    photos.length >= 5
      ? [-2, -1, 0, 1, 2]
      : photos.length >= 3
        ? [-1, 0, 1]
        : photos.length === 2
          ? [0, 1]
          : [0];

  return (
    <section
      id="galeria"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-offwhite text-brown-deep"
    >
      {/* Subtle Photographic Editorial Backdrop */}
      <SectionPhotoBackdrop
        src={gallerySectionBg}
        positionClass="bg-center"
        variant="balanced"
        surface="offwhite"
      />

      {/* Moldura editorial fina em bege champagne */}
      <GalleryEditorialFrame />

      {/* Ornamentos botânicos minimalistas nos quatro cantos */}
      <CornerFloral position="tl" />
      <CornerFloral position="tr" />
      <CornerFloral position="bl" />
      <CornerFloral position="br" />

      {/* ===== CONTEÚDO SUPERIOR: Cabeçalho e Carrossel Polaroid ===== */}
      <div
        className="relative z-10 mx-auto w-full max-w-[920px] px-4 text-center sm:px-6"
        style={{
          paddingTop: 'max(1.85rem, calc(env(safe-area-inset-top) + 1rem))',
        }}
      >
        <header className="ios-page-enter mx-auto flex max-w-[540px] flex-col items-center px-6 sm:px-8">
          <WeddingCoupleHeader />

          <Camera
            className="mt-2.5 h-6 w-6 text-icon-wood sm:h-7 sm:w-7"
            strokeWidth={1.55}
            aria-hidden="true"
          />

          <h1 className="mt-0.5 flex items-center justify-center gap-1.5 sm:gap-2.5">
            <GoldenLaurelSprig />
            <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap sm:gap-2.5">
              <span className="font-display text-[2.4rem] font-semibold leading-none tracking-[0.02em] text-title min-[390px]:text-[2.8rem] sm:text-[3.7rem]">
                Nossa
              </span>
              <span className="font-script px-1 text-[3.1rem] font-normal leading-[1.05] text-title min-[390px]:text-[3.6rem] sm:text-[4.8rem]">
                Galeria
              </span>
            </span>
            <GoldenLaurelSprig flip />
          </h1>

          <p className="font-display mx-auto mt-1.5 max-w-[330px] text-[1.08rem] italic font-medium leading-[1.4] text-desc-ink min-[390px]:text-[1.16rem] sm:max-w-[460px] sm:text-[1.28rem]">
            Reviva com a gente os momentos mais especiais da nossa história.
          </p>

          <HeartFiligreeDivider className="mt-2.5" />
        </header>

        {/* CARROSSEL PRINCIPAL EM LEQUE DE POLAROIDS EM BRANCO E BEGE */}
        <div
          className="relative mt-6 sm:mt-8"
          onTouchStart={handleCarouselTouchStart}
          onTouchEnd={handleCarouselTouchEnd}
        >
          <div className="relative mx-auto flex h-[238px] w-full max-w-[820px] items-center justify-center min-[390px]:h-[260px] sm:h-[328px] md:h-[360px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl sm:w-[74%]"
              style={{
                background:
                  'radial-gradient(ellipse, rgba(229, 213, 193, 0.55) 0%, rgba(240, 233, 223, 0.25) 55%, transparent 80%)',
              }}
            />

            {fanOffsets.map((offset) => {
              const idx = getIndexAtOffset(offset);
              const photo = photos[idx];
              if (!photo) return null;

              const isCenter = offset === 0;
              const isInner = Math.abs(offset) === 1;
              const isLiked = likedPhotos.includes(photo.src);

              const zIndex = isCenter ? 30 : isInner ? 20 : 10;
              const translateX =
                offset === 0
                  ? '0%'
                  : offset === -1
                    ? '-72%'
                    : offset === 1
                      ? '72%'
                      : offset === -2
                        ? '-134%'
                        : '134%';
              const translateY = isCenter ? '0px' : isInner ? '10px' : '22px';
              const scale = isCenter ? 1 : isInner ? 0.86 : 0.74;
              const rotate =
                offset === 0
                  ? '0deg'
                  : offset === -1
                    ? '-5.5deg'
                    : offset === 1
                      ? '5.5deg'
                      : offset === -2
                        ? '-9.5deg'
                        : '9.5deg';

              return (
                <div
                  key={`${offset}-${photo.src}`}
                  className="absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    zIndex,
                    transform: `translate3d(${translateX}, ${translateY}, 0) scale(${scale}) rotate(${rotate})`,
                  }}
                >
                  {/* Folha bege clara empilhada atrás da Polaroid central */}
                  {isCenter && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-0.5 -top-2 bottom-2 -z-10 rotate-[2.6deg] rounded-[4px] border border-beige-champagne bg-beige-light shadow-md"
                    />
                  )}

                  {/* Moldura Polaroid em branco puro com borda bege champagne */}
                  <div
                    className={`relative flex flex-col rounded-[4px] p-[7px] pb-[28px] transition-shadow sm:p-[10px] sm:pb-[38px] ${
                      isCenter
                        ? 'gallery-polaroid-frame w-[186px] min-[390px]:w-[206px] sm:w-[254px] md:w-[274px]'
                        : 'gallery-polaroid-side w-[176px] opacity-95 min-[390px]:w-[194px] sm:w-[240px] md:w-[258px]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => (isCenter ? setLightboxIndex(idx) : setActiveIndex(idx))}
                      aria-label={isCenter ? `Ampliar foto: ${photo.alt}` : `Centralizar foto: ${photo.alt}`}
                      className="group relative block aspect-[1/0.96] w-full cursor-pointer overflow-hidden bg-beige-light focus:outline-none focus-visible:ring-2 focus-visible:ring-brown-medium"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading={isCenter || isInner ? 'eager' : 'lazy'}
                        draggable={false}
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                          photo.objectPosition ?? 'object-center'
                        }`}
                      />
                    </button>

                    {/* Botão discreto de curtir na foto central */}
                    {isCenter && (
                      <button
                        type="button"
                        onClick={() => toggleLike(photo.src)}
                        aria-pressed={isLiked}
                        aria-label={isLiked ? 'Descurtir foto' : 'Curtir foto'}
                        className="absolute right-3 top-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-pure-white/85 text-brown-coffee shadow-sm backdrop-blur-sm transition-transform hover:bg-pure-white active:scale-90 sm:right-4 sm:top-4 sm:h-8 sm:w-8"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isLiked ? 'heart-pop fill-brown-coffee text-brown-coffee' : ''}`}
                          strokeWidth={1.8}
                        />
                      </button>
                    )}

                    {/* Assinatura ornamental marrom médio na base da Polaroid central */}
                    {isCenter && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-[7px] flex items-center justify-center gap-2 px-6 sm:bottom-[10px]"
                      >
                        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-beige-champagne to-brown-light" />
                        <svg width="14" height="13" viewBox="0 0 24 22" fill="none" className="shrink-0 text-brown-medium">
                          <path
                            d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
                            stroke="currentColor"
                            strokeWidth="1.65"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-beige-champagne to-brown-light" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controles circulares editoriais (< · ● ○ ○ ○ · >) */}
          <div className="mt-4 flex items-center justify-center gap-4 sm:mt-5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto anterior"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-beige-champagne bg-pure-white text-brown-coffee shadow-sm transition-all hover:border-brown-light hover:bg-beige-light active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              {photos.map((p, idx) => {
                const active = idx === safeActive;
                return (
                  <button
                    key={p.src}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    aria-current={active ? 'true' : undefined}
                    className={`cursor-pointer rounded-full transition-all ${
                      active
                        ? 'h-2.5 w-2.5 bg-brown-coffee'
                        : 'h-2.5 w-2.5 border border-brown-light/80 bg-transparent hover:border-brown-coffee'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Próxima foto"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-beige-champagne bg-pure-white text-brown-coffee shadow-sm transition-all hover:border-brown-light hover:bg-beige-light active:scale-95"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* ===== FAIXA INFERIOR: NOVA PELÍCULA FOTOGRÁFICA ORIGINAL ===== */}
      <div
        ref={filmstripReveal.ref}
        className={`${filmstripReveal.className} relative z-10 mt-5 w-full sm:mt-7`}
      >
        <FilmstripShowcase />
      </div>

      {/* Seta editorial para seguir ao Grande Dia */}
      <div
        className="relative z-20 mx-auto mt-3"
        style={{
          paddingBottom: 'max(1.4rem, calc(env(safe-area-inset-bottom) + 0.9rem))',
        }}
      >
        <SectionNavArrow currentSectionId="galeria" onNavigate={onNavigate} />
      </div>

      {/* Lightbox Fullscreen com Swipe e Teclado (preservado integralmente) */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div
          className="ios-fade-enter fixed inset-0 z-50 flex flex-col bg-brown-deep/94 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label="Foto ampliada"
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
          }}
        >
          <div className="flex items-center justify-between px-4 pb-3">
            <span className="rounded-full border border-beige-champagne/40 bg-brown-coffee/90 px-3 py-1 text-xs font-semibold tabular-nums text-pure-white">
              {lightboxIndex + 1} de {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Fechar galeria"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-beige-champagne/50 bg-pure-white/95 text-brown-coffee transition-colors hover:bg-pure-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-4"
            onTouchStart={handleLightboxTouchStart}
            onTouchEnd={handleLightboxTouchEnd}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)))}
              disabled={lightboxIndex === 0}
              aria-label="Foto anterior"
              className="absolute left-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-beige-champagne/50 bg-pure-white/95 text-brown-coffee disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <img
              key={lightboxIndex}
              src={photos[lightboxIndex].src}
              alt={photos[lightboxIndex].alt}
              className="ios-fade-enter max-h-[64svh] w-auto max-w-full rounded-2xl border border-beige-champagne/60 object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightboxIndex((i) => (i === null ? null : Math.min(photos.length - 1, i + 1)))}
              disabled={lightboxIndex === photos.length - 1}
              aria-label="Próxima foto"
              className="absolute right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-beige-champagne/50 bg-pure-white/95 text-brown-coffee disabled:opacity-30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="px-4 pt-3 text-center">
            <p className="font-display mx-auto max-w-md text-base text-pure-white/95">{photos[lightboxIndex].alt}</p>
            <div className="scrollbar-none mt-3 flex justify-center gap-2 overflow-x-auto pb-1">
              {photos.map((p, idx) => (
                <button
                  key={`${p.src}-thumb`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                  className={`h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                    idx === lightboxIndex
                      ? 'scale-105 border-beige-champagne opacity-100'
                      : 'border-transparent opacity-45 hover:opacity-80'
                  }`}
                >
                  <img src={p.src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
