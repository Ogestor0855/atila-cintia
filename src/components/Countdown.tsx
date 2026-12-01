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
  compact = false,
  variant = 'default',
}: {
  targetISO: string;
  compact?: boolean;
  variant?: 'default' | 'premium';
}) {
  const [parts, setParts] = useState(() => getParts(targetISO));

  useEffect(() => {
    const id = window.setInterval(() => setParts(getParts(targetISO)), 1000);
    return () => window.clearInterval(id);
  }, [targetISO]);

  if (variant === 'premium') {
    const units: Array<[string, number]> = [
      ['Dias', parts.dias],
      ['Horas', parts.horas],
      ['Minutos', parts.min],
      ['Segundos', parts.seg],
    ];
    return (
      <div
        className="gold-frame mx-auto flex max-w-sm justify-between rounded-2xl bg-navy-deep/45 px-2 py-4 backdrop-blur-sm"
        role="timer"
        aria-label="Contagem regressiva para o casamento"
      >
        {units.map(([label, value], i) => (
          <div key={label} className="flex flex-1 items-center justify-center">
            <div className="flex flex-col items-center">
              <span
                key={value}
                className="countdown-tick font-display text-3xl font-semibold text-offwhite tabular-nums sm:text-4xl"
              >
                {String(value).padStart(2, '0')}
              </span>
              <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-gold-light/85">{label}</span>
            </div>
            {i < units.length - 1 && <span className="mx-1 h-9 w-px bg-gold/30 sm:h-10" />}
          </div>
        ))}
      </div>
    );
  }

  const units: Array<[string, number]> = [
    ['Dias', parts.dias],
    ['Horas', parts.horas],
    ['Min', parts.min],
    ['Seg', parts.seg],
  ];

  return (
    <div
      className={`gold-frame flex justify-between gap-2 rounded-2xl bg-ink/60 p-3 ${compact ? 'max-w-sm' : 'max-w-md'} mx-auto`}
      role="timer"
      aria-label="Contagem regressiva para o casamento"
    >
      {units.map(([label, value], i) => (
        <div key={label} className="flex items-center">
          <div className="gold-frame flex min-w-[64px] flex-col items-center overflow-hidden rounded-xl bg-navy-deep/80 px-2 py-2">
            <span key={value} className="countdown-tick font-display text-2xl font-semibold text-offwhite tabular-nums">
              {String(value).padStart(2, '0')}
            </span>
            <span className="text-[10px] uppercase tracking-wide text-gold-light/80">{label}</span>
          </div>
          {i < units.length - 1 && <span className="mx-1 text-gold/60">·</span>}
        </div>
      ))}
    </div>
  );
}
