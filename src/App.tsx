import { useEffect } from 'react';
import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { MessagesProvider } from './context/MessagesContext';
import { NavMenu } from './components/NavMenu';
import { Hero } from './sections/Hero';
import { OurStory } from './sections/OurStory';
import { BigDay } from './sections/BigDay';
import { GiftShop } from './sections/GiftShop';
import { Gallery } from './sections/Gallery';
import { Rsvp } from './sections/Rsvp';
import { Messages } from './sections/Messages';
import { Final } from './sections/Final';
import { siteConfig } from './config/site';
import { useLocalStorage } from './hooks/useLocalStorage';

const STEPS = [...siteConfig.navSections, { id: 'final', label: 'Fim' }];

function FunnelContent() {
  const [stepIndex, setStepIndex] = useLocalStorage('casamento:passo', 0);
  const safeIndex = Math.min(Math.max(stepIndex, 0), STEPS.length - 1);
  const current = STEPS[safeIndex];

  const goToStep = (index: number) => {
    setStepIndex(Math.min(Math.max(index, 0), STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };
  const goToId = (id: string) => {
    const idx = STEPS.findIndex((s) => s.id === id);
    if (idx >= 0) goToStep(idx);
  };

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  const isHero = current.id === 'inicio';

  return (
    <>
      <NavMenu activeId={current.id} onNavigate={goToId} steps={STEPS} showBar={!isHero} />
      <main className={`min-h-[100svh] ${isHero ? '' : 'pb-10 pt-14'}`}>
        {current.id === 'inicio' && <Hero onNavigate={goToId} />}
        {current.id === 'historia' && <OurStory onNavigate={goToId} />}
        {current.id === 'grande-dia' && <BigDay onNavigate={goToId} />}
        {current.id === 'presentes' && <GiftShop onNavigate={goToId} />}
        {current.id === 'galeria' && <Gallery onNavigate={goToId} />}
        {current.id === 'rsvp' && <Rsvp onNavigate={goToId} />}
        {current.id === 'mensagens' && <Messages onNavigate={goToId} />}
        {current.id === 'final' && <Final onRestart={() => goToStep(0)} />}
      </main>
    </>
  );
}

function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <MessagesProvider>
          <FunnelContent />
        </MessagesProvider>
      </CartProvider>
    </ToastProvider>
  );
}

export default App;
