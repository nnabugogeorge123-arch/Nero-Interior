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
  whatsapp: string;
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
  whatsapp: string;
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

/**
 * Both desk tables take the same kind of write, and either can sit one migration
 * behind the deployed code. PostgREST rejects the whole insert over a single unknown
 * column, so the new columns get dropped and the request filed again — a lost
 * WhatsApp line is far cheaper than a lost lead.
 */
async function insertBrief(
  table: string,
  input: Record<string, unknown>,
  pendingColumns: string[],
): Promise<RequestResult> {
  if (!supabase) return { ok: true };
  try {
    const { error } = await supabase.from(table).insert(input);
    if (!error) return { ok: true };
    if (!/does not exist|PGRST204|could not find/i.test(error.message)) {
      return { ok: false, message: humanise(error.message) };
    }
    const stripped = { ...input };
    pendingColumns.forEach((column) => delete stripped[column]);
    const retry = await supabase.from(table).insert(stripped);
    if (retry.error) return { ok: false, message: humanise(retry.error.message) };
    return { ok: true };
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : String(caught);
    return { ok: false, message: humanise(message) };
  }
}

export async function submitCustomerRequest(input: CustomerRequest): Promise<RequestResult> {
  // No env vars means no database to write to: resolve as a success so preview
  // builds keep their confirmation flow. Check `isSupabaseConfigured` for truth.
  return insertBrief('customer_requests', { ...input }, ['whatsapp']);
}

export async function submitVisitorLead(input: VisitorLead): Promise<RequestResult> {
  // Same rule as the project desk: an unconfigured preview has no table to write
  // to, so it resolves as a success and the visitor still gets remembered locally.
  return insertBrief('visitor_leads', { ...input }, ['whatsapp']);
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
