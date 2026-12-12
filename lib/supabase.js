import { createClient } from '@supabase/supabase-js';

// Server-only client. The service role key must never reach the browser.
export function db() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase environment variables are missing');
  return createClient(url, key, { auth: { persistSession: false } });
}

export const keyOf = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

export function isAdmin(req) {
  const given = req.headers.get('x-admin-key');
  return Boolean(process.env.ADMIN_KEY) && given === process.env.ADMIN_KEY;
}
