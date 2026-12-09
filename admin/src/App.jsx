import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AppShell from './components/AppShell.jsx';
import CatalogManager from './components/CatalogManager.jsx';
import HeroManager from './components/HeroManager.jsx';
import LeadsEngine from './components/LeadsEngine.jsx';
import Login from './components/Login.jsx';
import VisitorLeads from './components/VisitorLeads.jsx';
import { getCurrentSession, onAuthChange, signOut as signOutSession, supabase } from './lib/supabase.js';

export default function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(Boolean(supabase));
  const [view, setView] = useState('hero');

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    getCurrentSession().then((initial) => {
      if (!active) return;
      setSession(initial);
      setChecking(false);
    });
    const unsubscribe = onAuthChange((next) => {
      if (!active) return;
      setSession(next);
      setChecking(false);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center gap-2 text-body-lg text-light-on-surface-variant">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your session…
      </main>
    );
  }

  if (!session) return <Login />;

  return (
    <AppShell
      view={view}
      onViewChange={setView}
      email={session.user?.email || ''}
      signOut={signOutSession}
    >
      {view === 'hero' ? <HeroManager /> : null}
      {view === 'catalogue' ? <CatalogManager /> : null}
      {view === 'leads' ? <LeadsEngine /> : null}
      {view === 'visitors' ? <VisitorLeads /> : null}
    </AppShell>
  );
}
