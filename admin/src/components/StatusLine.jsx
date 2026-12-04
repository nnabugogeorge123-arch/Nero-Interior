export default function StatusLine({ status }) {
  if (!status || status.tone === 'idle') return null;
  const tone =
    status.tone === 'error'
      ? 'border-light-error/30 bg-light-error/5 text-light-error'
      : 'border-emerald-600/30 bg-emerald-600/5 text-status-completed';
  return (
    <p className={`rounded border px-3 py-2 text-body-md ${tone}`} role="status">
      {status.message}
    </p>
  );
}
