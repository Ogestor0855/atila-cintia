import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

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

  const showToast = useCallback((options: ToastOptions) => {
    const id = ++counter.current;
    setToasts((prev) => [...prev, { ...options, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismiss = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="gold-frame pointer-events-auto w-full max-w-sm rounded-2xl bg-navy/95 px-4 py-3 text-offwhite shadow-xl backdrop-blur"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-sm font-semibold text-gold-light">{t.title}</p>
                {t.description && <p className="mt-0.5 text-xs text-offwhite/80">{t.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="shrink-0 text-offwhite/60 hover:text-offwhite"
                aria-label="Fechar aviso"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            {t.actions && t.actions.length > 0 && (
              <div className="mt-2 flex gap-2">
                {t.actions.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => {
                      a.onClick();
                      dismiss(t.id);
                    }}
                    className="rounded-full border border-gold/50 px-3 py-1 text-xs text-gold-light hover:bg-gold/10"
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
