import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

function buildClient(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  try {
    return createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

export const supabase = buildClient();

export type CustomerRequest = {
  full_name: string;
  phone: string;
  email: string | null;
  state: string;
  project_scale: string;
  service_or_item: string;
  notes: string;
};

export type VisitorLead = {
  full_name: string;
  role: string;
  phone: string;
  email: string;
  state: string;
};

export type RequestResult = { ok: boolean; message?: string };

function humanise(message: string): string {
  if (/failed to fetch|networkerror|fetch failed|timeout|load failed/i.test(message)) {
    return 'Could not reach the studio desk. Please try again, or send your brief on WhatsApp.';
  }
  return message;
}

export async function submitCustomerRequest(input: CustomerRequest): Promise<RequestResult> {
  // No env vars means no database to write to: resolve as a success so preview
  // builds keep their confirmation flow. Check `isSupabaseConfigured` for truth.
  if (!supabase) return { ok: true };
  try {
    const { error } = await supabase.from('customer_requests').insert(input);
    if (error) return { ok: false, message: humanise(error.message) };
    return { ok: true };
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : String(caught);
    return { ok: false, message: humanise(message) };
  }
}

export async function submitVisitorLead(input: VisitorLead): Promise<RequestResult> {
  // Same rule as the project desk: an unconfigured preview has no table to write
  // to, so it resolves as a success and the visitor still gets remembered locally.
  if (!supabase) return { ok: true };
  try {
    const { error } = await supabase.from('visitor_leads').insert(input);
    if (error) return { ok: false, message: humanise(error.message) };
    return { ok: true };
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : String(caught);
    return { ok: false, message: humanise(message) };
  }
}

export async function selectRows<T = Record<string, unknown>>(table: string): Promise<T[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from(table).select('*');
    if (error || !Array.isArray(data)) return null;
    return data as T[];
  } catch {
    return null;
  }
}
