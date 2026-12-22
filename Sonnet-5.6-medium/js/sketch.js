// Håndtegnede streker: all «datamaskinpresisjon» får litt skjelv og fargestiftkorn.
const W = 1920, H = 1080, TAU = Math.PI * 2;
const inkCanvas = document.getElementById('ink');
const ctx = inkCanvas.getContext('2d');
const SCENES = [];

const C = {
  ink: '#3b3a36', pencil: '#6d675c', red: '#d2452f', blue: '#2c6fb7', green: '#3f8f4a',
  orange: '#e58a1f', purple: '#8250a8', paper: '#f6f0e1', yellow: '#e9b52c', grey: '#9a9385'
};
const SATC = [C.red, C.blue, C.green, C.orange];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const ramp = (t, a, b) => smooth((t - a) / (b - a));
const pulse = (t, a, b, f = .8) => ramp(t, a, a + f) * (1 - ramp(t, b - f, b));
const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function circlePts(c, r, a0 = -Math.PI / 2, a1 = a0 + TAU) {
  const n = Math.max(12, Math.ceil(Math.abs(a1 - a0) * r / 14));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n);
    out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
  }
  return out;
}

// Tegn en skjelven strek gjennom punktene. p = hvor mye som er tegnet (0..1).
function path(pts, o = {}) {
  const { color = C.ink, width = 3, p = 1, alpha = 1, seed = 1, rough = 1.6, passes = 3 } = o;
  if (p <= 0 || alpha <= 0 || pts.length < 2) return;
  const fine = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(hyp(a, b) / 16));
    for (let j = 1; j <= n; j++) fine.push(mix(a, b, j / n));
  }
  const last = (fine.length - 1) * clamp(p);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color;
  for (let k = 0; k < passes; k++) {
    ctx.globalAlpha = alpha * (k === 0 ? .85 : .38);
    ctx.lineWidth = k === 0 ? width * .7 : width * (.55 + .2 * k);
    ctx.beginPath();
    for (let i = 0; i <= Math.ceil(last); i++) {
      let q = fine[i];
      if (i > last) q = mix(fine[i - 1], fine[i], last - (i - 1));
      const s = seed * 53 + k * 917 + i;
      const x = q[0] + (hash(s) - .5) * rough * (1 + k * .6);
      const y = q[1] + (hash(s + .5) - .5) * rough * (1 + k * .6);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
const line = (a, b, o) => path([a, b], o);
const circle = (c, r, o = {}) => { if (r > 0) path(circlePts(c, r), o); };
const poly = (pts, o) => path([...pts, pts[0]], o);

function fill(pts, color, alpha = .2) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
  pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
  ctx.closePath(); ctx.fill(); ctx.restore();
}
const disc = (c, r, color, alpha) => { if (r > 0) fill(circlePts(c, r), color, alpha); };

// Skravering med fargestift inne i et polygon.
function hatch(pts, color, o = {}) {
  const { gap = 11, alpha = .7, width = 3, p = 1 } = o;
  if (alpha <= 0) return;
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.save(); ctx.beginPath();
  pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
  ctx.closePath(); ctx.clip();
  const h = y1 - y0, end = x0 - h + (x1 - x0 + h) * p;
  for (let x = x0 - h, i = 0; x < end; x += gap, i++) path([[x, y1], [x + h, y0]], { color, width, alpha, seed: i + 7, passes: 2 });
  ctx.restore();
}

function dot(c, r, color, alpha = 1) {
  if (alpha <= 0) return;
  disc(c, r, color, alpha);
  circle(c, r + 1.5, { color: C.ink, width: 1.8, alpha: alpha * .8, seed: Math.round(c[0]) });
}

function arrow(a, b, o = {}) {
  const { p = 1, head = 16 } = o;
  if (p <= 0) return;
  const e = mix(a, b, p), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  line(a, e, { ...o, p: 1 });
  if (hyp(a, e) > head) for (const s of [-.5, .5])
    line(e, [e[0] - Math.cos(ang + s) * head, e[1] - Math.sin(ang + s) * head], { ...o, p: 1, seed: 3 });
}

// Håndskrift som skrives frem. halo gir papirfarget glorie så den leses over streker.
function text(str, x, y, o = {}) {
  const { size = 26, color = C.ink, p = 1, alpha = 1, align = 'center', math = false, bold = false, halo = true } = o;
  if (p <= 0 || alpha <= 0) return;
  ctx.save();
  ctx.font = `${math ? 'italic ' : ''}${bold ? 'bold ' : ''}${size}px ${math ? '"Cambria Math",Cambria,serif' : '"Segoe Print","Ink Free",cursive'}`;
  const full = ctx.measureText(str).width;
  const left = align === 'center' ? x - full / 2 : align === 'right' ? x - full : x;
  const s = str.slice(0, Math.ceil(str.length * clamp(p)));
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.globalAlpha = alpha;
  if (halo) { ctx.strokeStyle = 'rgba(246,240,225,.9)'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeText(s, left, y); }
  ctx.fillStyle = color; ctx.fillText(s, left, y);
  ctx.restore();
}

function cross(c, r, p = 1, color = C.red) {
  line([c[0] - r, c[1] - r], [c[0] + r, c[1] + r], { color, width: 7, p: clamp(p * 2), seed: 4 });
  line([c[0] + r, c[1] - r], [c[0] - r, c[1] + r], { color, width: 7, p: clamp(p * 2 - 1), seed: 9 });
}
function check(c, r, p = 1, color = C.green) {
  path([[c[0] - r, c[1]], [c[0] - r * .25, c[1] + r * .7], [c[0] + r, c[1] - r * .8]], { color, width: 7, p, seed: 8 });
}

// Satellitt med solcellevinger.
function satellite(c, color, o = {}) {
  const { s = 1, label = '', alpha = 1, rot = -.25 } = o;
  if (alpha <= 0) return;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = alpha;
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  for (const x of [-62, 24]) {
    fill(rect(x, -13, 38, 26), C.blue, .35 * alpha);
    poly(rect(x, -13, 38, 26), { width: 2.4, alpha, seed: x });
    for (let i = 1; i < 3; i++) line([x + i * 12.6, -13], [x + i * 12.6, 13], { width: 1.4, alpha, seed: i });
  }
  line([-24, 0], [-15, 0], { width: 2, alpha }); line([15, 0], [24, 0], { width: 2, alpha });
  fill(rect(-15, -17, 30, 34), C.paper, alpha); fill(rect(-15, -17, 30, 34), color, .75 * alpha);
  poly(rect(-15, -17, 30, 34), { width: 3, alpha, seed: 2 });
  path(circlePts([0, 26], 10, .15, Math.PI - .15), { width: 2.4, alpha });
  ctx.restore();
  if (label) text(label, c[0], c[1] - 40 * s, { size: 22, color, alpha, bold: true });
}
// Satellitten flyr inn fra siden og lander på plass.
function flyIn(target, k, from = [-200, -120]) {
  const e = 1 - Math.pow(1 - clamp(k), 3);
  return [lerp(from[0], target[0], e), lerp(from[1], target[1], e) - Math.sin(e * Math.PI) * 60];
}

// Bil sett fra siden; (x,y) er punktet midt under hjulene.
function car(x, y, o = {}) {
  const { s = 1, color = C.red, alpha = 1, roll = 0, angle = 0 } = o;
  if (alpha <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  const body = [[-48, -12], [-46, -28], [-24, -31], [-12, -49], [20, -49], [34, -31], [48, -27], [50, -12]];
  fill(body, C.paper, alpha); fill(body, color, .6 * alpha);
  poly(body, { width: 3, alpha, seed: 11 });
  line([2, -46], [2, -31], { width: 2, alpha }); line([-24, -31], [34, -31], { width: 2, alpha });
  for (const wx of [-28, 28]) {
    disc([wx, -10], 11, C.paper, alpha);
    circle([wx, -10], 11, { width: 4, alpha, seed: wx });
    const a = roll / 11;
    line([wx - Math.cos(a) * 7, -10 - Math.sin(a) * 7], [wx + Math.cos(a) * 7, -10 + Math.sin(a) * 7], { width: 2, alpha });
  }
  ctx.restore();
}

function ground(y, o = {}) {
  const { x0 = -20, x1 = 1460, alpha = 1 } = o;
  fill([[x0, y], [x1, y], [x1, y + 46], [x0, y + 46]], C.green, .12 * alpha);
  line([x0, y], [x1, y], { width: 4, seed: 21, alpha });
  for (let x = x0 + 30, i = 0; x < x1; x += 70, i++) line([x, y + 16 + hash(i) * 16], [x + 24, y + 16 + hash(i) * 16], { width: 2, color: C.pencil, alpha: alpha * .6, seed: i });
}

// Skjæringspunkter mellom to sirkler.
function circleX(c1, r1, c2, r2) {
  const d = hyp(c1, c2);
  if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) return null;
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const u = [(c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d], m = [c1[0] + u[0] * a, c1[1] + u[1] * a];
  return [[m[0] - u[1] * h, m[1] + u[0] * h], [m[0] + u[1] * h, m[1] - u[0] * h]];
}
const nearest = (pts, q) => hyp(pts[0], q) < hyp(pts[1], q) ? pts[0] : pts[1];
const farthest = (pts, q) => hyp(pts[0], q) < hyp(pts[1], q) ? pts[1] : pts[0];

// Kjøretid med myke stopp: bilen bremser der den er, venter og kjører videre.
function driveTime(t, stops, soft = 1.6) {
  let out = 0;
  const dt = .05;
  for (let u = 0; u < t; u += dt) {
    let v = 1;
    for (const [a, b] of stops) v = Math.min(v, Math.max(1 - ramp(u, a - soft, a), ramp(u, b, b + soft)));
    out += v * Math.min(dt, t - u);
  }
  return out;
}
