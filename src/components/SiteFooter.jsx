import { Instagram, MessageCircle } from 'lucide-react';
import Brandmark from './Brandmark.jsx';
import { SITE } from '../data/site.js';
import { whatsappLink } from '../lib/format.js';

export default function SiteFooter() {
  return (
    <footer className="border-t border-dark-outline-variant bg-brand-deep py-14 text-dark-on-surface lg:py-20">
      <div className="shell flex flex-col items-start justify-between gap-gutter-xl md:flex-row md:items-center">
        <div className="flex flex-col gap-gutter-sm">
          <Brandmark tone="dark" />
          <p className="max-w-md font-body text-body-md text-dark-on-surface-variant">
            {SITE.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] cursor-pointer touch-manipulation select-none items-center gap-gutter-sm rounded border border-dark-outline-variant bg-dark-surface-container px-5 py-2.5 font-label text-label-lg text-dark-on-surface transition-colors duration-state-change hover:border-brand-soft"
          >
            <Instagram className="h-5 w-5 text-brand-soft" aria-hidden="true" />
            Instagram {SITE.instagramHandle}
          </a>

          <a
            href={whatsappLink('Hello Nero Interior, I would like to place an order or request a quote.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] cursor-pointer touch-manipulation select-none items-center gap-gutter-sm rounded bg-royal-blue px-5 py-2.5 font-label text-label-lg text-crisp-white transition-colors duration-state-change hover:bg-light-on-secondary-container hover:text-light-on-primary"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            WhatsApp Direct Order
          </a>
        </div>
      </div>

      <div className="shell mt-10 flex flex-col items-start justify-between gap-gutter-sm border-t border-dark-outline-variant pt-6 sm:flex-row sm:items-center">
        <p className="font-label text-label-md text-dark-on-surface-variant">
          © {new Date().getFullYear()} {SITE.name}. All rights reserved.
        </p>
        <p className="font-label text-label-md text-dark-on-surface-variant">
          {SITE.footerSignature}
        </p>
      </div>
    </footer>
  );
}
