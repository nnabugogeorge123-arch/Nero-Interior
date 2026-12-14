import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { listRows } from '../lib/supabase.js';
import { STUDIO_DESK, VISITOR_ROLES, formatLeadDate, toWhatsAppDigits } from '../lib/constants.js';
import StatusLine from './StatusLine.jsx';

const TABLE = 'visitor_leads';

function welcomeText(lead) {
  const firstName = String(lead.full_name || '').trim().split(/\s+/)[0] || 'there';
  return `Hello ${firstName}, this is Nero Interior. You shared your details with us as a `
    + `${lead.role || 'client'} in ${lead.state || 'Nigeria'}, so we can keep your quotes and updates coming. `
    + 'Tell us what you would like priced and we will send a technical quotation within 24 hours.';
}

export default function VisitorLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('All');
  const [state, setState] = useState('All');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState({ tone: 'idle', message: '' });
  const [copied, setCopied] = useState('');

  async function refresh() {
    setLoading(true);
    const { rows, error } = await listRows(TABLE, { order: 'created_at', ascending: false });
    if (error) setStatus({ tone: 'error', message: error });
    setLeads(rows);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  const states = useMemo(() => {
    const seen = new Set();
    leads.forEach((lead) => {
      if (lead.state) seen.add(lead.state);
    });
    return [...seen].sort();
  }, [leads]);

  const counts = useMemo(() => {
    const tally = { All: leads.length };
    VISITOR_ROLES.forEach((value) => {
      tally[value] = leads.filter((lead) => lead.role === value).length;
    });
    return tally;
  }, [leads]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (role !== 'All' && lead.role !== role) return false;
      if (state !== 'All' && lead.state !== state) return false;
      if (!needle) return true;
      return [lead.full_name, lead.whatsapp, lead.phone, lead.email, lead.state]
        .some((field) => String(field || '').toLowerCase().includes(needle));
    });
  }, [leads, role, state, query]);

  async function copy(text, label) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      setStatus({ tone: 'error', message: 'Your browser blocked the clipboard. Select the address and copy it manually.' });
    }
  }

  const roleFilters = ['All', ...VISITOR_ROLES];

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md">Visitor &amp; Contractor Leads</h2>
          <p className="mt-1 max-w-2xl text-body-lg text-light-on-surface-variant">
            Everyone who filled the welcome dialog, newest first. These are passwordless contacts saved on
            the visitor&apos;s own device, so this table is the only place the studio holds them.
          </p>
        </div>
        <div className="flex flex-col items-end gap-gutter-sm">
          <div className="flex flex-wrap gap-gutter-sm">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => copy(visible.map((lead) => lead.email).filter(Boolean).join('; '), 'all')}
              disabled={visible.length === 0}
            >
              {copied === 'all' ? (
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              Copy visible emails
            </button>
            <button type="button" className="btn-secondary" onClick={refresh} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
          </div>
          <p className="flex flex-wrap items-center justify-end gap-x-2 text-label-md text-light-on-surface-variant">
            Studio desk
            <a
              className="cursor-pointer text-royal-blue underline underline-offset-2"
              href={`https://wa.me/${STUDIO_DESK.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {STUDIO_DESK.phoneDisplay}
            </a>
            <a
              className="cursor-pointer text-royal-blue underline underline-offset-2"
              href={`mailto:${STUDIO_DESK.email}`}
            >
              {STUDIO_DESK.email}
            </a>
          </p>
        </div>
      </header>

      <StatusLine status={status} />

      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Filter leads by role">
            {roleFilters.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRole(option)}
                aria-pressed={role === option}
                className={`chip ${role === option ? 'chip-on' : ''}`}
              >
                {option === 'All' ? 'All roles' : option}
                <span className="opacity-70">{counts[option] ?? 0}</span>
              </button>
            ))}
          </div>

          <label className="flex min-w-0 items-center gap-2">
            <span className="eyebrow">State</span>
            <select className="field min-w-[12rem]" value={state} onChange={(event) => setState(event.target.value)}>
              <option value="All">All states</option>
              {states.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex min-w-0 items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 focus-within:border-royal-blue sm:max-w-sm">
          <Search className="h-4 w-4 shrink-0 text-light-outline" aria-hidden="true" />
          <input
            type="search"
            className="w-full bg-transparent font-body text-body-md text-light-on-surface outline-none placeholder:text-light-outline"
            placeholder="Search name, phone, email, state…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <p className="flex items-center gap-2 text-body-lg text-light-on-surface-variant">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading visitor leads…
        </p>
      ) : null}

      {!loading && visible.length === 0 ? (
        <p className="pane p-6 text-body-lg text-light-on-surface-variant">
          {leads.length === 0
            ? 'Nobody has filled the welcome dialog yet. Records appear here as soon as the storefront is live.'
            : 'No visitor leads match this filter.'}
        </p>
      ) : null}

      <ul className="flex flex-col gap-gutter-md">
        {visible.map((lead) => (
          <VisitorCard
            key={lead.id}
            lead={lead}
            copied={Boolean(lead.email) && copied === lead.email}
            onCopy={copy}
          />
        ))}
      </ul>
    </section>
  );
}

function VisitorCard({ lead, copied, onCopy }) {
  // Leads saved before the split carry one number, so either line stands in for the
  // other rather than showing the studio a dead button.
  const whatsappLine = lead.whatsapp || lead.phone;
  const phoneLine = lead.phone || lead.whatsapp;
  const whatsapp = toWhatsAppDigits(whatsappLine);
  const callNumber = toWhatsAppDigits(phoneLine);
  const message = encodeURIComponent(welcomeText(lead));
  const isContractor = lead.role === VISITOR_ROLES[1];

  return (
    <li className="pane p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-title text-title-lg">{lead.full_name || 'Unnamed visitor'}</span>
            <span
              className={`tag ${
                isContractor ? 'bg-royal-blue/10 text-royal-blue' : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              <Users className="h-3 w-3" aria-hidden="true" />
              {lead.role || 'Role not given'}
            </span>
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-label-md text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {lead.state || 'State not given'}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatLeadDate(lead.created_at)}
            </span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          {whatsappLine ? (
            <span className="font-body text-body-md text-light-on-surface">{whatsappLine}</span>
          ) : null}
          {phoneLine && phoneLine !== whatsappLine ? (
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Call {phoneLine}
            </span>
          ) : null}
          {lead.email ? (
            <button
              type="button"
              className="inline-flex min-h-[36px] cursor-pointer touch-manipulation select-none items-center gap-1 rounded px-2 font-label text-label-sm text-light-on-surface-variant transition-colors duration-state-change hover:text-royal-blue"
              onClick={() => onCopy(lead.email, lead.email)}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="sr-only">Copy email </span>
              {lead.email}
            </button>
          ) : (
            <span className="px-2 font-label text-label-sm text-light-outline">No email on file</span>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-gutter-sm">
        {whatsapp ? (
          <a
            className="btn-primary no-underline"
            href={`https://wa.me/${whatsapp}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        ) : (
          <span className="text-label-md text-light-error">No usable phone number on this lead.</span>
        )}
        {phoneLine ? (
          <a className="btn-secondary no-underline" href={`tel:${callNumber || phoneLine}`}>
            Call
          </a>
        ) : null}
        {lead.email ? (
          <a
            className="btn-secondary no-underline"
            href={`mailto:${lead.email}?subject=${encodeURIComponent('Nero Interior — your quote')}&body=${message}`}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email
          </a>
        ) : null}
      </div>
    </li>
  );
}
