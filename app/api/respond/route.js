import { NextResponse } from 'next/server';
import { db, keyOf } from '../../../lib/supabase';

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request.' }, { status: 400 }); }

  const name = String(body.name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const choice = body.choice === 'in' ? 'in' : body.choice === 'out' ? 'out' : null;
  const wish = choice === 'in' ? String(body.wish || '').trim().slice(0, 200) : '';
  if (!name || !choice) return NextResponse.json({ error: 'Name and answer are required.' }, { status: 400 });

  // One row per name: answering again replaces the earlier answer.
  const { error } = await db().from('responses').upsert(
    { name, name_key: keyOf(name), choice, wish, updated_at: new Date().toISOString() },
    { onConflict: 'name_key' }
  );
  if (error) return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
