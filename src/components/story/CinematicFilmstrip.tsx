import filmstripSrc from '../../assets/story/ensaio-cinematografico.webp';
import { GoldenLaurelSprig } from './BookOrnaments';

const STRIP_CONFIG = {
  id: 'ensaio-cinematografico',
  src: filmstripSrc,
  alt: 'Película cinematográfica dourada com fotografias reais do ensaio à beira-mar de Átila e Cintia',
  width: 2110,
  height: 393,
} as const;

const COPIES_PER_GROUP = 2;
const GROUP_INDICES = Array.from({ length: COPIES_PER_GROUP }, (_, idx) => idx);

export function CinematicFilmstrip() {
  const renderGroup = (groupKey: 'a' | 'b', isDuplicateGroup: boolean) => (
    <div
      aria-hidden={isDuplicateGroup ? 'true' : undefined}
      className="flex h-full shrink-0 items-center gap-2 pr-2 sm:gap-3 sm:pr-3"
    >
      {GROUP_INDICES.map((copyIdx) => {
        const isFirstMeaningful = !isDuplicateGroup && copyIdx === 0;
        return (
          <img
            key={`${STRIP_CONFIG.id}-${groupKey}-${copyIdx}`}
            src={STRIP_CONFIG.src}
            alt={isFirstMeaningful ? STRIP_CONFIG.alt : ''}
            aria-hidden={isFirstMeaningful ? undefined : 'true'}
            width={STRIP_CONFIG.width}
            height={STRIP_CONFIG.height}
            loading="eager"
            fetchPriority={isFirstMeaningful ? 'high' : 'auto'}
            decoding="sync"
            draggable={false}
            className="pointer-events-none block h-full w-auto max-w-none shrink-0 select-none rounded-[8px] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.78)]"
          />
        );
      })}
    </div>
  );

  return (
    <div className="relative w-full">
      {/* Infinite horizontal cinematic filmstrip */}
      <div
        role="region"
        aria-label="Película cinematográfica com fotografias reais de Átila e Cintia"
        className="filmstrip-marquee-stage relative w-full py-1.5 sm:py-2"
      >
        <div className="filmstrip-marquee-viewport relative h-[138px] w-full overflow-hidden min-[390px]:h-[148px] sm:h-[174px] md:h-[192px] xl:h-[208px]">
          <div className="filmstrip-marquee-track filmstrip-marquee-track--primary flex h-full w-max">
            {renderGroup('a', false)}
            {renderGroup('b', true)}
          </div>
        </div>
      </div>

      {/* Ornamental Golden Badge: Fragmentos da Nossa História */}
      <div className="mt-3.5 flex items-center justify-center gap-2 px-4 sm:mt-4">
        <GoldenLaurelSprig />
        <div className="memory-ribbon-badge rounded-full px-5 py-1.5 sm:px-7">
          <span className="font-display text-[1rem] italic font-medium tracking-wide text-offwhite sm:text-[1.15rem]">
            Fragmentos da Nossa História
          </span>
        </div>
        <GoldenLaurelSprig mirror />
      </div>
    </div>
  );
}
