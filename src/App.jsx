import { useCallback, useState } from 'react';
import ContractBanner from './components/ContractBanner.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import QuoteModal from './components/QuoteModal.jsx';
import ServiceAndProcessSection from './components/ServiceAndProcessSection.tsx';
import SiteFooter from './components/SiteFooter.jsx';
import VisitorLeadModal from './components/VisitorLeadModal.jsx';

export default function App() {
  const [quote, setQuote] = useState({ open: false, subject: '' });
  const [identityEdit, setIdentityEdit] = useState(0);

  const openQuote = useCallback((subject) => setQuote({ open: true, subject }), []);
  const closeQuote = useCallback(() => setQuote((current) => ({ ...current, open: false })), []);
  // The intake dialog only ever appears on its own timer, so editing a saved profile
  // means closing the quote desk and asking the intake dialog to open in edit mode.
  const openIdentityEditor = useCallback(() => {
    setQuote((current) => ({ ...current, open: false }));
    setIdentityEdit((count) => count + 1);
  }, []);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-light-surface font-body text-light-on-surface antialiased">
      <Header onOpenQuote={openQuote} />

      <main>
        <Hero onOpenQuote={openQuote} />
        <ServiceAndProcessSection onOpenQuote={openQuote} />
        <ContractBanner onOpenQuote={openQuote} />
      </main>

      <SiteFooter />

      <QuoteModal
        open={quote.open}
        subject={quote.subject}
        onClose={closeQuote}
        onEditIdentity={openIdentityEditor}
      />
      <VisitorLeadModal paused={quote.open} editSignal={identityEdit} />
    </div>
  );
}
