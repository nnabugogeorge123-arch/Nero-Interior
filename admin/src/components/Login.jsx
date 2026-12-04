import { useState } from 'react';
import { Loader2, LogIn, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured, signIn } from '../lib/supabase.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!isSupabaseConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="pane max-w-md p-6">
          <ShieldAlert className="h-6 w-6 text-royal-blue" aria-hidden="true" />
          <h1 className="mt-3 font-headline text-headline-md">Studio console not connected</h1>
          <p className="mt-2 text-body-lg text-light-on-surface-variant">
            Set <code className="font-label">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-label">VITE_SUPABASE_ANON_KEY</code> in a <code className="font-label">.env</code> file
            (or in Netlify environment variables), then rebuild. Both values come from Supabase → Project Settings → API.
          </p>
        </div>
      </main>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const result = await signIn(email, password);
    setBusy(false);
    if (!result.ok) setError(result.message);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-light-surface to-light-surface-container px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded bg-executive-navy font-headline text-2xl text-crisp-white">
            N
          </span>
          <h1 className="mt-4 font-headline text-headline-md">Nero Interior · Studio Console</h1>
          <p className="mt-1 text-body-lg text-light-on-surface-variant">
            Hero scenes, catalogue cards and incoming leads.
          </p>
        </div>

        <form className="pane flex flex-col gap-gutter-md p-6" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1">
            <span className="eyebrow">Work email</span>
            <input
              type="email"
              className="field"
              value={email}
              autoComplete="username"
              placeholder="studio@nerointerior.com"
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="eyebrow">Password</span>
            <input
              type="password"
              className="field"
              value={password}
              autoComplete="current-password"
              placeholder="••••••••"
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error ? (
            <p className="rounded border border-light-error/30 bg-light-error/5 px-3 py-2 text-body-md text-light-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogIn className="h-4 w-4" aria-hidden="true" />}
            Sign in
          </button>

          <p className="text-label-md text-light-on-surface-variant">
            No access yet? In Supabase → Authentication → Users, add this email, then run the setup SQL in the project README.
          </p>
        </form>
      </div>
    </main>
  );
}
