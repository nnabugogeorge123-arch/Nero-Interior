import { createClient } from '@supabase/supabase-js';

const url = import.meta.env?.VITE_SUPABASE_URL;
const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const STORAGE_BUCKET = 'nero-catalogue';

function buildClient() {
  if (!url || !anonKey) return null;
  try {
    return createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  } catch {
    return null;
  }
}

export const supabase = buildClient();

export function humanise(message) {
  const raw = String(message || '');
  if (/failed to fetch|networkerror|fetch failed|timeout|load failed/i.test(raw)) {
    return 'Cannot reach Supabase. Check VITE_SUPABASE_URL and your connection.';
  }
  if (/invalid login credentials/i.test(raw)) return 'That email and password do not match.';
  if (/email not confirmed|not confirmed/i.test(raw)) {
    return 'This email is not confirmed yet. Disable "Confirm email" in Supabase Auth settings, or click the confirmation link.';
  }
  if (/rate limit|too many requests/i.test(raw)) return 'Too many attempts. Wait a minute and try again.';
  if (/unexpected end of json|failed to execute 'json'|<!doctype|json\.parse/i.test(raw)) {
    return 'Supabase returned something unexpected. Check VITE_SUPABASE_URL points at your project.';
  }
  if (/new row violates row-level security/i.test(raw)) {
    return 'Blocked by row-level security. Run admin/supabase/admin_setup.sql in the Supabase SQL editor.';
  }
  if (/Bucket not found/i.test(raw)) {
    return 'The "nero-catalogue" storage bucket does not exist. Run admin/supabase/admin_setup.sql in the Supabase SQL editor.';
  }
  return raw || 'Something went wrong.';
}

function failure(error, fallback) {
  const raw = typeof error === 'string' ? error : error?.message || error?.error_description || fallback;
  return { ok: false, message: humanise(raw) };
}

/* ---------------------------------------------------------------- auth --- */

export async function getCurrentSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session ?? null;
}

export function onAuthChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data?.subscription?.unsubscribe?.();
}

export async function signIn(email, password) {
  if (!supabase) return { ok: false, message: 'Supabase is not configured for this build.' };
  try {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return failure(error, 'Sign in failed.');
    return { ok: true };
  } catch (caught) {
    return failure(caught, 'Sign in failed.');
  }
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

/* --------------------------------------------------------------- rows --- */

export async function listRows(table, { order = 'sort_order', ascending = true } = {}) {
  if (!supabase) return { rows: [], error: 'Supabase is not configured for this build.' };
  const { data, error } = await supabase.from(table).select('*').order(order, { ascending });
  if (error) return { rows: [], error: humanise(error.message) };
  return { rows: Array.isArray(data) ? data : [] };
}

export async function upsertRow(table, values, { idColumn = 'id', isNew = false } = {}) {
  if (!supabase) return { ok: false, message: 'Supabase is not configured for this build.' };
  try {
    const { error } = isNew
      ? await supabase.from(table).insert(values)
      : await supabase.from(table).update(values).eq(idColumn, values[idColumn]);
    if (error) return failure(error, 'Save failed.');
    return { ok: true };
  } catch (caught) {
    return failure(caught, 'Save failed.');
  }
}

export async function patchRow(table, id, changes, { idColumn = 'id' } = {}) {
  if (!supabase) return { ok: false, message: 'Supabase is not configured for this build.' };
  if (!id) return { ok: true };
  try {
    const { error } = await supabase.from(table).update(changes).eq(idColumn, id);
    if (error) return failure(error, 'Update failed.');
    return { ok: true };
  } catch (caught) {
    return failure(caught, 'Update failed.');
  }
}

export async function deleteRow(table, id, { idColumn = 'id' } = {}) {
  if (!supabase) return { ok: false, message: 'Supabase is not configured for this build.' };
  if (!id) return { ok: true };
  try {
    const { error } = await supabase.from(table).delete().eq(idColumn, id);
    if (error) return failure(error, 'Delete failed.');
    return { ok: true };
  } catch (caught) {
    return failure(caught, 'Delete failed.');
  }
}

/** Writes sort_order back in list order so the storefront follows the admin's sequence. */
export async function commitOrder(table, rows, { idColumn = 'id' } = {}) {
  const results = await Promise.all(rows.map((row, index) => patchRow(table, row[idColumn], { sort_order: index }, { idColumn })));
  const failed = results.find((result) => !result.ok);
  return failed || { ok: true };
}

/* ------------------------------------------------------------- storage --- */

function safeName(name) {
  return String(name || 'image')
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'image.jpg';
}

export async function uploadImage(file, folder = 'misc') {
  if (!supabase) return { ok: false, message: 'Supabase is not configured for this build.' };
  if (!file) return { ok: false, message: 'Choose a file first.' };
  // Phone cameras produce 5–10 MB JPEGs, so a tighter cap would reject the
  // studio's own best shots. Supabase allows far more than this.
  if (file.size > 12 * 1024 * 1024) return { ok: false, message: 'That photo is over 12 MB. Share it at a smaller size.' };
  const path = `${folder}/${Date.now()}-${safeName(file.name)}`;
  try {
    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    });
    if (error) return failure(error, 'Upload failed.');
    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return { ok: true, url: data?.publicUrl };
  } catch (caught) {
    return failure(caught, 'Upload failed.');
  }
}
