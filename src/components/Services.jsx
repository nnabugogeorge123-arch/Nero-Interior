import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage.jsx';
import useCatalog from '../lib/useCatalog.js';

export default function Services({ onOpenQuote }) {
  const { services } = useCatalog();

  return (
    <section
      id="services"
      className="scroll-mt-24 border-y border-light-outline-variant bg-light-surface py-16 lg:py-section"
    >
      <div className="shell flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-md md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-2xl flex-col gap-gutter-sm">
            <span className="eyebrow text-light-secondary">Bespoke Service Offerings</span>
            <h2 className="font-headline text-headline-lg-mobile text-balance text-brand-deep lg:text-headline-lg">
              Tailored Solutions for Every Room &amp; Scale
            </h2>
          </div>
          <p className="max-w-md text-pretty font-body text-body-md text-light-on-surface-variant">
            From single-room residential installations to multi-unit real estate and hospitality
            contracts, every piece is precision-engineered to order.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
          {services.map((service) => (
            <article
              key={service.id}
              className="card-surface group flex flex-col justify-between overflow-hidden shadow-card"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container-low">
                  <SmartImage
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-surface-enter group-hover:scale-[1.02]"
                  />
                </div>

                <div className="flex flex-col gap-gutter-sm px-6 pb-4 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="eyebrow text-light-secondary">{service.category}</span>
                    <span className="rounded-full border border-accent/20 bg-white px-3 py-1 font-label text-label-md text-brand-deep">
                      {service.timeline}
                    </span>
                  </div>

                  <h3 className="font-headline text-headline-md text-brand-deep">
                    {service.title}
                  </h3>

                  <p className="text-pretty font-body text-body-md text-light-on-surface-variant">
                    {service.description}
                  </p>
                </div>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant px-6 py-4">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {service.specHighlight}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenQuote(service.title)}
                  className="inline-flex min-h-[44px] cursor-pointer touch-manipulation select-none items-center gap-gutter-xs rounded font-label text-label-lg text-light-primary transition-colors duration-state-change hover:text-light-secondary"
                >
                  Request Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
