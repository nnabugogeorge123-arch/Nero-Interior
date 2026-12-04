import { Instagram, PhoneCall } from 'lucide-react';
import { SITE } from '../data/site.js';

export default function ContractBanner({ onOpenQuote }) {
  return (
    <section id="projects" className="relative isolate scroll-mt-24 overflow-hidden bg-gradient-to-br from-brand-deep to-brand-deep-2 py-16 text-light-on-primary lg:py-20">
      <span aria-hidden="true" className="ambient-orb bg-royal-blue/30 -right-24 -top-24 h-80 w-80 sm:h-[30rem] sm:w-[30rem]" />
      <span aria-hidden="true" className="ambient-orb bg-royal-blue/20 -bottom-32 -left-20 h-72 w-72" />

      <div className="shell grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-gutter-md lg:col-span-8">
          <span className="eyebrow text-brand-soft">
            Architects • Developers • Homeowners
          </span>
          <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-primary lg:text-headline-lg">
            Building a Residence, Hotel, or Commercial Development?
          </h2>
          <p className="max-w-2xl text-pretty font-body text-body-lg text-light-primary-container">
            Submit your architectural floor plans, CAD drawings, or room measurements for a
            comprehensive Bill of Quantities (BOQ) and production schedule—from single-room joinery
            to 100+ unit contracts.
          </p>
        </div>

        <div className="flex min-w-0 max-w-full flex-col items-start gap-gutter-md sm:flex-row lg:col-span-4 lg:flex-col lg:items-stretch">
          <button
            type="button"
            onClick={() => onOpenQuote('Large-Scale / BOQ Project Submission')}
            className="btn-bright w-full lg:w-auto"
          >
            Submit Project Brief
            <PhoneCall className="h-4 w-4 text-accent" aria-hidden="true" />
          </button>

          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-gutter-sm rounded border border-white/25 px-6 py-3 font-label text-label-lg text-light-on-primary transition-colors duration-state-change hover:border-brand-soft hover:bg-white/10 lg:w-auto"
          >
            <Instagram className="h-4 w-4 text-brand-soft" aria-hidden="true" />
            {SITE.instagramHandle} Portfolio
          </a>

          <span className="font-label text-label-md text-light-primary-container">
            {SITE.quoteTurnaround}
          </span>
        </div>
      </div>
    </section>
  );
}
