/**
 * config.js — the single place the site reads keys and settings from.
 *
 * Every value comes from a Vite environment variable (see .env.example).
 * Locally: put them in a .env file at the project root (never commit it).
 * On Vercel: Project → Settings → Environment Variables, then redeploy.
 *
 * ⚠️ Vite copies every VITE_* variable into the JavaScript sent to the
 * browser. These values are kept out of git, NOT hidden from visitors.
 * Only put values here that are safe to be public (e.g. the Supabase
 * publishable/anon key, protected by RLS policies).
 */

const env = import.meta.env;

export const SUPABASE_URL      = env.VITE_SUPABASE_URL      ?? '';
export const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY ?? '';
export const ADMIN_PASSWORD    = env.VITE_ADMIN_PASSWORD    ?? '';

export const hasSupabaseConfig = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

if (!hasSupabaseConfig) {
  console.warn('[config] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set — Supabase features are disabled.');
}
