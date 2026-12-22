'use strict';
/* Hand-drawn (crayon on paper) primitives. All coordinates are in the 1920x1080 stage. */

const COL = {
  ink: '#35312c', soft: '#8a8175', A: '#d2493a', B: '#2868ad', C: '#2f8a4a', D: '#c77f0e',
  red: '#c0392b', sky: '#5b9bd5', paper: '#f5efe2'
};
const HAND = '"Segoe Print","Bradley Hand","Comic Neue",cursive';
const SCENES = [];

let ctx = null; // set by the player before each frame

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/* 0..1 progress of an animation starting at t0 lasting d seconds */
const at = (t, t0, d = 1) => smooth((t - t0) / d);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x, seed) {
  const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), k) * 2 - 1;
}

/* ---------- crayon texture ---------- */
const tiles = new Map(), patterns = new WeakMap();
function crayon(color) {
  let perCtx = patterns.get(ctx);
  if (!perCtx) patterns.set(ctx, perCtx = new Map());
  let p = perCtx.get(color);
  if (p) return p;
  let tile = tiles.get(color);
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    const g = tile.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, 128, 128);
    const img = g.getImageData(0, 0, 128, 128);
    for (let i = 0; i < 128 * 128; i++) {
      const r = hash(i * 1.37);
      img.data[i * 4 + 3] = r < .1 ? 60 : r < .3 ? 170 : 255;
    }
    g.putImageData(img, 0, 0);
    tiles.set(color, tile);
  }
  p = ctx.createPattern(tile, 'repeat');
  perCtx.set(color, p);
  return p;
}

/* Resample a polyline so that jitter and partial drawing are even. */
function resample(pts, step = 9) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let k = 1; k <= n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
  }
  return out;
}

/* The basic stroke. o: c colour, w width, p progress 0..1, j jitter, a alpha, seed, passes */
function stroke(pts, o = {}) {
  const p = o.p === undefined ? 1 : clamp(o.p);
  if (p <= 0 || pts.length < 2 || o.a === 0) return;
  const r = resample(pts, o.step || 9);
  const n = Math.max(1, Math.round((r.length - 1) * p));
  const j = o.j === undefined ? 1.7 : o.j, w = o.w || 3.2;
  const seed = o.seed === undefined ? Math.round(pts[0][0] * 0 + pts.length) : o.seed;
  ctx.save();
  const base = ctx.globalAlpha;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = crayon(o.c || COL.ink);
  const passes = o.passes || 2;
  for (let s = 0; s < passes; s++) {
    ctx.globalAlpha = base * (o.a === undefined ? 1 : o.a) * (s ? .55 : .95);
    ctx.lineWidth = s ? w * .55 : w;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = r[i][0] + noise1(i * .23, seed + s * 9) * j;
      const y = r[i][1] + noise1(i * .23, seed + 31 + s * 9) * j;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
const line = (a, b, o) => stroke([a, b], o);

function arcPts(x, y, r, a0 = 0, a1 = Math.PI * 2, ry = r) {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(r, ry) / 12));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n);
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * ry]);
  }
  return pts;
}
const circle = (x, y, r, o = {}) => stroke(arcPts(x, y, r, o.from === undefined ? -1.9 : o.from, (o.from === undefined ? -1.9 : o.from) + Math.PI * 2.02, o.ry || r), o);

function fillShape(pts, color, a = .2) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  // pale fills are labels and lenses that must cover what is underneath
  if (color !== '#fffaf0') ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = crayon(color);
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.fill();
  ctx.restore();
}
const disc = (x, y, r, c, a) => fillShape(arcPts(x, y, r), c, a);

/* Diagonal crayon shading clipped to a polygon */
function hatch(pts, color, a = .7, gap = 13, p = 1) {
  if (a <= 0 || p <= 0) return;
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.save();
  ctx.beginPath();
  pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
  ctx.clip();
  const h = y1 - y0, end = x0 - h + (x1 - x0 + h) * p;
  for (let x = x0 - h, i = 0; x < end; x += gap, i++)
    line([x, y1], [x + h, y0], { c: color, w: 2.4, a, seed: i, passes: 1 });
  ctx.restore();
}

function text(str, x, y, o = {}) {
  const p = o.p === undefined ? 1 : clamp(o.p), a = o.a === undefined ? 1 : o.a;
  if (p <= 0 || a <= 0) return;
  ctx.save();
  ctx.font = `${o.size || 26}px ${o.font || HAND}`;
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(str).width, s = o.size || 26;
  const left = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  if (p < 1) { ctx.beginPath(); ctx.rect(left - 4, y - s, w * p + 4, s * 2); ctx.clip(); }
  ctx.globalAlpha *= a;
  if (o.halo !== false) {
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(247,241,229,.88)'; ctx.lineJoin = 'round';
    ctx.strokeText(str, left, y);
  }
  ctx.fillStyle = o.c || COL.ink;
  ctx.fillText(str, left, y);
  ctx.restore();
}

function arrow(a, b, o = {}) {
  const p = o.p === undefined ? 1 : clamp(o.p);
  if (p <= 0) return;
  const tip = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
  stroke([a, tip], Object.assign({}, o, { p: 1 }));
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = o.head || 18;
  if (dist(a, tip) < h) return;
  stroke([[tip[0] - h * Math.cos(ang - .42), tip[1] - h * Math.sin(ang - .42)], tip,
    [tip[0] - h * Math.cos(ang + .42), tip[1] - h * Math.sin(ang + .42)]], Object.assign({}, o, { p: 1, j: .6 }));
}

function dot(x, y, r, c, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = crayon(c);
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  circle(x, y, r, { c, w: 2, j: .8, a });
}
function cross(x, y, r, c, p = 1) {
  line([x - r, y - r], [x + r, y + r], { c, w: 6, p: p * 2 });
  line([x + r, y - r], [x - r, y + r], { c, w: 6, p: p * 2 - 1 });
}

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];

/* ---------- little drawings ---------- */
function satellite(x, y, color, label, o = {}) {
  const s = o.s || 1, a = o.a === undefined ? 1 : o.a;
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(o.rot || -.18); ctx.scale(s, s);
  const body = rect(-17, -15, 34, 30);
  fillShape(body, color, .75 * a);
  stroke(body, { c: COL.ink, w: 2.6, seed: 4, a, j: 1 });
  [-1, 1].forEach(d => {
    const panel = rect(d > 0 ? 28 : -68, -12, 40, 24);
    fillShape(panel, COL.sky, .55 * a);
    stroke(panel, { c: COL.ink, w: 2.4, seed: 7 + d, a, j: 1 });
    line([d * 17, 0], [d * 28, 0], { w: 2.4, a });
    for (let k = 1; k < 3; k++) line([(d > 0 ? 28 : -68) + k * 13.3, -12], [(d > 0 ? 28 : -68) + k * 13.3, 12], { w: 1.6, a, j: .7 });
  });
  line([0, 15], [0, 25], { w: 2.4, a });
  stroke(arcPts(0, 33, 11, Math.PI * 1.15, Math.PI * 1.85), { w: 2.4, a, j: .5 });
  ctx.restore();
  if (label) text(label, x, y - 40 * s, { size: 24, c: color, align: 'center', a });
}

/* Car seen from the side, (x, y) = point on the road below the middle of the car */
function car(x, y, o = {}) {
  const s = o.s || 1, a = o.a === undefined ? 1 : o.a, roll = (o.roll || 0);
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  const body = [[-62, -16], [-60, -36], [-36, -40], [-20, -62], [24, -62], [42, -40], [62, -36], [64, -16], [-62, -16]];
  fillShape(body, o.c || COL.D, .8 * a);
  stroke(body, { w: 3, seed: 11, a, j: 1.1 });
  line([0, -59], [0, -40], { w: 2.4, a }); line([-34, -40], [40, -40], { w: 2.4, a });
  [-36, 38].forEach((wx, i) => {
    disc(wx, -14, 14, COL.ink, .85 * a);
    circle(wx, -14, 14, { w: 2.6, a, seed: 20 + i, j: .8 });
    line([wx, -14], [wx + Math.cos(roll) * 10, -14 + Math.sin(roll) * 10], { c: COL.paper, w: 3, a, j: 0 });
  });
  line([-6, -62], [-12, -82], { w: 2.2, a });
  ctx.restore();
}

function road(y, o = {}) {
  const x0 = o.x0 || 40, x1 = o.x1 || 1400, p = o.p === undefined ? 1 : o.p;
  fillShape([[x0, y], [x1, y], [x1, y + 34], [x0, y + 34]], '#8b8173', .28 * p);
  line([x0, y], [x1, y], { w: 3.4, p, seed: 2 });
  line([x0, y + 36], [x1, y + 36], { w: 2.4, p, seed: 3 });
  for (let x = x0 + 30, i = 0; x < x0 + (x1 - x0) * p - 40; x += 90, i++)
    line([x, y + 18], [x + 38, y + 18], { c: COL.soft, w: 3, seed: i });
  for (let x = x0 + 10, i = 0; x < x0 + (x1 - x0) * p; x += 52, i++)
    line([x, y + 62], [x - 16, y + 80], { c: '#8a6f45', w: 2, a: .5, seed: i });
}

/* A car position that drives, halts where it happens to be during `stops`, and drives on. */
function driveTime(t, stops, ramp = 1.2) {
  let halted = 0;
  for (const [a, b] of stops) {
    // integral of the "how stopped am I" curve: smooth brake, hold, smooth start
    const full = x => x <= 0 ? 0 : x >= 1 ? x - .5 : x * x * x - x * x * x * x / 2;
    halted += ramp * (full((t - (a - ramp)) / ramp) - full((t - b) / ramp));
  }
  return t - halted;
}

function earth(x, y, r, o = {}) {
  const p = o.p === undefined ? 1 : o.p, rot = o.rot || 0;
  disc(x, y, r, '#5d9fd0', .42 * p);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  [[-.35, -.3, .34], [.3, .1, .26], [-.1, .45, .22], [.62, -.45, .2], [-.72, .2, .2]].forEach(([dx, dy, s], i) => {
    const off = ((dx + rot + 1.3) % 2.6) - 1.3;
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const a = k / 14 * Math.PI * 2, rr = s * r * (1 + .32 * noise1(k % 14 * .9, i + 3));
      pts.push([x + off * r + Math.cos(a) * rr, y + dy * r + Math.sin(a) * rr * .72]);
    }
    fillShape(pts, '#5e9140', .72 * p);
    stroke(pts, { c: '#4a7232', w: 2, a: p, seed: i });
  });
  ctx.restore();
  circle(x, y, r, { w: 3.6, p, seed: 5 });
}

/* Intersection points of two circles (empty array if none) */
function circleHits(c1, r1, c2, r2) {
  const d = dist(c1, c2);
  if (!d || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const ux = (c2[0] - c1[0]) / d, uy = (c2[1] - c1[1]) / d, mx = c1[0] + a * ux, my = c1[1] + a * uy;
  return [[mx - h * uy, my + h * ux], [mx + h * uy, my - h * ux]];
}
const nearest = (pts, p) => pts.slice().sort((a, b) => dist(a, p) - dist(b, p))[0];

/* Least-squares position in the plane. With withBias the common clock error b is solved too: [x, y, b];
   without it the receiver clock is taken as already known: [x, y, 0]. */
function solvePos(sats, ranges, guess, withBias) {
  let [x, y] = guess, b = 0;
  const n = withBias ? 3 : 2;
  for (let it = 0; it < 14; it++) {
    const M = [0, 1, 2].slice(0, n).map(() => new Array(n + 1).fill(0));
    sats.forEach((s, i) => {
      const d = Math.hypot(x - s[0], y - s[1]), J = [(x - s[0]) / d, (y - s[1]) / d, 1], e = d + b - ranges[i];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) M[r][c] += J[r] * J[c];
        M[r][n] += J[r] * e;
      }
    });
    for (let c = 0; c < n; c++) {
      M[c][c] += 1e-9;
      for (let r = 0; r < n; r++) if (r !== c) {
        const k = M[r][c] / M[c][c];
        for (let q = c; q <= n; q++) M[r][q] -= k * M[c][q];
      }
    }
    x -= M[0][n] / M[0][0]; y -= M[1][n] / M[1][1];
    if (withBias) b -= M[2][n] / M[2][2];
  }
  return [x, y, b];
}
