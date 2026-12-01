import { useEffect, useRef, useState } from 'react';
import { Camera, Heart, LayoutGrid, Plane, Sparkles, X, ZoomIn, type LucideIcon } from 'lucide-react';
import galleryMain from '../assets/photos/gallery-main.jpg';
import thumb1 from '../assets/photos/gallery-thumb-1.jpg';
import thumb2 from '../assets/photos/gallery-thumb-2.jpg';
import thumb3 from '../assets/photos/gallery-thumb-3.jpg';
import thumb4 from '../assets/photos/gallery-thumb-4.jpg';
import thumb5 from '../assets/photos/gallery-thumb-5.jpg';
import storyCouple from '../assets/photos/story-couple.jpg';
import rings from '../assets/photos/rings.jpg';
import galleryBg from '../assets/backgrounds/gallery-navy-bokeh.webp';
import { siteConfig } from '../config/site';
import { GoldDivider, CarouselArrow, DotIndicator, SectionNav } from '../components/Decor';
import { useToast } from '../context/ToastContext';
import { useReveal } from '../hooks/useReveal';

type GalleryTag = 'namoro' | 'ensaio' | 'viagens' | 'momentos';

const FILTERS: Array<{ id: 'todos' | GalleryTag; label: string; icon: LucideIcon }> = [
  { id: 'todos', label: 'Todos', icon: LayoutGrid },
  { id: 'namoro', label: 'Namoro', icon: Heart },
  { id: 'ensaio', label: 'Ensaio', icon: Camera },
  { id: 'viagens', label: 'Viagens', icon: Plane },
  { id: 'momentos', label: 'Momentos', icon: Sparkles },
];

const PHOTOS: Array<{ src: string; alt: string; tag: GalleryTag }> = [
  { src: thumb1, alt: 'Casal caminhando de mãos dadas ao pôr do sol', tag: 'viagens' },
  { src: thumb2, alt: 'Alianças de casamento sobre madeira', tag: 'momentos' },
  { src: thumb3, alt: 'Casal abraçado observando a paisagem', tag: 'namoro' },
  { src: thumb4, alt: 'Buquê de flores brancas e azuis', tag: 'ensaio' },
  { src: thumb5, alt: 'Casal caminhando sob luzes decorativas', tag: 'momentos' },
  { src: storyCouple, alt: 'Casal testa com testa sorrindo', tag: 'namoro' },
  { src: rings, alt: 'Detalhe das alianças de casamento', tag: 'ensaio' },
];

export function Gallery({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [filter, setFilter] = useState<'todos' | GalleryTag>('todos');
  const [active, setActive] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();
  const header = useReveal<HTMLDivElement>();

  const photos = filter === 'todos' ? PHOTOS : PHOTOS.filter((p) => p.tag === filter);

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.children[0] as HTMLElement | undefined;
    const step = card ? card.offsetWidth + 12 : 160;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
    setActive((a) => Math.min(photos.length - 1, Math.max(0, a + dir)));
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? i : Math.min(photos.length - 1, i + 1)));
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? i : Math.max(0, i - 1)));
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, photos.length]);

  return (
    <section id="galeria" className="bg-navy-gradient relative overflow-hidden px-5 py-16">
      <img
        src={galleryBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div ref={header.ref} className={`${header.className} relative mx-auto max-w-md text-center`}>
        <p className="font-display text-xs tracking-[0.3em] text-offwhite/80">
          {siteConfig.coupleNames.groom.toUpperCase()} &amp; {siteConfig.coupleNames.bride.toUpperCase()}
        </p>
        <Camera className="mx-auto mt-2 h-5 w-5 text-gold" strokeWidth={1.5} />
        <h2 className="font-script text-shimmer text-5xl">Nossa Galeria</h2>
        <p className="font-display mt-2 text-offwhite/85">
          Reviva com a gente os momentos mais especiais da nossa história até aqui.
        </p>
        <div className="mt-4">
          <GoldDivider />
        </div>
      </div>

      <div className="scrollbar-none relative mx-auto mt-6 flex max-w-lg gap-2 overflow-x-auto">
        {FILTERS.map((f) => {
          const Icon = f.icon;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id);
                setActive(0);
              }}
              className={`gold-frame flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs transition-all active:scale-95 ${
                filter === f.id ? 'bg-gradient-to-b from-gold-light to-gold-deep text-navy-deep' : 'bg-ink/40 text-offwhite/85'
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.75} /> {f.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() =>
          showToast({ title: 'Vídeo em preparação', description: 'O ensaio pré-casamento completo chega em breve.' })
        }
        className="relative mx-auto mt-6 block max-w-lg overflow-hidden rounded-2xl"
        aria-label="Assistir: Nosso Ensaio Pré-Casamento (02:48)"
      >
        <img
          src={galleryMain}
          alt="Vídeo: Nosso Ensaio Pré-Casamento — casal ao pôr do sol, 02:48"
          className="h-56 w-full object-cover sm:h-64"
        />
      </button>

      <div className="relative mx-auto mt-6 flex max-w-lg items-center gap-2">
        <CarouselArrow direction="left" onClick={() => scrollBy(-1)} disabled={active === 0} />
        <div
          ref={scrollerRef}
          className="scrollbar-none flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth"
          role="group"
          aria-label="Fotos da galeria"
        >
          {photos.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setLightboxIndex(i)}
              aria-label={`Ampliar foto: ${p.alt}`}
              className="group relative h-40 w-32 shrink-0 snap-center overflow-hidden rounded-2xl"
            >
              <img
                src={p.src}
                alt={p.alt}
                className="gold-frame h-full w-full rounded-2xl object-cover transition-transform duration-300 group-active:scale-95"
              />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity group-hover:bg-black/20 group-hover:opacity-100">
                <ZoomIn className="h-5 w-5 text-white drop-shadow" strokeWidth={1.75} />
              </span>
            </button>
          ))}
        </div>
        <CarouselArrow direction="right" onClick={() => scrollBy(1)} disabled={active >= photos.length - 1} />
      </div>

      <div className="relative mt-3">
        <DotIndicator count={Math.max(photos.length, 1)} active={Math.min(active, photos.length - 1)} />
      </div>

      <SectionNav
        onBack={() => onNavigate('presentes')}
        onContinue={() => onNavigate('rsvp')}
        stepLabel="05 · Nossa Galeria"
      />

      {lightboxIndex !== null && (
        <div
          className="lightbox-enter fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Foto ampliada"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Fechar"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-ink/70 text-offwhite"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <div className="relative flex w-full max-w-lg items-center justify-center gap-3">
            <CarouselArrow
              direction="left"
              onClick={() => setLightboxIndex((i) => (i === null ? i : Math.max(0, i - 1)))}
              disabled={lightboxIndex === 0}
            />
            <img
              key={lightboxIndex}
              src={photos[lightboxIndex].src}
              alt={photos[lightboxIndex].alt}
              className="lightbox-enter max-h-[70svh] w-full rounded-xl object-contain"
            />
            <CarouselArrow
              direction="right"
              onClick={() => setLightboxIndex((i) => (i === null ? i : Math.min(photos.length - 1, i + 1)))}
              disabled={lightboxIndex === photos.length - 1}
            />
          </div>
          <p className="mt-4 max-w-sm text-center text-sm text-offwhite/80">{photos[lightboxIndex].alt}</p>
          <p className="mt-1 text-xs text-offwhite/50">
            {lightboxIndex + 1} de {photos.length}
          </p>
        </div>
      )}
    </section>
  );
}
