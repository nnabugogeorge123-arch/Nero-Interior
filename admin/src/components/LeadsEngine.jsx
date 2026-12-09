import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  UserRound,
} from 'lucide-react';
import { listRows, patchRow } from '../lib/supabase.js';
import { LEAD_STATUSES, LEAD_STATUS_VALUES, formatLeadDate, statusTone, toWhatsAppDigits } from '../lib/constants.js';
import StatusLine from './StatusLine.jsx';

const TABLE = 'customer_requests';

function followUpText(lead) {
  const firstName = String(lead.full_name || '').trim().split(/\s+/)[0] || 'there';
  const subject = String(lead.service_or_item || 'your enquiry').trim();
  return `Hello ${firstName}, this is Nero Interior following up on your request for ${subject}. `
    + 'We have your brief on file and would like to confirm the next step — site measure, quote, or delivery slot. '
    + 'How would you like to proceed?';
}

export default function LeadsEngine() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState({ tone: 'idle', message: '' });
  const [busyId, setBusyId] = useState('');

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

  const counts = useMemo(() => {
    const tally = { All: leads.length };
    LEAD_STATUS_VALUES.forEach((value) => {
      tally[value] = leads.filter((lead) => (lead.status || 'New Lead') === value).length;
    });
    return tally;
  }, [leads]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => {
      const state = lead.status || 'New Lead';
      if (filter !== 'All' && state !== filter) return false;
      if (!needle) return true;
      return [lead.full_name, lead.phone, lead.email, lead.state, lead.service_or_item, lead.project_scale, lead.notes]
        .some((field) => String(field || '').toLowerCase().includes(needle));
    });
  }, [leads, filter, query]);

  async function changeStatus(lead, next) {
    setBusyId(lead.id);
    const result = await patchRow(TABLE, lead.id, { status: next });
    setBusyId('');
    if (result.ok) {
      setLeads((prev) => prev.map((row) => (row.id === lead.id ? { ...row, status: next } : row)));
      setStatus({ tone: 'success', message: `${lead.full_name || 'Lead'} → ${next}.` });
    } else {
      setStatus({ tone: 'error', message: result.message });
    }
  }

  const filters = ['All', ...LEAD_STATUS_VALUES];

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md">User &amp; Lead Engine</h2>
          <p className="mt-1 max-w-2xl text-body-lg text-light-on-surface-variant">
            Every quote request and buy-now order from the storefront lands here, newest first. Move a lead through the
            pipeline and open WhatsApp with a follow-up message already written.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={refresh} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh
        </button>
      </header>

      <StatusLine status={status} />

      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Filter leads by status">
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              aria-pressed={filter === option}
              className={`chip ${filter === option ? 'chip-on' : ''}`}
            >
              {option}
              <span className="opacity-70">{counts[option] ?? 0}</span>
            </button>
          ))}
        </div>

        <label className="flex min-w-0 items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 focus-within:border-royal-blue sm:max-w-sm">
          <Search className="h-4 w-4 shrink-0 text-light-outline" aria-hidden="true" />
          <input
            type="search"
            className="w-full bg-transparent font-body text-body-md text-light-on-surface outline-none placeholder:text-light-outline"
            placeholder="Search name, phone, item…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <p className="flex items-center gap-2 text-body-lg text-light-on-surface-variant">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading leads…
        </p>
      ) : null}

      {!loading && visible.length === 0 ? (
        <p className="pane p-6 text-body-lg text-light-on-surface-variant">
          {leads.length === 0
            ? 'No submissions yet. Quote and buy-now requests appear here as soon as the storefront is live.'
            : 'No leads match this filter.'}
        </p>
      ) : null}

      <ul className="flex flex-col gap-gutter-md">
        {visible.map((lead) => (
          <LeadCard
            key={lead.id}
            lead={lead}
            busy={busyId === lead.id}
            onStatusChange={changeStatus}
          />
        ))}
      </ul>
    </section>
  );
}

function LeadCard({ lead, busy, onStatusChange }) {
  const state = lead.status || 'New Lead';
  const tone = statusTone(state);
  const phone = toWhatsAppDigits(lead.phone);
  const message = encodeURIComponent(followUpText(lead));
  const mail = lead.email ? `mailto:${lead.email}?subject=${encodeURIComponent('Nero Interior — your request')}&body=${message}` : '';

  return (
    <li className="pane p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-title text-title-lg">{lead.full_name || 'Unnamed lead'}</span>
            <span className={`tag ${tone.tone}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
              {state}
            </span>
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-label-md text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
              {lead.project_scale || 'Scale not given'}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {lead.state || 'State not stated'}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatLeadDate(lead.created_at)}
            </span>
          </p>
        </div>

        <label className="flex min-w-0 flex-col gap-1">
          <span className="eyebrow">Pipeline status</span>
          <select
            className="field min-w-[10rem]"
            value={state}
            disabled={busy}
            onChange={(event) => onStatusChange(lead, event.target.value)}
          >
            {LEAD_STATUS_VALUES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {lead.service_or_item ? (
        <p className="mt-3 text-body-lg">
          <span className="eyebrow mr-2">Request</span>
          {lead.service_or_item}
        </p>
      ) : null}

      {lead.notes ? (
        <p className="mt-2 whitespace-pre-wrap rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface-variant">
          {lead.notes}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-gutter-sm">
        {phone ? (
          <a
            className="btn-primary no-underline"
            href={`https://wa.me/${phone}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp follow-up
          </a>
        ) : (
          <span className="text-label-md text-light-error">No usable phone number on this lead.</span>
        )}
        {lead.phone ? (
          <a className="btn-secondary no-underline" href={`tel:${phone || lead.phone}`}>
            <Phone className="h-4 w-4" aria-hidden="true" />
            {lead.phone}
          </a>
        ) : null}
        {mail ? (
          <a className="btn-secondary no-underline" href={mail}>
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email
          </a>
        ) : null}
      </div>
    </li>
  );
}
