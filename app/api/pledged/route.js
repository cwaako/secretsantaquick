import { NextResponse } from 'next/server';
import { db } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

// Public: only the number who opted in. No names reach the browser.
async function handle() {
  const { count, error } = await db().from('responses').select('id', { count: 'exact', head: true }).eq('choice', 'in');
  if (error) {
    console.error('pledged: Supabase error', error);
    return NextResponse.json({ error: 'Could not load.', detail: error.message }, { status: 500 });
  }
  return NextResponse.json({ count: count || 0 });
}

export async function GET(req) {
  try { return await handle(req); }
  catch (e) {
    console.error('GET failed', e);
    return NextResponse.json({ error: 'Server error.', detail: String(e?.message || e) }, { status: 500 });
  }
}
