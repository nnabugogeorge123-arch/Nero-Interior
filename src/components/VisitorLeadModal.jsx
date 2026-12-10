import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import useDismiss from '../lib/useDismiss.js';
import { submitVisitorLead } from '../lib/supabase';
import { NIGERIAN_STATES, VISITOR_ROLES } from '../data/site.js';
import { toNigerianPhone } from '../lib/format.js';
import { readVisitorProfile, saveVisitorProfile } from '../lib/visitorProfile.js';

const TRIGGER_DELAY_MS = 6000;

function donePanel({ deskReached, remembered }) {
  if (!deskReached) {
    return remembered
      ? {
        title: 'Saved on this device',
        body: 'We could not reach the studio desk, so we kept your answers here instead. Your next quote request arrives already filled in.',
        alarm: false,
      }
      : {
        title: 'Not sent',
        body: 'We could not reach the studio desk, and this device was not asked to remember you, so nothing was kept. Send it again when you are ready.',
        alarm: true,
      };
  }
  return {
    title: 'Welcome to the studio',
    body: remembered
      ? 'Your details are saved on this device, so your next quote starts already filled in.'
      : 'Thank you — the studio has your details.',
    alarm: false,
  };
}

/**
 * The whole identity system for shoppers: no accounts and no passwords, just the
 * contact details saved to this device. A visitor with a stored profile never sees
 * this again — `readVisitorProfile` is the gate.
 */
export default function VisitorLeadModal({ paused = false }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle');
  const [doneView, setDoneView] = useState(null);
  const [phoneProblem, setPhoneProblem] = useState('');
  const [role, setRole] = useState(VISITOR_ROLES[0]);
  const [remember, setRemember] = useState(true);
  const firedRef = useRef(false);
  const firstFieldRef = useRef(null);

  const close = () => setOpen(false);
  useDismiss(open, close);

  useEffect(() => {
    if (readVisitorProfile() || paused || firedRef.current) return undefined;

    const reveal = () => {
      if (firedRef.current) return;
      firedRef.current = true;
      setOpen(true);
    };

    // Only real movement counts: a visitor who reloads already past the fold gets
    // the six-second path instead of a dialog appearing before the page settles.
    const onScroll = () => {
      const hero = document.getElementById('home');
      if (hero && window.scrollY > hero.offsetHeight) reveal();
    };

    const timer = window.setTimeout(reveal, TRIGGER_DELAY_MS);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [paused]);

  useEffect(() => {
    if (!open) return undefined;
    setStatus('idle');
    setDoneView(null);
    setPhoneProblem('');
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  if (!open) return null;

  const sending = status === 'sending';

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key) => String(data.get(key) ?? '').trim();

    const phone = toNigerianPhone(read('phone'));
    if (!phone) {
      setPhoneProblem('Enter a Nigerian number, like 0803 123 4567 or +234 803 123 4567.');
      return;
    }
    setPhoneProblem('');

    const lead = {
      full_name: read('full_name'),
      role,
      phone,
      email: read('email'),
      state: read('state'),
    };

    setStatus('sending');
    const result = await submitVisitorLead(lead);
    // A visitor is never the one who pays for a database hiccup: the device keeps the
    // answers so the quote form prefills, and the dialog still closes on its own terms.
    const remembered = remember ? saveVisitorProfile(lead) : false;
    const deskReached = result.ok;
    if (!deskReached) console.warn('[nero] visitor lead not filed:', result.message);
    setDoneView(donePanel({ deskReached, remembered }));
    setStatus('done');
    window.setTimeout(close, deskReached ? 1600 : 6000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-executive-navy/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visitor-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-lg min-w-0 flex-col gap-gutter-lg overflow-y-auto rounded-3xl border border-white/70 bg-white/90 p-6 shadow-overlay backdrop-blur-xl sm:p-8">
        <button
          type="button"
          onClick={close}
          aria-label="Close modal"
          className="absolute right-4 top-4 inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded border border-transparent text-light-on-surface-variant transition-colors duration-state-change hover:border-light-outline-variant hover:text-light-on-surface"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {status === 'done' && doneView ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            {doneView.alarm ? (
              <AlertCircle className="mx-auto h-12 w-12 text-amber-500" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mx-auto h-12 w-12 text-royal-blue" aria-hidden="true" />
            )}
            <h3 className="font-headline text-headline-md text-brand-deep">{doneView.title}</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {doneView.body}
            </p>
          </div>
        ) : (
          <>
            <div className="flex min-w-0 flex-col gap-gutter-xs pr-10">
              <span className="eyebrow text-light-secondary">Before we quote</span>
              <h3 id="visitor-modal-title" className="font-headline text-headline-md text-balance text-brand-deep">
                Who are we making this for?
              </h3>
              <p className="font-body text-body-md text-pretty text-light-on-surface-variant">
                No account and no password. Tell us once and the studio desk will remember you on this
                device, so every request after this one starts already filled in.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface" id="visitor-role-label">
                  I am a…
                </span>
                <div role="radiogroup" aria-labelledby="visitor-role-label" className="grid grid-cols-2 gap-gutter-sm">
                  {VISITOR_ROLES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={role === option}
                      onClick={() => setRole(option)}
                      className={`min-h-[44px] cursor-pointer touch-manipulation select-none rounded px-4 py-3 font-label text-label-md transition-colors duration-state-change ease-state-change active:scale-[0.99] ${
                        role === option
                          ? 'bg-light-primary text-light-on-primary'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-royal-blue hover:text-light-on-surface'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="visitor-name" className="font-label text-label-lg text-light-on-surface">
                  Full Name or Company
                </label>
                <input
                  ref={firstFieldRef}
                  id="visitor-name"
                  name="full_name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Tunde Bakare / Arc Contracts Ltd"
                  className="field"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="visitor-phone" className="font-label text-label-lg text-light-on-surface">
                  WhatsApp / Phone Number
                </label>
                <input
                  id="visitor-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  aria-invalid={phoneProblem ? 'true' : undefined}
                  aria-describedby={phoneProblem ? 'visitor-phone-error' : undefined}
                  placeholder="e.g. 0803 123 4567"
                  className="field"
                />
                {phoneProblem ? (
                  <p id="visitor-phone-error" role="alert" className="font-label text-label-md text-light-error">
                    {phoneProblem}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="visitor-email" className="font-label text-label-lg text-light-on-surface">
                  Email Address
                </label>
                <input
                  id="visitor-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="e.g. studio@example.com"
                  className="field"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="visitor-state" className="font-label text-label-lg text-light-on-surface">
                  State / Location
                </label>
                <select id="visitor-state" name="state" required className="field" defaultValue="">
                  <option value="" disabled>
                    Choose your state
                  </option>
                  {NIGERIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex min-h-[44px] cursor-pointer touch-manipulation select-none items-start gap-gutter-sm">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-royal-blue"
                />
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Remember me on this device for faster quotes &amp; updates
                </span>
              </label>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex min-h-[44px] w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-gutter-sm rounded bg-light-primary px-6 py-3 font-label text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-brand-deep-2 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Saving your details
                  </>
                ) : (
                  'Save & continue'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
