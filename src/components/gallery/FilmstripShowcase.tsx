import originalFilmstripImg from '../../assets/gallery/pelicula-casal-original.webp';

const COPIES_PER_GROUP = 2;
const GROUP_INDICES = Array.from({ length: COPIES_PER_GROUP }, (_, idx) => idx);

/**
 * Seção de película cinematográfica em estilo álbum editorial (marfim, champagne e bronze),
 * exibindo a imagem original integral (2048×682) em rolagem horizontal automática e infinita.
 */
export function FilmstripShowcase() {
  const renderGroup = (groupKey: 'a' | 'b', isDuplicateGroup: boolean) => (
    <div
      aria-hidden={isDuplicateGroup ? 'true' : undefined}
      className="flex h-full shrink-0 items-center"
    >
      {GROUP_INDICES.map((copyIdx) => {
        const isFirstMeaningful = !isDuplicateGroup && copyIdx === 0;
        return (
          <img
            key={`filmstrip-${groupKey}-${copyIdx}`}
            src={originalFilmstripImg}
            alt={
              isFirstMeaningful
                ? 'Película cinematográfica em bronze e dourado com 9 fotografias originais do ensaio de Átila e Cíntia, alianças e coração'
                : ''
            }
            aria-hidden={isFirstMeaningful ? undefined : 'true'}
            width={2048}
            height={682}
            loading="eager"
            fetchPriority={isFirstMeaningful ? 'high' : 'auto'}
            decoding="sync"
            draggable={false}
            className="pointer-events-none block h-full w-auto max-w-none shrink-0 select-none"
          />
        );
      })}
    </div>
  );

  return (
    <div
      className="relative w-full select-none overflow-hidden border-y border-[#E8DCCE] bg-[#FAF7F2] py-5 sm:py-7 lg:py-8"
      role="region"
      aria-label="Película cinematográfica em movimento contínuo com as 9 fotografias originais de Átila e Cíntia"
    >
      {/* Linhas finas decorativas em dourado envelhecido (#B58A50) no topo e base da faixa de álbum */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[3px] h-px bg-gradient-to-r from-transparent via-[#B58A50]/65 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[3px] h-px bg-gradient-to-r from-transparent via-[#B58A50]/65 to-transparent"
      />

      {/* Esteira horizontal contínua e infinita preservando integralmente a imagem original */}
      <div className="filmstrip-marquee-stage relative z-10 w-full">
        <div className="relative h-[195px] w-full overflow-hidden min-[390px]:h-[218px] sm:h-[268px] md:h-[300px] lg:h-[328px]">
          <div className="filmstrip-marquee-track gallery-reel-track flex h-full w-max">
            {renderGroup('a', false)}
            {renderGroup('b', true)}
          </div>
        </div>
      </div>

      {/* Legenda poética harmonizada abaixo da faixa */}
      <div className="relative z-20 mx-auto mt-4 max-w-[460px] px-4 text-center sm:mt-5">
        <p className="font-display text-[1.3rem] italic font-normal leading-[1.36] tracking-[0.01em] text-[#442416] min-[390px]:text-[1.44rem] sm:text-[1.78rem]">
          Cada registro guarda um pedacinho
          <br />
          da nossa história.
        </p>

        <div className="mt-2.5 flex items-center justify-center gap-3 text-[#B58A50] sm:mt-3" aria-hidden="true">
          <span className="h-px w-20 bg-gradient-to-r from-transparent via-[#B58A50]/70 to-[#B58A50] sm:w-32" />
          <svg width="18" height="16" viewBox="0 0 24 22" fill="none" className="shrink-0">
            <path
              d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
          </svg>
          <span className="h-px w-20 bg-gradient-to-l from-transparent via-[#B58A50]/70 to-[#B58A50] sm:w-32" />
        </div>
      </div>
    </div>
  );
}
