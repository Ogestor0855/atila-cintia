import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { siteConfig } from '../config/site';
import { useCart } from '../context/CartContext';

export function NavMenu({
  activeId,
  onNavigate,
  steps,
  showBar = true,
}: {
  activeId: string;
  onNavigate: (id: string) => void;
  steps: Array<{ id: string; label: string }>;
  showBar?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { totalQuantity, openCart } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const goTo = (id: string) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {showBar && (
        <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-gradient-to-b from-navy-deep/95 via-navy-deep/80 to-transparent px-4 py-3 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Abrir menu de navegação"
            aria-expanded={open}
            className="gold-frame flex h-11 w-11 items-center justify-center rounded-full bg-ink/70 text-offwhite backdrop-blur"
          >
            <span className="sr-only">Menu</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>

          {activeId === 'presentes' && totalQuantity > 0 && (
            <button
              type="button"
              onClick={openCart}
              className="gold-frame relative flex h-11 w-11 items-center justify-center rounded-full bg-ink/70 text-offwhite backdrop-blur"
              aria-label={`Ver carrinho, ${totalQuantity} itens`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 4h2l2.4 12.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="9" cy="20" r="1.4" fill="currentColor" />
                <circle cx="17" cy="20" r="1.4" fill="currentColor" />
              </svg>
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-semibold text-ink">
                {totalQuantity}
              </span>
            </button>
          )}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Fechar menu"
            className="flex-1 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <nav className="bg-navy-gradient w-72 max-w-[82vw] gold-frame border-l p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-script text-2xl text-gold-light">{siteConfig.monogram}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar"
                className="text-offwhite/70 hover:text-offwhite"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>
            <ul className="space-y-1">
              {steps.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => goTo(s.id)}
                    className={`block w-full rounded-lg px-3 py-2.5 text-left font-display text-sm transition-colors ${
                      activeId === s.id
                        ? 'bg-gold/15 text-gold-light'
                        : 'text-offwhite/85 hover:bg-white/5'
                    }`}
                    aria-current={activeId === s.id ? 'true' : undefined}
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
