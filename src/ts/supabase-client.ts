/**
 * supabase-client.ts — the one Supabase client shared by every page.
 *
 * Configured from environment variables (see .env.example), so the project
 * can be switched without editing HTML. The publishable/anon key is safe to
 * ship to browsers: what it may do is decided by the Storage policies in
 * supabase/storage-policies.sql, not by keeping the key secret.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

if (!supabase) {
  console.warn('[Supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set — dynamic content is disabled.');
}

/** Storage bucket that holds every design, carousel post and categories.json. */
export const BUCKET = 'designs';
