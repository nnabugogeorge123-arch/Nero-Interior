import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage.jsx';
import { SITE } from '../data/site.js';

export default function Hero({ onOpenQuote }) {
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

        <div className="lg:col-span-6">
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-frame">
            <div className="aspect-[4/3] w-full overflow-hidden rounded bg-light-surface-container-low">
              <SmartImage
                src="/images/hero_living_room.jpg"
                alt="Plush modern sofa in a serene sunlit living room with a sculptural ceramic vase on a wooden coffee table and deep green botanical accents"
                eager
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
