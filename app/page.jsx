'use client';
import { useEffect, useState } from 'react';
import { Snow, Lights } from './Festive';

const STORE = 'ss-mine';

export default function Home() {
  const [name, setName] = useState('');
  const [wish, setWish] = useState('');
  const [ok, setOk] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [mine, setMine] = useState(null);
  const [people, setPeople] = useState(null);

  async function loadPeople() {
    try {
      const r = await fetch('/api/pledged', { cache: 'no-store' });
      const j = await r.json();
      setPeople(j.people || []);
    } catch { setPeople([]); }
  }

  useEffect(() => {
    try { const s = localStorage.getItem(STORE); if (s) setMine(JSON.parse(s)); } catch {}
    loadPeople();
    const t = setInterval(loadPeople, 30000);
    return () => clearInterval(t);
  }, []);

  async function respond(choice) {
    setMsg('');
    const n = name.trim();
    if (!n) { setMsg(choice === 'in' ? 'Santa needs your name!' : 'Please enter your name first, so the organiser can tick you off.'); return; }
    if (choice === 'in' && !ok) { setMsg('Please tick the gift pledge to join.'); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/respond', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: n, choice, wish }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not save. Please try again.');
      const rec = { name: n, choice, wish: choice === 'in' ? wish.trim() : '' };
      try { localStorage.setItem(STORE, JSON.stringify(rec)); } catch {}
      setMine(rec);
      loadPeople();
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  }

  function change() {
    setName(mine?.name || ''); setWish(mine?.wish || ''); setOk(mine?.choice === 'in'); setMine(null);
  }

  return (
    <>
      <Snow />
      <header>
        <p className="org">Q-Sourcing Uganda staff</p>
        <h1>Secret Santa</h1>
        <Lights />
        <p className="promise">To join, you should be <b>willing to buy a gift</b>.</p>
        <p className="sub">Please respond, in or out.</p>
        <div className="info">
          <div><span>Exchange</span><b>Fri, 18 Dec</b></div>
          <div><span>Budget</span><b>Open</b></div>
        </div>
        <div className="terms"><b>The deal:</b> opt in, give a gift, receive a gift.</div>
      </header>

      <main>
        {mine ? (
          <section className="card done">
            <h2>{mine.choice === 'in' ? "You're in 🎄" : 'Noted, quietly'}</h2>
            <p>{mine.choice === 'in' ? `Thanks, ${mine.name}. See you on 18 Dec, gift in hand.` : `Thanks, ${mine.name}. Change your mind anytime.`}</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="out" type="button" onClick={change}>Change my answer</button>
            </div>
          </section>
        ) : (
          <section className="card" aria-labelledby="fh">
            <h2 id="fh">Your answer</h2>
            <form noValidate onSubmit={(e) => { e.preventDefault(); respond('in'); }}>
              <label htmlFor="nm">Full name</label>
              <input type="text" id="nm" maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <label htmlFor="wish">Gift hint <small>(optional)</small></label>
              <textarea id="wish" maxLength={200} value={wish} onChange={(e) => setWish(e.target.value)} />
              <label className="pledge" htmlFor="ok">
                <input type="checkbox" id="ok" checked={ok} onChange={(e) => setOk(e.target.checked)} />
                I'll buy a gift for the name I draw and bring it on 18 Dec.
              </label>
              <div className="row">
                <button className="go" type="submit" disabled={!ok || busy}>{busy ? 'Wrapping…' : 'Count me in'}</button>
                <button className="out" type="button" disabled={busy} onClick={() => {
                  if (!name.trim()) { setMsg('Please enter your name first, so the organiser can tick you off.'); return; }
                  setMsg(''); setDialog(true);
                }}>I'll sit this one out</button>
              </div>
              <p className="msg" role="status">{msg}</p>
              <p className="note">One answer per name. Opt-outs are seen only by the organiser.</p>
            </form>
          </section>
        )}
      </main>

      <section className="list" aria-labelledby="lh">
        <h2 id="lh">Who's in</h2>
        <p className="tally">{people?.length ? <><b>{people.length}</b> pledged so far</> : ''}</p>
        <ul className="people">
          {people === null ? <li><span>Loading…</span></li>
            : people.length === 0 ? <li><b>No one yet</b><span>Be the first.</span></li>
            : people.map((p, i) => <li key={i}><b>🎁 {p.name}</b>{p.wish ? <span>{p.wish}</span> : null}</li>)}
        </ul>
      </section>

      {dialog && (
        <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="dh" onKeyDown={(e) => e.key === 'Escape' && setDialog(false)}>
          <div className="box">
            <h2 id="dh">Really?</h2>
            <p>Only the organiser will know.<br />Somewhere, a reindeer sighs.</p>
            <div className="row">
              <button className="go" type="button" autoFocus onClick={() => { setDialog(false); setOk(true); }}>Fine, I'm in</button>
              <button className="out" type="button" onClick={() => { setDialog(false); respond('out'); }}>Opt me out</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
