import { useCallback, useRef, useState } from 'react';
import CartDrawer from './components/CartDrawer.jsx';
import ContractBanner from './components/ContractBanner.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import QuoteModal from './components/QuoteModal.jsx';
import ServiceAndProcessSection from './components/ServiceAndProcessSection.tsx';
import Shop from './components/Shop.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import Workflow from './components/Workflow.jsx';

export default function App() {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quote, setQuote] = useState({ open: false, subject: '' });
  const uidCounter = useRef(0);

  const openQuote = useCallback((subject) => setQuote({ open: true, subject }), []);
  const closeQuote = useCallback(() => setQuote((current) => ({ ...current, open: false })), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const addToCart = useCallback((product) => {
    uidCounter.current += 1;
    setCart((items) => [...items, { uid: uidCounter.current, name: product.name, price: product.price }]);
    setCartOpen(true);
  }, []);

  const removeFromCart = useCallback(
    (uid) => setCart((items) => items.filter((item) => item.uid !== uid)),
    [],
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-light-surface font-body text-light-on-surface antialiased">
      <Header cartCount={cart.length} onOpenCart={setCartOpen} onOpenQuote={openQuote} />

      <main>
        <Hero onOpenQuote={openQuote} />
        <ServiceAndProcessSection onOpenQuote={openQuote} />
        <Workflow />
        <Shop onAddToCart={addToCart} onBuyNow={(product) => openQuote(product.name)} />
        <ContractBanner onOpenQuote={openQuote} />
      </main>

      <SiteFooter />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onRemove={removeFromCart}
        onClose={closeCart}
      />
      <QuoteModal open={quote.open} subject={quote.subject} onClose={closeQuote} />
    </div>
  );
}
