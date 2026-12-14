import { Instagram, MessageCircle } from 'lucide-react';
import Brandmark from './Brandmark.jsx';
import { SITE } from '../data/site.js';
import { studioDeskMessage, whatsappLink } from '../lib/format.js';
import { readVisitorProfile } from '../lib/visitorProfile.js';

export default function SiteFooter() {
  // A returning visitor's saved details ride along, so the desk sees the same name,
  // type, WhatsApp, phone, email and state whoever clicks direct order.
  const profile = readVisitorProfile();
  const directOrderMessage = studioDeskMessage({
    subject: 'order or quote request',
    fullName: profile?.full_name ?? '',
    type: profile?.role ?? '',
    whatsapp: profile?.whatsapp ?? '',
    phone: profile?.phone ?? '',
    email: profile?.email ?? '',
    state: profile?.state ?? '',
    notes: 'Sent from the footer WhatsApp Direct Order button.',
  });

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
            href={whatsappLink(directOrderMessage)}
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
        <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 font-label text-label-md">
          <a
            href={`tel:${SITE.phone}`}
            className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center text-dark-on-surface-variant underline underline-offset-2 transition-colors duration-state-change hover:text-brand-soft"
          >
            {SITE.phoneDisplay}
          </a>
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center text-dark-on-surface-variant underline underline-offset-2 transition-colors duration-state-change hover:text-brand-soft"
          >
            {SITE.email}
          </a>
        </div>
        <p className="font-label text-label-md text-dark-on-surface-variant">
          {SITE.footerSignature}
        </p>
      </div>
    </footer>
  );
}
