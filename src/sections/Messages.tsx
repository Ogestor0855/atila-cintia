import { useRef, useState, type FormEvent } from 'react';
import { Mail, Heart, PenLine, UserRound, Send } from 'lucide-react';
import messagesBg from '../assets/backgrounds/messages-candles-lanterns.webp';
import { GoldDivider, RingsDivider, CarouselArrow, DotIndicator, SectionNav } from '../components/Decor';
import { useMessages } from '../context/MessagesContext';
import { useToast } from '../context/ToastContext';
import { useReveal } from '../hooks/useReveal';
import { siteConfig } from '../config/site';

const MAX_LENGTH = 500;

function LetterCard({ name, text, placeholder = false }: { name?: string; text: string; placeholder?: boolean }) {
  return (
    <div className="story-flip-page gold-frame relative overflow-hidden rounded-2xl p-5 text-center text-navy-deep shadow-[0_18px_40px_-16px_rgba(5,6,8,0.45)]">
      <div className="pointer-events-none absolute inset-2 rounded-xl border border-gold-deep/25" />
      {placeholder && <Heart className="relative mx-auto mb-2 h-6 w-6 text-gold-deep/60" strokeWidth={1.3} />}
      {name && (
        <>
          <p className="font-display relative text-base font-semibold text-gold-deep">{name}</p>
          <div className="relative mx-auto my-2 max-w-[90px]">
            <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
          </div>
        </>
      )}
      <p
        className={`font-display relative text-sm italic leading-relaxed ${
          placeholder ? 'text-navy-deep/55' : 'text-navy-deep/80'
        }`}
      >
        {text}
      </p>
    </div>
  );
}

export function Messages({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sealing, setSealing] = useState(false);
  const { approvedMessages, addMessage } = useMessages();
  const { showToast } = useToast();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const header = useReveal<HTMLDivElement>();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Escreva uma mensagem antes de enviar.');
      return;
    }
    setSealing(true);
    window.setTimeout(() => {
      addMessage(name.trim() || 'Convidado', text.trim());
      setName('');
      setText('');
      setError('');
      setSealing(false);
      showToast({
        title: 'Sua mensagem foi enviada aos noivos!',
        description: 'Ela aparecerá aqui assim que for aprovada.',
      });
    }, 420);
  };

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.children[0] as HTMLElement | undefined;
    const step = card ? card.offsetWidth + 12 : 260;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
    setActive((a) => Math.min(approvedMessages.length - 1, Math.max(0, a + dir)));
  };

  return (
    <section id="mensagens" className="bg-navy-gradient relative overflow-hidden px-5 py-16">
      <img
        src={messagesBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-[35%_60%]"
      />
      <div className="pointer-events-none absolute inset-0 bg-navy-deep/45" />

      <div ref={header.ref} className={`${header.className} relative mx-auto max-w-md text-center`}>
        <p className="font-display text-xs tracking-[0.3em] text-offwhite/90">
          {siteConfig.coupleNames.groom.toUpperCase()} &amp; {siteConfig.coupleNames.bride.toUpperCase()}
        </p>
        <div className="mx-auto mt-3 max-w-[120px]">
          <RingsDivider />
        </div>
        <h2 className="font-script text-shimmer mt-3 text-6xl leading-[1.15] sm:text-7xl">
          Deixe seu
          <br />
          Carinho
        </h2>
        <div className="mx-auto mt-3 max-w-[90px]">
          <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
        </div>
        <p className="font-display mt-3 text-offwhite/85">
          Envie uma mensagem especial para nós. Será uma alegria ler cada palavra e guardar como lembrança desse
          momento tão único!
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className={`story-flip-page gold-frame relative mx-auto mt-8 max-w-sm overflow-hidden rounded-[1.75rem] p-5 text-navy-deep shadow-xl sm:max-w-md ${sealing ? 'letter-sealing' : ''}`}
      >
        <div className="pointer-events-none absolute inset-2 rounded-[1.4rem] border border-gold-deep/25" />

        <div className="relative mb-4 flex items-center justify-center gap-3 text-gold-deep">
          <span className="gold-divider w-10" />
          <span className="relative flex h-7 w-7 items-center justify-center">
            <Mail className="h-6 w-6" strokeWidth={1.5} />
            <Heart className="absolute -bottom-1 -right-1 h-3 w-3 fill-current" strokeWidth={1.5} />
          </span>
          <span className="gold-divider w-10" />
        </div>

        <label htmlFor="msg-text" className="sr-only">
          Sua mensagem
        </label>
        <div className="relative">
          <PenLine className="absolute left-3 top-3 h-4 w-4 text-gold-deep/70" strokeWidth={1.75} aria-hidden="true" />
          <textarea
            id="msg-text"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_LENGTH))}
            placeholder="Sua mensagem..."
            rows={4}
            maxLength={MAX_LENGTH}
            className="w-full rounded-xl border border-gold-deep/30 bg-white/40 p-3 pb-6 pl-9 text-sm text-navy-deep placeholder:text-navy-deep/40 focus:border-gold-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
          />
          <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] text-navy-deep/45">
            {text.length} / {MAX_LENGTH}
          </span>
        </div>
        {error && <p className="relative mt-1 text-xs text-[#7a1f2b]">{error}</p>}

        <div className="relative mt-3">
          <UserRound
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-deep/70"
            strokeWidth={1.75}
          />
          <label htmlFor="msg-name" className="sr-only">
            Seu nome
          </label>
          <input
            id="msg-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className="w-full rounded-full border border-gold-deep/30 bg-white/50 py-2.5 pl-9 pr-4 text-sm text-navy-deep placeholder:text-navy-deep/40 focus:border-gold-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
          />
        </div>

        {text.trim().length > 0 && (
          <div className="thanks-fade-enter relative mt-4">
            <p className="text-center text-[10px] uppercase tracking-[0.2em] text-gold-deep/70">Pré-visualização</p>
            <div className="mt-2">
              <LetterCard name={name.trim() || 'Convidado'} text={text.trim()} />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={sealing}
          className="gold-frame relative mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold-deep py-3 text-sm font-semibold tracking-wide text-navy-deep transition-transform active:scale-[0.98] disabled:opacity-70"
        >
          <Send className="h-4 w-4" strokeWidth={2} /> {sealing ? 'ENVIANDO...' : 'ENVIAR MINHA MENSAGEM'}
        </button>
      </form>

      <div className="relative mt-10 text-center">
        <h3 className="font-display text-3xl italic text-offwhite sm:text-4xl">Mensagens dos Nossos Convidados</h3>
        <div className="mx-auto mt-3 max-w-[90px]">
          <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
        </div>
      </div>

      {approvedMessages.length === 0 ? (
        <div className="relative mx-auto mt-6 max-w-sm">
          <LetterCard text="Seja o primeiro a deixar uma mensagem para os noivos!" placeholder />
        </div>
      ) : (
        <>
          <div className="relative mx-auto mt-6 flex max-w-lg items-center gap-2">
            <CarouselArrow direction="left" onClick={() => scrollBy(-1)} disabled={active === 0} />
            <div
              ref={scrollerRef}
              className="scrollbar-none flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth"
            >
              {approvedMessages.map((m) => (
                <div key={m.id} className="w-full shrink-0 snap-center px-0.5">
                  <LetterCard name={m.name} text={m.text} />
                </div>
              ))}
            </div>
            <CarouselArrow direction="right" onClick={() => scrollBy(1)} disabled={active >= approvedMessages.length - 1} />
          </div>
          <div className="relative mt-3">
            <DotIndicator count={approvedMessages.length} active={Math.min(active, approvedMessages.length - 1)} />
            <p className="mt-1 text-center text-[11px] text-offwhite/60">
              {Math.min(active, approvedMessages.length - 1) + 1} de {approvedMessages.length}
            </p>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={() => onNavigate('final')}
        className="gold-frame relative mx-auto mt-10 block max-w-sm rounded-full bg-gradient-to-b from-babyblue to-babyblue-deep py-3.5 font-display font-semibold text-navy-deep transition-transform active:scale-[0.97]"
      >
        Concluir ›
      </button>

      <SectionNav onBack={() => onNavigate('rsvp')} stepLabel="07 · Deixe seu Carinho" />
    </section>
  );
}
