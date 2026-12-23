import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import fundoImg from '../assets/invitation/fundo.webp';
import headerImg from '../assets/invitation/header-convite.webp';
import envelopeInteriorImg from '../assets/invitation/envelope-interior.webp';
import envelopePocketFrontImg from '../assets/invitation/envelope-pocket-front.webp';
import envelopeFlapOuterImg from '../assets/invitation/envelope-flap-outer.webp';
import envelopeFlapInnerImg from '../assets/invitation/envelope-flap-inner.webp';
import invitationCardImg from '../assets/invitation/invitation-card.webp';
import lacreDouradoImg from '../assets/invitation/lacre-dourado.webp';
import ctaToqueImg from '../assets/invitation/cta-toque.webp';

type IntroPhase =
  | 'closed'
  | 'seal-press'
  | 'seal-break'
  | 'flap-open'
  | 'card-rise'
  | 'card-present'
  | 'card-exit'
  | 'reveal-site';

interface WaxParticle {
  tx: string;
  ty: string;
  rot: string;
  size: number;
  delay: string;
}

interface GoldenMote {
  left: string;
  top: string;
  size: number;
  dur: string;
  delay: string;
}

const WAX_PARTICLES: readonly WaxParticle[] = [
  { tx: '-58px', ty: '-38px', rot: '-46deg', size: 5.5, delay: '0ms' },
  { tx: '60px', ty: '-32px', rot: '50deg', size: 5, delay: '15ms' },
  { tx: '-46px', ty: '48px', rot: '-60deg', size: 5, delay: '20ms' },
  { tx: '50px', ty: '44px', rot: '58deg', size: 5.5, delay: '25ms' },
  { tx: '-72px', ty: '8px', rot: '-32deg', size: 4, delay: '30ms' },
  { tx: '74px', ty: '6px', rot: '38deg', size: 4, delay: '35ms' },
  { tx: '-18px', ty: '-62px', rot: '-24deg', size: 4.5, delay: '10ms' },
  { tx: '22px', ty: '60px', rot: '36deg', size: 4.5, delay: '40ms' },
  { tx: '-34px', ty: '-50px', rot: '-75deg', size: 3.5, delay: '45ms' },
  { tx: '36px', ty: '-52px', rot: '70deg', size: 3.5, delay: '50ms' },
  { tx: '-54px', ty: '28px', rot: '-52deg', size: 3.5, delay: '55ms' },
  { tx: '44px', ty: '26px', rot: '62deg', size: 3.5, delay: '60ms' },
];

const GOLDEN_MOTES: readonly GoldenMote[] = [
  { left: '18%', top: '44%', size: 3.5, dur: '1900ms', delay: '0ms' },
  { left: '31%', top: '38%', size: 3, dur: '1650ms', delay: '220ms' },
  { left: '44%', top: '42%', size: 4, dur: '2050ms', delay: '110ms' },
  { left: '57%', top: '36%', size: 3.5, dur: '1750ms', delay: '340ms' },
  { left: '70%', top: '41%', size: 4, dur: '1950ms', delay: '160ms' },
  { left: '82%', top: '46%', size: 3, dur: '1680ms', delay: '400ms' },
  { left: '25%', top: '52%', size: 3, dur: '1820ms', delay: '480ms' },
  { left: '75%', top: '50%', size: 3.5, dur: '1860ms', delay: '260ms' },
];

const TIMING = {
  sealBreakMs: 220,
  flapOpenMs: 640,
  /** Cruzamento exato de 90deg para cubic-bezier(0.36, 0.06, 0.24, 1) em 860ms: 640 + 292ms */
  flapBehindMs: 932,
  cardRiseMs: 1260,
  cardPresentMs: 2350,
  /** Permanece exatamente 2s com a carta aberta (2350 + 2000ms) antes de ir automaticamente para a Hero */
  autoExitMs: 4350,
  exitRevealDelayMs: 300,
  exitCompleteDelayMs: 960,
  fastCompleteDelayMs: 420,
} as const;

function EnvelopeFlap3D({
  isFlapOpen,
  flapBehind,
}: {
  isFlapOpen: boolean;
  flapBehind: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="envelope-flap-stage pointer-events-none absolute inset-x-0 top-0"
      style={{
        height: '66.43%', // 376 / 566
        zIndex: flapBehind ? 12 : 30,
      }}
    >
      <div
        className="envelope-flap-3d relative h-full w-full"
        style={{
          transform: isFlapOpen ? 'rotateX(180deg)' : 'rotateX(0deg)',
        }}
      >
        {/* Face externa em papel marfim texturizado com folhas douradas */}
        <div className="envelope-flap-face envelope-flap-front absolute inset-0">
          <img
            src={envelopeFlapOuterImg}
            alt=""
            loading="eager"
            decoding="sync"
            className="h-full w-full select-none object-fill"
          />
        </div>

        {/* Face interna em ouro metálico damasco (rotateY(180deg) mantém a ponta apontando para CIMA) */}
        <div className="envelope-flap-face envelope-flap-back absolute inset-0">
          <img
            src={envelopeFlapInnerImg}
            alt=""
            loading="eager"
            decoding="sync"
            className="h-full w-full select-none object-fill"
          />
        </div>
      </div>
    </div>
  );
}

function WaxSealControl({
  phase,
  onOpen,
}: {
  phase: IntroPhase;
  onOpen: () => void;
}) {
  const isClosed = phase === 'closed';
  const isSealPressed = phase === 'seal-press';
  const isSealBreaking = phase === 'seal-break' || phase === 'flap-open';

  if (!isClosed && !isSealPressed && !isSealBreaking) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!isClosed}
      aria-label="Tocar no lacre dourado A&C para abrir o convite de casamento"
      className={`group absolute z-[35] flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light ${
        isClosed ? 'cursor-pointer' : 'pointer-events-none cursor-default'
      }`}
      style={{
        left: '37.8%',
        top: '39.5%',
        width: '24.4%',
        height: '36.7%',
      }}
    >
      {/* Aura dourada suave convidando ao toque */}
      {isClosed && (
        <span
          aria-hidden="true"
          className="seal-aura-pulse pointer-events-none absolute -inset-3 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 224, 140, 0.48) 0%, rgba(226, 172, 74, 0.18) 52%, transparent 74%)',
          }}
        />
      )}

      {/* Onda de luz dourada ao pressionar/romper */}
      {(isSealPressed || phase === 'seal-break') && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-5 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 238, 175, 0.78) 0%, rgba(238, 184, 78, 0.34) 48%, transparent 74%)',
            }}
          />
          <span
            aria-hidden="true"
            className="seal-touch-ripple pointer-events-none absolute inset-2 rounded-full border-2 border-[#fff0bd]"
            style={{
              boxShadow:
                '0 0 24px rgba(255, 218, 128, 0.92), inset 0 0 12px rgba(255, 232, 165, 0.65)',
            }}
          />
        </>
      )}

      {/* Lacre intacto / metade superior esquerda na ruptura */}
      <span
        className={`pointer-events-none absolute inset-0 block ${
          isSealBreaking ? 'seal-split-left' : 'transition-transform duration-200 ease-out'
        }`}
        style={{
          transform: !isSealBreaking ? (isSealPressed ? 'scale(0.91)' : 'scale(1)') : undefined,
          clipPath: isSealBreaking
            ? 'polygon(-25% -25%, 125% -25%, 62% 38%, 48% 52%, 34% 64%, -25% 125%)'
            : undefined,
        }}
      >
        <img
          src={lacreDouradoImg}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          className="h-full w-full select-none object-contain drop-shadow-[0_8px_12px_rgba(32,16,2,0.48)] transition-transform duration-200 group-hover:scale-[1.04] group-hover/envelope:scale-[1.04]"
        />
      </span>

      {/* Metade inferior direita na ruptura */}
      {isSealBreaking && (
        <span
          className="seal-split-right pointer-events-none absolute inset-0 block"
          style={{
            clipPath: 'polygon(125% -25%, 125% 125%, -25% 125%, 34% 64%, 48% 52%, 62% 38%)',
          }}
        >
          <img
            src={lacreDouradoImg}
            alt=""
            aria-hidden="true"
            className="h-full w-full select-none object-contain drop-shadow-[0_8px_12px_rgba(32,16,2,0.48)]"
          />
        </span>
      )}

      {/* Fissura luminosa dourada no rompimento */}
      {isSealBreaking && (
        <svg
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M80 18L61 38L48 52L35 64L20 82"
            stroke="#fff6d4"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="seal-crack-flash"
            style={{ filter: 'drop-shadow(0 0 8px rgba(255, 222, 128, 0.95))' }}
          />
        </svg>
      )}

      {/* Faíscas douradas da ruptura */}
      {isSealBreaking &&
        WAX_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="wax-shard-burst pointer-events-none absolute left-1/2 top-1/2 rounded-full"
            style={
              {
                width: p.size,
                height: p.size,
                marginLeft: -p.size / 2,
                marginTop: -p.size / 2,
                background:
                  idx % 2 === 0
                    ? 'radial-gradient(circle, #fff8dc 0%, #f0c25e 70%, #a86f1c 100%)'
                    : 'radial-gradient(circle, #fff4c8 0%, #ffd875 100%)',
                boxShadow: '0 0 10px rgba(255, 220, 128, 0.95)',
                animationDelay: p.delay,
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
              } as CSSProperties
            }
          />
        ))}
    </button>
  );
}

export function InvitationIntro({
  onRevealSite,
  onComplete,
}: {
  onRevealSite: () => void;
  onComplete: () => void;
}) {
  const [phase, setPhase] = useState<IntroPhase>('closed');
  const [flapBehind, setFlapBehind] = useState(false);

  const timersRef = useRef<number[]>([]);
  const startedRef = useRef(false);
  const finishingRef = useRef(false);
  const onRevealSiteRef = useRef(onRevealSite);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onRevealSiteRef.current = onRevealSite;
    onCompleteRef.current = onComplete;
  }, [onComplete, onRevealSite]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const finishToSite = useCallback(
    (fast = false) => {
      if (finishingRef.current) return;
      finishingRef.current = true;
      clearAllTimers();

      if (fast) {
        onRevealSiteRef.current();
        setPhase('reveal-site');
        schedule(() => onCompleteRef.current(), TIMING.fastCompleteDelayMs);
        return;
      }

      setPhase('card-exit');
      schedule(() => {
        onRevealSiteRef.current();
        setPhase('reveal-site');
      }, TIMING.exitRevealDelayMs);
      schedule(() => onCompleteRef.current(), TIMING.exitCompleteDelayMs);
    },
    [clearAllTimers, schedule],
  );

  const handleOpen = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    // 1. Reação tátil imediata no lacre dourado + onda luminosa
    setPhase('seal-press');

    // 2. Lacre se rompe diagonalmente em duas metades + faíscas douradas
    schedule(() => setPhase('seal-break'), TIMING.sealBreakMs);

    // 3. Aba superior real abre em 3D (0deg -> 180deg) revelando o ouro interno
    schedule(() => setPhase('flap-open'), TIMING.flapOpenMs);
    schedule(() => setFlapBehind(true), TIMING.flapBehindMs);

    // 4. Carta do convite desliza fisicamente para cima saindo do bolso do envelope
    schedule(() => setPhase('card-rise'), TIMING.cardRiseMs);

    // 5. Breve pausa elegante para apreciar o convite aberto
    schedule(() => setPhase('card-present'), TIMING.cardPresentMs);

    // 6. Transição automática e cinematográfica diretamente para a Hero do site
    schedule(() => finishToSite(false), TIMING.autoExitMs);
  }, [finishToSite, schedule]);

  const handleSkip = useCallback(() => {
    startedRef.current = true;
    finishToSite(true);
  }, [finishToSite]);

  // Limpeza garantida de timers apenas na desmontagem
  useEffect(() => clearAllTimers, [clearAllTimers]);

  // Bloqueio de scroll + atalho Escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleSkip]);

  const isClosed = phase === 'closed';
  const isSealPressed = phase === 'seal-press';
  const isFlapOpen =
    phase === 'flap-open' ||
    phase === 'card-rise' ||
    phase === 'card-present' ||
    phase === 'card-exit' ||
    phase === 'reveal-site';
  const isCardRising =
    phase === 'card-rise' ||
    phase === 'card-present' ||
    phase === 'card-exit' ||
    phase === 'reveal-site';
  const isCardPresent = phase === 'card-present';
  const isExiting = phase === 'card-exit' || phase === 'reveal-site';
  const showGoldenGlow =
    phase === 'flap-open' || phase === 'card-rise' || phase === 'card-present';

  // Posição do conjunto completo do envelope no palco
  const envelopeTransform = isExiting
    ? 'translateY(34%) scale(1.03)'
    : isFlapOpen
      ? 'translateY(36%) scale(1)'
      : isSealPressed
        ? 'translateY(0%) scale(0.992)'
        : 'translateY(0%) scale(1)';

  // Movimento físico da carta deslizando de dentro do bolso frontal para cima
  const cardTransform = isExiting
    ? 'translateY(-55%) scale(1.03)'
    : isCardRising
      ? 'translateY(-50%) scale(1)'
      : isFlapOpen
        ? 'translateY(-4%) scale(0.99)'
        : 'translateY(2%) scale(0.985)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Convite especial de casamento de Átila e Cíntia"
      className={`envelope-motion invitation-silk-bg fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-[680ms] ease-out ${
        phase === 'reveal-site' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* ===== BOTÃO DISCRETO DE PULAR ABERTURA ===== */}
      {phase !== 'reveal-site' && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed right-4 z-[60] cursor-pointer rounded-full border border-coffee/25 bg-pure-white/95 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-ink-black uppercase shadow-sm backdrop-blur-md transition-all hover:border-coffee hover:bg-beige-soft active:scale-95"
          style={{ top: 'max(0.9rem, env(safe-area-inset-top))' }}
        >
          Pular
        </button>
      )}

      {/* ===== PALCO PROPORCIONAL EXATO (941 × 1672) — PRESERVA FLORES E MOLDURA EM TODAS AS TELAS ===== */}
      <div
        className="relative z-10 aspect-[941/1672] shrink-0"
        style={{
          width: 'min(100vw, calc(100svh * 941 / 1672))',
          height: 'min(100svh, calc(100vw * 1672 / 941))',
        }}
      >
        {/* Fundo original completo (flores azuis + folhas douradas + moldura) */}
        <img
          src={fundoImg}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="invitation-stage-bg pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-center"
        />

        {/* 1. CABEÇALHO ORIGINAL LIMPO */}
        <img
          src={headerImg}
          alt="Átila & Cíntia — Você recebeu um Convite Especial"
          loading="eager"
          decoding="sync"
          className="pointer-events-none absolute origin-top select-none object-contain transition-all duration-[820ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            left: '11.4%',
            top: '7.5%',
            width: '77.2%',
            height: '33.5%',
            zIndex: 14,
            opacity: isExiting ? 0 : isCardRising ? 0.94 : 1,
            transform: isFlapOpen ? 'translateY(-11%) scale(0.84)' : 'translateY(0%) scale(1)',
          }}
        />

        {/* 2. ILUMINAÇÃO DOURADA QUENTE EMANANDO DO ENVELOPE AO ABRIR */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute transition-all duration-700 ease-out"
          style={{
            left: '2%',
            top: '28%',
            width: '96%',
            height: '58%',
            zIndex: 15,
            opacity: isExiting ? 0 : showGoldenGlow ? 1 : 0,
            transform: showGoldenGlow ? 'scale(1)' : 'scale(0.74)',
            background:
              'radial-gradient(ellipse 66% 52% at 50% 48%, rgba(255, 224, 140, 0.44) 0%, rgba(235, 178, 72, 0.18) 46%, transparent 76%)',
            filter: 'blur(18px)',
          }}
        />

        {/* Partículas douradas suaves subindo durante a abertura */}
        {showGoldenGlow && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[28]">
            {GOLDEN_MOTES.map((mote, idx) => (
              <span
                key={idx}
                className="gold-mote-rise absolute rounded-full"
                style={
                  {
                    left: mote.left,
                    top: mote.top,
                    width: mote.size,
                    height: mote.size,
                    background: 'radial-gradient(circle, #fff8de 0%, #f5c869 65%, transparent 100%)',
                    boxShadow: '0 0 10px rgba(255, 224, 140, 0.9)',
                    '--dur': mote.dur,
                    '--delay': mote.delay,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* 3. CONJUNTO FÍSICO UNIFICADO DO ENVELOPE (852 × 566, contexto de empilhamento isolado) */}
        <div
          className="group/envelope absolute isolate"
          style={{
            left: '6.5%',
            top: '43.4%',
            width: '87.0%',
            height: '31.8%',
            zIndex: 20,
            transform: envelopeTransform,
            opacity: isExiting ? 0.08 : 1,
            transition: isExiting
              ? 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease-out'
              : 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms ease',
            willChange: 'transform',
          }}
        >
          {/* Área clicável de conveniência sobre o envelope fechado (pointer-only, sem duplicar foco) */}
          {isClosed && (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={handleOpen}
              className="absolute inset-0 z-[31] cursor-pointer rounded-md bg-transparent"
            />
          )}

          {/* Área clicável de conveniência sobre a carta aberta para entrar imediatamente */}
          {isCardPresent && (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => finishToSite(false)}
              className="absolute inset-x-[6%] -top-[68%] bottom-0 z-[40] cursor-pointer rounded-xl bg-transparent"
            />
          )}

          {/* 3A. INTERIOR DE MADEIRA MARROM (fundo interno do envelope) */}
          <img
            src={envelopeInteriorImg}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
            className="pointer-events-none absolute inset-0 z-[10] h-full w-full select-none object-fill drop-shadow-[0_18px_28px_rgba(44,20,8,0.36)]"
          />

          {/* 3B. ABA SUPERIOR 3D REAL (dobradiça exata no vinco superior y=14px) */}
          <EnvelopeFlap3D isFlapOpen={isFlapOpen} flapBehind={flapBehind} />

          {/* Sombra realista projetada pela aba fechada sobre o bolso (dissolve suavemente ao abrir, fora do preserve-3d) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[4%] top-[8%] z-[25] h-[56%] transition-opacity duration-500 ease-out"
            style={{
              opacity: isFlapOpen ? 0 : 0.45,
              background:
                'radial-gradient(ellipse 68% 45% at 50% 62%, rgba(28, 16, 4, 0.48) 0%, transparent 72%)',
              filter: 'blur(8px)',
            }}
          />

          {/* 3C. COMPARTIMENTO INTERNO + CARTA REAL DESLIZANDO FISICAMENTE PARA CIMA */}
          <div
            aria-hidden={!isFlapOpen}
            className="pointer-events-none absolute inset-x-0 bottom-[4.2%] top-[-118%] z-[16] overflow-hidden"
            style={{ visibility: isFlapOpen ? 'visible' : 'hidden' }}
          >
            <div
              className="absolute bottom-0 left-[10.4%] w-[79.2%] will-change-transform"
              style={{
                aspectRatio: '676 / 584',
                transform: cardTransform,
                opacity: isFlapOpen ? 1 : 0,
                transition: isExiting
                  ? 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out'
                  : isCardRising
                    ? 'transform 980ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out'
                    : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out',
              }}
            >
              <div className="relative h-full w-full overflow-hidden rounded-[4.2%] shadow-[0_16px_32px_rgba(44,20,8,0.34)]">
                <img
                  src={invitationCardImg}
                  alt="Convite de Casamento de Átila e Cíntia — Nosso Casamento — Juntos, iniciamos um novo capítulo da nossa história — 20 de fevereiro de 2027, Cerimônia às 16h30"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full select-none object-cover"
                />
                {/* Reflexo dourado sutil deslizando sobre o papel ao emergir */}
                {(phase === 'card-rise' || phase === 'card-present') && (
                  <div
                    aria-hidden="true"
                    className="card-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(255, 248, 224, 0.42) 50%, transparent 100%)',
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* 3D. BOLSO FRONTAL EM PAPEL MARFIM COM FOLHAS DOURADAS */}
          <img
            src={envelopePocketFrontImg}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
            className="pointer-events-none absolute inset-0 z-[22] h-full w-full select-none object-fill"
            style={{
              filter: isCardRising
                ? 'drop-shadow(0 -3px 10px rgba(38,22,4,0.34))'
                : 'drop-shadow(0 -1px 4px rgba(38,22,4,0.18))',
              transition: 'filter 600ms ease-out',
            }}
          />

          {/* 3E. LACRE DOURADO ORGÂNICO ÚNICO */}
          <WaxSealControl phase={phase} onOpen={handleOpen} />
        </div>

        {/* 4. BOTÃO INFERIOR ORIGINAL ("Toque no convite para abrir") */}
        <button
          type="button"
          onClick={handleOpen}
          disabled={!isClosed}
          aria-hidden={!isClosed}
          aria-label="Toque no convite para abrir"
          className={`absolute z-[30] cursor-pointer transition-all duration-500 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light active:scale-[0.97] ${
            isClosed
              ? 'visible translate-y-0 opacity-100'
              : 'pointer-events-none invisible translate-y-4 opacity-0'
          }`}
          style={{
            left: '16.6%',
            top: '79.2%',
            width: '66.8%',
            height: '9.5%',
          }}
        >
          <img
            src={ctaToqueImg}
            alt="Toque no convite para abrir"
            loading="eager"
            decoding="sync"
            className="h-full w-full select-none object-contain drop-shadow-[0_10px_20px_rgba(48,22,8,0.34)] transition-transform duration-200 hover:scale-[1.02]"
          />
        </button>
      </div>

      {/* ===== VÉU SUAVE OFF-WHITE E CHAMPAGNE NA TRANSIÇÃO FINAL PARA O SITE ===== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-[520ms] ease-out"
        style={{
          opacity: phase === 'card-exit' ? 0.72 : 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 255, 255, 0.85) 0%, rgba(250, 248, 245, 0.92) 62%, rgba(240, 233, 223, 0.98) 100%)',
        }}
      />
    </div>
  );
}
