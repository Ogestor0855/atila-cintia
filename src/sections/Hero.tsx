import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import heroCouplePhoto from '../assets/hero/hero-couple-mobile.webp';
import { siteConfig } from '../config/site';
import { useGuestName } from '../hooks/useGuestName';
import { resolveSectionNavTarget } from '../utils/sectionFlow';

/** Ornamento circular delicado em dourado champagne (#C5A16A) envolvendo o monograma A&C. */
function HeroCircularMonogram() {
  const uid = useId();
  return (
    <div
      role="img"
      aria-label="Monograma A e C"
      className="relative inline-flex items-center justify-center"
    >
      <svg
        width="86"
        height="86"
        viewBox="0 0 104 104"
        fill="none"
        className="h-[74px] w-[74px] sm:h-[84px] sm:w-[84px]"
      >
        <defs>
          <linearGradient id={`${uid}-gold`} x1="12" y1="8" x2="92" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DFC08A" />
            <stop offset="52%" stopColor="#C5A16A" />
            <stop offset="100%" stopColor="#9A7443" />
          </linearGradient>
        </defs>

        {/* Duplo anel delicado dourado */}
        <circle cx="52" cy="52" r="45" stroke={`url(#${uid}-gold)`} strokeWidth="1.25" />
        <circle cx="52" cy="52" r="40" stroke="#E8DCCB" strokeWidth="1" />
        <circle
          cx="52"
          cy="52"
          r="38"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="0.7"
          strokeDasharray="2 3"
          opacity="0.7"
        />

        {/* Pequenos ramos botânicos sutis no topo e na base */}
        <g fill="#C5A16A" opacity="0.88">
          <ellipse cx="47.5" cy="9.5" rx="3.2" ry="1.35" transform="rotate(-22 47.5 9.5)" />
          <ellipse cx="56.5" cy="9.5" rx="3.2" ry="1.35" transform="rotate(22 56.5 9.5)" />
          <circle cx="52" cy="7.5" r="1.4" />
          <ellipse cx="47.5" cy="94.5" rx="3.2" ry="1.35" transform="rotate(22 47.5 94.5)" />
          <ellipse cx="56.5" cy="94.5" rx="3.2" ry="1.35" transform="rotate(-22 56.5 94.5)" />
          <circle cx="52" cy="96.5" r="1.4" />
        </g>

        {/* Monograma A&C centralizado */}
        <text
          x="52"
          y="58"
          textAnchor="middle"
          fill="#38251F"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontStyle: 'italic',
            fontWeight: 600,
            fontSize: '26px',
            letterSpacing: '0.03em',
          }}
        >
          A<tspan fill="#A47B45" fontSize="20" dx="1" dy="-1">&amp;</tspan>
          <tspan dx="1" dy="1">C</tspan>
        </text>
      </svg>
    </div>
  );
}

/** Flor branca delicada com folhagens em tons amadeirados (#76513B / #4A2C20 / #C5A16A). */
function HeroWoodlandBlossom({
  corner,
  className = '',
}: {
  corner: 'bl' | 'br' | 'tl' | 'tr';
  className?: string;
}) {
  const posClass = {
    tl: 'left-0 top-0',
    tr: 'right-0 top-0 -scale-x-100',
    bl: 'left-0 bottom-0 -scale-y-100',
    br: 'right-0 bottom-0 -scale-x-100 -scale-y-100',
  }[corner];

  return (
    <svg
      viewBox="0 0 210 210"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute z-[3] h-28 w-28 select-none opacity-92 sm:h-40 sm:w-40 lg:h-48 lg:w-48 ${posClass} ${className}`}
    >
      {/* Ramo fino dourado */}
      <path d="M12 178C26 122 68 68 158 20" stroke="#C5A16A" strokeWidth="1.25" opacity="0.72" />
      <path d="M22 146C46 112 88 78 134 54" stroke="#76513B" strokeWidth="0.95" opacity="0.45" />

      {/* Folhagens em tons amadeirados */}
      <ellipse cx="92" cy="26" rx="22" ry="7.5" transform="rotate(-18 92 26)" fill="#76513B" opacity="0.86" />
      <ellipse cx="128" cy="40" rx="18" ry="6" transform="rotate(-32 128 40)" fill="#4A2C20" opacity="0.76" />
      <ellipse cx="152" cy="22" rx="14" ry="4.5" transform="rotate(-14 152 22)" fill="#C5A16A" opacity="0.58" />
      <ellipse cx="26" cy="100" rx="22" ry="7.5" transform="rotate(74 26 100)" fill="#76513B" opacity="0.86" />
      <ellipse cx="48" cy="132" rx="18" ry="6" transform="rotate(52 48 132)" fill="#4A2C20" opacity="0.72" />
      <ellipse cx="22" cy="148" rx="14" ry="4.5" transform="rotate(82 22 148)" fill="#C5A16A" opacity="0.55" />

      {/* Flor branca principal */}
      <g transform="translate(46 46)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-21"
            rx="11.5"
            ry="21"
            fill="#FFFFFF"
            stroke="#E8DCCB"
            strokeWidth="1"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="6.5" fill="#C5A16A" />
        <circle cx="0" cy="0" r="2.8" fill="#FAF7F2" />
      </g>

      {/* Botão floral secundário */}
      <g transform="translate(88 68) scale(0.54)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-18"
            rx="10"
            ry="18"
            fill="#FAF7F2"
            stroke="#E8DCCB"
            strokeWidth="1.2"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="5.5" fill="#C5A16A" />
      </g>
    </svg>
  );
}

/** Pequeno coração dourado com linhas laterais delicadas. */
function HeroHeartOrnament() {
  return (
    <div className="flex w-full max-w-[230px] items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-accent-gold/70 to-accent-gold" />
      <svg width="17" height="15" viewBox="0 0 24 22" fill="none" className="shrink-0 text-accent-gold">
        <path
          d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C5A16A]/70 to-[#C5A16A]" />
    </div>
  );
}

export function Hero({ onNavigate }: { onNavigate: (id: string) => void }) {
  const guestName = useGuestName();
  const [leaving, setLeaving] = useState(false);

  const handleExplore = () => {
    if (leaving) return;
    setLeaving(true);
    const { targetId } = resolveSectionNavTarget('inicio');
    window.setTimeout(() => {
      onNavigate(targetId);
    }, 180);
  };

  return (
    <section
      id="inicio"
      className="hero-editorial-canvas relative flex min-h-[100svh] w-full flex-col overflow-x-clip text-body-ink"
    >
      {/* Moldura fina dourada ao redor de todo o convite */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-[10px] z-[2] sm:inset-[18px]">
        <div className="h-full w-full rounded-[22px] border border-[#C5A16A]/65 sm:rounded-[28px]" />
        <div className="absolute inset-[5px] rounded-[17px] border border-[#E8DCCB]/85 sm:rounded-[23px]" />
      </div>

      {/* Flores brancas delicadas + folhagens amadeiradas nos cantos */}
      <HeroWoodlandBlossom corner="tl" className="hidden md:block" />
      <HeroWoodlandBlossom corner="tr" className="hidden md:block" />
      <HeroWoodlandBlossom corner="bl" />
      <HeroWoodlandBlossom corner="br" />

      {/* ================================================================
          1. FOTOGRAFIA REAL DO CASAL NA PARTE SUPERIOR
          Transição orgânica suave para o fundo branco-gelo (#F5F1E9)
      ================================================================ */}
      <div className="relative z-[1] mx-auto w-full max-w-[560px] md:px-8 md:pt-6">
        <div className="hero-editorial-photo-fade relative h-[43svh] min-h-[296px] max-h-[405px] w-full overflow-hidden md:h-[43svh] md:min-h-[330px] md:max-h-[410px] md:rounded-t-[26px]">
          <img
            src={heroCouplePhoto}
            alt="Átila e Cíntia abraçados ao pôr do sol nas dunas"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="hero-photo-reveal h-full w-full select-none object-cover object-[50%_20%] md:object-[50%_25%]"
          />
          {/* Transição suave inferior para o branco-gelo (#F5F1E9) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(245, 241, 233, 0.1) 0%, rgba(245, 241, 233, 0) 22%, rgba(245, 241, 233, 0) 64%, rgba(245, 241, 233, 0.48) 81%, rgba(245, 241, 233, 0.94) 94%, #F5F1E9 100%)',
            }}
          />
          {/* Suavização sutil nas laterais em telas maiores para integrar ao papel branco-gelo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden md:block"
            style={{
              background:
                'linear-gradient(90deg, #F5F1E9 0%, rgba(245, 241, 233, 0.45) 7%, rgba(245, 241, 233, 0) 18%, rgba(245, 241, 233, 0) 82%, rgba(245, 241, 233, 0.45) 93%, #F5F1E9 100%)',
            }}
          />
        </div>
      </div>

      {/* ================================================================
          2. COMPOSIÇÃO EDITORIAL CENTRALIZADA
      ================================================================ */}
      <div
        className={`relative z-10 mx-auto -mt-11 flex w-full max-w-[460px] flex-1 flex-col items-center justify-between px-6 pb-4 text-center transition-all duration-300 ease-out sm:-mt-10 sm:max-w-[560px] sm:pb-5 ${
          leaving ? '-translate-y-2 opacity-30' : 'translate-y-0 opacity-100'
        }`}
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex w-full flex-col items-center">
          {/* Saudação personalizada preservada quando ?convidado= está presente */}
          {guestName && (
            <p className="hero-stagger-1 mb-2.5 rounded-full border border-accent-gold/60 bg-[#FAF7F2]/95 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-title shadow-xs">
              Especialmente para {guestName}
            </p>
          )}

          {/* MONOGRAMA A&C */}
          <div className="hero-stagger-1">
            <HeroCircularMonogram />
          </div>

          {/* NOMES: Átila & Cíntia (maior destaque textual) */}
          <h1 className="hero-stagger-2 font-script mt-1.5 px-2 text-[3.55rem] font-normal leading-[1.06] text-title min-[390px]:text-[3.95rem] sm:text-[4.85rem]">
            {siteConfig.coupleNames.groom} &amp; {siteConfig.coupleNames.bride}
          </h1>

          {/* IDENTIFICAÇÃO: NOSSO CASAMENTO */}
          <p className="hero-stagger-2 font-cinzel mt-1 text-[11.5px] font-semibold tracking-[0.34em] text-subtitle sm:text-xs">
            NOSSO CASAMENTO
          </p>

          {/* ELEMENTO DECORATIVO: Coração dourado + linhas laterais */}
          <div className="hero-stagger-3 mt-3 flex w-full justify-center sm:mt-3.5">
            <HeroHeartOrnament />
          </div>

          {/* FRASE PRINCIPAL */}
          <p className="hero-stagger-3 font-display mx-auto mt-3 max-w-[340px] text-[1.26rem] italic font-medium leading-[1.36] text-subtitle min-[390px]:text-[1.36rem] sm:mt-3.5 sm:max-w-[460px] sm:text-[1.54rem]">
            &ldquo;Dois corações, uma história e um novo capítulo para viver juntos.&rdquo;
          </p>

          {/* MENSAGEM COMPLEMENTAR */}
          <p className="hero-stagger-4 font-display mx-auto mt-2.5 max-w-[330px] text-[1.02rem] font-medium leading-[1.48] text-desc-ink min-[390px]:text-[1.08rem] sm:mt-2.5 sm:max-w-[440px] sm:text-[1.15rem]">
            Preparamos cada detalhe com muito carinho para compartilhar esse momento tão especial com você.
          </p>

          {/* BOTÃO PRINCIPAL: Explore nosso convite */}
          <div className="hero-stagger-5 mt-5 w-full max-w-[292px] sm:mt-5 sm:max-w-[316px]">
            <button
              type="button"
              onClick={handleExplore}
              className="hero-cta-wood inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center rounded-full px-7 py-3 font-display text-[1.2rem] font-semibold tracking-[0.02em] focus:outline-none focus-visible:ring-2 focus-visible:ring-title focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite"
            >
              <span>Explore nosso convite</span>
            </button>
          </div>
        </div>

        {/* INDICADOR INFERIOR: Pequena seta apontando para baixo */}
        <button
          type="button"
          onClick={handleExplore}
          aria-label="Rolar para a próxima seção do convite"
          className="hero-stagger-5 mt-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-icon-wood transition-colors hover:text-title focus:outline-none focus-visible:ring-2 focus-visible:ring-title"
        >
          <ChevronDown className="hero-arrow-float h-5 w-5 text-icon-wood" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
