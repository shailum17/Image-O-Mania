import { defineConfig, type Connect } from 'vite';

// Clean URLs: the same mapping as the "rewrites" in vercel.json, so links
// like /search work in `npm run dev` and `npm run preview` as they do on Vercel.
const REWRITES: Record<string, string> = {
  '/search':        '/pages/Search.html',
  '/my-designs':    '/pages/my_designs.html',
  '/collaboration': '/pages/collaboration.html',
  '/about':         '/pages/about.html',
  '/admin':         '/pages/admin.html',
  '/contact':       '/pages/contact.html',
  '/privacy':       '/pages/privacy.html',
};

const rewriteCleanUrls: Connect.NextHandleFunction = (req, _res, next) => {
  if (req.url) {
    const [path, query = ''] = req.url.split('?');
    const target = REWRITES[path.replace(/\/$/, '')];
    if (target) req.url = target + (query ? `?${query}` : '');
  }
  next();
};

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'clean-url-rewrites',
      configureServer(server) { server.middlewares.use(rewriteCleanUrls); },
      configurePreviewServer(server) { server.middlewares.use(rewriteCleanUrls); },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        // Root
        main:          'index.html',
        // Pages subfolder — all real pages live here
        search:        'pages/Search.html',
        designs:       'pages/my_designs.html',
        collaboration: 'pages/collaboration.html',
        about:         'pages/about.html',
        admin:         'pages/admin.html',
        contact:       'pages/contact.html',
        privacy:       'pages/privacy.html',
      },
    },
  },
});
