import type { HTMLAttributes, ReactNode } from 'react';

export type SurfaceVariant = 'glass' | 'glassStrong' | 'elevated' | 'ivory' | 'inset';

interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SurfaceVariant;
  padded?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_STYLES: Record<SurfaceVariant, string> = {
  glass: 'ios-glass rounded-[24px]',
  glassStrong: 'ios-glass-strong rounded-[26px]',
  elevated: 'ios-surface rounded-[24px]',
  ivory: 'ios-ivory-card rounded-[24px]',
  inset: 'rounded-[20px] border border-beige-champagne bg-offwhite',
};

const PAD_STYLES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Surface({
  variant = 'elevated',
  padded = 'md',
  className = '',
  children,
  ...rest
}: SurfaceProps) {
  return (
    <div className={`${VARIANT_STYLES[variant]} ${PAD_STYLES[padded]} ${className}`} {...rest}>
      {children}
    </div>
  );
}
