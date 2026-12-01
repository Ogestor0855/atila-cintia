import { useState } from 'react';
import { CheckCircle2, Circle, Heart, Home } from 'lucide-react';
import { siteConfig } from '../config/site';
import { GoldDivider, MonogramWreath } from '../components/Decor';
import { AdminPanel } from '../components/AdminPanel';
import { useMessages } from '../context/MessagesContext';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function Final({ onRestart }: { onRestart: () => void }) {
  const [adminOpen, setAdminOpen] = useState(false);
  const { messages } = useMessages();

  const rsvps = readLocal<Array<{ attending: boolean }>>('casamento:rsvps', []);
  const orders = readLocal<unknown[]>('casamento:pedidos', []);
  const hasRsvp = rsvps.length > 0;
  const lastRsvpAttending = rsvps.at(-1)?.attending;
  const hasGift = orders.length > 0;
  const hasMessage = messages.some((m) => !m.id.startsWith('seed-'));

  return (
    <section className="bg-navy-gradient relative flex min-h-[70vh] flex-col items-center overflow-hidden px-5 py-16 text-center">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 overflow-hidden" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="petal absolute bottom-0 block h-2.5 w-2.5 rounded-full"
            style={{
              left: `${8 + i * 20}%`,
              backgroundColor: i % 2 === 0 ? 'var(--color-babyblue)' : 'var(--color-rose)',
              animationDelay: `${i * 1.3}s`,
            }}
          />
        ))}
      </div>

      <p className="hero-stage hero-stage-1 font-script text-4xl text-gold-light">
        <MonogramWreath>{siteConfig.monogram}</MonogramWreath>
      </p>

      <Heart className="hero-stage hero-stage-2 mt-8 h-10 w-10 text-gold-light" strokeWidth={1.25} />
      <h2 className="hero-stage hero-stage-2 font-script text-shimmer mt-3 text-5xl">Até lá!</h2>
      <p className="hero-stage hero-stage-3 font-display mt-3 max-w-sm text-offwhite/85">
        Obrigado por passear pela nossa história, {siteConfig.coupleNames.groom} &amp; {siteConfig.coupleNames.bride}{' '}
        vão guardar esse carinho pra sempre.
      </p>

      <div className="hero-stage hero-stage-3 mt-4">
        <GoldDivider />
      </div>

      <div className="hero-stage hero-stage-4 gold-frame mt-6 w-full max-w-sm space-y-2 rounded-2xl bg-ink/50 p-4 text-left text-sm">
        <StatusRow
          ok={hasRsvp}
          okLabel={lastRsvpAttending ? 'Presença confirmada' : 'Resposta de ausência registrada'}
          pendingLabel="Você ainda não confirmou presença"
        />
        <StatusRow ok={hasGift} okLabel="Presente escolhido" pendingLabel="Nenhum presente escolhido ainda" />
        <StatusRow ok={hasMessage} okLabel="Mensagem de carinho enviada" pendingLabel="Nenhuma mensagem enviada ainda" />
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="hero-stage hero-stage-5 gold-frame mt-8 flex w-full max-w-sm items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold-deep py-3.5 font-display font-semibold text-navy-deep transition-transform active:scale-[0.98]"
      >
        <Home className="h-4 w-4" strokeWidth={2} /> Voltar ao início
      </button>

      <p className="mt-10 text-xs text-offwhite/50">
        {siteConfig.weddingDateLabel} · {siteConfig.venueName}, {siteConfig.venueCityState}
      </p>

      <button
        type="button"
        onClick={() => setAdminOpen(true)}
        className="mt-6 text-[11px] text-offwhite/30 underline underline-offset-2 hover:text-offwhite/60"
      >
        Painel dos noivos (moderar mensagens)
      </button>

      {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
    </section>
  );
}

function StatusRow({ ok, okLabel, pendingLabel }: { ok: boolean; okLabel: string; pendingLabel: string }) {
  return (
    <p className={`flex items-center gap-2 ${ok ? 'text-offwhite' : 'text-offwhite/50'}`}>
      {ok ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Circle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
      {ok ? okLabel : pendingLabel}
    </p>
  );
}
