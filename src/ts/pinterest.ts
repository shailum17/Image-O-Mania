/**
 * pinterest.ts — ask the server to pin a newly uploaded design.
 *
 * The Pinterest token lives only in the /api/pinterest serverless function
 * (api/pinterest.js). The browser sends the admin's Supabase access token,
 * which the function checks before it creates the pin.
 */
import { supabase } from './supabase-client';

export interface PinResult {
  ok: boolean;
  pinId?: string;
  pinUrl?: string;
  /** 'credentials_not_set' means pinning is simply not configured. */
  error?: string;
}

export async function postToPinterest(
  imagePublicUrl: string,
  title: string,
  description = '',
): Promise<PinResult> {
  if (!supabase) return { ok: false, error: 'credentials_not_set' };

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { ok: false, error: 'not_signed_in' };

  try {
    const res = await fetch('/api/pinterest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ imageUrl: imagePublicUrl, title, description }),
    });

    // 404: the function is not deployed (e.g. `npm run dev`) — treat as "not configured"
    if (res.status === 404) return { ok: false, error: 'credentials_not_set' };

    const data = (await res.json().catch(() => ({}))) as { pinId?: string; pinUrl?: string; error?: string };
    if (!res.ok) return { ok: false, error: data.error || res.statusText };
    return { ok: true, pinId: data.pinId, pinUrl: data.pinUrl };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}
