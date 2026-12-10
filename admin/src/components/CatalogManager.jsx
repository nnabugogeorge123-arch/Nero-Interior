import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Boxes,
  ClipboardList,
  ImageIcon,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { commitOrder, deleteRow, listRows, upsertRow } from '../lib/supabase.js';
import { PRODUCT_CATEGORIES, STOCK_TAGS, formatNaira, newId } from '../lib/constants.js';
import { ImageField, SelectField, TextField } from './Fields.jsx';
import StatusLine from './StatusLine.jsx';

const TABS = [
  {
    id: 'services',
    table: 'services',
    label: 'Services',
    idPrefix: 'svc',
    Icon: ClipboardList,
    blurb:
      'The “What We Do” job cards on the storefront. The title is what the customer taps and what arrives in the lead, so keep it the exact job name. A photo makes a card far more convincing — leave it empty and the card stays a clean text tile.',
    fields: [
      {
        name: 'title',
        label: 'Job name',
        placeholder: 'Kitchen Cabinets',
        hint: 'Shown on the card and pre-filled in the quote request.',
      },
      { name: 'description', label: 'Short note (optional)', type: 'textarea', rows: 2 },
      {
        name: 'image',
        label: 'Photo',
        type: 'image',
        folder: 'services',
        hint: 'Shot on the job is best. The storefront crops to 4:3, so keep the piece centred.',
      },
    ],
    blank: () => ({ title: '', description: '', image: '' }),
    validate: (row) => (row.title.trim() ? '' : 'A service card needs a job name.'),
  },
  {
    id: 'products',
    table: 'products',
    label: 'Products',
    idPrefix: 'prod',
    Icon: Boxes,
    blurb: 'Ready-to-buy pieces. Price is in Naira and the stock tag shows straight on the product card.',
    fields: [
      { name: 'name', label: 'Product name', placeholder: 'Fluted Oak Media Console' },
      { name: 'category', label: 'Filter category', type: 'select', options: PRODUCT_CATEGORIES, hint: 'Must match a shop tab slug, or the piece only appears under "All".' },
      { name: 'dimensions', label: 'Dimensions', placeholder: '1800 × 420 × 480 mm' },
      { name: 'finish', label: 'Finish', placeholder: 'Fluted oak · brushed gold frame' },
      { name: 'price', label: 'Price (₦)', type: 'number', placeholder: '850000' },
      { name: 'tag', label: 'Stock status', type: 'tags', options: STOCK_TAGS },
      { name: 'image', label: 'Photo', type: 'image', folder: 'products' },
    ],
    blank: () => ({ name: '', category: 'all', dimensions: '', finish: '', price: '', tag: 'In Stock', image: '' }),
    validate: (row) => {
      if (!row.name.trim()) return 'A product needs a name.';
      if (!Number.isFinite(Number(row.price)) || String(row.price).trim() === '') return 'Enter a numeric Naira price.';
      if (!row.image.trim()) return 'A product needs a photo.';
      return '';
    },
  },
  {
    id: 'site-media',
    table: 'site_media',
    label: 'Site Media',
    idPrefix: 'media',
    Icon: ImageIcon,
    blurb:
      'Band images outside the hero and shop — today the “What We Do” feature photo. The topmost row with an image is the one the storefront shows; leave the image empty to fall back to the studio’s own file.',
    fields: [
      {
        name: 'name',
        label: 'Slot name',
        placeholder: 'What We Do feature image',
        hint: 'A label for yourself, so you know where the photo appears.',
      },
      {
        name: 'alt',
        label: 'Alt text',
        placeholder: 'Cabinet doors mid-finishing on the workshop bench',
        hint: 'Read out by screen readers and shown if the photo fails to load.',
      },
      { name: 'image', label: 'Photo', type: 'image', folder: 'site' },
    ],
    blank: () => ({ name: '', alt: '', image: '' }),
    validate: (row) => (row.name.trim() ? '' : 'Give the slot a name so you can find it again.'),
  },
];

export default function CatalogManager() {
  const [tabId, setTabId] = useState('services');
  const tab = TABS.find((entry) => entry.id === tabId);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header>
        <h2 className="font-headline text-headline-md">Services &amp; Product Cards</h2>
        <p className="mt-1 max-w-2xl text-body-lg text-light-on-surface-variant">
          Upload the real photos, correct the prices and mark a piece sold out. Changes save to Supabase and reach the
          storefront on the next visit.
        </p>
      </header>

      <div className="flex gap-1" role="tablist" aria-label="Catalogue section">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={id === tabId}
            onClick={() => setTabId(id)}
            className={`chip ${id === tabId ? 'chip-on' : ''}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <CardTable key={tab.id} tab={tab} />
    </section>
  );
}

function CardTable({ tab }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ tone: 'idle', message: '' });
  const [busyKey, setBusyKey] = useState('');

  async function refresh() {
    setLoading(true);
    const { rows: loaded, error } = await listRows(tab.table);
    if (error) setStatus({ tone: 'error', message: error });
    setRows(loaded.map((row) => ({ key: String(row.id), id: String(row.id ?? ''), sort_order: Number(row.sort_order) || 0, ...tab.blank(), ...row })));
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, [tab]);

  function patch(key, changes) {
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...changes } : row)));
  }

  function addRow() {
    setRows((prev) => [...prev, { key: newId('draft'), id: '', sort_order: prev.length, ...tab.blank() }]);
    setStatus({ tone: 'idle', message: '' });
  }

  async function move(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((row, position) => ({ ...row, sort_order: position }));
    setRows(ordered);
    const result = await commitOrder(tab.table, ordered);
    if (!result.ok) setStatus({ tone: 'error', message: result.message });
  }

  async function save(row) {
    const problem = tab.validate(row);
    if (problem) {
      setStatus({ tone: 'error', message: problem });
      return;
    }
    setBusyKey(row.key);
    const isNew = !row.id;
    const payload = { id: row.id || newId(tab.idPrefix), sort_order: Number(row.sort_order) || 0 };
    tab.fields.forEach(({ name, type }) => {
      payload[name] = type === 'number' ? Number(row[name]) : String(row[name] ?? '').trim();
    });
    const result = await upsertRow(tab.table, payload, { isNew });
    setBusyKey('');
    if (!result.ok) {
      setStatus({ tone: 'error', message: result.message });
      return;
    }
    patch(row.key, payload);
    const headline = payload.name || payload.title || 'Card';
    setStatus({ tone: 'success', message: `“${headline}” saved${payload.price ? ` at ${formatNaira(payload.price)}` : ''}.` });
  }

  async function remove(row) {
    const headline = row.name || row.title || 'this card';
    if (row.id && !window.confirm(`Delete “${headline}” from the storefront?`)) return;
    setBusyKey(row.key);
    const result = await deleteRow(tab.table, row.id);
    setBusyKey('');
    if (result.ok) {
      setRows((prev) => prev.filter((entry) => entry.key !== row.key));
      setStatus({ tone: 'success', message: row.id ? 'Card deleted.' : 'Draft discarded.' });
    } else {
      setStatus({ tone: 'error', message: result.message });
    }
  }

  const hasImage = tab.fields.some((field) => field.type === 'image');

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="max-w-2xl text-body-md text-light-on-surface-variant">{tab.blurb}</p>
        <div className="flex gap-gutter-sm">
          <button type="button" className="btn-secondary" onClick={refresh} disabled={loading}>
            Refresh
          </button>
          <button type="button" className="btn-primary" onClick={addRow}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New {tab.label.replace(/s$/, '')}
          </button>
        </div>
      </div>

      <StatusLine status={status} />

      {loading ? (
        <p className="flex items-center gap-2 text-body-lg text-light-on-surface-variant">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
        </p>
      ) : null}

      {!loading && rows.length === 0 ? (
        <p className="pane p-6 text-body-lg text-light-on-surface-variant">
          Nothing in <code className="font-label">{tab.table}</code> yet. Create the first card.
        </p>
      ) : null}

      <ul className="flex flex-col gap-gutter-md">
        {rows.map((row, index) => (
          <li key={row.key} className="pane p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="tag bg-light-secondary-container text-light-on-secondary-container">
                {index + 1}
                {row.id ? '' : ' · unsaved'}
                {row.tag ? ` · ${row.tag}` : ''}
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button type="button" className="btn-icon" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="btn-icon" onClick={() => move(index, 1)} disabled={index === rows.length - 1} aria-label="Move down">
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="btn-danger" onClick={() => remove(row)} disabled={busyKey === row.key}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
                <button type="button" className="btn-primary" onClick={() => save(row)} disabled={busyKey === row.key}>
                  {busyKey === row.key ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  Save
                </button>
              </div>
            </div>

            <div className={hasImage ? 'grid gap-gutter-md lg:grid-cols-2' : 'min-w-0'}>
              <div className="flex min-w-0 flex-col gap-gutter-md">
                {tab.fields
                  .filter((field) => field.type !== 'image')
                  .map((field) => (
                    <FieldInput key={field.name} field={field} row={row} onPatch={patch} />
                  ))}
              </div>
              {hasImage
                ? tab.fields
                    .filter((field) => field.type === 'image')
                    .map((field) => (
                      <ImageField
                        key={field.name}
                        label={field.label}
                        folder={field.folder}
                        value={row[field.name]}
                        onChange={(image) => patch(row.key, { [field.name]: image })}
                      />
                    ))
                : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function FieldInput({ field, row, onPatch }) {
  const value = row[field.name] ?? '';
  const onChange = (event) => onPatch(row.key, { [field.name]: event.target.value });

  if (field.type === 'textarea') {
    return <TextField as="textarea" rows={field.rows} label={field.label} hint={field.hint} value={value} onChange={onChange} />;
  }
  if (field.type === 'select') {
    return <SelectField label={field.label} hint={field.hint} options={field.options} value={value} onChange={onChange} />;
  }
  if (field.type === 'tags') {
    const choices = field.options.includes(value) ? field.options : [...new Set([value, ...field.options])].filter(Boolean);
    return (
      <div className="flex flex-col gap-1">
        <span className="eyebrow">{field.label}</span>
        <div className="flex flex-wrap gap-gutter-sm">
          {choices.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onPatch(row.key, { [field.name]: option })}
              className={`chip ${value === option ? 'chip-on' : ''}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <TextField
      label={field.label}
      hint={field.hint}
      type={field.type === 'number' ? 'number' : 'text'}
      min={field.type === 'number' ? 0 : undefined}
      step={field.type === 'number' ? '1000' : undefined}
      inputMode={field.type === 'number' ? 'numeric' : undefined}
      placeholder={field.placeholder}
      value={value}
      onChange={onChange}
    />
  );
}
