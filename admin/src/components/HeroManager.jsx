import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { commitOrder, deleteRow, listRows, upsertRow } from '../lib/supabase.js';
import { newId } from '../lib/constants.js';
import { ImageField, TextField } from './Fields.jsx';
import StatusLine from './StatusLine.jsx';

const TABLE = 'hero_slides';

const blankSlide = () => ({ key: newId('draft'), id: '', label: '', alt: '', image: '', sort_order: 0 });

export default function HeroManager() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ tone: 'idle', message: '' });
  const [busyKey, setBusyKey] = useState('');

  async function refresh() {
    setLoading(true);
    const { rows, error } = await listRows(TABLE);
    if (error) setStatus({ tone: 'error', message: error });
    setSlides(rows.map((row) => ({ ...blankSlide(), ...row, key: String(row.id), id: String(row.id ?? '') })));
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  function patch(key, changes) {
    setSlides((prev) => prev.map((slide) => (slide.key === key ? { ...slide, ...changes } : slide)));
  }

  function addScene() {
    setSlides((prev) => [...prev, { ...blankSlide(), sort_order: prev.length }]);
    setStatus({ tone: 'idle', message: '' });
  }

  async function move(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    [next[index], next[target]] = [next[target], next[index]];
    const withOrder = next.map((slide, position) => ({ ...slide, sort_order: position }));
    setSlides(withOrder);
    const result = await commitOrder(TABLE, withOrder);
    if (!result.ok) setStatus({ tone: 'error', message: result.message });
  }

  async function save(slide) {
    if (!slide.label.trim() || !slide.image.trim()) {
      setStatus({ tone: 'error', message: 'A scene needs a label and an image before it can be saved.' });
      return;
    }
    setBusyKey(slide.key);
    const isNew = !slide.id;
    const payload = {
      id: slide.id || newId('hero'),
      label: slide.label.trim(),
      alt: slide.alt.trim() || slide.label.trim(),
      image: slide.image.trim(),
      sort_order: Number(slide.sort_order) || 0,
    };
    const result = await upsertRow(TABLE, payload, { isNew });
    setBusyKey('');
    if (!result.ok) {
      setStatus({ tone: 'error', message: result.message });
      return;
    }
    patch(slide.key, payload);
    setStatus({ tone: 'success', message: `“${payload.label}” saved. The storefront shows it on the next visit.` });
  }

  async function remove(slide) {
    if (slide.id && !window.confirm(`Remove “${slide.label || slide.id}” from the hero rotation?`)) return;
    setBusyKey(slide.key);
    const result = await deleteRow(TABLE, slide.id);
    setBusyKey('');
    if (result.ok) {
      setSlides((prev) => prev.filter((row) => row.key !== slide.key));
      setStatus({ tone: 'success', message: slide.id ? 'Scene removed.' : 'Draft discarded.' });
    } else {
      setStatus({ tone: 'error', message: result.message });
    }
  }

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md">Hero Animation Manager</h2>
          <p className="mt-1 max-w-2xl text-body-lg text-light-on-surface-variant">
            The storefront cycles these scenes full-bleed behind the headline, roughly every 5 seconds. Upload the crew
            and joinery photos here. The scene description is alt text — the site no longer prints a caption line under
            the headline, so use it to describe what the photo shows.
          </p>
        </div>
        <div className="flex gap-gutter-sm">
          <button type="button" className="btn-secondary" onClick={refresh} disabled={loading}>
            Refresh
          </button>
          <button type="button" className="btn-primary" onClick={addScene}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add scene
          </button>
        </div>
      </header>

      <StatusLine status={status} />

      {loading ? (
        <p className="flex items-center gap-2 text-body-lg text-light-on-surface-variant">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading scenes…
        </p>
      ) : null}

      {!loading && slides.length === 0 ? (
        <p className="pane p-6 text-body-lg text-light-on-surface-variant">
          No rows in <code className="font-label">hero_slides</code> yet. Add the first scene, or seed the table from the
          storefront&apos;s <code className="font-label">supabase/schema.sql</code>.
        </p>
      ) : null}

      <ul className="flex flex-col gap-gutter-md">
        {slides.map((slide, index) => (
          <li key={slide.key} className="pane p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="tag bg-light-secondary-container text-light-on-secondary-container">
                Slide {index + 1}
                {slide.id ? '' : ' · unsaved'}
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button type="button" className="btn-icon" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move earlier in rotation">
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="btn-icon" onClick={() => move(index, 1)} disabled={index === slides.length - 1} aria-label="Move later in rotation">
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="btn-danger" onClick={() => remove(slide)} disabled={busyKey === slide.key}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
                <button type="button" className="btn-primary" onClick={() => save(slide)} disabled={busyKey === slide.key}>
                  {busyKey === slide.key ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  Save
                </button>
              </div>
            </div>

            <div className="grid gap-gutter-md lg:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-gutter-md">
                <TextField
                  label="Scene label"
                  value={slide.label}
                  placeholder="On-Site Work"
                  onChange={(event) => patch(slide.key, { label: event.target.value })}
                />
                <TextField
                  as="textarea"
                  rows={3}
                  label="Scene description (alt text)"
                  hint="Read by screen readers; also used as the fallback label."
                  value={slide.alt}
                  placeholder="A Nero Interior craftsman measuring a kitchen base unit on site"
                  onChange={(event) => patch(slide.key, { alt: event.target.value })}
                />
              </div>
              <ImageField
                label="Photo"
                folder="hero"
                value={slide.image}
                onChange={(image) => patch(slide.key, { image })}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
