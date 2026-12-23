import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Hand } from 'lucide-react';
import {
  PageFlip,
  type FlippingState,
  type Orientation,
} from 'page-flip/dist/js/page-flip.module.js';
import coverBouquetImg from '../../assets/book/cover-bouquet.webp';
import { STORY_CHAPTERS, type StoryChapter } from './storyData';
import {
  BookBlueFlowerAccent,
  BookCornerFiligree,
  BookCoverCrest,
  CoverBaroqueCorner,
  DebossedLeatherLeaves,
  RoyalCoverCrest,
} from './BookOrnaments';

const TOTAL_PAGES = 1 + STORY_CHAPTERS.length * 2 + 1; // Capa (0) + 4x2 páginas internas (1..8) + Contracapa (9)

function getPageSummary(pageIndex: number, orientation: Orientation): { label: string; activeChapterDot: number } {
  if (pageIndex <= 0) {
    return { label: 'Capa · Arraste ou toque para abrir', activeChapterDot: 0 };
  }
  if (pageIndex >= TOTAL_PAGES - 1) {
    return { label: 'Contracapa · Nossa História', activeChapterDot: STORY_CHAPTERS.length + 1 };
  }
  const chapterIdx = Math.floor((pageIndex - 1) / 2);
  const chapter = STORY_CHAPTERS[chapterIdx];
  const isPhotoPage = (pageIndex - 1) % 2 === 1;
  if (orientation === 'portrait') {
    return {
      label: `Capítulo ${chapter.number} · ${chapter.year} (${isPhotoPage ? 'Fotografia' : 'História'})`,
      activeChapterDot: chapterIdx + 1,
    };
  }
  return {
    label: `Capítulo ${chapter.number} · ${chapter.year} — ${chapter.title}`,
    activeChapterDot: chapterIdx + 1,
  };
}

function FrontCoverPage() {
  return (
    <div
      data-density="hard"
      className="memory-book-page memory-book-cover relative h-full w-full overflow-hidden rounded-r-[8px] rounded-l-[4px] text-offwhite"
    >
      {/* Tactile Pebbled Morocco Leather Grain Overlay */}
      <div aria-hidden="true" className="memory-book-leather-grain pointer-events-none absolute inset-0 z-[1] opacity-75" />

      {/* 3D Cylindrical Leather Spine with 4 Pairs of Raised Metallic Gold Double-Bands */}
      <div
        aria-hidden="true"
        className="memory-book-spine pointer-events-none absolute inset-y-0 left-0 z-20 flex w-[25px] flex-col justify-between py-[12%] sm:w-[30px]"
      >
        {[0, 1, 2, 3].map((band) => (
          <div key={band} className="flex flex-col gap-[3px]">
            <span className="memory-book-spine-band block h-[3px] w-full" />
            <span className="memory-book-spine-band block h-[3px] w-full" />
          </div>
        ))}
      </div>

      {/* Deep Vertical Hinge Crease Shadow Next to Spine */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[25px] z-[18] w-2 bg-gradient-to-r from-black/75 via-black/25 to-transparent sm:left-[30px]"
      />

      {/* Realistic Gilded Gold-Leaf Page-Edge Thickness Visible at Bottom Rim */}
      <div
        aria-hidden="true"
        className="memory-book-gilded-edge pointer-events-none absolute bottom-0 left-[26px] right-[4px] z-20 h-[7px] rounded-br-[3px] sm:left-[31px] sm:h-[8px]"
      />
      {/* Subtle Outer Right Leather Board Lip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[7px] right-0 top-[2px] z-20 w-[3px] bg-gradient-to-b from-[#1d3969]/75 via-[#0b1c3a] to-[#050d1d]"
      />

      {/* Main Cover Board Content Area (to the right of the 3D spine, above gilded bottom edge) */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between pb-[18px] pl-[36px] pr-[14px] pt-[14px] text-center sm:pb-[22px] sm:pl-[44px] sm:pr-[18px] sm:pt-[18px]">
        {/* Double Embossed Metallic Gold Ornamental Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[14px] left-[33px] right-[11px] top-[11px] rounded-[3px] border-[1.5px] border-[#e7bc62]/90 shadow-[0_1px_4px_rgba(0,0,0,0.85),inset_0_0_6px_rgba(255,232,165,0.16)] sm:bottom-[17px] sm:left-[40px] sm:right-[14px] sm:top-[14px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[18px] left-[37px] right-[15px] top-[15px] rounded-[2px] border border-[#c99335]/65 sm:bottom-[21px] sm:left-[44px] sm:right-[18px] sm:top-[18px]"
        />

        {/* Subtle Debossed Tonal Navy Botanical Leaves on Inner Leather Margins */}
        <div className="pointer-events-none absolute inset-y-[18%] left-[38px] z-[2] w-10 sm:left-[45px] sm:w-12">
          <DebossedLeatherLeaves side="left" />
        </div>
        <div className="pointer-events-none absolute inset-y-[18%] right-[16px] z-[2] w-10 sm:right-[19px] sm:w-12">
          <DebossedLeatherLeaves side="right" />
        </div>

        {/* Four Sculpted Baroque Metallic Gold Corner Ornaments */}
        <CoverBaroqueCorner
          position="tl"
          className="absolute left-[38px] top-[16px] z-10 h-11 w-11 sm:left-[45px] sm:top-[19px] sm:h-12 sm:w-12"
        />
        <CoverBaroqueCorner
          position="tr"
          className="absolute right-[16px] top-[16px] z-10 h-11 w-11 sm:right-[19px] sm:top-[19px] sm:h-12 sm:w-12"
        />
        <CoverBaroqueCorner
          position="bl"
          className="absolute bottom-[19px] left-[38px] z-10 h-11 w-11 sm:bottom-[22px] sm:left-[45px] sm:h-12 sm:w-12"
        />
        <CoverBaroqueCorner
          position="br"
          className="absolute bottom-[19px] right-[16px] z-10 h-11 w-11 sm:bottom-[22px] sm:right-[19px] sm:h-12 sm:w-12"
        />

        {/* 1. Royal Embossed Golden Crest A&C with Crown & Heart */}
        <div className="relative z-10 pt-2 sm:pt-2.5">
          <RoyalCoverCrest className="h-[88px] w-[112px] sm:h-[106px] sm:w-[134px]" />
        </div>

        {/* 2. Átila & Cintia + Interlocking Gold Wedding Rings */}
        <div className="relative z-10 -mt-1 flex flex-col items-center">
          <p className="font-display cover-gold-emboss text-[1.42rem] font-medium leading-none tracking-[0.04em] sm:text-[1.68rem]">
            Átila &amp; Cintia
          </p>

          <div className="mt-1.5 flex w-36 items-center justify-center gap-2 text-[#ecc26b] sm:w-44" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#ecc26b]/90" />
            <svg width="24" height="14" viewBox="0 0 32 18" fill="none" className="shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              <circle cx="12" cy="9" r="6.2" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="20" cy="9" r="6.2" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#ecc26b]/90" />
          </div>
        </div>

        {/* 3. Sculpted High-Relief Gold Calligraphy: Nossa / História */}
        <div className="relative z-10 -my-1 flex flex-col items-center">
          <h3 className="font-script cover-gold-emboss px-2 text-[3.15rem] leading-[0.94] sm:text-[3.75rem]">
            <span className="block">Nossa</span>
            <span className="block -mt-0.5">História</span>
          </h3>

          {/* Heart Divider */}
          <div className="mt-2 flex w-36 items-center justify-center gap-2 text-[#ecc26b] sm:w-40" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#ecc26b]/85" />
            <svg width="15" height="14" viewBox="0 0 24 22" fill="none" className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              <path
                d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
                stroke="currentColor"
                strokeWidth="1.65"
              />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#ecc26b]/85" />
          </div>
        </div>

        {/* 4. Preserved Cover Phrase */}
        <p className="font-display relative z-10 max-w-[215px] text-[0.92rem] leading-[1.3] text-[#f2e2be] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] sm:max-w-[245px] sm:text-[1.05rem]">
          Cada página guarda um pedaço
          <br />
          da nossa história.
        </p>

        {/* 5. Bottom Blue Flowers & Sculpted Golden Leaves Bouquet */}
        <div className="relative z-10 -mb-1 flex w-full items-end justify-center px-4 pb-1 sm:px-5">
          <img
            src={coverBouquetImg}
            alt=""
            aria-hidden="true"
            loading="eager"
            draggable={false}
            className="cover-bouquet-blend pointer-events-none h-[64px] w-auto max-w-[84%] select-none object-contain sm:h-[76px]"
          />
        </div>
      </div>
    </div>
  );
}

function ChapterTextPage({ chapter, pageNumber }: { chapter: StoryChapter; pageNumber: number }) {
  return (
    <div
      data-density="soft"
      className="memory-book-page memory-book-parchment memory-book-parchment-left relative h-full w-full overflow-hidden"
    >
      {/* Inner delicate gold parchment border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[4px] border border-[#b9893d]/55 sm:inset-3.5"
      />
      <BookCornerFiligree position="tl" tone="bronze" className="absolute left-3.5 top-3.5 h-8 w-8 sm:h-9 sm:w-9" />
      <BookCornerFiligree position="tr" tone="bronze" className="absolute right-3.5 top-3.5 h-8 w-8 sm:h-9 sm:w-9" />
      <BookCornerFiligree position="br" tone="bronze" className="absolute bottom-3.5 right-3.5 h-8 w-8 sm:h-9 sm:w-9" />

      {/* Bottom-left painted blue flower & golden leaves */}
      <div className="pointer-events-none absolute bottom-2 left-2 z-10">
        <BookBlueFlowerAccent size={82} className="h-[74px] w-[74px] sm:h-[88px] sm:w-[88px]" />
      </div>

      {/* Editorial Chapter Typography */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 pb-14 pt-8 text-center sm:px-8 sm:pb-16">
        <p className="font-cinzel text-[9.5px] font-semibold tracking-[0.26em] text-[#8d5f1c]/90">
          CAPÍTULO 0{chapter.number}
        </p>

        {/* Ornate Year Header (~ 2019 ~) */}
        <div className="mt-1.5 flex items-center justify-center gap-2.5 text-[#8a5b18]">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#a57327]" aria-hidden="true" />
          <span className="font-display text-[2.3rem] italic font-semibold leading-none sm:text-[2.65rem]">
            {chapter.year}
          </span>
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#a57327]" aria-hidden="true" />
        </div>

        {/* Chapter Title */}
        <h4 className="font-display mt-2 text-[1.45rem] italic font-semibold leading-tight text-[#172438] sm:text-[1.68rem]">
          {chapter.title}
        </h4>

        {/* Delicate Heart Separator */}
        <div className="my-3 flex w-32 items-center justify-center gap-2 text-[#9c6c22]" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#b68436]/80" />
          <svg width="14" height="13" viewBox="0 0 24 22" fill="none">
            <path
              d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#b68436]/80" />
        </div>

        {/* Preserved Story Copy */}
        <p className="font-display max-w-[235px] text-[1.06rem] leading-[1.46] text-[#223045] sm:max-w-[260px] sm:text-[1.16rem]">
          {chapter.text}
        </p>
      </div>

      {/* Page Number */}
      <span className="font-cinzel pointer-events-none absolute bottom-5 right-7 z-20 text-[10px] tracking-[0.16em] text-[#8d5f1c]/75">
        {String(pageNumber).padStart(2, '0')}
      </span>
    </div>
  );
}

function ChapterPhotoPage({ chapter, pageNumber }: { chapter: StoryChapter; pageNumber: number }) {
  return (
    <div
      data-density="soft"
      className="memory-book-page memory-book-parchment memory-book-parchment-right relative h-full w-full overflow-hidden"
    >
      {/* Inner delicate gold parchment border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[4px] border border-[#b9893d]/55 sm:inset-3.5"
      />
      <BookCornerFiligree position="tl" tone="bronze" className="absolute left-3.5 top-3.5 h-8 w-8 sm:h-9 sm:w-9" />
      <BookCornerFiligree position="tr" tone="bronze" className="absolute right-3.5 top-3.5 h-8 w-8 sm:h-9 sm:w-9" />
      <BookCornerFiligree position="bl" tone="bronze" className="absolute bottom-3.5 left-3.5 h-8 w-8 sm:h-9 sm:w-9" />
      <BookCornerFiligree position="br" tone="bronze" className="absolute bottom-3.5 right-3.5 h-8 w-8 sm:h-9 sm:w-9" />

      {/* Printed Photograph Frame with Translucent Masking Tape & Golden Heart */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 py-9 sm:px-7">
        <div className="relative w-full rotate-[-0.8deg] rounded-[3px] bg-[#fdfaf2] p-2.5 pb-4 shadow-[0_12px_26px_-8px_rgba(45,28,8,0.42),0_2px_6px_rgba(45,28,8,0.2)] sm:p-3 sm:pb-5">
          {/* Translucent Cream Masking Tape at Top Edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-1/2 z-20 h-5 w-16 -translate-x-1/2 rotate-[1.4deg] rounded-[1px] bg-[#e4d3b0]/85 shadow-[0_1px_3px_rgba(0,0,0,0.16)]"
          />

          {/* Photograph Viewport */}
          <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#1a2232]">
            <img
              src={chapter.photo}
              alt={chapter.photoAlt}
              loading="eager"
              draggable={false}
              className={`h-full w-full select-none object-cover ${chapter.photoClass}`}
            />

            {/* Floating Golden Heart Outline (exact detail from both reference images) */}
            <svg
              width="24"
              height="22"
              viewBox="0 0 24 22"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-2.5 text-[#fff0c4] drop-shadow-[0_0_8px_rgba(245,198,98,0.9)]"
            >
              <path
                d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
          </div>

          {/* Subtle Print Caption */}
          <p className="font-display mt-2.5 text-center text-[0.95rem] italic text-[#4a371c] sm:text-[1.02rem]">
            {chapter.year} · {chapter.title}
          </p>
        </div>
      </div>

      {/* Page Number */}
      <span className="font-cinzel pointer-events-none absolute bottom-5 right-7 z-20 text-[10px] tracking-[0.16em] text-[#8d5f1c]/75">
        {String(pageNumber).padStart(2, '0')}
      </span>
    </div>
  );
}

function BackCoverPage() {
  return (
    <div
      data-density="hard"
      className="memory-book-page memory-book-cover relative h-full w-full overflow-hidden rounded-l-[10px] rounded-r-[3px] text-offwhite"
    >
      {/* 3D Spine edge on the right when viewing back cover */}
      <div
        aria-hidden="true"
        className="memory-book-spine pointer-events-none absolute inset-y-0 right-0 z-20 w-[20px] sm:w-[24px]"
      />
      <div className="relative flex h-full w-full flex-col items-center justify-center py-8 pl-6 pr-9 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3.5 left-3.5 right-[28px] top-3.5 rounded-[5px] border border-gold/65 sm:right-[32px]"
        />
        <BookCornerFiligree position="tl" tone="gold" className="absolute left-[15px] top-[15px] h-9 w-9" />
        <BookCornerFiligree position="bl" tone="gold" className="absolute bottom-[15px] left-[15px] h-9 w-9" />

        <BookCoverCrest size={72} />

        <p className="font-script text-gold-metallic mt-3 text-[2.4rem] leading-tight sm:text-[2.8rem]">
          Para sempre
        </p>
        <p className="font-display mt-1.5 max-w-[210px] text-[1rem] italic text-offwhite/85">
          Nossa história continua em cada capítulo que vamos viver juntos.
        </p>
        <p className="font-cinzel mt-5 text-[10px] tracking-[0.28em] text-gold-light/80">
          ÁTILA &amp; CINTIA · 2026
        </p>
      </div>
    </div>
  );
}

export function MemoryBook() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const templateRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<PageFlip | null>(null);

  const [currentPage, setCurrentPage] = useState(0);
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [flipState, setFlipState] = useState<FlippingState>('read');

  useEffect(() => {
    const mountEl = mountRef.current;
    const templateEl = templateRef.current;
    if (!mountEl || !templateEl) return;

    // Create a clean imperative host so PageFlip.destroy() never removes React's DOM node
    const bookHost = document.createElement('div');
    bookHost.className = 'w-full';
    mountEl.innerHTML = '';
    mountEl.appendChild(bookHost);

    // Clone the rendered luxury pages for StPageFlip to own and animate in 3D,
    // remapping SVG gradient IDs so display:none template nodes never shadow visible url(#...) fills
    const clonedPages = Array.from(templateEl.children).map((node, pageIdx) => {
      const clone = node.cloneNode(true) as HTMLElement;
      const idMap = new Map<string, string>();
      clone.querySelectorAll('[id]').forEach((el) => {
        const oldId = el.id;
        const newId = `${oldId}-pf-${pageIdx}`;
        idMap.set(oldId, newId);
        el.id = newId;
      });
      if (idMap.size > 0) {
        const rewriteUrlAttr = (el: Element, attr: string) => {
          const val = el.getAttribute(attr);
          if (!val || !val.includes('url(#')) return;
          el.setAttribute(
            attr,
            val.replace(/url\(#([^)]+)\)/g, (_m, id: string) => `url(#${idMap.get(id) ?? id})`),
          );
        };
        clone.querySelectorAll('[fill],[stroke]').forEach((el) => {
          rewriteUrlAttr(el, 'fill');
          rewriteUrlAttr(el, 'stroke');
        });
      }
      return clone;
    });
    clonedPages.forEach((p) => bookHost.appendChild(p));

    const pageFlip = new PageFlip(bookHost, {
      width: 340,
      height: 452,
      size: 'stretch',
      minWidth: 295,
      maxWidth: 420,
      minHeight: 390,
      maxHeight: 558,
      drawShadow: true,
      flippingTime: 850,
      usePortrait: true,
      startZIndex: 10,
      autoSize: true,
      maxShadowOpacity: 0.58,
      showCover: true,
      mobileScrollSupport: true,
      swipeDistance: 24,
      clickEventForward: true,
      useMouseEvents: true,
      showPageCorners: true,
      disableFlipByClick: false,
    });

    pageFlip.on('init', (e) => {
      setCurrentPage(e.data.page);
      setOrientation(e.data.mode);
    });
    pageFlip.on('flip', (e) => {
      setCurrentPage(e.data);
    });
    pageFlip.on('changeOrientation', (e) => {
      setOrientation(e.data);
    });
    pageFlip.on('changeState', (e) => {
      setFlipState(e.data);
    });

    pageFlip.loadFromHTML(clonedPages);
    flipRef.current = pageFlip;

    // Enhance mobile quick-tap (<240ms) alongside StPageFlip's native touch drag & swipe
    let tapStart: { x: number; y: number; time: number } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      tapStart = { x: t.clientX, y: t.clientY, time: Date.now() };
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!tapStart || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - tapStart.x;
      const dy = t.clientY - tapStart.y;
      const elapsed = Date.now() - tapStart.time;
      tapStart = null;

      if (elapsed < 240 && Math.abs(dx) < 12 && Math.abs(dy) < 12 && pageFlip.getState() === 'read') {
        const rect = bookHost.getBoundingClientRect();
        const relX = (t.clientX - rect.left) / Math.max(rect.width, 1);
        const cur = pageFlip.getCurrentPageIndex();
        if (cur === 0 || relX >= 0.35) {
          pageFlip.flipNext('top');
        } else {
          pageFlip.flipPrev('top');
        }
      }
    };
    bookHost.addEventListener('touchstart', onTouchStart, { passive: true });
    bookHost.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      bookHost.removeEventListener('touchstart', onTouchStart);
      bookHost.removeEventListener('touchend', onTouchEnd);
      flipRef.current = null;
      try {
        pageFlip.destroy();
      } catch {
        // Safe cleanup if already detached
      }
      mountEl.innerHTML = '';
    };
  }, []);

  const handlePrev = useCallback(() => {
    flipRef.current?.flipPrev('top');
  }, []);

  const handleNext = useCallback(() => {
    flipRef.current?.flipNext('top');
  }, []);

  const handleJumpTo = useCallback((targetPage: number) => {
    const pf = flipRef.current;
    if (!pf) return;
    if (pf.getCurrentPageIndex() === targetPage) return;
    pf.flip(targetPage, 'top');
  }, []);

  const isClosedCover = currentPage === 0;
  const isBackCover = currentPage >= TOTAL_PAGES - 1;
  const isActiveFold = flipState === 'user_fold' || flipState === 'flipping';

  // Center the single hardcover dead-center in landscape mode when closed, then glide smoothly open when turning
  const landscapeShiftClass =
    orientation === 'landscape'
      ? isClosedCover && !isActiveFold
        ? '-translate-x-1/4'
        : isBackCover && !isActiveFold
          ? 'translate-x-1/4'
          : 'translate-x-0'
      : 'translate-x-0';

  const summary = getPageSummary(currentPage, orientation);

  // Navigation dots: Capa + 4 capítulos + Contracapa
  const chapterDots = [
    { label: 'Capa', page: 0 },
    ...STORY_CHAPTERS.map((ch, idx) => ({ label: ch.year, page: 1 + idx * 2 })),
    { label: 'Fim', page: TOTAL_PAGES - 1 },
  ];

  return (
    <div className="relative mx-auto w-full max-w-[860px] px-2 sm:px-12">
      {/* Offscreen React Template for StPageFlip Pages (cloned cleanly into imperative StPageFlip host) */}
      <div ref={templateRef} className="hidden" aria-hidden="true">
        <FrontCoverPage />
        {STORY_CHAPTERS.flatMap((chapter, idx) => [
          <ChapterTextPage key={`text-${chapter.year}`} chapter={chapter} pageNumber={idx * 2 + 1} />,
          <ChapterPhotoPage key={`photo-${chapter.year}`} chapter={chapter} pageNumber={idx * 2 + 2} />,
        ])}
        <BackCoverPage />
      </div>

      {/* Physical Album Stage + Flanking Gold Navigation Arrows (desktop) */}
      <div className="relative flex items-center justify-center">
        {/* Left Navigation Arrow (flanking on md+ so mobile touch edges stay 100% unobstructed) */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={isClosedCover}
          aria-label="Página anterior do livro"
          className="lux-circle-btn absolute -left-11 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-gold-light transition-opacity disabled:pointer-events-none disabled:opacity-25 md:flex"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
        </button>

        {/* Interactive 3D Book Stage */}
        <div className="relative mx-auto w-full max-w-[360px] overflow-visible py-3 md:max-w-[780px]">
          {/* Soft Luxury Reflection & Golden Ambient Glow Under the Book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 left-1/2 h-14 w-[86%] -translate-x-1/2 rounded-full opacity-75 blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse, rgba(242, 194, 98, 0.34) 0%, rgba(12, 28, 56, 0.55) 55%, transparent 80%)',
            }}
          />

          {/* Open-Album Gilded Board Cradle (visible when open in landscape 2-page spread) */}
          {orientation === 'landscape' && !isClosedCover && !isBackCover && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[-10px] bottom-[4px] top-[8px] z-0 rounded-[12px] border-[1.5px] border-gold/75 bg-gradient-to-b from-[#0b1b36] via-[#061022] to-[#0a1830] shadow-[0_26px_50px_-14px_rgba(0,0,0,0.9),0_0_24px_-4px_rgba(240,192,98,0.42)] transition-opacity duration-500"
            >
              {/* Layered golden page-thickness ledges on left, right, bottom */}
              <div
                className="absolute inset-x-[6px] bottom-[5px] top-[5px] rounded-[7px]"
                style={{
                  background:
                    'linear-gradient(90deg, #b8842f 0%, #f5e2ba 2%, #cbb07a 4%, transparent 6%, transparent 94%, #cbb07a 96%, #f5e2ba 98%, #b8842f 100%)',
                }}
              />
            </div>
          )}

          {/* StPageFlip Mount Container with smooth centered-cover glide */}
          <div
            className={`relative z-10 w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${landscapeShiftClass}`}
          >
            <div
              ref={mountRef}
              className="mx-auto w-full drop-shadow-[0_22px_38px_rgba(0,0,0,0.78)]"
            />
          </div>
        </div>

        {/* Right Navigation Arrow (flanking on md+) */}
        <button
          type="button"
          onClick={handleNext}
          disabled={isBackCover}
          aria-label="Próxima página do livro"
          className="lux-circle-btn absolute -right-11 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-gold-light transition-opacity disabled:pointer-events-none disabled:opacity-25 md:flex"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={2.2} />
        </button>
      </div>

      {/* Pagination Controls (includes mobile-friendly prev/next buttons beside dots) & Current Page Indicator */}
      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isClosedCover}
            aria-label="Página anterior"
            className="lux-circle-btn flex h-9 w-9 items-center justify-center rounded-full text-gold-light transition-opacity disabled:opacity-30 md:hidden"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <div className="flex items-center justify-center gap-2.5" role="tablist" aria-label="Capítulos do livro">
            {chapterDots.map((dot, idx) => {
              const isActive = summary.activeChapterDot === idx;
              return (
                <button
                  key={dot.label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Ir para ${dot.label}`}
                  onClick={() => handleJumpTo(dot.page)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-6 bg-gradient-to-r from-[#fff2c2] via-[#e9bb62] to-[#c58c32] shadow-[0_0_12px_rgba(242,196,102,0.85)]'
                      : 'w-2.5 border border-gold-light/70 bg-transparent hover:border-gold-light hover:bg-gold/25'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={isBackCover}
            aria-label="Próxima página"
            className="lux-circle-btn flex h-9 w-9 items-center justify-center rounded-full text-gold-light transition-opacity disabled:opacity-30 md:hidden"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        <p className="font-display flex items-center justify-center gap-1.5 text-[0.95rem] italic text-gold-light/90 sm:text-base">
          {isClosedCover && <Hand className="h-3.5 w-3.5 text-gold-light/85" strokeWidth={1.7} aria-hidden="true" />}
          <span>{summary.label}</span>
          <span className="font-cinzel ml-1 text-[10px] not-italic tracking-[0.16em] text-offwhite/60">
            ({currentPage + 1}/{TOTAL_PAGES})
          </span>
        </p>
      </div>
    </div>
  );
}
