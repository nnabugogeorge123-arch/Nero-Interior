import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { uploadImage } from '../lib/supabase.js';

export function TextField({ label, hint, as = 'input', rows = 3, ...rest }) {
  const Input = as === 'textarea' ? 'textarea' : 'input';
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="eyebrow">{label}</span>
      <Input rows={as === 'textarea' ? rows : undefined} className={`field ${as === 'textarea' ? 'resize-y' : ''}`} {...rest} />
      {hint ? <span className="text-label-sm text-light-on-surface-variant">{hint}</span> : null}
    </label>
  );
}

export function SelectField({ label, hint, options, value, ...rest }) {
  const known = options.includes(value) ? options : [value, ...options].filter(Boolean);
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="eyebrow">{label}</span>
      <select className="field" value={value} {...rest}>
        {known.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {hint ? <span className="text-label-sm text-light-on-surface-variant">{hint}</span> : null}
    </label>
  );
}

function humanSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function ImageField({ label, value, folder, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const [broken, setBroken] = useState(false);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNote({ tone: 'error', message: 'That file is not a photo. Choose a .jpg, .png or .webp.' });
      return;
    }
    setBusy(true);
    setNote(null);
    const result = await uploadImage(file, folder);
    setBusy(false);
    if (result.ok && result.url) {
      // The URL only reaches the storefront once Save writes the row, so the note
      // must not read like the job is finished.
      setNote({ tone: 'success', message: `${humanSize(file.size)} uploaded — press Save to publish it.` });
      setBroken(false);
      onChange(result.url);
    } else {
      setNote({ tone: 'error', message: result.message });
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="eyebrow">{label}</span>
      <div className="flex items-start gap-gutter-md">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded border border-light-outline-variant bg-light-surface-container">
          {value && !broken ? (
            <img
              src={value}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
              onError={() => setBroken(true)}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center px-1 text-center text-label-sm text-light-outline">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          {busy ? (
            <span className="absolute inset-0 flex items-center justify-center bg-executive-navy/60 text-crisp-white">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            </span>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <input
            type="url"
            className="field"
            value={value}
            placeholder="https://… or /images/file.jpg"
            onChange={(event) => {
              setBroken(false);
              onChange(event.target.value);
            }}
          />
          <div className="flex flex-wrap gap-gutter-sm">
            <button type="button" className="btn-secondary" onClick={() => input.current?.click()} disabled={busy}>
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {busy ? 'Uploading…' : 'Upload photo'}
            </button>
            {value ? (
              <button type="button" className="btn-icon" onClick={() => onChange('')} aria-label={`Clear ${label}`}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {broken && value ? (
        <p className="text-label-md text-light-on-surface-variant">
          This address will not load from the console. A Supabase Storage link always works; a
          <code className="font-label"> /images/… </code>
          path only renders on the storefront.
        </p>
      ) : null}
      {busy ? (
        <span className="h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container">
          <span className="block h-full w-1/3 animate-pulse rounded-full bg-royal-blue" />
        </span>
      ) : null}
      {note ? (
        <p
          role={note.tone === 'error' ? 'alert' : 'status'}
          className={`text-label-md ${note.tone === 'error' ? 'text-light-error' : 'text-emerald-600'}`}
        >
          {note.message}
        </p>
      ) : null}
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

export function Toolbar({ children }) {
  return <div className="flex flex-wrap items-center gap-gutter-sm">{children}</div>;
}
