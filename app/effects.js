// Festive canvas effects: a spiral gallery of snow, sweets and candy straws,
// and a dither explosion for the opt-in button. Plain canvas, no libraries.

const COATS = ['#e4002b', '#ffd100', '#0072ce', '#00a650', '#ff7f00', '#6b3e26'];
const SPRITE = 96; // sprites are drawn once at this size, then scaled

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function sprite(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d');
  g.translate(SPRITE / 2, SPRITE / 2);
  draw(g, SPRITE / 2);
  return c;
}

// Paths are designed on a 24-unit box centred on 0,0
function unit(g, r) { const k = r / 12; g.scale(k, k); }

const makers = {
  flake: () => sprite((g, r) => {
    g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = r * 0.09;
    g.shadowColor = 'rgba(255,255,255,.6)'; g.shadowBlur = r * 0.15;
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate((i * Math.PI) / 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.85);
      g.moveTo(0, -r * 0.5); g.lineTo(-r * 0.22, -r * 0.7);
      g.moveTo(0, -r * 0.5); g.lineTo(r * 0.22, -r * 0.7);
      g.stroke(); g.restore();
    }
  }),
  button: (color) => sprite((g, r) => {
    unit(g, r * 0.95);
    g.fillStyle = color; g.beginPath(); g.ellipse(0, 0, 10, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(0, 2.5, 9, 5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-3.5, -4, 4, 2.2, -0.2, 0, Math.PI * 2); g.fill();
  }),
  bonbon: (color) => sprite((g, r) => {
    unit(g, r * 0.95);
    g.fillStyle = color;
    g.beginPath(); g.moveTo(-11, -6); g.lineTo(-5, 0); g.lineTo(-11, 6); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(11, -6); g.lineTo(5, 0); g.lineTo(11, 6); g.closePath(); g.fill();
    g.beginPath(); g.arc(0, 0, 6.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-4.5, -2); g.quadraticCurveTo(0, 0.5, 4.5, -2); g.stroke();
  }),
  truffle: () => sprite((g, r) => {
    unit(g, r * 0.95);
    g.fillStyle = '#d4af37';
    g.beginPath(); g.moveTo(-8.5, 2); g.lineTo(8.5, 2); g.lineTo(6.3, 9.5); g.lineTo(-6.3, 9.5); g.closePath(); g.fill();
    g.fillStyle = '#4a2511'; g.beginPath(); g.arc(0, -1, 8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d9a066'; g.lineWidth = 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-7, -3);
    g.bezierCurveTo(-4.5, -1, -2.5, -5, 0, -3); g.bezierCurveTo(2.5, -1, 4.5, -5, 7, -3); g.stroke();
  }),
  cane: () => sprite((g, r) => {
    unit(g, r * 0.95);
    const path = () => { g.beginPath(); g.moveTo(3, 10); g.lineTo(3, -4); g.arc(-1, -4, 4, 0, Math.PI, true); };
    g.lineCap = 'round'; g.lineWidth = 4;
    g.strokeStyle = '#fff'; path(); g.stroke();
    g.setLineDash([2.6, 2.6]); g.strokeStyle = '#e4002b'; path(); g.stroke();
  }),
  straw: (color) => sprite((g, r) => {
    unit(g, r * 0.95);
    g.rotate(Math.PI / 4);
    g.beginPath(); g.roundRect ? g.roundRect(-1.8, -11.5, 3.6, 23, 1.8) : g.rect(-1.8, -11.5, 3.6, 23);
    g.save(); g.clip();
    g.fillStyle = '#fff'; g.fillRect(-3, -12, 6, 24);
    g.strokeStyle = color; g.lineWidth = 1.5;
    for (let y = -16; y < 16; y += 3.2) { g.beginPath(); g.moveTo(-3, y); g.lineTo(3, y + 4); g.stroke(); }
    g.restore();
  }),
};

/**
 * Spiral gallery: items travel outward along two spiral arms while the whole
 * spiral turns slowly. They grow with distance and leave motion streaks as they
 * reach the edge, then re-enter at the centre. Returns a stop function.
 */
export function startSpiral(canvas, { count, sweetShare = 0.3 } = {}) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, raf = 0;

  const fit = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  };
  fit();
  const ro = new ResizeObserver(fit); ro.observe(canvas);

  const n = count ?? (Math.min(w, h) < 600 ? 64 : 96);
  const kinds = ['button', 'button', 'bonbon', 'truffle', 'cane', 'straw', 'straw'];
  const items = Array.from({ length: n }, (_, i) => {
    const sweet = Math.random() < sweetShare;
    const kind = sweet ? kinds[Math.floor(Math.random() * kinds.length)] : 'flake';
    const color = COATS[Math.floor(Math.random() * COATS.length)];
    return {
      img: makers[kind](color), kind,
      u0: (i + Math.random() * 0.6) / n,        // position along the arm, 0..1
      arm: i % 2,
      spin: (Math.random() - 0.5) * 1.6,
      size: kind === 'flake' ? 0.6 + Math.random() * 0.5 : 1 + Math.random() * 0.45,
      wobble: Math.random() * Math.PI * 2,
    };
  });

  const TURNS = 1.35;      // how far each arm winds
  const TRAVEL = 0.018;    // fraction of the arm travelled per second
  const ROT = 0.06;        // whole-spiral rotation, rad per second

  const place = (u, it, t) => {
    const rMax = Math.hypot(w, h) * 0.62;
    const r = 18 + rMax * Math.pow(u, 1.15);
    const theta = it.arm * Math.PI + u * TURNS * Math.PI * 2 + t * ROT + Math.sin(t * 0.7 + it.wobble) * 0.02;
    return { x: w / 2 + Math.cos(theta) * r, y: h * 0.46 + Math.sin(theta) * r, r, theta };
  };

  const draw = (now) => {
    const t = now / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const base = Math.max(18, Math.min(w, h) * 0.06);
    for (const it of items) {
      const u = (it.u0 + t * TRAVEL) % 1;
      const p = place(u, it, t);
      const s = base * it.size * (0.35 + 1.25 * u);
      const fadeIn = Math.min(1, u / 0.07);
      // Motion streak: ghosts trailing back along the path, stronger near the edge
      const streak = Math.max(0, (u - 0.55) / 0.45);
      const ghosts = streak > 0 ? 6 : 0;
      for (let k = ghosts; k >= 0; k--) {
        const uk = u - k * 0.006 * (1 + streak * 2);
        if (uk < 0) continue;
        const q = k === 0 ? p : place(uk, it, t);
        const alpha = k === 0 ? fadeIn : fadeIn * streak * 0.35 * (1 - k / (ghosts + 1));
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.save();
        ctx.translate(q.x, q.y);
        // Face along the path; stretch outward (local y is the radial axis)
        // as the item streaks off the edge
        ctx.rotate(q.theta + Math.PI / 2);
        if (streak > 0) ctx.scale(1, 1 + streak * 0.9);
        if (it.kind === 'flake') ctx.rotate(t * it.spin);
        ctx.drawImage(it.img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  };

  if (reduceMotion()) {
    draw(0);
    return () => ro.disconnect();
  }
  const loop = (now) => { draw(now); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
}

// 4x4 Bayer matrix, normalised to 0..1 thresholds
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/**
 * Dither explosion: a dotted halo appears around (x, y), swells for a beat,
 * then bursts outward in streaks and fades. Draws on its own full-screen
 * overlay, which removes itself when done. x and y are viewport pixels.
 */
export function ditherBurst(x, y, { radius = 150 } = {}) {
  if (typeof document === 'undefined' || reduceMotion()) return;
  const c = document.createElement('canvas');
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '60' });
  document.body.appendChild(c);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const inner = radius * 0.28, step = 5;
  const palette = ['#c8102e', '#e4002b', '#f4c542', '#ffd100', '#1f7a4d', '#ffffff'];
  const parts = [];
  for (let gy = -radius; gy <= radius; gy += step) {
    for (let gx = -radius; gx <= radius; gx += step) {
      const d = Math.hypot(gx, gy);
      if (d < inner || d > radius) continue;
      const density = 1 - (d - inner) / (radius - inner);   // dense near the hole, sparse outside
      const bx = ((gx / step) % 4 + 4) % 4, by = ((gy / step) % 4 + 4) % 4;
      if (density * 1.15 <= BAYER[by * 4 + bx]) continue;
      const a = Math.atan2(gy, gx);
      parts.push({
        hx: gx, hy: gy,                                  // halo position
        a, d,
        speed: 260 + Math.random() * 900,                // px per second when it bursts
        size: Math.random() < 0.2 ? 2.6 : 1.8,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
  }

  const GATHER = 0.22, BURST = 1.1; // seconds
  const start = performance.now();
  const frame = (now) => {
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, w, h);
    if (t < GATHER) {
      // The halo condenses in and pulses
      const k = t / GATHER;
      const scale = 0.55 + 0.45 * (1 - Math.pow(1 - k, 3));
      ctx.globalAlpha = Math.min(1, k * 1.6);
      for (const p of parts) {
        ctx.fillStyle = p.color;
        ctx.fillRect(x + p.hx * scale - p.size / 2, y + p.hy * scale - p.size / 2, p.size, p.size);
      }
    } else {
      const bt = t - GATHER;
      const k = Math.min(1, bt / BURST);
      const ease = 1 - Math.pow(1 - k, 2.2);
      ctx.globalAlpha = 1 - k;
      ctx.lineCap = 'round';
      // Flash at the core
      if (bt < 0.25) {
        const fr = radius * (0.3 + bt * 2.2);
        const grad = ctx.createRadialGradient(x, y, 0, x, y, fr);
        grad.addColorStop(0, 'rgba(244,197,66,.85)'); grad.addColorStop(1, 'rgba(244,197,66,0)');
        ctx.globalAlpha = 1 - bt / 0.25;
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, fr, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1 - k;
      }
      for (const p of parts) {
        const travel = p.speed * ease * BURST * (0.6 + p.d / radius);
        const cx = x + p.hx + Math.cos(p.a) * travel;
        const cy = y + p.hy + Math.sin(p.a) * travel;
        const tail = Math.min(travel, 18 + p.speed * 0.05 * (1 - k));
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(p.a) * tail, cy - Math.sin(p.a) * tail);
        ctx.lineTo(cx, cy); ctx.stroke();
      }
      if (k >= 1) { c.remove(); return; }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
