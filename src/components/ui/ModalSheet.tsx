import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  ariaLabel,
  maxWidthClass = 'max-w-md',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  ariaLabel: string;
  maxWidthClass?: string;
  children: ReactNode;
}) {
  const onCloseRef = useRef(onClose);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="ios-fade-enter fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-brown-deep/45 backdrop-blur-sm"
        onClick={() => onCloseRef.current()}
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`ios-sheet-enter ios-glass-strong relative flex max-h-[88svh] w-full flex-col overflow-hidden rounded-t-[28px] text-brown-deep focus:outline-none sm:rounded-[28px] ${maxWidthClass}`}
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex shrink-0 justify-center pt-3 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[#B58A50]/45" />
        </div>

        {(title || subtitle) && (
          <div className="flex shrink-0 items-start justify-between gap-4 px-6 pb-3 pt-4">
            <div className="min-w-0">
              {title && <h2 className="font-display text-2xl font-semibold text-[#442416]">{title}</h2>}
              {subtitle && <p className="mt-0.5 text-xs text-[#70452E]">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label="Fechar"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#B58A50]/45 bg-[#F0E7DC] text-[#442416] transition-colors hover:border-[#B58A50] hover:bg-[#E8DCCE] active:scale-92"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-6">{children}</div>
      </div>
    </div>
  );
}
