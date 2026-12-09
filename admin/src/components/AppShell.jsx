import { Clapperboard, Inbox, LayoutGrid, LogOut, Users } from 'lucide-react';

export const VIEWS = [
  { id: 'hero', label: 'Hero Animation', short: 'Hero', Icon: Clapperboard },
  { id: 'catalogue', label: 'Services & Products', short: 'Catalogue', Icon: LayoutGrid },
  { id: 'leads', label: 'Leads & Orders', short: 'Leads', Icon: Inbox },
  { id: 'visitors', label: 'Visitor & Contractor Leads', short: 'Visitors', Icon: Users },
];

export default function AppShell({ view, onViewChange, email, signOut, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-gutter-md px-4 py-3 lg:px-8">
          <div className="flex items-center gap-gutter-md">
            <span className="flex h-9 w-9 items-center justify-center rounded bg-executive-navy font-headline text-lg text-crisp-white">
              N
            </span>
            <div className="leading-tight">
              <p className="font-headline text-title-lg">Studio Console</p>
              <p className="text-label-sm text-light-on-surface-variant">Nero Interior</p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-md">
            <span className="hidden text-label-md text-light-on-surface-variant sm:inline">{email}</span>
            <button type="button" className="btn-secondary" onClick={signOut}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>

        <nav className="mx-auto flex w-full max-w-7xl gap-1 overflow-x-auto px-3 pb-2 lg:px-7" aria-label="Console sections">
          {VIEWS.map(({ id, label, short, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onViewChange(id)}
              aria-current={view === id ? 'page' : undefined}
              className={`inline-flex min-h-[40px] shrink-0 cursor-pointer touch-manipulation select-none items-center gap-2 rounded px-3 py-2 font-label text-label-lg transition-colors duration-state-change ease-state-change ${
                view === id
                  ? 'bg-executive-navy text-crisp-white'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-royal-blue'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{short}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
