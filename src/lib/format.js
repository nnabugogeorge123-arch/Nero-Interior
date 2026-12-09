import { SITE } from '../data/site.js';

export function formatNaira(amount) {
  return `₦${Math.round(Number(amount) || 0).toLocaleString('en-NG')}`;
}

export function whatsappLink(message) {
  const base = `https://wa.me/${SITE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Nigerian lines arrive as 0803 123 4567, +234… or 234…; all of them reduce to the
 * same +234 form. Returns null when the digits cannot be a Nigerian number, which
 * is how the forms decide to complain rather than store junk.
 */
export function toNigerianPhone(value) {
  const digits = String(value || '')
    .replace(/\D/g, '')
    .replace(/^00/, '0');
  if (!digits) return null;
  const national = digits.startsWith('234') ? digits.slice(3) : digits.replace(/^0/, '');
  if (national.length < 7 || national.length > 10) return null;
  return `+234${national}`;
}
