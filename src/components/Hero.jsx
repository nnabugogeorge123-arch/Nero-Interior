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
      className="relative flex min-h-[calc(72svh+8rem)] w-full scroll-mt-24 items-center overflow-x-clip overflow-y-visible bg-executive-navy py-12 sm:min-h-[calc(84svh+8rem)] md:min-h-[calc(88vh+8rem)] lg:py-24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* One container for the whole backdrop — photograph, sheen and the closing
          scrim — so there is no second box whose edge could show. It stops at the
          hero's own bottom edge: the photograph ends on a dark cut rather than
          fading into the light section below. */}
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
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

        {/* One uniform scrim across the whole body, deepest at the bottom edge so
            the photograph closes on navy instead of lifting into the page canvas. */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B192C]/60 via-[#0B192C]/45 to-[#0B192C]/70" />

        <div className="absolute inset-0 overflow-hidden">
          <span className="absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-royal-blue/25 blur-3xl" />
          <span className="absolute -bottom-28 -right-16 h-96 w-96 rounded-full bg-royal-blue/20 blur-3xl" />
        </div>
      </div>

      <div className="shell relative z-10 flex min-w-0 max-w-full flex-col items-start gap-gutter-lg">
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

          <a href="#workflow" className={`btn-ghost-dark ${TEXT_SHADOW}`}>
            See How We Work
          </a>
        </div>
      </div>
    </section>
  );
}
