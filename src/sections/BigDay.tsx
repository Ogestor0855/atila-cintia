import { CalendarDays, MapPin } from 'lucide-react';
import bigDayBg from '../assets/backgrounds/bigday-church.webp';
import { siteConfig } from '../config/site';
import { Countdown } from '../components/Countdown';
import { MonogramWreath, RingsDivider, SectionNav } from '../components/Decor';
import { useReveal } from '../hooks/useReveal';

export function BigDay({ onNavigate }: { onNavigate: (id: string) => void }) {
  const header = useReveal<HTMLDivElement>();
  const countdownReveal = useReveal<HTMLDivElement>(0.15);

  return (
    <section id="grande-dia" className="bg-navy-gradient relative overflow-hidden px-5 py-16">
      <img
        src={bigDayBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-[50%_22%]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-deep/55 via-navy-deep/30 to-navy-deep/85" />

      <div ref={header.ref} className={`${header.className} relative z-10 mx-auto max-w-md text-center`}>
        <p className="font-script text-2xl text-gold-light sm:text-3xl">
          <MonogramWreath>{siteConfig.monogram}</MonogramWreath>
        </p>

        <h2 className="font-script text-shimmer mt-4 text-6xl leading-none sm:text-7xl">
          {siteConfig.coupleNames.groom} &amp; {siteConfig.coupleNames.bride}
        </h2>
        <p className="font-display mt-3 text-xs tracking-[0.4em] text-offwhite/90 sm:text-sm">NOSSO CASAMENTO</p>

        <div className="mt-4">
          <RingsDivider />
        </div>

        <p className="font-display mx-auto mt-4 max-w-xs text-base italic leading-relaxed text-offwhite/90 sm:max-w-sm sm:text-lg">
          {siteConfig.tagline}
        </p>

        <div className="mt-6 flex flex-col items-center gap-2 text-xs tracking-[0.2em] text-offwhite/85 sm:text-sm">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-gold" strokeWidth={1.75} /> {siteConfig.weddingDateLabel.toUpperCase()}
          </span>
          <span className="mt-1 flex flex-col items-center gap-0.5">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-gold" strokeWidth={1.75} /> {siteConfig.venueName.toUpperCase()}
            </span>
            <span>{siteConfig.venueCityState.toUpperCase()}</span>
          </span>
        </div>
      </div>

      <div ref={countdownReveal.ref} className={`${countdownReveal.className} relative z-10 mx-auto mt-8 max-w-sm`}>
        <Countdown targetISO={siteConfig.weddingDateISO} variant="premium" />
      </div>

      <button
        type="button"
        onClick={() => onNavigate('rsvp')}
        className="gold-frame relative z-10 mx-auto mt-6 flex max-w-sm items-center justify-center gap-2 rounded-full bg-gradient-to-b from-babyblue to-babyblue-deep py-3.5 font-display font-semibold tracking-wide text-navy-deep transition-transform active:scale-[0.97]"
      >
        CONFIRMAR PRESENÇA
      </button>

      <SectionNav
        onBack={() => onNavigate('historia')}
        onContinue={() => onNavigate('presentes')}
        stepLabel="03 · O Grande Dia"
      />
    </section>
  );
}
