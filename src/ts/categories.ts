/**
 * categories.ts — design categories shared by the admin panel and the gallery.
 *
 * Categories live in designs/categories.json as [{ slug, label, builtin? }].
 * Uploaded files are named "{categorySlug}-{titleSlug}-{timestamp}.{ext}".
 * Slugs may contain hyphens ("digital-art"), so the category is found by the
 * longest known slug that prefixes the filename, not by splitting on "-".
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { BUCKET } from './supabase-client';

export interface Category {
  slug: string;
  label: string;
  builtin?: boolean;
}

export const CATEGORIES_PATH = 'categories.json';
export const DEFAULT_CATEGORY = 'illustration';

export const BUILTIN_CATEGORIES: Category[] = [
  { slug: 'illustration', label: 'Illustration', builtin: true },
  { slug: 'poster',       label: 'Poster',       builtin: true },
  { slug: 'logo',         label: 'Logo',         builtin: true },
];

function isCategory(value: unknown): value is Category {
  const c = value as Category;
  return !!c && typeof c.slug === 'string' && typeof c.label === 'string' && /^[a-z0-9-]+$/.test(c.slug);
}

/** Built-ins first, then the custom categories stored in categories.json. */
export async function loadCategories(client: SupabaseClient | null): Promise<Category[]> {
  if (!client) return [...BUILTIN_CATEGORIES];
  try {
    const { data, error } = await client.storage.from(BUCKET).download(CATEGORIES_PATH);
    if (error || !data) return [...BUILTIN_CATEGORIES];
    const parsed: unknown = JSON.parse(await data.text());
    const custom = Array.isArray(parsed)
      ? parsed.filter(isCategory).filter(c => !c.builtin && !BUILTIN_CATEGORIES.some(b => b.slug === c.slug))
      : [];
    return [...BUILTIN_CATEGORIES, ...custom.map(c => ({ slug: c.slug, label: c.label }))];
  } catch {
    return [...BUILTIN_CATEGORIES];
  }
}

/** The slug of the longest known category that prefixes the filename. */
function matchCategory(name: string, categories: Category[]): string | null {
  const lower = name.toLowerCase();
  let best: string | null = null;
  for (const { slug } of categories) {
    if ((lower.startsWith(slug + '-') || lower.startsWith(slug + '_')) && (!best || slug.length > best.length)) {
      best = slug;
    }
  }
  return best;
}

export function categoryFromName(name: string, categories: Category[]): string {
  return matchCategory(name, categories) ?? DEFAULT_CATEGORY;
}

/** "digital-art-sunset-city-1712345678901.png" → "Sunset City". */
export function titleFromName(name: string, categories: Category[]): string {
  let base = name.replace(/\.[^.]+$/, '');
  const cat = matchCategory(base, categories);
  if (cat) base = base.slice(cat.length + 1);
  base = base.replace(/[-_]\d{10,}$/, '');
  const words = base.split(/[-_\s]+/).filter(Boolean);
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || name;
}

export function labelForCategory(slug: string, categories: Category[]): string {
  return categories.find(c => c.slug === slug)?.label ?? (slug.charAt(0).toUpperCase() + slug.slice(1));
}
