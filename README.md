# 🖼️ imageOmania — Creative Design Gallery

A visually stunning design gallery rebuilt with a modern TypeScript + Vite stack. Features a Pinterest-style masonry layout, smooth animations, image search, collaboration tools, and fully responsive pages.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Language | TypeScript |
| Bundler | Vite 5 |
| Styling | CSS (design tokens, component styles, per-page sheets) |
| Animation | AOS (Animate On Scroll) |
| Runtime | Vanilla TS — no frameworks |

---

## 📁 Project Structure

```
imageOmania/
├── index.html               # Home page (site root)
├── pages/                   # All other pages (one HTML file per route)
│   ├── search.html          # /search
│   ├── my_designs.html      # /my-designs
│   ├── collaboration.html   # /collaboration
│   ├── about.html           # /about
│   ├── contact.html         # /contact
│   ├── privacy.html         # /privacy
│   └── admin.html           # /admin
├── src/
│   ├── ts/                  # TypeScript page modules (one per page)
│   │   ├── home.ts
│   │   ├── about.ts
│   │   ├── search.ts
│   │   ├── designs.ts
│   │   └── collaboration.ts
│   ├── js/                  # Plain-JS ES modules
│   │   ├── carousel-posts.js   # Supabase carousel loader (my_designs)
│   │   └── pinterest.js        # Pinterest pin helper (admin)
│   ├── styles/              # CSS — tokens, components, per-page
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── page-loader.css
│   │   └── pages/
│   └── components/          # Reference copies of the shared header/footer markup
├── Assets/                  # Images, SVGs, icons
├── vite.config.ts           # Build inputs (index.html + pages/*.html)
├── vercel.json              # Clean-URL rewrites to pages/*
├── tsconfig.json            # Type-check only (noEmit) — Vite does the bundling
└── package.json
```

> When adding a page: create it in `pages/`, add it to `rollupOptions.input`
> in `vite.config.ts`, and add a rewrite in `vercel.json`. Keep filenames
> lowercase — Vercel is case-sensitive.

---

## 🚀 Getting Started

### Install dependencies

```bash
npm install
```

### Configure API keys

All API keys and settings are read from environment variables (see `src/js/config.js`).

```bash
cp .env.example .env
```

Fill in the values in `.env` (never commit it — it is git-ignored). For the deployed site, add the same variables in Vercel → Project → Settings → Environment Variables and redeploy. See `SUPABASE_SETUP.md` for details, including what `VITE_*` variables do and do not protect.

### Run development server

```bash
npm run dev
```

The site is served at `http://localhost:5173` with hot-module replacement.

### Build for production

```bash
npm run build
```

Output goes to `dist/`. Preview the production build with:

```bash
npm run preview
```

---

## ✨ Features

- Pinterest-style masonry design gallery
- Scroll-triggered animations via AOS
- Free image search (Unsplash API integration)
- Collaboration / contribution submission flow
- Fully responsive layout (mobile → desktop)
- Page loader with smooth transitions
- CSS design tokens for consistent theming

---

## 📬 Contributions

To add your designs or contribute, reach out:
📩 **[shailendramourya17@gmail.com](mailto:shailendramourya17@gmail.com)**
