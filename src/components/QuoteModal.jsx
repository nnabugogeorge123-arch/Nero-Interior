import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BadgeCheck, CheckCircle2, Loader2, Mail, MessageCircle, Phone, X } from 'lucide-react';
import useDismiss from '../lib/useDismiss.js';
import { submitCustomerRequest } from '../lib/supabase';
import { QUOTE_SCOPES } from '../data/catalog.js';
import { NIGERIAN_STATES, SITE } from '../data/site.js';
import { studioDeskMessage, studioMailto, toNigerianPhone, whatsappLink } from '../lib/format.js';
import { readVisitorProfile, saveVisitorProfile } from '../lib/visitorProfile.js';

export default function QuoteModal({ open, subject, onClose, onEditIdentity }) {
  const [status, setStatus] = useState('idle');
  const [failure, setFailure] = useState('');
  const [brief, setBrief] = useState(null);
  const [deskHref, setDeskHref] = useState('');
  const firstFieldRef = useRef(null);
  const formRef = useRef(null);

  // Read during the render that opens the dialog: `defaultValue` only reaches the
  // DOM when the input mounts, so a later setState would leave the fields blank.
  const profile = useMemo(() => (open ? readVisitorProfile() : null), [open]);

  useDismiss(open, onClose);

  useEffect(() => {
    if (!open) return undefined;
    setStatus('idle');
    setFailure('');
    setBrief(null);
    setDeskHref('');
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => window.clearTimeout(focusTimer);
  }, [open, subject]);

  if (!open) return null;

  const sending = status === 'sending';

  // One read of the form feeds everything: the WhatsApp body, the row filed in
  // Supabase and the copy remembered on this device.
  const readDetails = () => {
    const form = formRef.current;
    if (!form) return null;
    const data = new FormData(form);
    const read = (key) => String(data.get(key) ?? '').trim();
    const phone = toNigerianPhone(read('phone')) || read('phone');
    return {
      fullName: read('full_name'),
      type: profile?.role ?? '',
      // The welcome profile keeps WhatsApp and phone apart, so the saved WhatsApp line
      // rides along with whichever number was typed here.
      whatsapp: profile?.whatsapp || phone,
      phone,
      email: read('email'),
      state: read('state'),
      scale: read('project_scale'),
      notes: read('notes'),
    };
  };

  // The desk link is a real anchor, so it has to keep up with the typing.
  const syncDesk = () => {
    const details = readDetails();
    if (details) setDeskHref(whatsappLink(studioDeskMessage({ ...details, subject })));
  };

  // A brief is only ever built once there is something to send: the failed submit
  // keeps what the visitor typed, and a returning visitor's desk message is assembled
  // from the profile saved on this device.
  const deskBrief = brief ?? {
    fullName: profile?.full_name ?? '',
    type: profile?.role ?? '',
    whatsapp: profile?.whatsapp ?? '',
    phone: profile?.phone ?? '',
    email: profile?.email ?? '',
    state: profile?.state ?? '',
  };
  const deskMessage = studioDeskMessage({ ...deskBrief, subject });
  const primaryDeskHref = deskHref || whatsappLink(deskMessage);

  const recordRequest = async () => {
    const details = readDetails();
    if (!details) return;

    setStatus('sending');
    const result = await submitCustomerRequest({
      full_name: details.fullName,
      whatsapp: details.whatsapp,
      phone: details.phone,
      email: details.email || null,
      state: details.state || null,
      project_scale: details.scale,
      service_or_item: subject,
      notes: details.notes,
    });

    // A visitor who already consented to being remembered gets the fresher details
    // written back; nobody is stored on this device without that first "remember me".
    if (profile) {
      saveVisitorProfile({
        ...profile,
        full_name: details.fullName || profile.full_name,
        whatsapp: details.whatsapp,
        phone: details.phone,
        email: details.email || profile.email,
        state: details.state || profile.state,
      });
    }

    // Keep the sent brief so the confirmation's desk links carry what the visitor
    // typed, not a stale profile.
    setBrief(details);
    if (result.ok) {
      setStatus('done');
      return;
    }
    setFailure(result.message || 'The studio desk could not be reached.');
    setStatus('error');
  };

  // WhatsApp is the studio's primary channel, so the desk button leaves the page and
  // files the record in the same click. Validation still gates it.
  const handleDeskClick = (event) => {
    if (formRef.current && !formRef.current.reportValidity()) {
      event.preventDefault();
      return;
    }
    recordRequest();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    recordRequest();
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
            <a
              href={primaryDeskHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-2 no-underline"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Continue on WhatsApp
            </a>
            <p className="flex flex-wrap items-center justify-center gap-x-gutter-md gap-y-1 font-label text-label-md text-light-on-surface-variant">
              Or reach the desk another way:
              <a
                href={studioMailto({ subject: `Nero Interior — ${subject}`, body: deskMessage })}
                className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center gap-1 text-royal-blue underline underline-offset-2"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {SITE.email}
              </a>
              <a
                href={`tel:${SITE.phone}`}
                className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center gap-1 text-royal-blue underline underline-offset-2"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {SITE.phoneDisplay}
              </a>
            </p>
            <button type="button" onClick={onClose} className="btn-secondary mt-2">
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
              {profile ? (
                <p className="flex flex-wrap items-center gap-1 font-label text-label-md text-light-on-surface-variant">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-royal-blue" aria-hidden="true" />
                  <span className="min-w-0 truncate">Booking as {profile.full_name}</span>
                  <button
                    type="button"
                    onClick={onEditIdentity}
                    className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center rounded px-1 font-label text-label-md text-royal-blue underline underline-offset-2 transition-colors duration-state-change hover:text-brand-deep"
                  >
                    Edit
                    <span className="sr-only"> your saved WhatsApp, phone and email</span>
                  </button>
                </p>
              ) : null}
            </div>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              onInput={syncDesk}
              onChange={syncDesk}
              className="flex min-w-0 flex-col gap-gutter-md"
            >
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
                  WhatsApp Number
                </label>
                <input
                  id="quote-contact"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  defaultValue={profile?.whatsapp || profile?.phone || ''}
                  placeholder="e.g. 0803 123 4567"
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
                  className="flex flex-col gap-gutter-sm rounded border border-light-error/30 bg-light-error/5 px-4 py-3 font-label text-label-md text-light-on-surface"
                >
                  <span className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-light-error" aria-hidden="true" />
                    <span className="min-w-0 flex-1">{failure}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 pl-6">
                    <a
                      href={whatsappLink(deskMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center gap-1 font-semibold text-royal-blue underline underline-offset-2"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Send on WhatsApp instead
                    </a>
                    <a
                      href={studioMailto({ subject: `Nero Interior — ${subject}`, body: deskMessage })}
                      className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center gap-1 font-semibold text-royal-blue underline underline-offset-2"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Email the desk
                    </a>
                    <a
                      href={`tel:${SITE.phone}`}
                      className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center gap-1 font-semibold text-royal-blue underline underline-offset-2"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      Call {SITE.phoneDisplay}
                    </a>
                  </span>
                </div>
              ) : null}

              <div className="flex flex-col gap-gutter-sm">
                <a
                  href={primaryDeskHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleDeskClick}
                  className={`inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-gutter-sm rounded bg-light-primary px-6 py-3 font-label text-label-lg text-light-on-primary no-underline transition-colors duration-state-change ease-state-change hover:bg-brand-deep-2 active:scale-[0.99] ${sending ? 'pointer-events-none opacity-70' : ''}`}
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  )}
                  {sending ? 'Saving your brief' : 'Send on WhatsApp'}
                </a>

                <p className="flex flex-wrap items-center justify-between gap-x-gutter-sm gap-y-1 font-label text-label-md">
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center rounded px-1 text-left text-royal-blue underline underline-offset-2 transition-colors duration-state-change hover:text-brand-deep disabled:cursor-wait disabled:opacity-70"
                  >
                    or send it to the studio desk
                  </button>
                  <a
                    href={studioMailto({ subject: `Nero Interior — ${subject}`, body: deskMessage })}
                    className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center gap-1 text-royal-blue underline underline-offset-2 transition-colors duration-state-change hover:text-brand-deep"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    email {SITE.email}
                  </a>
                </p>

                <p className="font-label text-label-sm text-light-on-surface-variant">
                  {SITE.quoteTurnaround}. WhatsApp is the desk&apos;s fastest channel.
                </p>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
