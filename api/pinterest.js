/**
 * POST /api/pinterest — create a Pin for a design that was just uploaded.
 *
 * Runs on Vercel as a serverless function, so the Pinterest token stays on the
 * server. (It used to be a VITE_* variable, which Vite builds into the public
 * JavaScript, where anyone could read it.)
 *
 * Only the admin may call it: the request must carry the admin's Supabase
 * access token, which is checked with Supabase Auth.
 *
 * Server-side environment variables (Vercel → Settings → Environment Variables,
 * WITHOUT the VITE_ prefix so they never reach the browser):
 *   PINTEREST_TOKEN      Pinterest access token with pins:write
 *   PINTEREST_BOARD_ID   board to pin to
 *   ADMIN_EMAIL          the admin account's email (same as in storage-policies.sql)
 *   VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY   already set for the site
 */

const SITE_URL = 'https://image-o-mania.vercel.app/';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const {
    PINTEREST_TOKEN,
    PINTEREST_BOARD_ID,
    ADMIN_EMAIL,
    VITE_SUPABASE_URL: SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: SUPABASE_ANON_KEY,
  } = process.env;

  if (!PINTEREST_TOKEN || !PINTEREST_BOARD_ID) {
    return res.status(501).json({ error: 'credentials_not_set' });
  }
  if (!ADMIN_EMAIL || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return res.status(500).json({ error: 'server_not_configured' });
  }

  // ── Who is calling? Only the signed-in admin may create pins ──────────
  const auth = req.headers.authorization || '';
  const accessToken = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!accessToken) return res.status(401).json({ error: 'not_signed_in' });

  let user;
  try {
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${accessToken}` },
    });
    if (!userRes.ok) return res.status(401).json({ error: 'not_signed_in' });
    user = await userRes.json();
  } catch {
    return res.status(502).json({ error: 'auth_check_failed' });
  }
  if ((user.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return res.status(403).json({ error: 'forbidden' });
  }

  // ── Validate input: only pin images from this site's own bucket ──────
  const { imageUrl, title, description = '' } = req.body || {};
  const bucketPrefix = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/designs/`;
  if (typeof imageUrl !== 'string' || !imageUrl.startsWith(bucketPrefix)) {
    return res.status(400).json({ error: 'invalid_image_url' });
  }
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'title_required' });
  }

  // ── Create the pin ────────────────────────────────────────────────────
  try {
    const pinRes = await fetch('https://api.pinterest.com/v5/pins', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${PINTEREST_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        board_id: PINTEREST_BOARD_ID,
        title: title.slice(0, 100),
        description: String(description).slice(0, 500),
        link: SITE_URL,
        media_source: { source_type: 'image_url', url: imageUrl },
      }),
    });
    const data = await pinRes.json().catch(() => ({}));
    if (!pinRes.ok) {
      console.error('[Pinterest] API error:', pinRes.status, data);
      return res.status(502).json({ error: data.message || data.code || 'pinterest_error' });
    }
    return res.status(200).json({ pinId: data.id, pinUrl: `https://www.pinterest.com/pin/${data.id}/` });
  } catch (err) {
    console.error('[Pinterest] Network error:', err);
    return res.status(502).json({ error: 'pinterest_unreachable' });
  }
};
