import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import useDismiss from '../lib/useDismiss.js';
import { QUOTE_SCOPES } from '../data/catalog.js';

export default function QuoteModal({ open, subject, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const firstFieldRef = useRef(null);

  useDismiss(open, onClose);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => window.clearTimeout(focusTimer);
  }, [open, subject]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col gap-gutter-lg overflow-y-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-overlay sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded border border-transparent text-light-on-surface-variant transition-colors duration-state-change hover:border-light-outline-variant hover:text-light-on-surface"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-accent" aria-hidden="true" />
            <h3 className="font-headline text-headline-md text-brand-deep">
              Project Brief Received
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Our lead joinery estimator at Nero Interior will review your request for{' '}
              <strong className="text-light-on-surface">{subject}</strong> and reach out within 24
              hours.
            </p>
            <button type="button" onClick={onClose} className="btn-primary mt-2">
              Back to Site
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-gutter-xs pr-10">
              <span className="eyebrow text-light-secondary">Nero Interior Project Desk</span>
              <h3 id="quote-modal-title" className="font-headline text-headline-md text-brand-deep">
                {subject}
              </h3>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(true);
              }}
              className="flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-name" className="font-label text-label-lg text-light-on-surface">
                  Full Name or Firm
                </label>
                <input
                  ref={firstFieldRef}
                  id="quote-name"
                  type="text"
                  required
                  placeholder="e.g. Tunde Bakare / Studio Arc"
                  className="field"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-contact" className="font-label text-label-lg text-light-on-surface">
                  Phone / WhatsApp Number
                </label>
                <input
                  id="quote-contact"
                  type="tel"
                  required
                  placeholder="e.g. +234 800 000 0000"
                  className="field"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-scale" className="font-label text-label-lg text-light-on-surface">
                  Project Scale
                </label>
                <select id="quote-scale" className="field" defaultValue={QUOTE_SCOPES[0]}>
                  {QUOTE_SCOPES.map((scope) => (
                    <option key={scope} value={scope}>
                      {scope}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-scope" className="font-label text-label-lg text-light-on-surface">
                  Project Scope or Measurements
                </label>
                <textarea
                  id="quote-scope"
                  rows={3}
                  required
                  placeholder="Share room dimensions, finish preferences, or paste a link to your floor plan..."
                  className="field resize-y"
                />
              </div>

              <button type="submit" className="inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation select-none items-center justify-center rounded bg-light-primary px-6 py-3 font-label text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-brand-deep-2 active:scale-[0.99]"
              >
                Send Project Request
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
