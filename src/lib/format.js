import { SITE } from '../data/site.js';

export function formatNaira(amount) {
  return `₦${Math.round(Number(amount) || 0).toLocaleString('en-NG')}`;
}

export function whatsappLink(message) {
  const base = `https://wa.me/${SITE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
