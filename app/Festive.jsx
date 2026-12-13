'use client';
import { useEffect, useRef } from 'react';
import { startSpiral, ditherBurst } from './effects';

// Spiral gallery of snowflakes, sweets and candy straws behind the page.
// Mostly snow, about a third sweets and straws.
export function Snow() {
  const ref = useRef(null);
  useEffect(() => (ref.current ? startSpiral(ref.current, { sweetShare: 0.3 }) : undefined), []);
  return <canvas id="snow" ref={ref} aria-hidden="true" />;
}

export function Lights() {
  return <div className="lights" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>;
}

// Dither explosion centred on an element, e.g. the opt-in button.
export function burstFrom(el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  ditherBurst(r.left + r.width / 2, r.top + r.height / 2);
}
