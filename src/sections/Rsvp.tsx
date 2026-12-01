import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Check,
  X,
  User,
  Phone,
  MessageSquare,
  CalendarDays,
  Clock,
  MapPin,
  Heart,
  Loader2,
  CircleCheck,
  Home,
} from 'lucide-react';
import rsvpBg from '../assets/backgrounds/rsvp-terrace-garden.webp';
import rings from '../assets/photos/rings.jpg';
import { siteConfig } from '../config/site';
import { GoldDivider, RingsDivider, SectionNav } from '../components/Decor';
import { useToast } from '../context/ToastContext';
import { useReveal } from '../hooks/useReveal';
import { useGuestName } from '../hooks/useGuestName';
import type { RsvpSubmission } from '../types';

export function Rsvp({ onNavigate }: { onNavigate: (id: string) => void }) {
  const guestName = useGuestName();
  const header = useReveal<HTMLDivElement>();
  const [attending, setAttending] = useState<boolean | null>(null);
  const [name, setName] = useState(guestName);
  const [whatsapp, setWhatsapp] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (attending === null) nextErrors.attending = 'Diga se você vai poder vir.';
    if (!name.trim()) nextErrors.name = 'Informe seu nome completo.';
    if (attending === true && !whatsapp.trim()) nextErrors.whatsapp = 'Informe um WhatsApp para contato.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const submission: RsvpSubmission = {
        attending: attending === true,
        guestsCount: attending ? 1 : 0,
        name: name.trim(),
        whatsapp: whatsapp.trim(),
        message: message.trim(),
        submittedAt: new Date().toISOString(),
      };
      try {
        const raw = window.localStorage.getItem('casamento:rsvps');
        const list = raw ? JSON.parse(raw) : [];
        window.localStorage.setItem('casamento:rsvps', JSON.stringify([...list, submission]));
      } catch {
        // segue mesmo sem conseguir persistir localmente
      }

      setSubmitting(false);
      setSubmitted(true);
      showToast({ title: 'Obrigado!', description: 'Sua resposta foi registrada.' });
    }, 450);
  };

  return (
    <section id="rsvp" className="relative overflow-hidden bg-navy-deep px-5 py-16">
      <img
        src={rsvpBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-x-0 top-0 h-80 w-full object-cover sm:h-96"
      />
      <div className="from-navy-deep pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b via-transparent to-navy-deep sm:h-96" />

      <div ref={header.ref} className={`${header.className} relative mx-auto max-w-md text-center`}>
        <p className="font-display text-xs tracking-[0.3em] text-offwhite/90">
          {siteConfig.coupleNames.groom.toUpperCase()} &amp; {siteConfig.coupleNames.bride.toUpperCase()}
        </p>
        <div className="mx-auto mt-3 max-w-[120px]">
          <RingsDivider />
        </div>
        <h2 className="font-script text-shimmer mt-4 text-6xl leading-[1.15] sm:text-7xl">
          Confirme sua
          <br />
          Presença
        </h2>
        <div className="mx-auto mt-3 max-w-[90px]">
          <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
        </div>
        <p className="font-display mt-3 text-gold-light/90">
          Sua presença tornará o nosso grande dia ainda mais especial!
        </p>
      </div>

      {submitted ? (
        <div className="relative mx-auto mt-8 max-w-sm text-center">
          <div className="thanks-heart-enter relative mx-auto flex h-20 w-20 items-center justify-center">
            <Heart
              className="absolute inset-0 h-full w-full text-gold-light drop-shadow-[0_0_14px_rgba(227,187,109,0.55)]"
              strokeWidth={1.1}
            />
            <Check className="relative h-7 w-7 text-offwhite" strokeWidth={2.75} />
          </div>

          <h2 className="font-script text-shimmer thanks-fade-enter mt-4 text-6xl leading-[1.15] sm:text-7xl">
            {attending ? (
              'Obrigado!'
            ) : (
              <>
                Obrigado
                <br />
                pelo carinho!
              </>
            )}
          </h2>
          <p className="font-display thanks-fade-enter mt-3 text-lg text-offwhite">
            {attending ? 'Sua presença foi confirmada com sucesso!' : 'Recebemos sua resposta com muito carinho!'}
          </p>

          <div className="mx-auto mt-3 max-w-[90px]">
            <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
          </div>

          <p className="font-display thanks-fade-enter mt-4 text-sm leading-relaxed text-offwhite/80">
            {attending
              ? 'Estamos muito felizes em ter você conosco nesse dia tão especial. Obrigado por fazer parte da nossa história!'
              : 'Você continuará fazendo parte da nossa história! Sentiremos sua falta, mas obrigado por avisar com tanto carinho.'}
          </p>

          <div className="gold-frame thanks-fade-enter relative mt-6 overflow-hidden rounded-[1.75rem] bg-ink/70 text-left backdrop-blur">
            <div className="relative z-10 flex flex-col gap-4 p-6 pr-28">
              <InfoRow
                icon={<CircleCheck className="h-5 w-5" strokeWidth={1.75} />}
                title={attending ? 'Presença Confirmada' : 'Resposta Registrada'}
                detail={
                  attending
                    ? `Tudo certo${name.trim() ? `, ${name.trim().split(' ')[0]}` : ''}! Já reservamos o seu lugar.`
                    : 'Obrigado por avisar com antecedência.'
                }
              />
              <InfoRow
                icon={<CalendarDays className="h-5 w-5" strokeWidth={1.75} />}
                title="Data do Casamento"
                detail={siteConfig.weddingDateLabel}
              />
              <InfoRow
                icon={<MapPin className="h-5 w-5" strokeWidth={1.75} />}
                title="Local da Cerimônia"
                detail={`${siteConfig.venueName} — ${siteConfig.venueCityState}`}
              />
            </div>
            <img
              src={rings}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-0 w-28 object-cover opacity-80"
            />
            <div className="from-ink/70 pointer-events-none absolute inset-y-0 right-0 z-0 w-28 bg-gradient-to-r to-transparent" />
          </div>

          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="gold-frame thanks-fade-enter mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold-deep py-3.5 font-display font-semibold text-navy-deep transition-transform active:scale-[0.98]"
          >
            <Home className="h-4 w-4" strokeWidth={2} /> Voltar ao Início
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mensagens')}
            className="thanks-fade-enter mt-4 flex w-full items-center justify-center gap-1.5 text-xs text-offwhite/60 underline-offset-2 hover:underline"
          >
            <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} /> Prefere deixar um recado para os noivos?
          </button>
        </div>
      ) : (
        <>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="gold-frame relative mx-auto mt-8 max-w-sm rounded-[1.75rem] bg-ink/70 p-6 backdrop-blur"
          >
            <p className="font-display text-center text-lg text-offwhite">Você irá ao nosso casamento?</p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setAttending(true)}
                aria-pressed={attending === true}
                className={`flex flex-1 flex-col items-center gap-2 rounded-2xl border py-4 text-sm font-semibold transition-all active:scale-[0.97] ${
                  attending === true
                    ? 'border-gold bg-gradient-to-b from-gold-light to-gold-deep text-navy-deep'
                    : 'border-gold-deep/30 text-offwhite/85'
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    attending === true ? 'bg-navy-deep/20' : 'border border-gold-deep/40'
                  }`}
                >
                  <Check className="h-4 w-4" strokeWidth={2.2} />
                </span>
                Sim, eu vou!
              </button>
              <button
                type="button"
                onClick={() => setAttending(false)}
                aria-pressed={attending === false}
                className={`flex flex-1 flex-col items-center gap-2 rounded-2xl border py-4 text-sm font-semibold transition-all active:scale-[0.97] ${
                  attending === false ? 'border-gold bg-gold/15 text-gold-light' : 'border-gold-deep/30 text-offwhite/85'
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                    attending === false ? 'border-gold-light' : 'border-gold-deep/40'
                  }`}
                >
                  <X className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <span className="text-center leading-tight">Infelizmente, não poderei ir</span>
              </button>
            </div>
            {errors.attending && <p className="mt-2 text-center text-xs text-rose">{errors.attending}</p>}

            <div className="my-4">
              <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
            </div>

            <div className="space-y-3">
              <Field
                icon={<User className="h-4 w-4" strokeWidth={1.75} />}
                placeholder="Seu nome completo *"
                value={name}
                onChange={setName}
                error={errors.name}
              />
              <Field
                icon={<Phone className="h-4 w-4" strokeWidth={1.75} />}
                placeholder={attending === false ? 'Seu WhatsApp (opcional)' : 'Seu WhatsApp *'}
                value={whatsapp}
                onChange={setWhatsapp}
                error={errors.whatsapp}
                type="tel"
              />
              <Field
                icon={<MessageSquare className="h-4 w-4" strokeWidth={1.75} />}
                placeholder="Deixe uma mensagem (opcional)"
                value={message}
                onChange={setMessage}
                textarea
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="gold-frame mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold-deep py-3.5 font-display font-semibold tracking-wide text-navy-deep transition-transform active:scale-[0.98] disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} /> Enviando...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" strokeWidth={2.2} /> CONFIRMAR MINHA PRESENÇA
                </>
              )}
            </button>
          </form>

          <div className="gold-frame relative mx-auto mt-4 grid max-w-sm grid-cols-3 divide-x divide-gold-deep/25 rounded-2xl bg-ink/50 py-4 text-center text-[11px] text-offwhite/85">
            <div className="flex flex-col items-center gap-1 px-1">
              <CalendarDays className="h-4 w-4 text-gold" strokeWidth={1.75} />
              <span className="leading-tight">{siteConfig.weddingDateLabel.toUpperCase()}</span>
            </div>
            <div className="flex flex-col items-center gap-1 px-1">
              <Clock className="h-4 w-4 text-gold" strokeWidth={1.75} />
              <span className="leading-tight">ÀS {siteConfig.weddingTimeLabel.toUpperCase()}</span>
            </div>
            <div className="flex flex-col items-center gap-1 px-1">
              <MapPin className="h-4 w-4 text-gold" strokeWidth={1.75} />
              <span className="leading-tight">
                {siteConfig.venueName.toUpperCase()}
                <br />
                {siteConfig.venueCityState.toUpperCase()}
              </span>
            </div>
          </div>

          <SectionNav onBack={() => onNavigate('galeria')} stepLabel="06 · Confirme sua Presença" />
        </>
      )}
    </section>
  );
}

function InfoRow({ icon, title, detail }: { icon: ReactNode; title: string; detail: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="gold-frame mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-deep/60 text-gold-light">
        {icon}
      </span>
      <div>
        <p className="font-display text-sm font-semibold text-gold-light">{title}</p>
        <p className="font-display mt-0.5 text-sm italic text-offwhite/85">{detail}</p>
      </div>
    </div>
  );
}

function Field({
  icon,
  placeholder,
  value,
  onChange,
  error,
  type = 'text',
  textarea = false,
}: {
  icon: ReactNode;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  textarea?: boolean;
}) {
  const sharedClass =
    'w-full rounded-2xl border border-offwhite/25 bg-navy/60 py-2.5 pl-9 pr-3 text-sm text-offwhite placeholder:text-offwhite/50 focus:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light';
  return (
    <div>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-offwhite/60" aria-hidden="true">
          {icon}
        </span>
        {textarea ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={2}
            className={sharedClass}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={sharedClass}
          />
        )}
      </div>
      {error && <p className="mt-1 text-xs text-rose">{error}</p>}
    </div>
  );
}
