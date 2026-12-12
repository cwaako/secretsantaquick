'use client';
import { useEffect, useState } from 'react';

// Candy-coated chocolate colours
const COATS = ['#e4002b', '#ffd100', '#0072ce', '#00a650', '#ff7f00', '#6b3e26'];

function Sweet({ kind, color }) {
  if (kind === 'button') return (
    <svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="10" ry="9" fill={color} /><ellipse cx="12" cy="14.5" rx="9" ry="5" fill="#000" opacity=".12" /><ellipse cx="8.5" cy="8" rx="4" ry="2.2" fill="#fff" opacity=".5" /></svg>
  );
  if (kind === 'bonbon') return (
    <svg viewBox="0 0 24 24"><path d="M1 6l6 6-6 6z" fill={color} /><path d="M23 6l-6 6 6 6z" fill={color} /><circle cx="12" cy="12" r="6.5" fill={color} /><path d="M7.5 10c3 1.6 6 1.6 9 0" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".7" /></svg>
  );
  if (kind === 'truffle') return (
    <svg viewBox="0 0 24 24"><path d="M3.5 14h17l-2.2 7.5H5.7z" fill="#d4af37" /><path d="M5 14l1 7.5M9 14l.5 7.5M15 14l-.5 7.5M19 14l-1 7.5" stroke="#b08d2a" strokeWidth=".8" /><circle cx="12" cy="11" r="8" fill="#4a2511" /><path d="M5 9c2.5 2 4.5-2 7 0s4.5 2 7 0" stroke="#d9a066" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
  );
  return ( // candy cane
    <svg viewBox="0 0 24 24"><path d="M15 22V8a4 4 0 0 0-8 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M15 22V8a4 4 0 0 0-8 0" stroke="#e4002b" strokeWidth="4" fill="none" strokeDasharray="2.6 2.6" /></svg>
  );
}

export function Snow() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    // About 4 in 5 are snowflakes; the rest are sweets
    const kinds = ['flake', 'flake', 'flake', 'flake', 'flake', 'flake', 'flake', 'flake', 'button', 'bonbon', 'truffle', 'cane'];
    setItems(Array.from({ length: 48 }, () => {
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      return {
        kind, color: COATS[Math.floor(Math.random() * COATS.length)],
        left: Math.random() * 100,
        size: kind === 'flake' ? 8 + Math.random() * 12 : 16 + Math.random() * 12,
        dur: 8 + Math.random() * 10, delay: -Math.random() * 16,
      };
    }));
  }, []);
  return (
    <div id="snow" aria-hidden="true">
      {items.map((f, i) => (
        <span key={i} className={f.kind === 'flake' ? 'f' : 'f sweet'}
          style={{ left: f.left + '%', fontSize: f.size, width: f.size, height: f.size, animationDuration: f.dur + 's', animationDelay: f.delay + 's' }}>
          {f.kind === 'flake' ? '❄' : <Sweet kind={f.kind} color={f.color} />}
        </span>
      ))}
    </div>
  );
}

export function Lights() {
  return <div className="lights" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>;
}
