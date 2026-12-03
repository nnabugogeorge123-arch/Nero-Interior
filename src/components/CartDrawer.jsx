import { Trash2, X } from 'lucide-react';
import useDismiss from '../lib/useDismiss.js';
import { formatNaira, whatsappLink } from '../lib/format.js';

export default function CartDrawer({ open, items, onRemove, onClose }) {
  useDismiss(open, onClose);

  const subtotal = items.reduce((total, item) => total + item.price, 0);
  const checkoutMessage = items.length
    ? `Hello Nero Interior, I would like to order: ${items
        .map((item) => item.name)
        .join(', ')} (Total: ${formatNaira(subtotal)})`
    : 'Hello Nero Interior, I would like to place an order.';

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end bg-brand-deep/50 backdrop-blur-[2px] transition-opacity duration-surface-enter ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      role={open ? 'dialog' : undefined}
      aria-modal={open ? 'true' : undefined}
      aria-label={open ? 'Shopping bag' : undefined}
      aria-hidden={open ? undefined : 'true'}
      inert={open ? undefined : ''}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className={`flex h-full w-full max-w-md flex-col justify-between border-l border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-overlay transition-transform duration-surface-enter ease-surface-enter ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-lg overflow-y-auto">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
            <h3 className="font-headline text-headline-md text-brand-deep">Your Selection</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shopping bag"
              className="inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded border border-light-outline-variant text-light-on-surface transition-colors duration-state-change hover:border-light-primary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {items.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                Your bag is currently empty. Select a ready-to-buy piece to get started.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.uid}
                  className="flex items-center justify-between gap-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-title text-title-md text-light-on-surface">
                      {item.name}
                    </p>
                    <p className="font-label text-label-md tabular-nums text-light-primary">
                      {formatNaira(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.uid)}
                    aria-label={`Remove ${item.name} from bag`}
                    className="inline-flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center rounded text-light-on-surface-variant transition-colors duration-state-change hover:text-light-error"
                  >
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-4">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-md text-light-on-surface-variant">Subtotal</span>
            <span className="font-title text-title-lg tabular-nums text-light-primary">
              {formatNaira(subtotal)}
            </span>
          </div>
          <a
            href={whatsappLink(checkoutMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full"
          >
            Complete Order via WhatsApp
          </a>
        </div>
      </aside>
    </div>
  );
}
