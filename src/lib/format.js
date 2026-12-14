import { SITE } from '../data/site.js';

export function formatNaira(amount) {
  return `₦${Math.round(Number(amount) || 0).toLocaleString('en-NG')}`;
}

export function whatsappLink(message) {
  const base = `https://wa.me/${SITE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * The body the studio desk receives when a visitor sends their brief on WhatsApp.
 * Every contact line we hold goes in, because the desk replies on whichever one the
 * client happens to use — and a repeated number is not worth a second read.
 */
export function studioDeskMessage({ subject, fullName, type, whatsapp, phone, email, state, notes } = {}) {
  const lines = [
    subject ? `Nero Interior — ${subject}` : 'Nero Interior — quote request',
    fullName && `Name: ${fullName}`,
    type && `Type: ${type}`,
    whatsapp && `WhatsApp: ${whatsapp}`,
    phone && phone !== whatsapp && `Phone: ${phone}`,
    email && `Email: ${email}`,
    state && `State: ${state}`,
    notes && `Brief: ${notes}`,
  ];
  return lines.filter(Boolean).join('\n');
}

/**
 * The same brief, sent to the studio inbox instead of the desk WhatsApp. The site has
 * no mail server of its own, so this hands the visitor's mail client a addressed,
 * filled-in message rather than dropping the request on the floor.
 */
export function studioMailto({ subject, body }) {
  const line = subject || 'Nero Interior — quote request';
  return `mailto:${SITE.email}?subject=${encodeURIComponent(line)}&body=${encodeURIComponent(body || '')}`;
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
