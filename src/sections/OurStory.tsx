import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Mail,
  PenLine,
  Heart,
  Leaf,
  Gem,
  Church,
  X,
  type LucideIcon,
} from 'lucide-react';
import heroCouple from '../assets/photos/hero-couple.jpg';
import storyCouple from '../assets/photos/story-couple.jpg';
import rsvpCouple from '../assets/photos/rsvp-couple.jpg';
import ringsPhoto from '../assets/photos/rings.jpg';
import thumb1 from '../assets/photos/gallery-thumb-1.jpg';
import thumb3 from '../assets/photos/gallery-thumb-3.jpg';
import thumb4 from '../assets/photos/gallery-thumb-4.jpg';
import thumb5 from '../assets/photos/gallery-thumb-5.jpg';
import storyPolaroid from '../assets/photos/story-polaroid.jpg';
import storyBg from '../assets/backgrounds/story-silk-navy.webp';
import bookCoverClosed from '../assets/book/book-cover-closed.webp';
import { siteConfig } from '../config/site';
import { GoldDivider, DotIndicator, SectionNav } from '../components/Decor';
import { useReveal } from '../hooks/useReveal';

interface Chapter {
  year: string;
  title: string;
  caption: string;
  icon: LucideIcon;
}

const CHAPTERS: Chapter[] = [
  {
    year: '2019',
    title: 'Nosso primeiro encontro',
    caption: 'Um café, uma conversa que não quis terminar, e a sensação estranha de já conhecer aquela pessoa.',
    icon: Heart,
  },
  {
    year: '2021',
    title: 'Começamos nossa história',
    caption:
      'Aqui, a amizade se transformou em algo ainda maior. Descobrimos que juntos, a vida fazia muito mais sentido.',
    icon: Leaf,
  },
  {
    year: '2024',
    title: 'O pedido de casamento',
    caption: 'De joelhos, sem roteiro, só a certeza de que queríamos escrever todos os próximos capítulos juntos.',
    icon: Gem,
  },
  {
    year: '2026',
    title: 'O grande dia!',
    caption: 'Agora é hora de celebrar diante de Deus, da família e dos amigos o início da nossa nova jornada.',
    icon: Church,
  },
];

const REEL_FRAMES: Array<{ src: string; alt: string }> = [
  { src: heroCouple, alt: 'Átila e Cíntia testa com testa, ao pôr do sol' },
  { src: thumb1, alt: 'Casal caminhando de mãos dadas ao pôr do sol' },
  { src: ringsPhoto, alt: 'Detalhe das alianças de casamento' },
  { src: thumb3, alt: 'Casal abraçado observando a paisagem' },
  { src: storyCouple, alt: 'Casal sorrindo, testa com testa' },
  { src: thumb4, alt: 'Buquê de flores brancas e azuis' },
  { src: rsvpCouple, alt: 'Casal em momento romântico' },
  { src: thumb5, alt: 'Casal caminhando sob luzes decorativas' },
];

const BACK_PETALS = [
  { left: '12%', color: 'var(--color-gold-light)', delay: '0s' },
  { left: '45%', color: 'var(--color-babyblue)', delay: '2.4s' },
  { left: '78%', color: 'var(--color-gold-light)', delay: '4.8s' },
];
const FRONT_PETALS = [
  { right: '18%', color: 'var(--color-rose)', delay: '1.2s' },
  { right: '55%', color: 'var(--color-rose)', delay: '3.6s' },
];

/** Rolo de filme real: quadros com fotos do casal passando em loop contínuo (CSS puro). */
function FilmReel() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [featured, setFeatured] = useState<number | null>(null);

  const loopFrames = [...REEL_FRAMES, ...REEL_FRAMES];

  // Curva/inclinação respondendo muito sutilmente ao cursor (só desktop com ponteiro fino).
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const el = maskRef.current;
    if (reduceMotion || !hasFinePointer || !el) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1000px) rotate(-2deg) rotateX(${3 - y * 4}deg) rotateY(${x * 4}deg)`;
    };
    const handleLeave = () => {
      el.style.transform = 'perspective(1000px) rotate(-2deg) rotateX(3deg) rotateY(0deg)';
    };
    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);
    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  // A fita "entra" da esquerda conforme a seção aparece no scroll (sem travar o scroll normal).
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = maskRef.current;
    if (!el) return;
    if (reduceMotion) {
      el.style.clipPath = 'inset(0 0 0 0 round 1rem)';
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect) return;
      const vh = window.innerHeight;
      const start = vh * 0.95;
      const end = vh * 0.45;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      el.style.clipPath = `inset(0 ${(1 - progress) * 100}% 0 0 round 1rem)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const openFeatured = (i: number) => {
    setFeatured(i % REEL_FRAMES.length);
    setPaused(true);
  };
  const closeFeatured = () => {
    setFeatured(null);
    setPaused(false);
  };

  return (
    <div
      ref={wrapRef}
      className="relative mt-8 w-[calc(100%+2.5rem)] -ml-5 sm:mx-auto sm:ml-0 sm:w-full sm:max-w-2xl"
    >
      <div className="film-reel-glow" aria-hidden="true" />
      {BACK_PETALS.map((p, i) => (
        <span
          key={`back-${i}`}
          className="reel-petal absolute bottom-2 z-0 block h-2 w-2 rounded-full"
          style={{ left: p.left, backgroundColor: p.color, animationDelay: p.delay }}
          aria-hidden="true"
        />
      ))}

      <div ref={maskRef} className="film-reel-mask relative z-[1] overflow-hidden rounded-2xl py-5">
        <div className={`film-reel-track flex items-center ${paused ? 'film-reel-paused' : ''}`}>
          {loopFrames.map((f, i) => (
            <button
              key={i}
              type="button"
              onClick={() => openFeatured(i)}
              aria-label={`Pausar o filme e ver em destaque: ${f.alt}`}
              className={`film-frame relative mx-1.5 h-28 w-24 shrink-0 overflow-hidden rounded-md sm:h-36 sm:w-32 ${
                i % 2 === 0 ? 'film-frame-up' : 'film-frame-down'
              }`}
            >
              <img src={f.src} alt={f.alt} loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <div className="film-reel-sheen" aria-hidden="true" />
      </div>

      {FRONT_PETALS.map((p, i) => (
        <span
          key={`front-${i}`}
          className="reel-petal absolute top-1 z-[2] block h-2.5 w-2.5 rounded-full"
          style={{ right: p.right, backgroundColor: p.color, animationDelay: p.delay }}
          aria-hidden="true"
        />
      ))}

      {featured !== null && (
        <div
          className="lightbox-enter fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Fotografia em destaque"
        >
          <button
            type="button"
            onClick={closeFeatured}
            aria-label="Fechar e continuar o filme"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-ink/70 text-offwhite"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <div className="gold-frame thanks-heart-enter max-w-sm overflow-hidden rounded-2xl bg-ink shadow-2xl">
            <img
              src={REEL_FRAMES[featured].src}
              alt={REEL_FRAMES[featured].alt}
              className="max-h-[60svh] w-full object-cover"
            />
          </div>
          <p className="mt-4 max-w-xs text-center text-sm text-offwhite/80">{REEL_FRAMES[featured].alt}</p>
        </div>
      )}
    </div>
  );
}

const StoryPage = forwardRef<HTMLDivElement, { chapter: Chapter; index: number; total: number }>(
  ({ chapter, index, total }, ref) => (
    <div ref={ref} className="story-flip-page flex h-full w-full flex-col p-5 text-navy-deep">
      <p className="font-display text-center text-[10px] tracking-[0.25em] text-gold-deep">
        CAPÍTULO {index} DE {total}
      </p>
      <div className="mt-3 flex-1 overflow-hidden rounded-lg shadow-md">
        <img
          src={storyPolaroid}
          alt={`Foto do casal — capítulo ${chapter.year}`}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="mt-3 text-center">
        <p className="font-display text-3xl font-bold text-gold-deep sm:text-4xl">{chapter.year}</p>
        <p className="font-display mt-0.5 text-base font-semibold">{chapter.title}</p>
        <p className="mt-1.5 text-xs leading-snug text-navy-deep/75">{chapter.caption}</p>
      </div>
    </div>
  ),
);
StoryPage.displayName = 'StoryPage';

/**
 * Capa do livro (primeira página): a própria arte oficial fornecida pelos noivos,
 * usada como imagem real — não uma recriação em CSS/SVG. A navegação (setas) continua
 * funcional através de áreas de toque invisíveis posicionadas sobre os ícones já
 * desenhados na própria arte.
 */
const CoverPage = forwardRef<HTMLDivElement, { onPrev: () => void; onNext: () => void; canPrev: boolean }>(
  ({ onPrev, onNext, canPrev }, ref) => (
    <div ref={ref} className="relative flex h-full w-full items-stretch overflow-hidden bg-navy-deep">
      <img
        src={bookCoverClosed}
        alt="Capa: Capítulos da Nossa História"
        className="book-closed-img h-full w-full object-cover"
      />

      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="Página anterior"
        className="focus-visible:ring-gold-light absolute bottom-[9%] left-[17%] h-[9%] w-[13%] min-h-9 min-w-9 rounded-full focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none"
      />
      <button
        type="button"
        onClick={onNext}
        aria-label="Próxima página"
        className="focus-visible:ring-gold-light absolute bottom-[9%] right-[16%] h-[9%] w-[13%] min-h-9 min-w-9 rounded-full focus-visible:outline-none focus-visible:ring-2"
      />
    </div>
  ),
);
CoverPage.displayName = 'CoverPage';

/** Página esquerda do livro: capa interna artística/emocional (título + ornamento). */
const IndexLeftPage = forwardRef<HTMLDivElement, object>((_props, ref) => (
  <div
    ref={ref}
    className="story-flip-page relative flex h-full w-full flex-col items-center justify-center gap-5 p-6 text-center text-navy-deep"
  >
    <div className="pointer-events-none absolute inset-3 rounded-lg border border-gold-deep/25" aria-hidden="true" />

    <svg width="56" height="18" viewBox="0 0 56 18" fill="none" aria-hidden="true" className="text-gold-deep/70">
      <path d="M2 9c7-10 14-10 26 0" stroke="currentColor" strokeWidth="1" />
      <path d="M54 9c-7-10-14-10-26 0" stroke="currentColor" strokeWidth="1" />
      <circle cx="28" cy="9" r="2" fill="currentColor" />
    </svg>

    <p className="font-display text-lg font-semibold leading-snug tracking-wide text-gold-deep sm:text-xl">
      CAPÍTULOS DA
      <br />
      NOSSA HISTÓRIA
    </p>

    <div className="w-full max-w-[90px]">
      <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
    </div>

    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className="mt-auto text-gold-deep/45"
    >
      <path d="M36 66V28" stroke="currentColor" strokeWidth="1" />
      <path d="M36 44c-8 0-14-6-14-14" stroke="currentColor" strokeWidth="1" />
      <path d="M36 36c8 0 14-6 14-14" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="36" cy="14" rx="8" ry="11" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="20" cy="26" rx="7" ry="5" stroke="currentColor" strokeWidth="1" transform="rotate(-25 20 26)" />
      <ellipse cx="52" cy="26" rx="7" ry="5" stroke="currentColor" strokeWidth="1" transform="rotate(25 52 26)" />
    </svg>
  </div>
));
IndexLeftPage.displayName = 'IndexLeftPage';

/** Página direita do livro: linha do tempo real, com os capítulos conectados verticalmente. */
const IndexRightPage = forwardRef<HTMLDivElement, { chapters: Chapter[]; onSelect: (page: number) => void }>(
  ({ chapters, onSelect }, ref) => (
    <div ref={ref} className="story-flip-page relative flex h-full w-full flex-col justify-center p-6 text-navy-deep">
      <div className="pointer-events-none absolute inset-3 rounded-lg border border-gold-deep/25" aria-hidden="true" />
      <ol className="relative space-y-3">
        {chapters.map((c, i) => {
          const Icon = c.icon;
          return (
            <li key={c.year}>
              <button
                type="button"
                onClick={() => onSelect(i + 3)}
                className="flex w-full items-center gap-3 rounded-lg px-1 py-1.5 text-left transition-all hover:bg-navy-deep/5 active:scale-[0.98]"
              >
                <span
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-deep text-offwhite ${
                    i < chapters.length - 1
                      ? "after:absolute after:left-1/2 after:top-full after:h-3 after:w-px after:-translate-x-1/2 after:bg-gold-deep/30 after:content-['']"
                      : ''
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className="min-w-0">
                  <span className="font-display block text-lg font-bold leading-tight text-gold-deep">{c.year}</span>
                  <span className="block text-xs leading-snug text-navy-deep/80">{c.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  ),
);
IndexRightPage.displayName = 'IndexRightPage';

export function OurStory({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [currentPage, setCurrentPage] = useState(0);
  const [bookOpen, setBookOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const bookReveal = useReveal<HTMLDivElement>(0.1);
  const messagesReveal = useReveal<HTMLDivElement>();
  const book = useRef<any>(null);

  const totalPages = CHAPTERS.length + 3;
  // As 3 primeiras páginas são capa + índice (esquerda/direita); os capítulos começam na página 3.
  const chapterNumber = currentPage <= 2 ? 0 : currentPage - 2;

  const flipTo = (page: number) => book.current?.pageFlip().flip(page);
  const flipNext = () => book.current?.pageFlip().flipNext();
  const flipPrev = () => book.current?.pageFlip().flipPrev();
  const onFlip = useCallback((e: { data: number }) => {
    setCurrentPage(e.data);
    setShowSwipeHint(false);
  }, []);

  const openBook = () => {
    if (isOpening || bookOpen) return;
    setIsOpening(true);
    setShowSwipeHint(true);
    window.setTimeout(() => {
      setBookOpen(true);
      setIsOpening(false);
    }, 650);
  };

  const closeBook = () => {
    setBookOpen(false);
    setCurrentPage(0);
  };

  return (
    <section
      id="historia"
      className="relative overflow-hidden bg-navy-deep px-5 pb-16"
      style={{ paddingTop: 'max(6.5rem, calc(env(safe-area-inset-top) + 5.5rem))' }}
    >
      <img
        src={storyBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-x-0 top-0 h-[560px] w-full object-cover object-top sm:h-[680px]"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-gradient-to-b from-navy-deep/65 via-navy-deep/15 to-navy-deep sm:h-[680px]"
        aria-hidden="true"
      />
      <img
        src={storyBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-x-0 bottom-0 h-[460px] w-full object-cover object-bottom opacity-95"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[460px] bg-gradient-to-t from-navy-deep/75 via-navy-deep/20 to-navy-deep"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-md text-center">
        <p className="hero-stage hero-stage-1 font-display text-xs tracking-[0.3em] text-offwhite/85">
          {siteConfig.coupleNames.groom.toUpperCase()} &amp; {siteConfig.coupleNames.bride.toUpperCase()}
        </p>
        <div className="hero-stage hero-stage-2 mx-auto mt-2 max-w-[140px]">
          <GoldDivider icon={<Heart className="h-3.5 w-3.5 fill-current" strokeWidth={1.5} />} />
        </div>
        <h2 className="hero-stage hero-stage-3 font-script text-shimmer story-title mt-3 leading-none">
          Nossa História
        </h2>
        <p className="hero-stage hero-stage-4 font-display mt-4 text-base leading-relaxed text-offwhite/85 sm:text-lg">
          Mais que um casal, somos a prova de que Deus cuida de cada detalhe no tempo certo.
        </p>
      </div>

      <FilmReel />

      {/* Ligação luminosa entre o filme e a seção de mensagens */}
      <div className="relative mx-auto mt-6 flex h-10 w-px items-stretch justify-center" aria-hidden="true">
        <div className="film-link-line h-full w-px" />
      </div>

      {/* Mensagens Especiais — substitui o antigo vídeo */}
      <div
        ref={messagesReveal.ref}
        className={`${messagesReveal.className} relative mx-auto max-w-xl text-center`}
      >
        <div className="mx-auto flex items-center justify-center gap-2 text-gold-light">
          <Mail className="h-5 w-5" strokeWidth={1.5} />
          <p className="font-display text-xl font-semibold text-offwhite sm:text-2xl">Mensagens Especiais</p>
        </div>
        <div className="mx-auto mt-2 max-w-[120px]">
          <div className="gold-divider" />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-offwhite/75 sm:text-base">
          Deixe aqui um recado, uma palavra de carinho, uma bênção ou um desejo para os noivos.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('mensagens')}
          className="gold-frame mx-auto mt-5 flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm text-offwhite transition-transform active:scale-[0.97]"
        >
          <PenLine className="h-4 w-4" strokeWidth={1.75} /> Deixar uma Mensagem <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Ligação luminosa entre as mensagens e o livro de capítulos */}
      <div className="relative mx-auto mt-8 flex h-10 w-px items-stretch justify-center" aria-hidden="true">
        <div className="film-link-line h-full w-px" />
      </div>

      {/* Livro interativo: estado fechado (capa 3D) → abre com animação → virada de página real */}
      <div
        ref={bookReveal.ref}
        className={`${bookReveal.className} relative mx-auto -mt-2 w-full max-w-sm sm:max-w-2xl`}
      >
        {!bookOpen ? (
          <div className="flex flex-col items-center py-2">
            <div className={`book-closed-wrap relative ${isOpening ? 'book-opening' : ''}`}>
              <div className="book-closed-shadow" aria-hidden="true" />
              <div className="book-closed-glow" aria-hidden="true" />
              <button
                type="button"
                onClick={openBook}
                aria-label="Explorar Nossa História"
                className="book-closed relative block"
              >
                <img
                  src={bookCoverClosed}
                  alt="Capa: Capítulos da Nossa História"
                  className="book-closed-img h-full w-full object-cover"
                />
              </button>
            </div>
            <button
              type="button"
              onClick={openBook}
              className="gold-frame mt-8 flex items-center gap-2 rounded-full bg-gold-light px-6 py-3 text-sm font-semibold tracking-wide text-navy-deep shadow-[0_14px_30px_-10px_rgba(169,120,47,0.6)] transition-transform active:scale-[0.97]"
            >
              <BookOpen className="h-4 w-4" strokeWidth={1.75} /> Explorar Nossa História <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <div className="book-open-reveal">
            <div className="book-ribbon" aria-hidden="true" />
            <div className="book-frame gold-frame relative overflow-hidden rounded-2xl bg-ink/10 p-3">
              <div className="book-spine pointer-events-none absolute inset-y-3 left-1/2 w-7 -translate-x-1/2" aria-hidden="true" />
              <HTMLFlipBook
                width={300}
                height={440}
                size="stretch"
                minWidth={260}
                maxWidth={460}
                minHeight={380}
                maxHeight={680}
                startPage={0}
                drawShadow
                flippingTime={700}
                usePortrait
                startZIndex={0}
                autoSize
                maxShadowOpacity={0.6}
                showCover={false}
                mobileScrollSupport
                swipeDistance={30}
                clickEventForward
                useMouseEvents
                showPageCorners
                disableFlipByClick={false}
                renderOnlyPageLengthChange
                className="story-flipbook mx-auto"
                style={{}}
                ref={book}
                onFlip={onFlip}
              >
                <CoverPage onPrev={flipPrev} onNext={flipNext} canPrev={currentPage > 0} />
                <IndexLeftPage />
                <IndexRightPage chapters={CHAPTERS} onSelect={flipTo} />
                {CHAPTERS.map((c, i) => (
                  <StoryPage key={c.year} chapter={c} index={i + 1} total={CHAPTERS.length} />
                ))}
              </HTMLFlipBook>

              {showSwipeHint && (
                <div className="swipe-hint pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center">
                  <span className="flex items-center gap-2 rounded-full bg-ink/75 px-4 py-2 text-xs text-offwhite backdrop-blur-sm">
                    <span className="swipe-hint-arrow">›</span>
                    <span className="swipe-hint-arrow">›</span>
                    <span className="swipe-hint-arrow">›</span>
                    Arraste para folhear
                  </span>
                </div>
              )}
            </div>

            {currentPage > 0 && (
              <>
                <div className="mt-4 flex items-center justify-center gap-3">
                  {chapterNumber !== 0 && (
                    <button
                      type="button"
                      onClick={() => flipTo(0)}
                      aria-label="Voltar ao índice"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-deep/40 text-navy-deep/80"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={flipPrev}
                    disabled={currentPage === 0}
                    aria-label="Página anterior"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-deep/40 text-navy-deep disabled:opacity-25"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <span className="min-w-[70px] text-center font-display text-sm tabular-nums tracking-wide text-navy-deep/70">
                    {String(chapterNumber).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={flipNext}
                    disabled={currentPage === totalPages - 1}
                    aria-label="Próxima página"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-deep/40 text-navy-deep disabled:opacity-25"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
                <div className="mx-auto mt-2 h-1 max-w-[140px] overflow-hidden rounded-full bg-navy-deep/15">
                  <div
                    className="h-full rounded-full bg-gold-deep transition-[width] duration-300"
                    style={{ width: `${Math.max(6, (chapterNumber / CHAPTERS.length) * 100)}%` }}
                  />
                </div>
                <div className="mt-2">
                  <DotIndicator
                    count={CHAPTERS.length}
                    active={chapterNumber === 0 ? 0 : chapterNumber - 1}
                    inactiveClassName="bg-navy-deep/20"
                  />
                </div>
              </>
            )}

            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={closeBook}
                className="flex items-center gap-1.5 text-xs tracking-wide text-navy-deep/55 underline-offset-2 hover:underline"
              >
                <X className="h-3 w-3" strokeWidth={1.75} /> Fechar livro
              </button>
            </div>
          </div>
        )}
      </div>

      <SectionNav
        onBack={() => onNavigate('inicio')}
        onContinue={() => onNavigate('grande-dia')}
        stepLabel="02 · Nossa História"
        tone="dark"
      />
    </section>
  );
}
