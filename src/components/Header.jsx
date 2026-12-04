import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import Brandmark from './Brandmark.jsx';
import { NAV_LINKS } from '../data/site.js';

export default function Header({ cartCount, onOpenCart, onOpenQuote }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleQuote = () => {
    setMenuOpen(false);
    onOpenQuote('General Architectural Consultation');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur-md">
      <div className="mx-auto box-border flex h-20 w-full max-w-7xl items-center justify-between gap-gutter-sm px-4 sm:px-6 lg:gap-gutter-lg">
        <a href="#home" className="flex h-11 min-w-0 items-center" onClick={() => setMenuOpen(false)}>
          <Brandmark />
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-xl lg:flex">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={`font-label text-label-lg transition-colors duration-state-change ease-state-change hover:text-accent ${
                index === 0 ? 'text-light-on-surface' : 'text-light-on-surface-variant'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleQuote}
            className="btn-primary hidden px-5 sm:inline-flex"
          >
            Request a Custom Quote
          </button>

          <button
            type="button"
            onClick={() => onOpenCart(true)}
            aria-label={`Open shopping bag${cartCount ? `, ${cartCount} items` : ''}`}
            className="relative inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:text-accent"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <span
              className={`absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-light-primary px-1 font-label text-label-md tabular-nums text-light-on-primary ${
                cartCount ? 'flex' : 'hidden'
              }`}
              aria-hidden="true"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`left-0 right-0 w-full box-border border-t border-brand-deep/10 bg-light-surface-container-lowest px-4 shadow-lg sm:px-6 lg:hidden ${
          menuOpen ? 'block' : 'hidden'
        }`}
      >
        <nav aria-label="Mobile navigation" className="mx-auto flex w-full max-w-7xl flex-col py-gutter-md">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center border-b border-light-outline-variant/60 font-label text-label-lg text-light-on-surface last:border-0 active:bg-light-surface-container-low"
            >
              {link.label}
            </a>
          ))}
          <button type="button" onClick={handleQuote} className="btn-primary mt-gutter-md w-full">
            Request a Custom Quote
          </button>
        </nav>
      </div>
    </header>
  );
}
