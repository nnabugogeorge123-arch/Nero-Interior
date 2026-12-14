/** The studio desk the storefront routes enquiries to — mirror of SITE in the
 *  storefront's src/data/site.js. Keep both in step when the desk changes. */
export const STUDIO_DESK = {
  whatsapp: '2347030219154',
  phone: '+2347030219154',
  phoneDisplay: '0703 021 9154',
  email: 'etimj5857@gmail.com',
};

export const LEAD_STATUSES = [
  { value: 'New Lead', tone: 'bg-royal-blue/10 text-status-new', dot: 'bg-status-new' },
  { value: 'Quoted', tone: 'bg-amber-500/10 text-status-quoted', dot: 'bg-status-quoted' },
  { value: 'In Production', tone: 'bg-violet-600/10 text-status-production', dot: 'bg-status-production' },
  { value: 'Completed', tone: 'bg-emerald-600/10 text-status-completed', dot: 'bg-status-completed' },
];

export const LEAD_STATUS_VALUES = LEAD_STATUSES.map((status) => status.value);

export const STOCK_TAGS = ['In Stock', 'Made to Order', 'Sold Out'];

/** Must match the storefront's CATEGORIES ids in src/data/catalog.js, or the piece hides from shop tabs. */
export const PRODUCT_CATEGORIES = ['sofas', 'consoles', 'tables', 'all'];

/** Must match VISITOR_ROLES in the storefront's src/data/site.js — the welcome dialog writes these strings. */
export const VISITOR_ROLES = ['Homeowner / Client', 'Contractor / Corporate'];

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function statusTone(value) {
  return LEAD_STATUSES.find((status) => status.value === value) || LEAD_STATUSES[0];
}

/** Nigerian numbers arrive as 0803… or +234…; wa.me only accepts country-code digits. */
export function toWhatsAppDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('234')) return digits;
  if (digits.startsWith('0')) return `234${digits.slice(1)}`;
  return digits;
}

export function formatNaira(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return '—';
  return `₦${value.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export function formatLeadDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
