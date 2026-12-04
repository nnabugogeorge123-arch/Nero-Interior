import { useRef, useState } from 'react';
import { formatNaira } from '../lib/format.js';
import SmartImage from './SmartImage.jsx';
import useCatalog from '../lib/useCatalog.js';
import { CATEGORIES } from '../data/catalog.js';

const TAB_BASE =
  'rounded-full px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change min-h-[44px] cursor-pointer touch-manipulation select-none';
const TAB_ACTIVE = `${TAB_BASE} bg-light-primary text-light-on-primary`;
const TAB_IDLE = `${TAB_BASE} border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary hover:text-light-primary`;

export default function Shop({ onAddToCart, onBuyNow }) {
  const { products } = useCatalog();
  const [active, setActive] = useState('all');
  const tabRefs = useRef([]);

  const visible = active === 'all' ? products : products.filter((p) => p.category === active);

  const moveFocus = (index, direction) => {
    const next = (index + direction + CATEGORIES.length) % CATEGORIES.length;
    setActive(CATEGORIES[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="shop" className="scroll-mt-24 border-t border-light-outline-variant bg-light-surface py-16 lg:py-section">
      <div className="shell flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-lg lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-gutter-sm">
            <span className="eyebrow text-light-secondary">Workshop Inventory</span>
            <h2 className="font-headline text-headline-lg-mobile text-balance text-brand-deep lg:text-headline-lg">
              Available Pieces for Immediate Delivery
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Every ready-made piece can also be custom-upholstered or resized on request.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter furniture by category"
            className="flex flex-wrap items-center gap-gutter-sm"
          >
            {CATEGORIES.map((category, index) => {
              const selected = category.id === active;
              return (
                <button
                  key={category.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(category.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowRight') {
                      event.preventDefault();
                      moveFocus(index, 1);
                    }
                    if (event.key === 'ArrowLeft') {
                      event.preventDefault();
                      moveFocus(index, -1);
                    }
                  }}
                  className={selected ? TAB_ACTIVE : TAB_IDLE}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => (
            <article
              key={product.id}
              className="card-surface flex h-full flex-col justify-between overflow-hidden"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container-low">
                <SmartImage
                  src={product.image}
                  alt={`${product.name} in ${product.finish.toLowerCase()}, a ready-to-buy piece from Nero Interior`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-royal-blue px-3 py-1 font-label text-label-md text-crisp-white shadow-sm">
                  {product.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-gutter-md p-5">
                <header className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-brand-deep">{product.name}</h3>
                  <p className="font-body text-label-md tabular-nums text-light-on-surface-variant">
                    {product.dimensions} · {product.finish}
                  </p>
                </header>

                <p className="font-title text-title-lg tabular-nums text-light-primary">
                  {formatNaira(product.price)}
                </p>

                <footer className="grid grid-cols-2 gap-gutter-sm pt-2">
                  <button
                    type="button"
                    onClick={() => onBuyNow(product)}
                    className="inline-flex min-h-[44px] cursor-pointer touch-manipulation select-none items-center justify-center rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-on-primary-container"
                  >
                    Buy Now
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(product)}
                    className="inline-flex min-h-[44px] cursor-pointer touch-manipulation select-none items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-label text-label-lg text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:text-light-primary"
                  >
                    Add to Cart
                  </button>
                </footer>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
