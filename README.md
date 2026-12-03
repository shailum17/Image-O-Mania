# Image-O-Mania

**The graphic design portfolio of Shailendra Mourya.**

🔗 **Live site: [image-o-mania.vercel.app](https://image-o-mania.vercel.app/)**

Image-O-Mania showcases my illustrations, posters, festival and occasion
greetings, social media carousels and the ad creatives I designed during my
internship, in a Pinterest-style gallery you can filter by category.

---

## What's inside

| Category | What you'll find |
|---|---|
| **Internship Work** | Social media carousels, stories and ad creatives for the footwear brand Expose Trendze |
| **Festivals** | Ganesh Chaturthi, Janmashtami, Holi, Mahashivratri, Ram Navami and more |
| **Occasions** | Women's Day, Mother's Day, Father's Day |
| **Love & Couples** / **Quotes & Self-Care** | Illustrated quote posts from my page [@unshed.words](https://www.pinterest.com/shailum17/) |
| **Illustration**, **Poster**, **Logo**, **AI Designs** | Personal and experimental work |

## Features

- **Masonry gallery** with category filters and swipeable carousel posts
- **Admin panel** (`/admin`): I upload, edit and delete designs and carousels,
  and manage categories, without touching code
- **Auto-pin to Pinterest:** new uploads can be posted to my Pinterest board
- **Free image search** powered by Unsplash
- **Collaboration and contact** pages for project enquiries
- Responsive layout, scroll animations and clean URLs (`/my-designs`, `/about`, …)

## Built with

| | |
|---|---|
| Frontend | TypeScript, Vite, HTML and CSS, no framework |
| Storage and login | [Supabase](https://supabase.com) (Storage and Auth) |
| Hosting | [Vercel](https://vercel.com), including a serverless function for Pinterest |
| Other | AOS animations, Unsplash API |

---

## Running it locally

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:5173
```

`npm run build` creates a production build in `dist/`, and `npm run preview`
serves it.

### Environment variables

| Name | Used by | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | browser | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | browser | The **publishable** key only, never the secret key |
| `VITE_UNSPLASH_KEY` | browser | Unsplash Access Key |
| `PINTEREST_TOKEN`, `PINTEREST_BOARD_ID` | `api/pinterest.js` | Server-only |
| `ADMIN_EMAIL` | `api/pinterest.js` | The admin account allowed to create pins |

Anything starting with `VITE_` is built into the public JavaScript. Set the
same variables in Vercel → Settings → Environment Variables, then redeploy.

First-time Supabase setup (bucket, admin account, access rules) is described
in [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

### Project layout

```
├── index.html            Home page
├── pages/                About, My Designs, Search, Collaboration, Contact, Privacy, Admin
├── src/ts/               Page scripts, gallery, categories, Supabase client
├── styles/               Stylesheets
├── Assets/               Static images and icons
├── api/pinterest.js      Vercel function that posts new designs to Pinterest
├── supabase/             Storage access rules (SQL)
└── vercel.json           Clean URL rewrites
```

---

## License

© 2024–2026 Shailendra Mourya. **All rights reserved.**

The designs **and** the source code may not be copied, reused, modified or
redistributed without my written permission. Internship designs are shown for
portfolio purposes only; the Expose Trendze brand belongs to its owner.

See [LICENSE](LICENSE) for the full terms.

## Contact

Open to freelance projects and design roles.
📩 **[shailendramourya17@gmail.com](mailto:shailendramourya17@gmail.com)**
