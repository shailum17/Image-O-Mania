# Supabase Storage Setup Guide

This guide explains how to connect Image-O-Mania to Supabase Storage so the "My Creative Designs" gallery can fetch images dynamically from the cloud.

---

## 1. Create a Supabase account and project

1. Go to [https://supabase.com](https://supabase.com) and sign up (free tier is sufficient).
2. Click **New project**, choose a name (e.g. `image-o-mania`), pick a region close to you, and set a database password.
3. Wait for the project to finish provisioning (about a minute).

---

## 2. Create a Storage bucket named `designs`

1. In the left sidebar, click **Storage**.
2. Click **New bucket**.
3. Enter the name `designs` (must match exactly — the code uses this name).
4. Leave **Public bucket** toggled **on** (see step 3 below).
5. Click **Create bucket**.

---

## 3. Set the bucket to public

Making the bucket public lets the browser fetch image URLs without authentication tokens.

1. In **Storage**, click on the `designs` bucket.
2. Click the **Settings** (gear) icon or the **Policies** tab.
3. Ensure the bucket is marked as **Public**. If it was created as public in step 2, this is already done.

> **Note:** If you need private images, leave the bucket private and update `src/js/carousel-posts.js` to use signed URLs instead of public URLs. That requires additional RLS policy configuration.

---

## 4. Upload design images to the bucket

1. Open the `designs` bucket in the Supabase Storage UI.
2. Click **Upload files** and select your design images (`.jpg`, `.svg`, `.png`, etc.).
3. You can optionally organise images inside a sub-folder (e.g. `my_designs/`). If you do, update the second argument in `fetchDesignImages('designs', 'my_designs')` in `pages/my_designs.html`.
4. Images will be listed alphabetically in the gallery, so name them consistently (e.g. `design1.jpg`, `design2.jpg`, …).

> **Category naming convention:** The gallery filter buttons (Illustration / Poster / Logo) rely on filename prefixes:
> - Files starting with `poster-` or `poster_` (e.g. `poster-summer.jpg`) → **Poster** filter
> - Files starting with `logo-` or `logo_` (e.g. `logo-brand.svg`) → **Logo** filter
> - All other files → **Illustration** filter (default)

---

## 5. Find your Project URL and anon key

1. In the Supabase dashboard, go to **Settings** (gear icon in the left sidebar) → **API**.
2. Copy the **Project URL** (looks like `https://xyzxyzxyz.supabase.co`).
3. Copy the **`anon` public** key under **Project API keys** (starts with `eyJhbGci…`).

---

## 6. Put your keys in `.env`

All keys are read from environment variables by `src/js/config.js` — nothing is hardcoded in the HTML or JS.

1. Copy the example file in the project root:

   ```bash
   cp .env.example .env
   ```

2. Fill in your Supabase values:

   ```
   VITE_SUPABASE_URL=https://xyzxyzxyz.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_...
   ```

3. Restart `npm run dev` (Vite only reads `.env` at startup). The gallery and admin panel will now use Supabase.

If the variables are missing, the gallery falls back to the static `<figure>` cards in the HTML and the admin login stays locked with a "not configured" message.

---

## 7. Set the same variables on Vercel

`.env` is git-ignored, so the deployed site does not see it. In Vercel go to **Project → Settings → Environment Variables**, add every variable from `.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_PASSWORD`, `VITE_UNSPLASH_KEY`, and optionally the Pinterest ones), then **redeploy** — Vite bakes the values in at build time.

---

## 8. ⚠️ What `.env` does and does not protect

- `.env` (and any `.env.*` except `.env.example`) is in `.gitignore`, so keys stay out of version control. Check with `git check-ignore -v .env`.
- **Every `VITE_*` variable is built into the JavaScript the browser downloads.** Anyone can read them from the deployed site's source. `.env` keeps keys out of git; it does not make them secret.
- That is fine for the Supabase **anon/publishable** key *provided your RLS / storage policies only let anonymous users read*. Never put the Supabase `service_role` key in a `VITE_*` variable.
- The admin password and Pinterest token are also visible in the built JS. Real protection needs server-side code (Supabase Auth for the admin, a serverless function for Pinterest).

---

## Quick checklist

- [ ] Supabase project created
- [ ] `designs` bucket created and set to **public**
- [ ] Design images uploaded to the bucket
- [ ] Project URL and anon key copied from Settings → API
- [ ] `.env` created from `.env.example` with real values
- [ ] Same variables added in Vercel → Environment Variables, then redeployed
- [ ] Page tested in browser — gallery loads from Supabase
- [ ] Real credentials NOT committed to git
