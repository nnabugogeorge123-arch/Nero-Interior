import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage.jsx';
import { SITE } from '../data/site.js';
import { HERO_SLIDES } from '../data/catalog.js';

const SLIDE_MS = 5200;

export default function Hero({ onOpenQuote }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const pillsRef = useRef([]);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % HERO_SLIDES.length),
      SLIDE_MS
    );
    return () => window.clearInterval(timer);
  }, [paused]);

  const onPillKeyDown = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + step + HERO_SLIDES.length) % HERO_SLIDES.length;
    setActive(next);
    pillsRef.current[next]?.focus();
  };

  return (
    <section id="home" className="scroll-mt-24 bg-light-surface py-12 lg:py-20">
      <div className="shell grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-gutter-lg lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-brushed-gold/10 px-3.5 py-1.5 font-label text-label-md font-semibold uppercase tracking-[0.15em] text-light-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {SITE.tagline}
          </span>

          <h1 className="font-headline text-display-lg-mobile text-balance text-brand-deep lg:text-display-lg">
            Architectural Joinery{' '}
            <span className="italic text-accent">&amp; Turnkey Fit-Outs.</span>
          </h1>

          <p className="max-w-prose text-pretty font-body text-body-lg text-light-on-surface-variant">
            Expertly crafting custom wardrobes, modern kitchen cabinets, TV consoles, and large-scale
            commercial furnishings tailored to your exact specifications.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-2">
            <button
              type="button"
              onClick={() => onOpenQuote('Custom Joinery / Contract Quote')}
              className="btn-primary"
            >
              Request a Custom Quote
              <ArrowRight className="h-4 w-4 text-brand-soft" aria-hidden="true" />
            </button>

            <a href="#shop" className="btn-secondary">
              Explore Available Pieces
            </a>
          </div>
        </div>

        <div className="min-w-0 max-w-full lg:col-span-6">
          <div
            className="max-w-full overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-frame"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded bg-light-surface-container-low">
              {HERO_SLIDES.map((slide, index) => (
                <div
                  key={slide.id}
                  aria-hidden={index !== active}
                  className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${
                    index === active ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <SmartImage
                    src={slide.image}
                    alt={slide.alt}
                    eager={index === 0}
                    className={`h-full w-full object-cover ${
                      index === active ? 'animate-[neroSlowZoom_11s_ease-out_both]' : ''
                    }`}
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-deep/90 via-brand-deep/40 to-transparent px-4 pb-4 pt-10 sm:px-5 sm:pt-14">
                    <p
                      className={`max-w-prose font-body text-body-md text-dark-on-surface ${
                        index === active ? 'animate-[neroRiseIn_700ms_ease-out_both]' : 'opacity-0'
                      }`}
                    >
                      {slide.caption}
                    </p>
                  </div>
                </div>
              ))}

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 animate-[neroSheen_6.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-alabaster-white/40 to-transparent"
              />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Hero showcase slides"
            className="mt-gutter-md flex max-w-full flex-wrap items-center justify-center gap-1"
          >
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={index === active}
                tabIndex={index === active ? 0 : -1}
                ref={(node) => {
                  pillsRef.current[index] = node;
                }}
                onKeyDown={(event) => onPillKeyDown(event, index)}
                onClick={() => setActive(index)}
                className={`inline-flex min-h-[44px] max-w-full cursor-pointer touch-manipulation select-none items-center justify-center rounded-full border px-3 font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                  index === active
                    ? 'border-transparent bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-brushed-gold hover:text-light-secondary'
                }`}
              >
                {slide.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
