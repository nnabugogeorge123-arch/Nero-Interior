import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage.jsx';
import useCatalog from '../lib/useCatalog.js';

const SLIDE_MS = 5200;

const TEXT_SHADOW = 'drop-shadow-[0_2px_14px_rgba(13,36,60,0.85)]';

export default function Hero({ onOpenQuote }) {
  const { heroSlides } = useCatalog();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = heroSlides.length;
  const current = count ? Math.min(active, count - 1) : 0;

  useEffect(() => {
    if (paused || count < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % count),
      SLIDE_MS
    );
    return () => window.clearInterval(timer);
  }, [paused, count]);

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[92svh] scroll-mt-24 flex-col justify-between overflow-hidden bg-executive-navy pt-12 pb-24 md:min-h-[95vh] lg:pt-24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="absolute inset-0">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            aria-hidden={index !== current}
            className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${
              index === current
                ? 'opacity-100 animate-[neroFocusIn_900ms_ease-out_both]'
                : 'opacity-0'
            }`}
          >
            <SmartImage
              src={slide.image}
              alt={slide.alt}
              eager={index === 0}
              className={`h-full w-full object-cover ${
                index === current ? 'animate-[neroSlowZoom_11s_ease-out_both]' : ''
              }`}
            />
          </div>
        ))}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 animate-[neroSheen_6.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-ice-alabaster/20 to-transparent"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D243C]/65 via-[#0D243C]/25 to-[#0D243C]/55 lg:from-[#0D243C]/75 lg:via-[#0D243C]/30 lg:to-transparent"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-royal-blue/25 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-16 h-96 w-96 rounded-full bg-royal-blue/20 blur-3xl"
      />

      {/* Joinery frame: a hairline inset that reads as a mounted print rather
          than a filled panel, so the photographs stay the subject. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-2xl border border-white/20 sm:inset-5"
      />

      {/* Sits under the copy layer (z-20) so the fade can never wash out the
          buttons, and matches the ice-alabaster the services section opens on. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-b from-transparent via-[#F4F7FA]/70 to-[#F4F7FA]"
      />

      <div className="shell relative z-20 flex min-w-0 max-w-full flex-1 flex-col items-start justify-center gap-gutter-lg">
        <h1
          className={`font-headline text-display-lg-mobile text-balance text-crisp-white lg:text-display-lg ${TEXT_SHADOW}`}
        >
          Architectural Joinery{' '}
          <span className="italic text-brand-soft">&amp; Turnkey Fit-Outs.</span>
        </h1>

        <p
          className={`max-w-prose text-pretty font-body text-body-lg text-ice-alabaster/90 ${TEXT_SHADOW}`}
        >
          Expertly crafting custom wardrobes, modern kitchen cabinets, TV consoles, and large-scale
          commercial furnishings tailored to your exact specifications.
        </p>

        <div className="flex flex-wrap items-center gap-gutter-md pt-2">
          <button
            type="button"
            onClick={() => onOpenQuote('Custom Joinery / Contract Quote')}
            className={`btn-bright ${TEXT_SHADOW}`}
          >
            Request a Custom Quote
            <ArrowRight className="h-4 w-4 text-royal-blue" aria-hidden="true" />
          </button>

          <a href="#shop" className={`btn-ghost-dark ${TEXT_SHADOW}`}>
            Explore Available Pieces
          </a>
        </div>
      </div>
    </section>
  );
}
