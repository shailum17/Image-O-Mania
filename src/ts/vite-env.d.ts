/// <reference types="vite/client" />

// Environment variables the site reads (see .env.example).
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_ADMIN_PASSWORD?: string;
  readonly VITE_UNSPLASH_KEY?: string;
  readonly VITE_PINTEREST_TOKEN?: string;
  readonly VITE_PINTEREST_BOARD_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
