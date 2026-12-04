import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage.jsx';
import useCatalog from '../lib/useCatalog.js';

const SLIDE_MS = 5200;

const PILL_BASE =
  'inline-flex min-h-[44px] max-w-full items-center justify-center rounded-full border px-3 font-label text-label-sm';

export default function Hero({ onOpenQuote }) {
  const { heroSlides } = useCatalog();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const pillsRef = useRef([]);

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

  const onPillKeyDown = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + step + count) % count;
    setActive(next);
    pillsRef.current[next]?.focus();
  };

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[30rem] scroll-mt-24 items-center overflow-hidden bg-executive-navy py-12 lg:min-h-[41rem] lg:py-24"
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

      {/* Mood only: legibility is carried by .glass-panel, not by darkening the
          whole photograph. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-executive-navy/35" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-executive-navy/85 via-executive-navy/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-executive-navy/70 via-transparent to-executive-navy/35"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-royal-blue/25 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-16 h-96 w-96 rounded-full bg-royal-blue/20 blur-3xl"
      />

      <div className="shell relative z-10 flex min-w-0 max-w-full flex-col items-start">
        <div className="glass-panel flex min-w-0 max-w-full flex-col items-start gap-gutter-md sm:max-w-xl lg:max-w-2xl">
          <h1 className="font-headline text-display-lg-mobile text-balance text-crisp-white lg:text-display-lg">
            Architectural Joinery{' '}
            <span className="italic text-brand-soft">&amp; Turnkey Fit-Outs.</span>
          </h1>

          <p className="max-w-prose text-pretty font-body text-body-lg text-ice-alabaster/85">
            Expertly crafting custom wardrobes, modern kitchen cabinets, TV consoles, and
            large-scale commercial furnishings tailored to your exact specifications.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-1">
            <button
              type="button"
              onClick={() => onOpenQuote('Custom Joinery / Contract Quote')}
              className="btn-bright"
            >
              Request a Custom Quote
              <ArrowRight className="h-4 w-4 text-royal-blue" aria-hidden="true" />
            </button>

            <a href="#shop" className="btn-ghost-dark">
              Explore Available Pieces
            </a>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Hero showcase slides"
          className="mt-gutter-md flex max-w-full flex-wrap items-center gap-1"
        >
          {heroSlides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === current}
              tabIndex={index === current ? 0 : -1}
              ref={(node) => {
                pillsRef.current[index] = node;
              }}
              onKeyDown={(event) => onPillKeyDown(event, index)}
              onClick={() => setActive(index)}
              className={`${PILL_BASE} ${index === current ? 'glass-pill-active' : 'glass-pill'}`}
            >
              {slide.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
