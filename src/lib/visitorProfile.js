import { VISITOR_ROLES } from '../data/site.js';

export const VISITOR_PROFILE_KEY = 'nero_visitor_profile';

const TEXT_FIELDS = ['full_name', 'role', 'whatsapp', 'phone', 'email', 'state'];

/**
 * The profile is the whole identity system here: no accounts, no passwords, just
 * the contact details a returning visitor already gave us. localStorage is
 * user-controlled and can hold anything, so a corrupt or half-written entry has to
 * read as "no profile" instead of throwing or prefilling the forms with junk.
 */
export function readVisitorProfile() {
  let raw;
  try {
    raw = window.localStorage.getItem(VISITOR_PROFILE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;

  const clean = {};
  for (const field of TEXT_FIELDS) {
    const value = parsed[field];
    clean[field] = typeof value === 'string' ? value.trim().slice(0, 200) : '';
  }
  if (!clean.full_name) return null;
  if (!VISITOR_ROLES.includes(clean.role)) clean.role = VISITOR_ROLES[0];
  // A profile stored before WhatsApp and Phone were split apart held one line for
  // both, so either half stands in for the missing other half.
  clean.whatsapp = clean.whatsapp || clean.phone;
  clean.phone = clean.phone || clean.whatsapp;
  return clean;
}

export function saveVisitorProfile(profile) {
  try {
    window.localStorage.setItem(VISITOR_PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    // Private mode or a full quota must not cost the studio its lead.
    return false;
  }
}

export function hasVisitorProfile() {
  return readVisitorProfile() !== null;
}
