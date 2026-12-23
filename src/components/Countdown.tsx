import { useEffect, useState } from 'react';

function getParts(targetISO: string) {
  const diff = Math.max(0, new Date(targetISO).getTime() - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    dias: Math.floor(totalSeconds / 86400),
    horas: Math.floor((totalSeconds % 86400) / 3600),
    min: Math.floor((totalSeconds % 3600) / 60),
    seg: totalSeconds % 60,
  };
}

export function Countdown({
  targetISO,
  variant = 'hero',
}: {
  targetISO: string;
  variant?: 'hero' | 'bigday';
}) {
  const [parts, setParts] = useState(() => getParts(targetISO));

  useEffect(() => {
    const id = window.setInterval(() => setParts(getParts(targetISO)), 1000);
    return () => window.clearInterval(id);
  }, [targetISO]);

  const units = [
    { label: 'Dias', value: parts.dias },
    { label: 'Horas', value: parts.horas },
    { label: 'Minutos', value: parts.min },
    { label: 'Segundos', value: parts.seg },
  ];

  if (variant === 'bigday') {
    return (
      <div
        className="relative rounded-[24px] border border-coffee/22 bg-beige-soft px-3.5 pb-5 pt-4 shadow-xs sm:px-6 sm:pb-6 sm:pt-5"
        role="timer"
        aria-label="Contagem regressiva para o casamento"
      >
        <div className="relative z-10">
          <p className="font-display mb-3.5 text-center text-[1.12rem] italic font-normal tracking-[0.02em] text-ink-black min-[390px]:text-[1.24rem] sm:mb-4 sm:text-[1.36rem]">
            Falta pouco para o nosso casamento!
          </p>

          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center gap-1 min-[390px]:gap-1.5 sm:gap-2">
            {units.map((u, idx) => (
              <div key={u.label} className="contents">
                <div className="bigday-countdown-tile flex min-w-0 flex-col items-center justify-center rounded-[14px] px-1 py-2.5 min-[390px]:py-3 sm:rounded-[16px] sm:py-3.5">
                  <span className="font-display lining-nums tabular-nums text-[1.95rem] font-normal leading-none text-ink-black min-[390px]:text-[2.35rem] sm:text-[2.75rem]">
                    {String(u.value).padStart(2, '0')}
                  </span>
                  <span className="font-display mt-1.5 text-[11px] font-medium tracking-[0.03em] text-desc-ink min-[390px]:text-[12px] sm:text-[13px]">
                    {u.label}
                  </span>
                </div>

                {idx < units.length - 1 && (
                  <span
                    className="flex shrink-0 flex-col items-center justify-center gap-1.5 px-0.5"
                    aria-hidden="true"
                  >
                    <span className="h-[3.5px] w-[3.5px] rounded-full bg-coffee/65 sm:h-1 sm:w-1" />
                    <span className="h-[3.5px] w-[3.5px] rounded-full bg-coffee/65 sm:h-1 sm:w-1" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* Variant 'hero' — Warm off-white & aged-gold countdown capsule */
  return (
    <div
      className="hero-countdown-pill mx-auto w-full max-w-[368px] rounded-[24px] px-2 py-3.5 sm:max-w-[420px] sm:rounded-[28px] sm:px-3 sm:py-4"
      role="timer"
      aria-label="Contagem regressiva para o casamento"
    >
      <div className="grid grid-cols-4 items-center">
        {units.map((u, idx) => (
          <div key={u.label} className="relative flex flex-col items-center justify-center px-1">
            <span className="font-display text-[1.95rem] font-semibold leading-none lining-nums tabular-nums text-title min-[390px]:text-[2.15rem] sm:text-[2.45rem]">
              {String(u.value).padStart(2, '0')}
            </span>
            <span className="font-display mt-1 text-[11px] font-semibold tracking-wide text-desc-ink sm:text-xs">
              {u.label}
            </span>
            {idx < units.length - 1 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-1/2 h-10 w-px -translate-y-1/2 bg-gradient-to-b from-transparent via-[#B58A50]/65 to-transparent"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
