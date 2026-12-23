import { useId, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Gift,
  Home,
  Lock,
  MapPin,
  Users,
  XCircle,
} from 'lucide-react';
import coupleSeaOriginal from '../assets/final/couple-sea-original.webp';
import floralCornerBl from '../assets/final/floral-corner-bl.webp';
import floralCornerBr from '../assets/final/floral-corner-br.webp';
import { siteConfig } from '../config/site';
import { ModalSheet } from '../components/ui';
import type { RsvpSubmission } from '../types';

function readLocalRsvps(): RsvpSubmission[] {
  try {
    const raw = window.localStorage.getItem('casamento:rsvps');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RsvpSubmission[]) : [];
  } catch {
    return [];
  }
}

/** Alianças entrelaçadas com coração superior em marrom café (#75452D). */
function FinalRingsHeartCrest() {
  return (
    <div className="flex items-center justify-center gap-3 text-[#75452D]" aria-hidden="true">
      <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#C69A58] sm:w-14" />
      <svg width="46" height="36" viewBox="0 0 46 36" fill="none" className="shrink-0">
        <path
          d="M23 11.2S19.1 8.5 19.1 5.9A2.3 2.3 0 0 1 23 4.6a2.3 2.3 0 0 1 3.9 1.3c0 2.6-3.9 5.3-3.9 5.3Z"
          fill="#442416"
        />
        <circle cx="17.2" cy="22.5" r="9.2" stroke="currentColor" strokeWidth="2.15" />
        <circle cx="28.8" cy="22.5" r="9.2" stroke="currentColor" strokeWidth="2.15" />
      </svg>
      <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#C69A58] sm:w-14" />
    </div>
  );
}

/** Traço ondulado marrom café com coração centralizado abaixo de "Até lá!". */
function ScriptHeartUnderline() {
  return (
    <div className="mt-1 flex items-center justify-center gap-2 text-[#75452D]" aria-hidden="true">
      <svg width="96" height="12" viewBox="0 0 96 12" fill="none" className="w-20 sm:w-28">
        <path
          d="M2 7C26 11 54 2 94 7"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <svg width="20" height="18" viewBox="0 0 24 22" fill="none" className="shrink-0">
        <path
          d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      <svg width="96" height="12" viewBox="0 0 96 12" fill="none" className="w-20 -scale-x-100 sm:w-28">
        <path
          d="M2 7C26 11 54 2 94 7"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Onda orgânica curva superior unindo a fotografia do casal ao fundo branco quente (#FFF9F1). */
function TopPhotoOrganicWave() {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 1000 138"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-[-1px] z-10 block h-[78px] w-full sm:h-[104px] lg:h-[124px]"
    >
      <defs>
        <linearGradient id={`${uid}-brown`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#442416" />
          <stop offset="28%" stopColor="#75452D" />
          <stop offset="50%" stopColor="#442416" />
          <stop offset="72%" stopColor="#75452D" />
          <stop offset="100%" stopColor="#442416" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C69A58" />
          <stop offset="30%" stopColor="#E9D5BF" />
          <stop offset="50%" stopColor="#C69A58" />
          <stop offset="70%" stopColor="#E9D5BF" />
          <stop offset="100%" stopColor="#C69A58" />
        </linearGradient>
      </defs>

      {/* Camada marrom café / marrom escuro nas laterais */}
      <path
        d="M0 44 C 130 96, 260 12, 500 8 C 740 12, 870 96, 1000 44 L 1000 138 L 0 138 Z"
        fill={`url(#${uid}-brown)`}
      />

      {/* Filete dourado superior acompanhando a onda escura */}
      <path
        d="M0 44 C 130 96, 260 12, 500 8 C 740 12, 870 96, 1000 44"
        fill="none"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2.8"
      />

      {/* Domo orgânico principal em branco quente (#FFF9F1) */}
      <path
        d="M0 98 C 160 100, 290 12, 500 12 C 710 12, 840 100, 1000 98 L 1000 138 L 0 138 Z"
        fill="#FFF9F1"
      />

      {/* Contorno dourado suave realçando a curva do domo branco quente */}
      <path
        d="M0 98 C 160 100, 290 12, 500 12 C 710 12, 840 100, 1000 98"
        fill="none"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="3.6"
      />
    </svg>
  );
}

/** Onda orgânica inferior decorativa em marrom escuro (#442416) e dourado suave (#C69A58). */
function BottomEditorialWave() {
  const uid = useId();
  return (
    <div aria-hidden="true" className="pointer-events-none relative z-10 mt-auto w-full select-none overflow-hidden pt-2">
      <svg
        viewBox="0 0 1000 68"
        preserveAspectRatio="none"
        className="block h-[42px] w-full sm:h-[54px] lg:h-[64px]"
      >
        <defs>
          <linearGradient id={`${uid}-bgold`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C69A58" />
            <stop offset="50%" stopColor="#E9D5BF" />
            <stop offset="100%" stopColor="#C69A58" />
          </linearGradient>
        </defs>
        <path
          d="M0 10 C 160 58, 340 58, 500 32 C 660 6, 840 62, 1000 10 L 1000 68 L 0 68 Z"
          fill="#442416"
        />
        <path
          d="M0 10 C 160 58, 340 58, 500 32 C 660 6, 840 62, 1000 10"
          fill="none"
          stroke={`url(#${uid}-bgold)`}
          strokeWidth="3.2"
        />
      </svg>
    </div>
  );
}

export function Final({
  onRestart,
  onNavigate,
  onOpenAdmin,
}: {
  onRestart: () => void;
  onNavigate: (id: string) => void;
  onOpenAdmin?: () => void;
}) {
  const [guestListOpen, setGuestListOpen] = useState(false);

  const rsvps = readLocalRsvps();
  const confirmedList = rsvps.filter((r) => r.attending);
  const declinedList = rsvps.filter((r) => !r.attending);
  const totalConfirmedPeople = confirmedList.reduce((acc, r) => acc + Math.max(1, r.guestsCount || 1), 0);

  return (
    <section
      id="final"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-[#FFF9F1] text-[#442416]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 90% 55% at 50% 62%, rgba(245, 235, 221, 0.55) 0%, transparent 72%)',
      }}
    >
      {/* 1. TOPO: FOTOGRAFIA ORIGINAL DO CASAL EM LARGURA TOTAL + TRANSIÇÃO CURVA ORGÂNICA */}
      <div className="ios-fade-enter relative w-full overflow-hidden bg-[#E9D5BF]">
        <img
          src={coupleSeaOriginal}
          alt="Átila e Cíntia abraçados nas falésias à beira-mar"
          width={1280}
          height={853}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block h-[330px] w-full select-none object-cover object-[50%_24%] min-[390px]:h-[370px] sm:h-[460px] sm:object-[50%_38%] lg:h-[520px] lg:object-[50%_48%]"
        />
        {/* Leve proteção superior para o botão flutuante do menu sem alterar as cores da foto */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#442416]/25 to-transparent"
        />

        {/* Transição curva orgânica em marrom e dourado */}
        <TopPhotoOrganicWave />
      </div>

      {/* 2. CORPO EDITORIAL EM BRANCO QUENTE (#FFF9F1) E OFF-WHITE (#F5EBDD) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[540px] flex-1 flex-col items-center px-4 pb-6 text-center sm:max-w-[700px] sm:px-6 lg:max-w-[780px]">
        {/* IDENTIDADE DO CASAL (encaixada sobre o ápice do domo curvo) */}
        <header className="ios-page-enter -mt-12 flex flex-col items-center sm:-mt-16">
          <FinalRingsHeartCrest />

          <p className="font-display mt-1 text-[2.15rem] italic font-medium leading-[1.05] tracking-[0.02em] text-[#442416] min-[390px]:text-[2.45rem] sm:text-[2.95rem]">
            {siteConfig.coupleNames.groom} <span className="font-normal">&amp;</span> {siteConfig.coupleNames.bride}
          </p>

          <div className="mt-1 flex w-full max-w-[260px] items-center justify-center gap-2.5 sm:max-w-[300px]">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#75452D]/65" />
            <span className="font-cinzel whitespace-nowrap text-[10px] font-medium tracking-[0.3em] text-[#442416] min-[390px]:text-[11px] sm:text-xs">
              NOSSO CASAMENTO
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#75452D]/65" />
          </div>
        </header>

        {/* MENSAGEM PRINCIPAL: Até lá! + Coração + Texto de agradecimento */}
        <div className="ios-page-enter mt-2 flex flex-col items-center sm:mt-3">
          <h1 className="font-script px-2 text-[4.1rem] font-normal leading-[1.02] text-[#442416] min-[390px]:text-[4.6rem] sm:text-[5.5rem]">
            Até lá!
          </h1>

          <ScriptHeartUnderline />

          <p className="font-display mx-auto mt-3 max-w-[340px] text-[1.08rem] font-normal leading-[1.42] text-[#442416] min-[390px]:text-[1.16rem] sm:max-w-[500px] sm:text-[1.3rem]">
            Obrigado por fazer parte dessa história.
            <br />
            Cada confirmação, mensagem e carinho tornam esse momento ainda mais especial.
          </p>
        </div>

        {/* TRÊS CARDS INTERATIVOS (Acabamento editorial com moldura dupla e destaque para Lista de Presentes) */}
        <div className="mt-6 grid w-full grid-cols-3 items-stretch gap-2 sm:mt-8 sm:gap-4">
          {/* Card 1: Confirme sua Presença */}
          <button
            type="button"
            onClick={() => onNavigate('rsvp')}
            className="group relative flex cursor-pointer flex-col rounded-[18px] border border-[#C5A16A]/65 bg-[#FFFFFF] p-1 text-center shadow-[0_12px_28px_-16px_rgba(56,37,31,0.24)] transition-all duration-300 hover:-translate-y-1 hover:border-[#A47B45] hover:shadow-[0_18px_34px_-16px_rgba(56,37,31,0.32)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A47B45] sm:rounded-[22px] sm:p-1.5"
          >
            <span className="flex h-full w-full flex-col items-center justify-between rounded-[14px] border border-[#E8DCCB] bg-gradient-to-b from-[#FFFFFF] via-[#FAF7F2] to-[#F3EBE0] px-1.5 py-3.5 sm:rounded-[17px] sm:px-3.5 sm:py-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A16A]/55 bg-[#FAF7F2] text-icon-wood shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-transform duration-300 group-hover:scale-105 group-hover:border-[#A47B45] sm:h-12 sm:w-12">
                <CalendarCheck className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.65} aria-hidden="true" />
              </span>
              <span className="font-display mt-2.5 text-[13.5px] font-semibold leading-[1.2] text-title min-[390px]:text-[15px] sm:text-[1.22rem]">
                Confirme
                <br />
                sua Presença
              </span>
              <span aria-hidden="true" className="my-2 h-px w-8 bg-gradient-to-r from-transparent via-[#C5A16A]/70 to-transparent sm:my-2.5 sm:w-12" />
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C5A16A]/55 bg-[#38251F] text-[#FFFFFF] shadow-xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-[#5E3B29] sm:h-8 sm:w-8">
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} aria-hidden="true" />
              </span>
            </span>
          </button>

          {/* Card 2: Lista de Presentes (Destaque Especial em marrom amadeirado e dourado champanhe) */}
          <button
            type="button"
            onClick={() => onNavigate('presentes')}
            className="group relative -translate-y-1 flex cursor-pointer flex-col rounded-[18px] border-[1.5px] border-[#C5A16A] bg-gradient-to-b from-[#664230] via-[#4B3124] to-[#38251F] p-1 text-center shadow-[0_18px_36px_-14px_rgba(56,37,31,0.46),0_0_0_1px_rgba(197,161,106,0.28)] transition-all duration-300 hover:-translate-y-2 hover:brightness-106 hover:shadow-[0_22px_42px_-14px_rgba(56,37,31,0.54)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A47B45] sm:-translate-y-1.5 sm:rounded-[22px] sm:p-1.5"
          >
            <span className="relative flex h-full w-full flex-col items-center justify-between rounded-[14px] border border-[#C5A16A]/45 bg-gradient-to-b from-white/[0.06] to-transparent px-1.5 py-3.5 sm:rounded-[17px] sm:px-3.5 sm:py-5">
              {/* Pequeno detalhe ornamental dourado no topo do card em destaque */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[1px] left-1/2 h-[2px] w-10 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-[#E9D5BF] to-transparent sm:w-14"
              />
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A16A]/75 bg-[#FAF7F2]/14 text-[#FAF7F2] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-300 group-hover:scale-108 sm:h-12 sm:w-12">
                <Gift className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.65} aria-hidden="true" />
              </span>
              <span className="font-display mt-2.5 text-[14px] font-semibold leading-[1.2] text-[#FFFFFF] min-[390px]:text-[15.5px] sm:text-[1.26rem]">
                Lista de
                <br />
                Presentes
              </span>
              <span aria-hidden="true" className="my-2 h-px w-8 bg-gradient-to-r from-transparent via-[#C5A16A]/85 to-transparent sm:my-2.5 sm:w-12" />
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C5A16A] bg-[#FAF7F2] text-[#38251F] shadow-sm transition-transform duration-200 group-hover:translate-x-0.5 sm:h-8 sm:w-8">
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </span>
          </button>

          {/* Card 3: Lista de Convidados */}
          <button
            type="button"
            onClick={() => setGuestListOpen(true)}
            className="group relative flex cursor-pointer flex-col rounded-[18px] border border-[#C5A16A]/65 bg-[#FFFFFF] p-1 text-center shadow-[0_12px_28px_-16px_rgba(56,37,31,0.24)] transition-all duration-300 hover:-translate-y-1 hover:border-[#A47B45] hover:shadow-[0_18px_34px_-16px_rgba(56,37,31,0.32)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A47B45] sm:rounded-[22px] sm:p-1.5"
          >
            <span className="flex h-full w-full flex-col items-center justify-between rounded-[14px] border border-[#E8DCCB] bg-gradient-to-b from-[#FFFFFF] via-[#FAF7F2] to-[#F3EBE0] px-1.5 py-3.5 sm:rounded-[17px] sm:px-3.5 sm:py-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A16A]/55 bg-[#FAF7F2] text-icon-wood shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-transform duration-300 group-hover:scale-105 group-hover:border-[#A47B45] sm:h-12 sm:w-12">
                <Users className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.65} aria-hidden="true" />
              </span>
              <span className="font-display mt-2.5 text-[13.5px] font-semibold leading-[1.2] text-title min-[390px]:text-[15px] sm:text-[1.22rem]">
                Lista de
                <br />
                Convidados
              </span>
              <span aria-hidden="true" className="my-2 h-px w-8 bg-gradient-to-r from-transparent via-[#C5A16A]/70 to-transparent sm:my-2.5 sm:w-12" />
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C5A16A]/55 bg-[#38251F] text-[#FFFFFF] shadow-xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-[#5E3B29] sm:h-8 sm:w-8">
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} aria-hidden="true" />
              </span>
            </span>
          </button>
        </div>

        {/* INFORMAÇÕES DO EVENTO (Card editorial com moldura dupla, medalhões e divisórias douradas) */}
        <div className="mt-5 w-full rounded-[20px] border border-[#C5A16A]/70 bg-[#FFFFFF]/95 p-1.5 shadow-[0_12px_28px_-16px_rgba(56,37,31,0.22)] sm:mt-6 sm:rounded-[22px]">
          <div className="rounded-[15px] border border-[#E8DCCB] bg-gradient-to-b from-[#FFFFFF] via-[#FAF7F2] to-[#F5EFE6] px-3 py-3.5 sm:rounded-[17px] sm:px-5 sm:py-4.5">
            <div className="grid grid-cols-1 divide-y divide-[#C5A16A]/40 min-[420px]:grid-cols-[1.15fr_0.75fr_1.15fr] min-[420px]:divide-x min-[420px]:divide-y-0">
              {/* DATA */}
              <div className="flex items-center justify-center gap-2.5 px-2 py-2.5 min-[420px]:py-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A16A]/50 bg-[#FAF7F2] text-icon-wood sm:h-10 sm:w-10">
                  <CalendarDays className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={1.65} aria-hidden="true" />
                </span>
                <span className="font-display text-left text-[14.5px] font-semibold leading-[1.2] text-title sm:text-[16.5px]">
                  20 de fevereiro
                  <br className="hidden min-[420px]:inline" /> de 2027
                </span>
              </div>

              {/* HORÁRIO */}
              <div className="flex items-center justify-center gap-2.5 px-2 py-2.5 min-[420px]:py-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A16A]/50 bg-[#FAF7F2] text-icon-wood sm:h-10 sm:w-10">
                  <Clock className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={1.65} aria-hidden="true" />
                </span>
                <span className="font-display lining-nums text-[16.5px] font-bold leading-none text-title sm:text-[19.5px]">
                  16h30
                </span>
              </div>

              {/* LOCAL */}
              <div className="flex items-center justify-center gap-2.5 px-2 py-2.5 min-[420px]:py-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A16A]/50 bg-[#FAF7F2] text-icon-wood sm:h-10 sm:w-10">
                  <MapPin className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={1.65} aria-hidden="true" />
                </span>
                <span className="font-display text-left text-[14.5px] font-semibold leading-[1.2] text-title sm:text-[16.5px]">
                  Lounge Realizart
                  <br />
                  <span className="font-medium text-subtitle">Fortaleza – CE</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTÃO FINAL: Voltar ao Início (Acabamento marrom amadeirado, texto branco e contorno dourado) */}
        <button
          type="button"
          onClick={onRestart}
          className="mt-5 inline-flex min-h-[54px] w-full max-w-[356px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.6px] border-[#C5A16A] bg-gradient-to-b from-[#6B4633] via-[#4D3225] to-[#38251F] px-7 py-3 font-display text-[1.24rem] font-semibold tracking-[0.015em] text-[#FFFFFF] shadow-[0_12px_26px_-10px_rgba(56,37,31,0.44),inset_0_1px_0_rgba(255,248,236,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-108 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A47B45] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF9F1] sm:mt-6 sm:max-w-[392px] sm:text-[1.34rem]"
        >
          <Home className="h-5 w-5 text-[#F5EBDD]" strokeWidth={1.85} aria-hidden="true" />
          <span>Voltar ao Início</span>
        </button>

        {/* ACABAMENTO INFERIOR: Ornamento central + Florais delicados nos cantos + Link discreto do Painel dos Noivos */}
        <div className="relative mt-5 flex w-full flex-col items-center sm:mt-6">
          <div className="flex w-full max-w-[260px] items-center justify-center gap-3 text-accent-gold" aria-hidden="true">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C5A16A]/75 to-[#C5A16A]" />
            <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[#C5A16A]/80" />
            <svg width="20" height="18" viewBox="0 0 24 22" fill="none" className="shrink-0 text-icon-wood">
              <path
                d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
            </svg>
            <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[#C5A16A]/80" />
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#C5A16A]/75 to-[#C5A16A]" />
          </div>

          <button
            type="button"
            onClick={() => {
              if (onOpenAdmin) onOpenAdmin();
              else window.location.assign('/adm');
            }}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold text-aux-ink transition-colors hover:bg-[#F5EBDD] hover:text-title"
          >
            <Lock className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
            <span>Painel Administrativo (/adm)</span>
          </button>
        </div>
      </div>

      {/* DUAS COMPOSIÇÕES FLORAIS BOTÂNICAS DISTINTAS NOS CANTOS INFERIORES (não espelhadas) */}
      <img
        src={floralCornerBl}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="sync"
        className="pointer-events-none absolute bottom-2 -left-2 z-[15] h-32 w-32 select-none object-contain object-left-bottom drop-shadow-[0_6px_14px_rgba(56,37,31,0.12)] sm:bottom-5 sm:left-1 sm:h-48 sm:w-48 lg:bottom-6 lg:left-2 lg:h-64 lg:w-64"
      />
      <img
        src={floralCornerBr}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="sync"
        className="pointer-events-none absolute bottom-2 -right-2 z-[15] h-32 w-32 select-none object-contain object-right-bottom drop-shadow-[0_6px_14px_rgba(56,37,31,0.12)] sm:bottom-5 sm:right-1 sm:h-48 sm:w-48 lg:bottom-6 lg:right-2 lg:h-64 lg:w-64"
      />

      {/* CURVA DECORATIVA INFERIOR EM MARROM E DOURADO */}
      <BottomEditorialWave />

      {/* MODAL: LISTA DE CONVIDADOS (lê confirmações reais salvas em casamento:rsvps) */}
      <ModalSheet
        open={guestListOpen}
        onClose={() => setGuestListOpen(false)}
        title="Lista de Convidados"
        subtitle={
          rsvps.length > 0
            ? `${confirmedList.length} ${confirmedList.length === 1 ? 'confirmação' : 'confirmações'} · ${totalConfirmedPeople} ${totalConfirmedPeople === 1 ? 'pessoa confirmada' : 'pessoas confirmadas'}`
            : 'Confirmações registradas neste convite'
        }
        ariaLabel="Lista de convidados confirmados"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4 pb-3 pt-1">
          {rsvps.length === 0 ? (
            <div className="rounded-2xl border border-[#E9D5BF] bg-[#FFF9F1] px-5 py-8 text-center">
              <Users className="mx-auto h-9 w-9 text-[#75452D]" strokeWidth={1.5} aria-hidden="true" />
              <p className="font-display mt-3 text-xl font-semibold text-[#442416]">
                Nenhuma confirmação registrada ainda
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#75452D]">
                Assim que você ou seus familiares confirmarem presença, os nomes aparecerão organizados aqui.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGuestListOpen(false);
                  onNavigate('rsvp');
                }}
                className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C69A58] bg-[#442416] px-6 py-2.5 font-display text-base font-medium text-[#FFF9F1] transition-colors hover:bg-[#75452D]"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Confirmar Presença Agora</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-[#E9D5BF] bg-[#FFF9F1] p-3 text-center">
                  <span className="font-display block text-2xl font-bold tabular-nums text-[#442416]">
                    {totalConfirmedPeople}
                  </span>
                  <span className="text-[11px] font-medium text-[#75452D]">Pessoas confirmadas</span>
                </div>
                <div className="rounded-2xl border border-[#E9D5BF] bg-[#F5EBDD]/70 p-3 text-center">
                  <span className="font-display block text-2xl font-bold tabular-nums text-[#442416]">
                    {declinedList.length}
                  </span>
                  <span className="text-[11px] font-medium text-[#75452D]">Ausências informadas</span>
                </div>
              </div>

              <ul className="space-y-2">
                {rsvps.map((entry, idx) => (
                  <li
                    key={`${entry.submittedAt}-${idx}`}
                    className="flex items-start gap-3 rounded-2xl border border-[#E9D5BF] bg-[#FFF9F1] p-3.5"
                  >
                    {entry.attending ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-icon-wood" strokeWidth={1.8} />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-aux-ink" strokeWidth={1.8} />
                    )}
                    <div className="min-w-0 flex-1 text-left">
                      <p className="font-display text-base font-semibold text-title">{entry.name}</p>
                      <p className="text-xs text-desc-ink">
                        {entry.attending
                          ? `Presença confirmada · ${entry.guestsCount} ${entry.guestsCount === 1 ? 'pessoa' : 'pessoas'}`
                          : 'Infelizmente não poderá comparecer'}
                      </p>
                      {entry.message && (
                        <p className="mt-1 font-display text-sm italic text-body-ink">“{entry.message}”</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  setGuestListOpen(false);
                  onNavigate('rsvp');
                }}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C69A58] bg-[#442416] px-5 py-2.5 font-display text-base font-medium text-[#FFF9F1] transition-colors hover:bg-[#75452D]"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Registrar Nova Confirmação</span>
              </button>
            </>
          )}
        </div>
      </ModalSheet>
    </section>
  );
}
