import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  Home,
  Loader2,
  MapPin,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Send,
  User,
  Users,
  X,
} from 'lucide-react';
import rings from '../assets/photos/rings.jpg';
import { siteConfig } from '../config/site';
import { SectionNavArrow } from '../components/SectionNavArrow';
import { useToast } from '../context/ToastContext';
import { useGuestName } from '../hooks/useGuestName';
import { downloadWeddingCalendarEvent } from '../utils/calendar';
import { recordRsvpSubmission } from '../services/weddingDataHub';
import type { RsvpSubmission } from '../types';

const LOUNGE_REALIZART_MAPS_URL =
  'https://maps.google.com/maps/place//data=!4m2!3m1!1s0x7c735ef032d79ef:0x7d80b9d6dcb0c893?entry=s&sa=X&ved=2ahUKEwiM9vaavNuYAxVKkZUCHeBrL7EQ4kB6BAgWEAA&hl=pt';

/** Formata números brasileiros de WhatsApp progressivamente: (85) 99999-9999 ou (85) 3333-4444 (aceita cola com +55). */
function formatBrazilWhatsApp(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  digits = digits.slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** Alianças entrelaçadas com pequeno coração superior (marrom intermediário e dourado). */
function RsvpRingsCrest() {
  return (
    <svg width="46" height="34" viewBox="0 0 46 34" fill="none" aria-hidden="true" className="mx-auto text-[#70452E]">
      <path
        d="M23 10.6S19.2 8 19.2 5.6A2.2 2.2 0 0 1 23 4.4a2.2 2.2 0 0 1 3.8 1.2c0 2.4-3.8 5-3.8 5Z"
        fill="#70452E"
      />
      <circle cx="17.2" cy="21.5" r="8.8" stroke="currentColor" strokeWidth="2.1" />
      <circle cx="28.8" cy="21.5" r="8.8" stroke="currentColor" strokeWidth="2.1" />
    </svg>
  );
}

/** Divisor fino dourado com coração centralizado. */
function RsvpHeartDivider() {
  return (
    <div className="mt-2.5 flex w-full max-w-[260px] items-center justify-center gap-3 text-[#B58A50]" aria-hidden="true">
      <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B58A50]" />
      <svg width="18" height="16" viewBox="0 0 24 22" fill="none" className="shrink-0">
        <path
          d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B58A50]" />
    </div>
  );
}

/** Flor branca estilizada com folhagens marrons para os cantos do convite. */
function BotanicalWhiteBlossomCluster({
  position,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const uid = useId();
  const isRight = position === 'tr' || position === 'br';
  const isBottom = position === 'bl' || position === 'br';
  const hasCornerWave = position !== 'tl';

  const posClass = {
    tl: 'left-0 top-0',
    tr: 'right-0 top-0 -scale-x-100',
    bl: 'left-0 bottom-0 -scale-y-100',
    br: 'right-0 bottom-0 -scale-x-100 -scale-y-100',
  }[position];

  return (
    <svg
      viewBox="0 0 170 170"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute z-[1] h-28 w-28 select-none sm:h-40 sm:w-40 ${posClass}`}
    >
      <defs>
        <linearGradient id={`${uid}-wave`} x1="0" y1="0" x2="150" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#442416" />
          <stop offset="70%" stopColor="#70452E" />
          <stop offset="100%" stopColor="#442416" />
        </linearGradient>
        <radialGradient id={`${uid}-petal`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#FAF7F2" />
          <stop offset="100%" stopColor="#F0E7DC" />
        </radialGradient>
      </defs>

      {/* Curva escura com filete dourado nos cantos TR, BL e BR (fiel à referência) */}
      {hasCornerWave && (
        <>
          <path
            d={isBottom ? 'M0 0H148C94 26 42 74 0 132V0Z' : 'M0 0H140C84 22 36 68 0 124V0Z'}
            fill={`url(#${uid}-wave)`}
          />
          <path
            d={isBottom ? 'M0 136C44 76 96 28 154 0' : 'M0 128C38 70 86 24 146 0'}
            stroke="#B58A50"
            strokeWidth="1.8"
          />
        </>
      )}

      {/* Folhagens em tons de marrom (#70452E e #442416) */}
      <g fill="#70452E" stroke="#442416" strokeWidth="0.7" opacity="0.88">
        <path d="M52 28C74 14 96 14 114 26C94 36 74 36 52 28Z" />
        <path d="M62 46C86 38 106 44 120 60C98 64 78 58 62 46Z" />
        <path d="M26 62C14 84 14 106 26 124C36 104 36 84 26 62Z" />
        <path d="M44 68C38 92 44 112 58 126C62 104 56 84 44 68Z" />
        <path d="M76 14C94 4 112 6 126 16C108 24 92 22 76 14Z" opacity="0.72" />
      </g>

      {/* Flor branca principal de 5 pétalas */}
      <g transform={isRight ? 'translate(54 58) scale(0.84)' : 'translate(42 42) scale(0.95)'}>
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-20"
            rx="12.5"
            ry="22"
            fill={`url(#${uid}-petal)`}
            stroke="#B58A50"
            strokeWidth="0.7"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#E9D5BF" />
        <circle cx="0" cy="0" r="3.2" fill="#B58A50" />
      </g>

      {/* Pequeno botão floral complementar */}
      <g transform="translate(88 32) scale(0.42)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-18"
            rx="11"
            ry="19"
            fill="#FFFFFF"
            stroke="#B58A50"
            strokeWidth="0.9"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="4.5" fill="#B58A50" />
      </g>
    </svg>
  );
}

/** Pequeno ornamento dourado na base do cartão Nosso Grande Dia. */
function BottomGoldFleur() {
  return (
    <svg
      width="110"
      height="16"
      viewBox="0 0 110 16"
      fill="none"
      aria-hidden="true"
      className="mx-auto text-[#B58A50]"
    >
      <path d="M4 9H42" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.75" />
      <path d="M68 9H106" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.75" />
      <path
        d="M55 13C52 9.5 47 7 47 4.5C47 2.8 48.6 1.8 50.2 2.4C52 3 53.6 5.4 55 8C56.4 5.4 58 3 59.8 2.4C61.4 1.8 63 2.8 63 4.5C63 7 58 9.5 55 13Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Rsvp({ onNavigate }: { onNavigate: (id: string) => void }) {
  const guestName = useGuestName();
  const [attending, setAttending] = useState<boolean | null>(true);
  const [guestsCount, setGuestsCount] = useState(1);
  const [name, setName] = useState(guestName);
  const [whatsapp, setWhatsapp] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submitTimerRef = useRef<number | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) window.clearTimeout(submitTimerRef.current);
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: Record<string, string> = {};
    const phoneDigits = whatsapp.replace(/\D/g, '');
    if (attending === null) nextErrors.attending = 'Diga se você poderá comparecer.';
    if (!name.trim()) nextErrors.name = 'Informe seu nome completo.';
    if (attending === true && phoneDigits.length < 10) {
      nextErrors.whatsapp = 'Informe um WhatsApp válido com DDD.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      const submission: RsvpSubmission = {
        attending: attending === true,
        guestsCount: attending ? guestsCount : 0,
        name: name.trim(),
        whatsapp: whatsapp.trim(),
        message: message.trim(),
        submittedAt: new Date().toISOString(),
      };
      try {
        recordRsvpSubmission(submission);
      } catch {
        // segue mesmo sem persistir localmente
      }

      setSubmitting(false);
      setSubmitted(true);
      showToast({
        title: attending ? 'Presença confirmada!' : 'Resposta registrada!',
        description: 'Obrigado por responder ao nosso convite.',
      });
    }, 380);
  };

  const handleCalendar = () => {
    downloadWeddingCalendarEvent();
    showToast({ title: 'Evento baixado (.ics)', description: 'Adicione ao calendário do seu celular.' });
  };

  return (
    <section
      id="rsvp"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-[#FAF7F2] pb-[max(2.6rem,env(safe-area-inset-bottom))] text-[#442416]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 85% 45% at 50% 0%, rgba(240, 231, 220, 0.55) 0%, transparent 66%), radial-gradient(ellipse 80% 45% at 50% 100%, rgba(240, 231, 220, 0.55) 0%, transparent 68%)',
        paddingTop: 'max(1.5rem, calc(env(safe-area-inset-top) + 0.85rem))',
      }}
    >
      {/* Elementos decorativos florais brancos com folhagens marrons nos 4 cantos */}
      <BotanicalWhiteBlossomCluster position="tl" />
      <BotanicalWhiteBlossomCluster position="tr" />
      <BotanicalWhiteBlossomCluster position="bl" />
      <BotanicalWhiteBlossomCluster position="br" />

      <div className="relative z-10 mx-auto flex w-full max-w-[540px] flex-1 flex-col items-center px-4 text-center sm:max-w-[660px] sm:px-6">
        {/* 1. CABEÇALHO FIEL À REFERÊNCIA */}
        <header className="ios-page-enter flex w-full flex-col items-center px-8 sm:px-10">
          <RsvpRingsCrest />

          <p className="font-display mt-1 text-[2.15rem] italic font-medium leading-[1.05] tracking-[0.02em] text-[#442416] min-[390px]:text-[2.45rem] sm:text-[2.9rem]">
            {siteConfig.coupleNames.groom} <span className="font-normal">&amp;</span> {siteConfig.coupleNames.bride}
          </p>

          <div className="mt-1 flex w-full max-w-[260px] items-center justify-center gap-2.5 sm:max-w-[300px]">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B58A50]" />
            <span className="font-cinzel whitespace-nowrap text-[10px] font-medium tracking-[0.3em] text-[#442416] min-[390px]:text-[11px] sm:text-xs">
              NOSSO CASAMENTO
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B58A50]" />
          </div>

          <h1 className="font-display mt-3 text-[1.78rem] font-semibold leading-[1.08] tracking-[0.005em] text-title min-[390px]:text-[2.02rem] min-[425px]:text-[2.22rem] sm:text-[3.15rem]">
            Confirmação de Presença
          </h1>

          <RsvpHeartDivider />

          <p className="font-display mt-2.5 text-[1.32rem] italic font-semibold leading-snug text-subtitle min-[390px]:text-[1.45rem] sm:text-[1.72rem]">
            Será uma alegria ter você conosco!
          </p>

          <p className="mx-auto mt-1.5 max-w-[360px] text-[13.5px] leading-[1.52] text-desc-ink min-[390px]:text-[14px] sm:max-w-[470px] sm:text-[14.5px]">
            Estamos preparando cada detalhe com muito carinho. Confirme sua presença para celebrar esse momento tão
            especial ao nosso lado.
          </p>
        </header>

        {/* 2. CARTÃO PRINCIPAL DO FORMULÁRIO DE CONFIRMAÇÃO */}
        {submitted ? (
          <div className="ios-page-enter mt-6 w-full space-y-4">
            <div className="rounded-[22px] border border-[#E5D4BE] bg-[#FFFDF9] p-1.5 shadow-[0_14px_34px_-18px_rgba(68,36,22,0.22)]">
              <div className="overflow-hidden rounded-[17px] border border-[#B58A50]/35 bg-gradient-to-b from-[#FFFFFF] to-[#FAF7F2]">
                <div className="relative h-32 overflow-hidden">
                  <img src={rings} alt="Alianças" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#FAF7F2] via-[#FAF7F2]/40 to-transparent" />
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full border border-[#B58A50]/60 bg-[#FAF7F2]/95 px-3 py-1 text-xs font-semibold text-[#442416] shadow-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#70452E]" />
                    {attending ? 'Presença Confirmada' : 'Resposta Registrada'}
                  </span>
                </div>

                <div className="px-5 pb-6 pt-3 text-center">
                  <h2 className="font-script text-4xl text-[#442416] sm:text-5xl">
                    {attending ? `Obrigado, ${name.trim().split(' ')[0]}!` : 'Obrigado pelo carinho!'}
                  </h2>
                  <p className="font-display mt-2 text-base text-[#442416] sm:text-lg">
                    {attending
                      ? `Reservamos ${guestsCount} ${guestsCount === 1 ? 'lugar' : 'lugares'} com muito carinho para celebrar conosco.`
                      : 'Sentiremos sua falta, mas agradecemos por nos avisar com tanto carinho.'}
                  </p>

                  {attending && (
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleCalendar}
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#B58A50] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#442416] transition-colors hover:bg-[#F0E7DC]"
                      >
                        <CalendarPlus className="h-4 w-4 text-[#70452E]" />
                        <span>Salvar Agenda</span>
                      </button>
                      <a
                        href={LOUNGE_REALIZART_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[#B58A50] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#442416] transition-colors hover:bg-[#F0E7DC]"
                      >
                        <MapPin className="h-4 w-4 text-[#70452E]" />
                        <span>Abrir Mapa</span>
                        <ExternalLink className="h-3 w-3 text-[#70452E]" />
                      </a>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate('presentes')}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#B58A50] bg-gradient-to-b from-[#653820] to-[#442416] px-4 text-sm font-medium text-[#FAF7F2] shadow-sm transition-all hover:brightness-108"
                    >
                      <Gift className="h-4 w-4" />
                      <span>Presentes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('final')}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#B58A50] bg-[#FAF7F2] px-4 text-sm font-medium text-[#442416] transition-colors hover:bg-[#F0E7DC]"
                    >
                      <ArrowRight className="h-4 w-4 text-[#70452E]" />
                      <span>Encerramento</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('inicio')}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#70452E] hover:text-[#442416] hover:underline"
                  >
                    <Home className="h-3.5 w-3.5" /> Voltar ao início
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="ios-page-enter mt-5 w-full rounded-[22px] border border-[#E5D4BE] bg-[#FFFDF9]/95 p-1.5 shadow-[0_14px_34px_-18px_rgba(68,36,22,0.22)] sm:mt-6 sm:rounded-[26px] sm:p-2">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[17px] border border-[#B58A50]/35 bg-gradient-to-b from-[#FFFFFF] via-[#FAF7F2] to-[#F7F0E6]/85 px-4 py-5 sm:rounded-[20px] sm:px-7 sm:py-6"
            >
              <h2 className="font-display text-center text-[1.42rem] font-semibold leading-snug text-[#442416] min-[390px]:text-[1.52rem] sm:text-[1.72rem]">
                Você estará presente no nosso grande dia?
              </h2>

              {/* Dois botões de seleção */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setAttending(true);
                    setErrors((prev) => ({ ...prev, attending: '' }));
                  }}
                  aria-pressed={attending === true}
                  className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[12px] px-3 py-2.5 text-[13px] font-semibold transition-all active:scale-[0.98] sm:text-[14px] ${
                    attending === true
                      ? 'border border-[#B58A50] bg-gradient-to-b from-[#653820] to-[#442416] text-[#FFFFFF] shadow-[0_6px_16px_-6px_rgba(68,36,22,0.45)]'
                      : 'border border-[#B58A50]/55 bg-[#FAF7F2] text-[#442416] hover:border-[#70452E] hover:bg-[#F0E7DC]/75'
                  }`}
                >
                  <Check
                    className={`h-4 w-4 shrink-0 ${attending === true ? 'text-[#FFFFFF]' : 'text-[#70452E]'}`}
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <span>Sim, estarei presente!</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAttending(false);
                    setErrors((prev) => ({ ...prev, attending: '', whatsapp: '' }));
                  }}
                  aria-pressed={attending === false}
                  className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[12px] px-3 py-2.5 text-[12.5px] font-medium transition-all active:scale-[0.98] sm:text-[13.5px] ${
                    attending === false
                      ? 'border border-[#B58A50] bg-gradient-to-b from-[#653820] to-[#442416] font-semibold text-[#FFFFFF] shadow-[0_6px_16px_-6px_rgba(68,36,22,0.45)]'
                      : 'border border-[#B58A50]/55 bg-[#FAF7F2] text-[#442416] hover:border-[#70452E] hover:bg-[#F0E7DC]/75'
                  }`}
                >
                  <span
                    className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                      attending === false
                        ? 'border-[#FFFFFF]/80 text-[#FFFFFF]'
                        : 'border-[#442416]/75 text-[#442416]'
                    }`}
                  >
                    <X className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span className="leading-tight">Infelizmente, não poderei ir.</span>
                </button>
              </div>
              {errors.attending && (
                <p role="alert" className="mt-2 text-center text-xs font-semibold text-[#8A2E24]">
                  {errors.attending}
                </p>
              )}

              {/* Quantidade de acompanhantes */}
              <div className={`mt-5 transition-opacity ${attending === false ? 'pointer-events-none opacity-45' : ''}`}>
                <p className="font-display flex items-center justify-center gap-2 text-[1.08rem] font-semibold text-[#442416] sm:text-[1.18rem]">
                  <Users className="h-5 w-5 text-[#70452E]" strokeWidth={1.65} aria-hidden="true" />
                  <span>Quantas pessoas irão com você?</span>
                </p>

                <div className="mx-auto mt-2.5 inline-flex items-center rounded-full border border-[#B58A50]/65 bg-[#FAF7F2] p-1 shadow-xs">
                  <button
                    type="button"
                    disabled={attending === false}
                    onClick={() => setGuestsCount((c) => Math.max(1, c - 1))}
                    aria-label="Diminuir quantidade de pessoas"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B58A50]/50 bg-[#F0E7DC] text-[#442416] transition-colors hover:bg-[#E5D4BE] active:scale-92 disabled:cursor-not-allowed sm:h-9 sm:w-9"
                  >
                    <Minus className="h-4 w-4" strokeWidth={2.2} />
                  </button>
                  <span className="font-display min-w-[3.4rem] text-center text-[1.45rem] font-bold lining-nums tabular-nums text-[#442416] sm:min-w-[4rem] sm:text-[1.6rem]">
                    {guestsCount}
                  </span>
                  <button
                    type="button"
                    disabled={attending === false}
                    onClick={() => setGuestsCount((c) => Math.min(10, c + 1))}
                    aria-label="Aumentar quantidade de pessoas"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B58A50]/50 bg-[#F0E7DC] text-[#442416] transition-colors hover:bg-[#E5D4BE] active:scale-92 disabled:cursor-not-allowed sm:h-9 sm:w-9"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              {/* Campos do formulário */}
              <div className="mt-5 space-y-2.5 text-left">
                {/* Nome completo */}
                <div>
                  <label htmlFor="rsvp-name" className="sr-only">
                    Seu nome completo
                  </label>
                  <div
                    className={`flex min-h-[46px] items-center gap-3 rounded-[10px] border px-3.5 transition-all ${
                      errors.name
                        ? 'border-[#9B3426] bg-[#9B3426]/[0.04] ring-2 ring-[#9B3426]/15'
                        : 'border-[#B58A50]/55 bg-[#F0E7DC]/55 focus-within:border-[#70452E] focus-within:bg-[#FFFFFF] focus-within:ring-2 focus-within:ring-[#B58A50]/25'
                    }`}
                  >
                    <User className="h-4 w-4 shrink-0 text-icon-wood" strokeWidth={1.75} aria-hidden="true" />
                    <input
                      id="rsvp-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="Seu nome completo"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'rsvp-name-err' : undefined}
                      className="w-full bg-transparent py-2.5 text-[14.5px] text-body-ink placeholder:text-aux-ink focus:outline-none"
                    />
                  </div>
                  {errors.name && (
                    <p id="rsvp-name-err" role="alert" className="mt-1 pl-2 text-xs font-medium text-[#8A2E24]">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* WhatsApp com máscara brasileira */}
                <div>
                  <label htmlFor="rsvp-whatsapp" className="sr-only">
                    Seu WhatsApp
                  </label>
                  <div
                    className={`flex min-h-[46px] items-center gap-3 rounded-[10px] border px-3.5 transition-all ${
                      errors.whatsapp
                        ? 'border-[#9B3426] bg-[#9B3426]/[0.04] ring-2 ring-[#9B3426]/15'
                        : 'border-[#B58A50]/55 bg-[#F0E7DC]/55 focus-within:border-[#70452E] focus-within:bg-[#FFFFFF] focus-within:ring-2 focus-within:ring-[#B58A50]/25'
                    }`}
                  >
                    <Phone className="h-4 w-4 shrink-0 text-icon-wood" strokeWidth={1.75} aria-hidden="true" />
                    <input
                      id="rsvp-whatsapp"
                      type="tel"
                      inputMode="numeric"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(formatBrazilWhatsApp(e.target.value));
                        if (errors.whatsapp) setErrors((prev) => ({ ...prev, whatsapp: '' }));
                      }}
                      placeholder={attending === false ? 'Seu WhatsApp (opcional)' : 'Seu WhatsApp  (85) 99999-9999'}
                      autoComplete="tel"
                      maxLength={15}
                      aria-invalid={Boolean(errors.whatsapp)}
                      aria-describedby={errors.whatsapp ? 'rsvp-wa-err' : undefined}
                      className="w-full bg-transparent py-2.5 text-[14.5px] tabular-nums text-body-ink placeholder:text-aux-ink focus:outline-none"
                    />
                  </div>
                  {errors.whatsapp && (
                    <p id="rsvp-wa-err" role="alert" className="mt-1 pl-2 text-xs font-medium text-[#8A2E24]">
                      {errors.whatsapp}
                    </p>
                  )}
                </div>

                {/* Mensagem especial (opcional) */}
                <div>
                  <label htmlFor="rsvp-msg" className="sr-only">
                    Deixe uma mensagem especial (opcional)
                  </label>
                  <div className="flex items-start gap-3 rounded-[10px] border border-accent-gold/55 bg-[#F0E7DC]/55 px-3.5 py-2.5 transition-all focus-within:border-icon-wood focus-within:bg-[#FFFFFF] focus-within:ring-2 focus-within:ring-accent-gold/25">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-icon-wood" strokeWidth={1.75} aria-hidden="true" />
                    <textarea
                      id="rsvp-msg"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Deixe uma mensagem especial (opcional)"
                      className="w-full resize-none bg-transparent text-[14.5px] leading-relaxed text-body-ink placeholder:text-aux-ink focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Botão principal: Confirmar minha presença → */}
              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex min-h-[52px] w-full max-w-[360px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.6px] border-[#B58A50] bg-gradient-to-b from-[#653820] via-[#4D2818] to-[#442416] px-6 py-3 font-display text-[1.18rem] font-medium tracking-[0.01em] text-[#FFFFFF] shadow-[0_10px_24px_-8px_rgba(68,36,22,0.48),inset_0_1px_0_rgba(240,231,220,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-108 active:scale-[0.98] disabled:opacity-70 sm:min-h-[54px] sm:text-[1.26rem]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Confirmando...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 text-[#F0E7DC]" strokeWidth={1.9} aria-hidden="true" />
                    <span>Confirmar minha presença</span>
                    <ArrowRight className="h-4 w-4 text-[#F0E7DC]" strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* 3. SEGUNDO CARTÃO: NOSSO GRANDE DIA + BOTÃO DE LOCALIZAÇÃO GOOGLE MAPS */}
        <div className="ios-page-enter mt-5 w-full rounded-[22px] border border-[#E5D4BE] bg-[#FFFDF9]/95 p-1.5 shadow-[0_14px_34px_-18px_rgba(68,36,22,0.2)] sm:mt-6 sm:rounded-[26px] sm:p-2">
          <div className="rounded-[17px] border border-[#B58A50]/35 bg-gradient-to-b from-[#FFFFFF] via-[#FAF7F2] to-[#F7F0E6]/85 px-4 pb-4 pt-5 sm:rounded-[20px] sm:px-6 sm:pb-5 sm:pt-6">
            {/* Cabeçalho: ——— NOSSO GRANDE DIA ——— */}
            <div className="mx-auto flex w-full max-w-[330px] items-center justify-center gap-3 sm:max-w-[380px]">
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B58A50]" />
              <h2 className="font-cinzel whitespace-nowrap text-[14px] font-semibold tracking-[0.18em] text-[#442416] sm:text-[16px]">
                NOSSO GRANDE DIA
              </h2>
              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B58A50]" />
            </div>

            {/* Três informações em colunas com divisórias douradas */}
            <div className="mt-4 grid grid-cols-1 divide-y divide-[#B58A50]/45 min-[360px]:grid-cols-3 min-[360px]:divide-x min-[360px]:divide-y-0">
              {/* DATA */}
              <div className="flex flex-col items-center justify-center px-1.5 py-2.5 min-[360px]:py-1 sm:px-2">
                <CalendarDays className="h-5 w-5 text-icon-wood min-[410px]:h-6 min-[410px]:w-6 sm:h-7 sm:w-7" strokeWidth={1.65} aria-hidden="true" />
                <span className="mt-1.5 font-cinzel text-[9.5px] font-semibold tracking-[0.16em] text-subtitle uppercase min-[410px]:text-[10px] sm:text-[10.5px]">
                  DATA
                </span>
                <span className="font-display mt-1 text-[0.98rem] font-bold leading-[1.18] text-title min-[410px]:text-[1.08rem] sm:text-[1.24rem]">
                  20 de fevereiro
                  <br />
                  de 2027
                </span>
              </div>

              {/* HORÁRIO */}
              <div className="flex flex-col items-center justify-center px-1.5 py-2.5 min-[360px]:py-1 sm:px-2">
                <Clock className="h-5 w-5 text-icon-wood min-[410px]:h-6 min-[410px]:w-6 sm:h-7 sm:w-7" strokeWidth={1.65} aria-hidden="true" />
                <span className="mt-1.5 font-cinzel text-[9.5px] font-semibold tracking-[0.16em] text-subtitle uppercase min-[410px]:text-[10px] sm:text-[10.5px]">
                  HORÁRIO
                </span>
                <span className="font-display lining-nums mt-1 text-[1.28rem] font-bold leading-tight text-title min-[410px]:text-[1.38rem] sm:text-[1.68rem]">
                  16h30
                </span>
              </div>

              {/* LOCAL */}
              <div className="flex flex-col items-center justify-center px-1.5 py-2.5 min-[360px]:py-1 sm:px-2">
                <MapPin className="h-5 w-5 text-icon-wood min-[410px]:h-6 min-[410px]:w-6 sm:h-7 sm:w-7" strokeWidth={1.65} aria-hidden="true" />
                <span className="mt-1.5 font-cinzel text-[9.5px] font-semibold tracking-[0.16em] text-subtitle uppercase min-[410px]:text-[10px] sm:text-[10.5px]">
                  LOCAL
                </span>
                <span className="font-display mt-1 text-[0.98rem] font-bold leading-[1.18] text-title min-[410px]:text-[1.08rem] sm:text-[1.22rem]">
                  Lounge Realizart
                  <br />
                  <span className="font-medium text-subtitle">Fortaleza – CE</span>
                </span>
              </div>
            </div>

            {/* Botão de localização no mapa (exato link Google Maps) */}
            <div className="mt-5 flex justify-center">
              <a
                href={LOUNGE_REALIZART_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full max-w-[300px] items-center justify-center gap-2.5 rounded-full border-[1.4px] border-[#B58A50] bg-[#FAF7F2] px-5 py-2.5 font-display text-[1.05rem] font-semibold text-[#442416] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F0E7DC] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B58A50] sm:max-w-[330px] sm:text-[1.12rem]"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#442416]" strokeWidth={1.85} aria-hidden="true" />
                <span>Ver localização no mapa</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#442416]" strokeWidth={1.9} aria-hidden="true" />
              </a>
            </div>

            <div className="mt-4">
              <BottomGoldFleur />
            </div>
          </div>
        </div>

        {/* Seta preservada para avançar à próxima seção (Encerramento) */}
        <SectionNavArrow currentSectionId="rsvp" onNavigate={onNavigate} className="mt-6" />
      </div>
    </section>
  );
}
