import { Component, Suspense, lazy, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { ToastProvider } from './context/ToastContext';
import { GiftInventoryProvider } from './context/GiftInventoryContext';
import { CartProvider, useCart } from './context/CartContext';
import { MessagesProvider } from './context/MessagesContext';
import { NavMenu } from './components/NavMenu';
import { SITE_SECTIONS } from './utils/sectionFlow';
import { InvitationIntro } from './components/InvitationIntro';
import { CartDrawer } from './components/giftshop/CartDrawer';
import { Hero } from './sections/Hero';
import { Gallery } from './sections/Gallery';
import { BigDay } from './sections/BigDay';
import { GiftShop } from './sections/GiftShop';
import { Rsvp } from './sections/Rsvp';
import { Final } from './sections/Final';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePathname } from './hooks/usePathname';

const AdminApp = lazy(() =>
  import('./admin/AdminApp').then((m) => ({ default: m.AdminApp })),
);
const CheckoutFlow = lazy(() =>
  import('./components/giftshop/CheckoutFlow').then((m) => ({ default: m.CheckoutFlow })),
);

const STEPS = [...SITE_SECTIONS];
const SESSION_INTRO_KEY = 'casamento:convite-aberto';

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[RootErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100svh] flex-col items-center justify-center bg-[#FAF7F2] px-6 text-center text-[#442416]">
          <h1 className="font-display text-3xl font-semibold">Ops, algo saiu do esperado</h1>
          <p className="mt-2 max-w-md text-sm text-[#70452E]">
            Recarregue a página para continuar navegando no convite de Átila &amp; Cíntia.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-lux-gold mt-5 cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Recarregar página
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function shouldShowIntroInitially(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('convite') === '1') return true;
    return window.sessionStorage.getItem(SESSION_INTRO_KEY) !== '1';
  } catch {
    return true;
  }
}

function FunnelContent({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const [introState, setIntroState] = useState<'active' | 'revealing' | 'done'>(() =>
    shouldShowIntroInitially() ? 'active' : 'done',
  );
  const [stepIndex, setStepIndex] = useLocalStorage('casamento:passo', 0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { isOpen: cartOpen, closeCart } = useCart();

  const numericStep = typeof stepIndex === 'number' && Number.isFinite(stepIndex) ? Math.trunc(stepIndex) : 0;
  const safeIndex = Math.min(Math.max(numericStep, 0), STEPS.length - 1);
  const current = STEPS[safeIndex];

  const goToStep = useCallback(
    (index: number) => {
      const clamped = Math.min(Math.max(index, 0), STEPS.length - 1);
      const targetId = STEPS[clamped].id;
      setStepIndex(clamped);
      window.requestAnimationFrame(() => {
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    },
    [setStepIndex],
  );

  const goToId = (id: string) => {
    const idx = STEPS.findIndex((s) => s.id === id);
    if (idx >= 0) goToStep(idx);
  };

  const handleRevealSite = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_INTRO_KEY, '1');
    } catch {
      // sessionStorage pode estar bloqueado em navegação privada restrita
    }
    goToStep(0);
    setIntroState('revealing');
  }, [goToStep]);

  const handleIntroComplete = useCallback(() => {
    setIntroState('done');
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  const showSite = introState !== 'active';

  return (
    <div className="bg-editorial-canvas relative min-h-[100svh] text-brown-deep">
      {showSite && (
        <div className={introState === 'revealing' ? 'site-reveal-settle' : undefined}>
          <NavMenu activeId={current.id} onNavigate={goToId} steps={STEPS} />

          <main key={current.id} className="lux-section-enter min-h-[100svh]">
            {current.id === 'inicio' && <Hero onNavigate={goToId} />}
            {current.id === 'galeria' && <Gallery onNavigate={goToId} />}
            {current.id === 'grande-dia' && <BigDay onNavigate={goToId} />}
            {current.id === 'presentes' && <GiftShop onNavigate={goToId} />}
            {current.id === 'rsvp' && <Rsvp onNavigate={goToId} />}
            {current.id === 'final' && (
              <Final
                onRestart={() => goToStep(0)}
                onNavigate={goToId}
                onOpenAdmin={onOpenAdmin}
              />
            )}
          </main>

          <CartDrawer
            open={cartOpen}
            onClose={closeCart}
            onCheckout={() => {
              closeCart();
              setCheckoutOpen(true);
            }}
          />
          {checkoutOpen && (
            <Suspense
              fallback={
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF7F2]/90 backdrop-blur-xs">
                  <Loader2 className="h-6 w-6 animate-spin text-[#B58A50]" />
                </div>
              }
            >
              <CheckoutFlow onClose={() => setCheckoutOpen(false)} />
            </Suspense>
          )}
        </div>
      )}

      {introState !== 'done' && (
        <InvitationIntro onRevealSite={handleRevealSite} onComplete={handleIntroComplete} />
      )}
    </div>
  );
}

function RootRouter() {
  const { pathname, navigate } = usePathname();
  const isAdminRoute = pathname === '/adm' || pathname.startsWith('/adm/');

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="adm-shell flex min-h-[100svh] items-center justify-center bg-[var(--adm-bg)] text-[var(--adm-ink)]">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--adm-gold)]" />
          </div>
        }
      >
        <AdminApp pathname={pathname} onNavigate={navigate} />
      </Suspense>
    );
  }

  return <FunnelContent onOpenAdmin={() => navigate('/adm')} />;
}

function App() {
  return (
    <RootErrorBoundary>
      <ToastProvider>
        <GiftInventoryProvider>
          <CartProvider>
            <MessagesProvider>
              <RootRouter />
            </MessagesProvider>
          </CartProvider>
        </GiftInventoryProvider>
      </ToastProvider>
    </RootErrorBoundary>
  );
}

export default App;
