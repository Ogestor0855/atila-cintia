import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { X } from 'lucide-react';

interface BaseFieldProps {
  id: string;
  label: string;
  hideLabel?: boolean;
  icon?: ReactNode;
  error?: string;
  hint?: string;
  tone?: 'dark' | 'light';
}

interface TextFieldProps extends BaseFieldProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  onClear?: () => void;
}

interface TextAreaFieldProps extends BaseFieldProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  maxCount?: number;
  currentCount?: number;
}

export function TextField({
  id,
  label,
  hideLabel = false,
  icon,
  error,
  hint,
  onClear,
  className = '',
  value,
  ...rest
}: TextFieldProps) {
  const hasValue = typeof value === 'string' && value.length > 0;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={
          hideLabel
            ? 'sr-only'
            : 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-subtitle'
        }
      >
        {label}
      </label>
      <div
        className={`relative flex min-h-12 items-center rounded-2xl border transition-all ${
          error
            ? 'border-burgundy bg-burgundy/[0.04] ring-2 ring-burgundy/15'
            : 'border-beige-champagne bg-pure-white focus-within:border-brown-medium focus-within:ring-2 focus-within:ring-brown-light/25'
        }`}
      >
        {icon && (
          <span className="pointer-events-none pl-3.5 text-icon-wood" aria-hidden="true">
            {icon}
          </span>
        )}
        <input
          id={id}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full bg-transparent py-3 text-[15px] text-body-ink placeholder:text-aux-ink focus:outline-none ${
            icon ? 'pl-2.5' : 'pl-4'
          } ${onClear && hasValue ? 'pr-10' : 'pr-4'} ${className}`}
          {...rest}
        />
        {onClear && hasValue && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Limpar campo"
            className="absolute right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-beige-light text-brown-coffee transition-colors hover:bg-beige-champagne"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-semibold text-[#8A2E24]">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="mt-1.5 text-xs text-aux-ink">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  hideLabel = false,
  icon,
  error,
  hint,
  maxCount,
  currentCount,
  className = '',
  ...rest
}: TextAreaFieldProps) {
  const showCounter = typeof maxCount === 'number' && typeof currentCount === 'number';
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className="w-full">
      <div className={hideLabel ? 'sr-only' : 'mb-1.5 flex items-center justify-between'}>
        <label
          htmlFor={id}
          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtitle"
        >
          {label}
        </label>
        {showCounter && !hideLabel && (
          <span className="text-[11px] font-medium tabular-nums text-aux-ink">
            {currentCount}/{maxCount}
          </span>
        )}
      </div>
      <div
        className={`relative rounded-2xl border transition-all ${
          error
            ? 'border-burgundy bg-burgundy/[0.04] ring-2 ring-burgundy/15'
            : 'border-beige-champagne bg-pure-white focus-within:border-brown-medium focus-within:ring-2 focus-within:ring-brown-light/25'
        }`}
      >
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-3.5 text-icon-wood" aria-hidden="true">
            {icon}
          </span>
        )}
        <textarea
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full resize-none bg-transparent py-3 pr-4 text-[15px] leading-relaxed text-body-ink placeholder:text-aux-ink focus:outline-none ${
            icon ? 'pl-10' : 'pl-4'
          } ${className}`}
          {...rest}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-semibold text-[#8A2E24]">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="mt-1.5 text-xs text-aux-ink">
          {hint}
        </p>
      )}
    </div>
  );
}
