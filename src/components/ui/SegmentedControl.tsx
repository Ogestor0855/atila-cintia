import type { ReactNode } from 'react';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<SegmentOption<T>>;
  value: T | null;
  onChange: (next: T) => void;
  tone?: 'dark' | 'light';
  ariaLabel: string;
}) {
  const activeIndex = value === null ? -1 : options.findIndex((o) => o.value === value);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="relative grid rounded-2xl border border-beige-champagne bg-beige-light p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {activeIndex >= 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 rounded-[12px] bg-brown-coffee shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: `calc((100% - 0.5rem) / ${options.length})`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
      )}
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={selected}
            className={`relative z-10 flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[12px] px-2.5 py-2 text-xs font-semibold transition-colors sm:text-[13px] ${
              selected ? 'text-pure-white' : 'text-subtitle hover:text-title'
            }`}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
