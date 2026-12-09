import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, X } from 'lucide-react';
import useDismiss from '../lib/useDismiss.js';
import { submitCustomerRequest } from '../lib/supabase';
import { QUOTE_SCOPES } from '../data/catalog.js';
import { NIGERIAN_STATES, SITE } from '../data/site.js';
import { toNigerianPhone, whatsappLink } from '../lib/format.js';
import { readVisitorProfile } from '../lib/visitorProfile.js';

export default function QuoteModal({ open, subject, onClose }) {
  const [status, setStatus] = useState('idle');
  const [failure, setFailure] = useState('');
  const firstFieldRef = useRef(null);

  // Read during the render that opens the dialog: `defaultValue` only reaches the
  // DOM when the input mounts, so a later setState would leave the fields blank.
  const profile = useMemo(() => (open ? readVisitorProfile() : null), [open]);

  useDismiss(open, onClose);

  useEffect(() => {
    if (!open) return undefined;
    setStatus('idle');
    setFailure('');
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => window.clearTimeout(focusTimer);
  }, [open, subject]);

  if (!open) return null;

  const sending = status === 'sending';

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key) => String(data.get(key) ?? '').trim();

    setStatus('sending');
    const rawPhone = read('phone');
    const result = await submitCustomerRequest({
      full_name: read('full_name'),
      // Normalise when it looks like a Nigerian line, but never lose a quote over
      // a formatting rule the studio can read off the page anyway.
      phone: toNigerianPhone(rawPhone) || rawPhone,
      email: read('email') || null,
      state: read('state') || null,
      project_scale: read('project_scale'),
      service_or_item: subject,
      notes: read('notes'),
    });

    if (result.ok) {
      setStatus('done');
      return;
    }
    setFailure(result.message || 'The studio desk could not be reached.');
    setStatus('error');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-executive-navy/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-lg min-w-0 flex-col gap-gutter-lg overflow-y-auto rounded-lg border border-white/70 bg-white/90 p-6 shadow-overlay backdrop-blur-xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded border border-transparent text-light-on-surface-variant transition-colors duration-state-change hover:border-light-outline-variant hover:text-light-on-surface"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {status === 'done' ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-royal-blue" aria-hidden="true" />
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
            <div className="flex min-w-0 flex-col gap-gutter-xs pr-10">
              <span className="eyebrow text-light-secondary">Nero Interior Project Desk</span>
              <h3 id="quote-modal-title" className="font-headline text-headline-md text-brand-deep">
                {subject}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-name" className="font-label text-label-lg text-light-on-surface">
                  Full Name or Firm
                </label>
                <input
                  ref={firstFieldRef}
                  id="quote-name"
                  name="full_name"
                  type="text"
                  required
                  autoComplete="name"
                  defaultValue={profile?.full_name ?? ''}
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
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  defaultValue={profile?.phone ?? ''}
                  placeholder="e.g. +234 800 000 0000"
                  className="field"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-email" className="font-label text-label-lg text-light-on-surface">
                  Email <span className="text-light-on-surface-variant">(optional)</span>
                </label>
                <input
                  id="quote-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={profile?.email ?? ''}
                  placeholder="e.g. studio@example.com"
                  className="field"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-state" className="font-label text-label-lg text-light-on-surface">
                  State / Location <span className="text-light-on-surface-variant">(optional)</span>
                </label>
                <select id="quote-state" name="state" className="field" defaultValue={profile?.state ?? ''}>
                  <option value="">Not stated</option>
                  {NIGERIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="quote-scale" className="font-label text-label-lg text-light-on-surface">
                  Project Scale
                </label>
                <select id="quote-scale" name="project_scale" className="field" defaultValue={QUOTE_SCOPES[0]}>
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
                  name="notes"
                  rows={3}
                  required
                  placeholder="Share room dimensions, finish preferences, or paste a link to your floor plan..."
                  className="field resize-y"
                />
              </div>

              {status === 'error' ? (
                <div
                  role="alert"
                  className="flex flex-wrap items-center gap-gutter-sm rounded border border-light-error/30 bg-light-error/5 px-4 py-3 font-label text-label-md text-light-on-surface"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-light-error" aria-hidden="true" />
                  <span className="min-w-0 flex-1">{failure}</span>
                  <a
                    href={whatsappLink(`Nero Interior request: ${subject}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-royal-blue underline underline-offset-2"
                  >
                    Send on WhatsApp instead
                  </a>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={sending}
                className="inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-gutter-sm rounded bg-light-primary px-6 py-3 font-label text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-brand-deep-2 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending your brief
                  </>
                ) : (
                  'Send Project Request'
                )}
              </button>

              <p className="font-label text-label-sm text-light-on-surface-variant">
                {SITE.quoteTurnaround}
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
