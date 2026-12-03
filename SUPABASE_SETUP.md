# Supabase & deployment setup

Image-O-Mania stores admin-uploaded designs, carousel posts and categories in a
Supabase Storage bucket named `designs`. Visitors can only view them; only the
admin account can upload, edit or delete.

## 1. Create the project and the admin account

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → Users → Add user**: create the admin account (email and a
   strong password). Copy its **User UID**.
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up".

## 2. Apply the storage rules

Open [`supabase/storage-policies.sql`](supabase/storage-policies.sql), replace
`ADMIN_USER_ID` with the UID from step 1, and run the whole file in
**SQL Editor**. It:

- creates the public `designs` bucket if needed;
- limits uploads to images (plus the two JSON index files), 10 MB max;
- removes any older policy on the bucket, including ones letting anonymous
  visitors write or delete;
- lets everyone read, and only the admin write.

The last query should list four policies named `designs: …`.

## 3. Environment variables

Copy [`.env.example`](.env.example) to `.env.local` for local development, and
add the same variables in **Vercel → Settings → Environment Variables**.

| Variable | Where it's used | Public? |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | every page | Yes — the publishable key is meant for browsers. Never use the `service_role` key here. |
| `VITE_UNSPLASH_KEY` | search page | Yes (Unsplash access keys are public, but rate-limited) |
| `PINTEREST_TOKEN`, `PINTEREST_BOARD_ID`, `ADMIN_EMAIL` | `api/pinterest.js` (server) | **No** — no `VITE_` prefix, so they never reach the browser |

Anything prefixed `VITE_` is built into the public JavaScript. Never put a
secret in a `VITE_` variable.

## 4. Using the admin panel

Go to `/admin` and sign in with the admin account. Uploaded single designs and
carousel posts appear on **My Designs**; the filter bar shows every category
that has at least one design.

File naming (done automatically by the admin panel):
`{category}-{title}-{timestamp}.{ext}`, for example `poster-summer-sale-1712345678901.png`.
