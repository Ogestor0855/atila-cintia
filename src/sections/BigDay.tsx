import { ArrowRight, CalendarDays, ChevronsDown, Clock, MapPin } from 'lucide-react';
import { VenueCarousel } from '../components/bigday/VenueCarousel';
import { siteConfig } from '../config/site';

const LOUNGE_REALIZART_MAPS_URL =
  'https://maps.google.com/maps/place//data=!4m2!3m1!1s0x7c735ef032d79ef:0x7d80b9d6dcb0c893?entry=s&sa=X&ved=2ahUKEwiM9vaavNuYAxVKkZUCHeBrL7EQ4kB6BAgWEAA&hl=pt';

/** Símbolo de alianças entrelaçadas com pequeno coração no topo em dourado envelhecido (#B88646). */
function AgedGoldRingsCrest({ withHeart = true }: { withHeart?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-3 text-[#B88646]" aria-hidden="true">
      <span className="h-[1px] w-14 bg-gradient-to-r from-transparent to-[#B88646] sm:w-20" />
      <svg
        width="44"
        height={withHeart ? '34' : '24'}
        viewBox={withHeart ? '0 0 44 34' : '0 0 44 24'}
        fill="none"
        className="shrink-0"
      >
        {withHeart && (
          <path
            d="M22 10.2S18.4 7.8 18.4 5.4A2.1 2.1 0 0 1 22 4.3a2.1 2.1 0 0 1 3.6 1.1c0 2.4-3.6 4.8-3.6 4.8Z"
            fill="currentColor"
          />
        )}
        <circle
          cx="16.5"
          cy={withHeart ? '21.5' : '12'}
          r="8.8"
          stroke="currentColor"
          strokeWidth="2.1"
        />
        <circle
          cx="27.5"
          cy={withHeart ? '21.5' : '12'}
          r="8.8"
          stroke="currentColor"
          strokeWidth="2.1"
        />
      </svg>
      <span className="h-[1px] w-14 bg-gradient-to-l from-transparent to-[#B88646] sm:w-20" />
    </div>
  );
}

/** Divisor fino dourado com coração centralizado. */
function HeartHairlineDivider() {
  return (
    <div className="mt-1.5 flex items-center justify-center gap-2.5 text-[#B88646]" aria-hidden="true">
      <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#B88646]/90 sm:w-16" />
      <svg width="17" height="15" viewBox="0 0 24 22" fill="none" className="shrink-0">
        <path
          d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#B88646]/90 sm:w-16" />
    </div>
  );
}

/** Traço caligráfico dourado com laço de coração abaixo de "O Grande Dia". */
function TitleHeartFlourish() {
  return (
    <svg
      viewBox="0 0 340 28"
      fill="none"
      aria-hidden="true"
      className="mx-auto mt-0.5 h-6 w-[235px] text-[#B88646] sm:h-7 sm:w-[290px]"
    >
      <path
        d="M12 21C78 13 136 9 162 15C169 17 166 20 159 19C152 18 158 13 176 14C214 16 258 21 292 17C304 15.5 312 11 312 7.5C312 4.5 307.5 3.2 304.8 6C302 3.2 297.5 4.8 298 8.2C298.8 12.6 306.5 16.5 314.5 13.8"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Pequeno ramo de louro dourado ladeando o nome "Lounge Realizart". */
function VenueLaurelSprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="42"
      height="46"
      viewBox="0 0 42 46"
      fill="none"
      aria-hidden="true"
      className="h-9 w-8 shrink-0 text-[#B88646] sm:h-11 sm:w-10"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M36 41C21 34 14 21 15 5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {[
        [15, 11, -36],
        [11, 18, -50],
        [11, 26, -64],
        [16, 33, -78],
        [24, 38, -94],
        [20, 14, 24],
        [18, 22, 12],
        [21, 29, -4],
        [27, 34, -20],
      ].map(([cx, cy, rot], idx) => (
        <ellipse
          key={idx}
          cx={cx}
          cy={cy}
          rx="5.4"
          ry="2.2"
          fill="currentColor"
          opacity={idx < 5 ? 0.92 : 0.78}
          transform={`rotate(${rot} ${cx} ${cy})`}
        />
      ))}
    </svg>
  );
}

/** Ramo botânico linear delicado em dourado envelhecido nas laterais do convite. */
function BotanicalMarginSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 110 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none text-[#B88646]/55 ${className}`}
    >
      <path d="M104 108C74 78 46 46 18 12" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path
        d="M84 86C66 84 52 78 42 66C56 64 72 70 84 86Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="#E9DDCE"
        fillOpacity="0.28"
      />
      <path
        d="M66 66C48 62 34 54 24 42C38 42 54 50 66 66Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="#E9DDCE"
        fillOpacity="0.24"
      />
      <path
        d="M80 82C86 64 88 48 82 34C72 48 70 64 80 82Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="#E9DDCE"
        fillOpacity="0.24"
      />
      <path
        d="M58 56C64 40 64 26 56 14C48 26 48 42 58 56Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="#E9DDCE"
        fillOpacity="0.22"
      />
      <path
        d="M36 32C24 28 16 20 12 10C22 12 30 20 36 32Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="#E9DDCE"
        fillOpacity="0.2"
      />
    </svg>
  );
}

/** Pequeno arranjo floral branco minimalista nos cantos inferiores (fiel à referência). */
function BottomBlossomAccent({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 130 110"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-0 z-[2] h-24 w-28 select-none sm:h-32 sm:w-36 ${
        flip ? 'right-0 -scale-x-100' : 'left-0'
      }`}
    >
      {/* Curva marrom escuro no canto com filete dourado */}
      <path d="M0 44C34 52 72 72 114 110H0V44Z" fill="#4A2416" />
      <path d="M0 40C36 48 76 68 120 110" stroke="#B88646" strokeWidth="1.8" />
      <path d="M0 48C32 56 68 74 104 110" stroke="#E9DDCE" strokeWidth="0.9" opacity="0.55" />

      {/* Hastes delicadas e florzinhas brancas estilo mosquitinho */}
      <g stroke="#B88646" strokeWidth="0.95" strokeLinecap="round" opacity="0.8">
        <path d="M22 104C24 76 30 56 42 36" />
        <path d="M12 102C18 80 20 62 18 42" />
        <path d="M36 106C44 86 56 72 72 60" />
        <path d="M26 70C36 62 46 54 58 48" />
      </g>
      {[
        [18, 42, 4.5],
        [28, 48, 3.8],
        [42, 36, 5],
        [34, 62, 4.2],
        [50, 52, 4.4],
        [58, 48, 3.6],
        [46, 72, 4.2],
        [62, 64, 4.5],
        [72, 60, 3.8],
        [22, 68, 4],
        [12, 58, 3.8],
        [30, 82, 4.6],
        [52, 84, 4.2],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#E9DDCE" strokeWidth="0.8" />
          <circle cx={cx} cy={cy} r={r * 0.34} fill="#E9DDCE" />
        </g>
      ))}
    </svg>
  );
}

export function BigDay({ onNavigate }: { onNavigate: (id: string) => void }) {
  return (
    <section
      id="grande-dia"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-[#FAF7F2] text-[#4A2416]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 48% at 50% 0%, rgba(233, 221, 206, 0.32) 0%, transparent 65%), radial-gradient(ellipse 75% 42% at 50% 100%, rgba(233, 221, 206, 0.35) 0%, transparent 68%)',
      }}
    >
      {/* Curva superior esquerda em marrom escuro com borda dourada envelhecida (fiel à referência) */}
      <svg
        viewBox="0 0 220 180"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[1] h-32 w-40 select-none sm:h-44 sm:w-56"
      >
        <defs>
          <linearGradient id="bigday-corner-tl" x1="0" y1="0" x2="180" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4A2416" />
            <stop offset="68%" stopColor="#653820" />
            <stop offset="100%" stopColor="#4A2416" />
          </linearGradient>
        </defs>
        <path d="M0 0H188C118 28 52 84 0 162V0Z" fill="url(#bigday-corner-tl)" />
        <path d="M0 64C46 34 106 12 178 0" stroke="#B88646" strokeWidth="1.8" opacity="0.9" />
        <path d="M0 166C54 88 122 30 194 0" stroke="#B88646" strokeWidth="1.4" opacity="0.7" />
      </svg>

      {/* Ornamentos botânicos lineares sutis nas laterais */}
      <BotanicalMarginSprig className="absolute -right-3 top-2 z-[1] h-28 w-24 sm:right-2 sm:top-4 sm:h-40 sm:w-36" />
      <BotanicalMarginSprig className="absolute -left-5 top-[15%] z-[1] h-28 w-24 -scale-x-100 opacity-75 sm:left-0 sm:h-36 sm:w-32" />
      <BotanicalMarginSprig className="absolute -right-5 top-[26%] z-[1] h-24 w-20 opacity-70 sm:right-2 sm:h-32 sm:w-28" />

      {/* Cantos inferiores curvos com florzinhas brancas */}
      <BottomBlossomAccent />
      <BottomBlossomAccent flip />

      {/* ===== CONTEÚDO PRINCIPAL DO CONVITE (MOBILE-FIRST + DESKTOP EDITORIAL) ===== */}
      <div
        className="relative z-10 mx-auto flex w-full max-w-[960px] flex-1 flex-col items-center px-4 pb-10 text-center sm:px-6 sm:pb-12"
        style={{
          paddingTop: 'max(1.5rem, calc(env(safe-area-inset-top) + 0.9rem))',
        }}
      >
        {/* 1. TOPO: Alianças + Átila & Cíntia + NOSSO CASAMENTO + Coração */}
        <header className="flex w-full flex-col items-center px-10 sm:px-12">
          <AgedGoldRingsCrest withHeart />

          <p className="font-display mt-2 text-[2.15rem] italic font-medium leading-[1.05] tracking-[0.02em] text-[#4A2416] min-[390px]:text-[2.45rem] sm:text-[2.85rem]">
            {siteConfig.coupleNames.groom} <span className="font-normal">&amp;</span> {siteConfig.coupleNames.bride}
          </p>

          <div className="mt-1.5 flex w-full max-w-[260px] items-center justify-center gap-2.5 sm:max-w-[300px]">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B88646]/85" />
            <span className="font-cinzel whitespace-nowrap text-[10px] font-medium tracking-[0.32em] text-[#4A2416] min-[390px]:text-[11px] sm:text-xs">
              NOSSO CASAMENTO
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B88646]/85" />
          </div>

          <HeartHairlineDivider />
        </header>

        {/* 2. TÍTULO PRINCIPAL: O Grande Dia + Floreio com coração + Subtítulo */}
        <div className="mt-2.5 flex w-full flex-col items-center sm:mt-3.5">
          <h1 className="font-display text-[3.15rem] italic font-medium leading-[1.02] tracking-[0.01em] text-[#4A2416] min-[390px]:text-[3.55rem] sm:text-[4.4rem] lg:text-[4.85rem]">
            O Grande Dia
          </h1>

          <TitleHeartFlourish />

          <p className="font-display mx-auto mt-1.5 max-w-[320px] text-[1.14rem] italic font-medium leading-[1.38] text-desc-ink min-[390px]:text-[1.22rem] sm:max-w-[440px] sm:text-[1.36rem]">
            O momento em que nossas histórias
            <br />
            se tornam uma só.
          </p>
        </div>

        {/* 3. CARROSSEL CINEMATOGRÁFICO DO LOUNGE REALIZART (centro nítido + laterais desfocadas) */}
        <div className="-mx-4 mt-4 w-[calc(100%+2rem)] sm:mx-0 sm:mt-5 sm:w-full">
          <VenueCarousel />
        </div>

        {/* 4. IDENTIFICAÇÃO DO LOCAL: LOCAL DO EVENTO / Lounge Realizart */}
        <div className="mt-4 flex w-full max-w-[540px] flex-col items-center sm:mt-5 sm:max-w-[680px] lg:max-w-[780px]">
          <div className="flex w-full max-w-[360px] items-center justify-center gap-3 sm:max-w-[440px]">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B88646]/85" />
            <span className="inline-flex items-center justify-center rounded-full border border-[#B88646] bg-gradient-to-b from-[#653820] to-[#4A2416] px-5 py-1.5 font-cinzel text-[10px] font-medium tracking-[0.26em] text-[#FAF7F2] shadow-[0_4px_12px_-4px_rgba(74,36,22,0.38)] sm:px-6 sm:text-[11px]">
              LOCAL DO EVENTO
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B88646]/85" />
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-2 sm:mt-3 sm:gap-3">
            <VenueLaurelSprig />
            <h2 className="font-display text-[2.2rem] font-semibold leading-[1.06] tracking-[0.01em] text-title min-[390px]:text-[2.5rem] sm:text-[3.1rem]">
              Lounge Realizart
            </h2>
            <VenueLaurelSprig flip />
          </div>

          <p className="font-display mt-1 text-[1.08rem] italic font-medium leading-snug text-desc-ink min-[390px]:text-[1.16rem] sm:text-[1.26rem]">
            O cenário escolhido para celebrar nosso amor.
          </p>
        </div>

        {/* 5. PAINEL DE INFORMAÇÕES DO CASAMENTO (Data | Horário | Endereço) */}
        <div className="mt-5 w-full max-w-[540px] rounded-[18px] border border-accent-gold/75 bg-[#FAF7F2]/96 px-3 py-4 shadow-[0_10px_26px_-18px_rgba(56,37,31,0.22)] backdrop-blur-xs sm:mt-6 sm:max-w-[680px] sm:rounded-[20px] sm:px-5 sm:py-5 lg:max-w-[780px]">
          <div className="grid grid-cols-1 divide-y divide-accent-gold/35 min-[420px]:grid-cols-3 min-[420px]:divide-x min-[420px]:divide-y-0">
            {/* DATA DA CERIMÔNIA */}
            <div className="flex flex-col items-center justify-center px-2 py-2.5 text-center min-[420px]:py-1">
              <CalendarDays
                className="h-6 w-6 text-icon-wood sm:h-7 sm:w-7"
                strokeWidth={1.65}
                aria-hidden="true"
              />
              <span className="mt-2 font-cinzel text-[10px] font-semibold tracking-[0.14em] text-subtitle uppercase sm:text-[10.5px]">
                DATA DA CERIMÔNIA
              </span>
              <span className="font-display lining-nums tabular-nums mt-1 text-[1.5rem] font-bold leading-tight text-title min-[420px]:text-[1.28rem] sm:text-[1.68rem]">
                20/02/2027
              </span>
            </div>

            {/* HORÁRIO DA CERIMÔNIA */}
            <div className="flex flex-col items-center justify-center px-2 py-2.5 text-center min-[420px]:py-1">
              <Clock
                className="h-6 w-6 text-icon-wood sm:h-7 sm:w-7"
                strokeWidth={1.65}
                aria-hidden="true"
              />
              <span className="mt-2 font-cinzel text-[10px] font-semibold tracking-[0.14em] text-subtitle uppercase sm:text-[10.5px]">
                HORÁRIO DA CERIMÔNIA
              </span>
              <span className="font-display lining-nums tabular-nums mt-1 text-[1.75rem] font-bold leading-tight text-title min-[420px]:text-[1.5rem] sm:text-[1.95rem]">
                16:30
              </span>
            </div>

            {/* ENDEREÇO */}
            <div className="flex flex-col items-center justify-center px-2 py-2.5 text-center min-[420px]:py-1">
              <MapPin
                className="h-6 w-6 text-icon-wood sm:h-7 sm:w-7"
                strokeWidth={1.65}
                aria-hidden="true"
              />
              <span className="mt-2 font-cinzel text-[10px] font-semibold tracking-[0.14em] text-subtitle uppercase sm:text-[10.5px]">
                ENDEREÇO
              </span>
              <span className="font-display mt-1 text-[1.18rem] font-bold leading-[1.2] text-title min-[420px]:text-[1.06rem] sm:text-[1.28rem]">
                Lounge Realizart
                <br />
                Fortaleza – CE
              </span>
            </div>
          </div>
        </div>

        {/* 6. BOTÃO DE LOCALIZAÇÃO FUNCIONAL — ENDEREÇO EXATO DO GOOGLE MAPS */}
        <div className="mt-5 flex w-full justify-center sm:mt-6">
          <a
            href={LOUNGE_REALIZART_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[52px] w-full max-w-[340px] items-center justify-center gap-3 rounded-full border-[1.5px] border-[#B88646] bg-gradient-to-b from-[#653820] to-[#4A2416] px-6 py-3 font-display text-[1.18rem] font-medium tracking-[0.01em] text-[#FAF7F2] shadow-[0_10px_24px_-8px_rgba(74,36,22,0.45),inset_0_1px_0_rgba(233,221,206,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-108 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88646] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] sm:min-h-[56px] sm:max-w-[380px] sm:text-[1.28rem]"
          >
            <MapPin className="h-5 w-5 shrink-0 text-[#E9DDCE]" strokeWidth={1.75} aria-hidden="true" />
            <span>Ver localização no mapa</span>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#E9DDCE]" strokeWidth={1.8} aria-hidden="true" />
          </a>
        </div>

        {/* 7. ORNAMENTO INFERIOR DE ALIANÇAS + NAVEGAÇÃO PARA LISTA DE PRESENTES */}
        <div className="mt-6 flex flex-col items-center gap-4 sm:mt-7">
          <AgedGoldRingsCrest withHeart={false} />

          <button
            type="button"
            onClick={() => onNavigate('presentes')}
            aria-label="Continuar para Lista de Presentes"
            className="group relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#B88646]/70 bg-[#FAF7F2] text-[#653820] shadow-xs transition-all duration-200 hover:scale-105 hover:border-[#B88646] hover:bg-[#E9DDCE]/60 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B88646]"
          >
            <ChevronsDown className="hero-chevron-float h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
