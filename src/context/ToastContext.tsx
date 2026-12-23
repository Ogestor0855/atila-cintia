import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastOptions {
  title: string;
  description?: string;
  actions?: ToastAction[];
  tone?: 'success' | 'info';
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismiss = useCallback((id: number) => {
    const t = timersRef.current.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (options: ToastOptions) => {
      const id = ++counter.current;
      setToasts((prev) => [...prev.slice(-2), { ...options, id }]);
      const timerId = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
      timersRef.current.set(id, timerId);
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timerId of timers.values()) window.clearTimeout(timerId);
      timers.clear();
    };
  }, []);

  const contextValue = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 px-4"
        style={{ paddingTop: 'calc(max(0.75rem, env(safe-area-inset-top)) + 3.5rem)' }}
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="ios-island-enter ios-glass-strong pointer-events-auto w-full max-w-sm rounded-[22px] px-4 py-3 text-brown-deep"
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                  t.tone === 'info'
                    ? 'border-accent-gold/55 bg-beige-soft text-icon-wood'
                    : 'border-accent-gold bg-gradient-to-b from-[#49352C] to-[#38251F] text-[#FFFFFF]'
                }`}
              >
                {t.tone === 'info' ? (
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <CheckCircle2 className="h-4 w-4" strokeWidth={2.2} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-snug text-title">{t.title}</p>
                {t.description && <p className="mt-0.5 text-xs leading-snug text-desc-ink">{t.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-accent-gold/40 bg-beige-soft text-title transition-colors hover:bg-beige-border"
                aria-label="Fechar aviso"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
            {t.actions && t.actions.length > 0 && (
              <div className="mt-2.5 flex gap-2 pl-10">
                {t.actions.map((a, idx) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => {
                      a.onClick();
                      dismiss(t.id);
                    }}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition-transform active:scale-95 ${
                      idx === t.actions!.length - 1
                        ? 'border border-[#B58A50] bg-gradient-to-b from-[#653820] to-[#442416] text-[#FFFFFF] hover:brightness-110'
                        : 'border border-[#B58A50]/55 bg-[#FFFFFF] text-[#442416] hover:bg-[#F0E7DC]'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast deve ser usado dentro de ToastProvider');
  return ctx;
}
