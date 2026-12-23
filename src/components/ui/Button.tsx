import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'sky' | 'glass' | 'dark' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'btn-lux-gold font-semibold',
  sky: 'btn-lux-sky font-semibold',
  glass: 'border border-coffee/25 bg-pure-white text-ink-black hover:bg-beige-soft active:scale-[0.97] transition-all font-medium',
  dark: 'bg-coffee text-pure-white border border-coffee hover:bg-coffee-hover active:scale-[0.97] transition-all font-semibold',
  ghost:
    'bg-transparent text-subtitle hover:text-title hover:bg-beige-soft active:scale-[0.97] transition-all font-medium',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-2 text-xs gap-1.5',
  md: 'min-h-11 px-5 py-2.5 text-[13px] gap-2',
  lg: 'min-h-[52px] px-6 py-3.5 text-sm gap-2.5',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center rounded-full tracking-[0.02em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brown-medium focus-visible:ring-offset-2 focus-visible:ring-offset-pure-white disabled:pointer-events-none disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
