import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import useCatalog from '../lib/useCatalog.js';
import { PROCESS_STEPS } from '../data/catalog.js';

interface ServiceAndProcessSectionProps {
  onOpenQuote: (subject: string) => void;
}

type ShowcaseSource = { src: string; alt: string };

// The console's "What We Do" slot wins; this bundled workshop frame is what the
// band shows until a live image is set, so it can never fall back to the
// placeholder artwork.
const BUNDLED_SOURCES: ShowcaseSource[] = [
  {
    src: '/images/workshop-bench.jpg',
    alt: 'Bespoke cabinet doors mid-finishing on the Nero Interior workshop bench',
  },
];

/**
 * The card label is the quote subject, so it must stay the exact service name —
 * the modal header and the lead's `service_or_item` both echo it back.
 */
export default function ServiceAndProcessSection({ onOpenQuote }: ServiceAndProcessSectionProps) {
  const { services, showcase } = useCatalog();
  const [unusable, setUnusable] = useState(0);

  const sources: ShowcaseSource[] = showcase
    ? [{ src: showcase.image, alt: showcase.alt }, ...BUNDLED_SOURCES]
    : BUNDLED_SOURCES;
  const photo = sources[Math.min(unusable, sources.length - 1)];

  return (
    <>
      {/* No background of its own, and no top hairline: the hero photograph has
          to be able to slip into this band, and the page root already paints the
          same ice alabaster behind it. */}
      <section
        id="services"
        className="relative isolate scroll-mt-24 overflow-hidden border-b border-light-outline-variant py-16 lg:py-section"
      >
        <span aria-hidden="true" className="ambient-orb -left-20 top-8 h-72 w-72" />
        <span aria-hidden="true" className="ambient-orb -right-24 bottom-4 h-80 w-80" />

        <div className="shell flex min-w-0 flex-col gap-gutter-xl">
          <div className="grid min-w-0 gap-gutter-lg lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div className="flex min-w-0 flex-col gap-gutter-sm">
              <span className="eyebrow text-light-secondary">Plywood / Furniture Works</span>
              <h2 className="font-headline text-headline-lg-mobile text-balance text-brand-deep lg:text-headline-lg">
                What We Do
              </h2>
              <p className="max-w-xl text-pretty font-body text-body-md text-light-on-surface-variant">
                Every piece is cut, edged and finished in our own workshop to the measurements of
                the room it lives in. Tap the job you need and we will price it for you.
              </p>
            </div>

            <figure className="m-0 min-w-0 rounded-3xl bg-white p-3 shadow-sm">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  onError={() => setUnusable((count) => Math.min(count + 1, sources.length - 1))}
                  className="h-full w-full object-cover"
                />
              </div>
            </figure>
          </div>

          <ul className="grid min-w-0 grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, index) => (
              <li key={service.id} className="flex min-w-0">
                <ServiceCard service={service} index={index} onOpenQuote={onOpenQuote} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="workflow"
        className="relative isolate scroll-mt-24 overflow-hidden bg-crisp-white py-16 lg:py-section"
      >
        <span aria-hidden="true" className="ambient-orb -right-16 top-0 h-72 w-72" />

        <div className="shell flex min-w-0 flex-col gap-gutter-xl">
          <div className="flex max-w-2xl min-w-0 flex-col gap-gutter-sm">
            <span className="eyebrow text-light-secondary">How We Work</span>
            <h2 className="font-headline text-headline-lg-mobile text-balance text-brand-deep lg:text-headline-lg">
              Our Working Process
            </h2>
            <p className="text-pretty font-body text-body-md text-light-on-surface-variant">
              Five steps from the first site visit to handover.
            </p>
          </div>

          <ol className="grid min-w-0 grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {PROCESS_STEPS.map((step) => (
              <li key={step.title} className="flex min-w-0">
                <div className="flex w-full min-w-0 flex-col gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface/80 p-5 shadow-glass backdrop-blur-xl">
                  <h3 className="font-title text-title-md text-balance text-brand-deep">
                    {step.title}
                  </h3>
                  <p className="text-pretty font-body text-body-md text-light-on-surface-variant">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

type Service = { id: string; title: string; description?: string; image?: string };

interface ServiceCardProps {
  service: Service;
  index: number;
  onOpenQuote: (subject: string) => void;
}

/**
 * A card the PM has photographed leads with the shot; one he has not stays the text
 * tile it has always been. A photo that fails to load is dropped rather than shown
 * broken, so an old Storage link can never leave a grey hole in the grid.
 */
function ServiceCard({ service, index, onOpenQuote }: ServiceCardProps) {
  const [photoUsable, setPhotoUsable] = useState(true);
  const photo = service.image && photoUsable ? service.image : '';

  return (
    <button
      type="button"
      onClick={() => onOpenQuote(service.title)}
      className="group flex min-h-[44px] w-full min-w-0 cursor-pointer touch-manipulation select-none flex-col items-start overflow-hidden rounded-lg border border-white/70 bg-white/70 text-left shadow-glass backdrop-blur-xl transition-colors duration-state-change ease-state-change hover:border-royal-blue/50 hover:bg-crisp-white/90 active:scale-[0.99]"
    >
      {photo ? (
        <span className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-light-surface-container">
          <img
            src={photo}
            alt={`${service.title} — Nero Interior workmanship`}
            loading="lazy"
            decoding="async"
            onError={() => setPhotoUsable(false)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col items-start gap-gutter-xs p-5">
        <span className="font-headline text-title-lg tabular-nums text-royal-blue/40 transition-colors duration-state-change group-hover:text-royal-blue">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-title text-title-md text-balance text-brand-deep">
          {service.title}
        </span>
        {service.description ? (
          <span className="text-pretty font-body text-body-md text-light-on-surface-variant">
            {service.description}
          </span>
        ) : null}
        <span className="mt-auto inline-flex items-center gap-gutter-xs pt-2 font-label text-label-md text-royal-blue">
          Request this job
          <ArrowRight
            className="h-4 w-4 transition-transform duration-state-change group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </span>
    </button>
  );
}
