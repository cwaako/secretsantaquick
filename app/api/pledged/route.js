import { NextResponse } from 'next/server';
import { db } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

// Public: only people who opted in. Opt-outs are never sent to the browser.
async function handle() {
  const { data, error } = await db().from('responses').select('name, wish').eq('choice', 'in').order('name');
  if (error) {
    console.error('pledged: Supabase error', error);
    return NextResponse.json({ error: 'Could not load.', detail: error.message }, { status: 500 });
  }
  return NextResponse.json({ people: data });
}

export async function GET(req) {
  try { return await handle(req); }
  catch (e) {
    console.error('GET failed', e);
    return NextResponse.json({ error: 'Server error.', detail: String(e?.message || e) }, { status: 500 });
  }
}
