// Blyant og fargestift: håndtegnede streker på canvas. All geometri er i scenekoordinater (1920×1080).
const G = "#3b3835", GL = "#8c857a", ROD = "#d9482b";
const FARGE = { A: "#e2502d", B: "#2673b8", C: "#3a9650", D: "#d08a00" };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, t) => { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const win = (t, a, b, c, d) => ss(a, b, t) * (1 - ss(c, d, t));
const mix = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const n1 = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(hash(i + s * 57), hash(i + 1 + s * 57), u) * 2 - 1; };
const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;

let g; // aktiv 2D-kontekst
const HAND = 'Caveat,"Segoe Print","Bradley Hand",cursive';

function stroke(pts, c, w, a) {
  if (pts.length < 2) return;
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  const e = pts[pts.length - 1]; g.lineTo(e[0], e[1]);
  g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.globalAlpha = 1;
}

// o: c farge, w bredde, a alfa, p hvor mye som er tegnet, s frø, r skjelving
function line(pts, { c = G, w = 3, a = 1, p = 1, s = 1, r = 1.7 } = {}) {
  if (a <= .004 || p <= 0) return;
  let L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const end = L * p, out = [[], []];
  let acc = 0;
  for (let i = 0; i < seg.length && acc < end; i++) {
    const n = Math.max(1, Math.ceil(seg[i] / 16));
    for (let k = i ? 1 : 0; k <= n; k++) {
      const f = Math.min(k / n, seg[i] ? (end - acc) / seg[i] : 1), q = acc + seg[i] * f;
      const x = mix(pts[i][0], pts[i + 1][0], f), y = mix(pts[i][1], pts[i + 1][1], f);
      for (let m = 0; m < 2; m++) out[m].push([x + n1(q / 55, s + m * 7) * r, y + n1(q / 55, s + 3 + m * 7) * r]);
      if (acc + seg[i] * k / n >= end) break;
    }
    acc += seg[i];
  }
  stroke(out[0], c, w, a * .85); stroke(out[1], c, w * .55, a * .5);
}
const seg = (x1, y1, x2, y2, o) => line([[x1, y1], [x2, y2]], o);

function arc(x, y, r, a0, a1, { c = G, w = 3, a = 1, p = 1, s = 1, r: rough = 1.8 } = {}) {
  if (a <= .004 || p <= 0 || r <= 1) return;
  const e = mix(a0, a1, p), n = Math.max(6, Math.ceil(Math.abs(e - a0) * r / 16)), o = [[], []];
  for (let i = 0; i <= n; i++) {
    const t = mix(a0, e, i / n), u = t * Math.max(2, Math.min(r, 900) / 60);
    for (let m = 0; m < 2; m++) { const R = r + n1(u, s + m * 5) * rough; o[m].push([x + Math.cos(t) * R, y + Math.sin(t) * R]); }
  }
  stroke(o[0], c, w, a * .85); stroke(o[1], c, w * .55, a * .5);
}
const circle = (x, y, r, o = {}) => arc(x, y, r, -1.2, -1.2 + TAU + .05, o);

function arrow(x1, y1, x2, y2, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return;
  const x = mix(x1, x2, p), y = mix(y1, y2, p), t = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x - x1, y - y1);
  const h = Math.min(o.h ?? 22, L * .5);
  seg(x1, y1, x, y, { ...o, p: 1 });
  line([[x + Math.cos(t + 2.65) * h, y + Math.sin(t + 2.65) * h], [x, y], [x + Math.cos(t - 2.65) * h, y + Math.sin(t - 2.65) * h]], { ...o, p: 1, r: .8 });
}

function text(str, x, y, { c = G, z = 36, a = 1, al = "center", rot = 0, b = 600, halo = true } = {}) {
  if (a <= .01) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a;
  g.font = `${b} ${z}px ${HAND}`; g.textAlign = al; g.textBaseline = "middle";
  if (halo) { g.strokeStyle = "rgba(247,242,230,.8)"; g.lineWidth = 8; g.strokeText(str, 0, 0); }
  g.fillStyle = c; g.fillText(str, 0, 0); g.restore();
}

// Fargestiftflater: skravur i eget mønster, multiplisert slik at farger blandes på papiret
const patterns = {};
function crayon(c) {
  if (patterns[c]) return patterns[c];
  const S = 480, k = document.createElement("canvas"); k.width = k.height = S;
  const q = k.getContext("2d"); q.fillStyle = rgba(c, .5); q.fillRect(0, 0, S, S); q.lineCap = "round";
  for (let i = 0; i < 260; i++) {
    const x = hash(i + .3) * S, y = hash(i + 40.7) * S, l = 90 + hash(i + 9) * 130;
    q.strokeStyle = rgba(c, .10 + hash(i + 5) * .25); q.lineWidth = 2 + hash(i + 77) * 5;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      q.beginPath(); q.moveTo(x + dx, y + dy); q.quadraticCurveTo(x + dx + l * .5, y + dy - l * .42, x + dx + l, y + dy - l * .7); q.stroke();
    }
  }
  return patterns[c] = g.createPattern(k, "repeat");
}
function fill(path, c, a) {
  if (a <= .004) return;
  g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = a; g.fillStyle = crayon(c); g.beginPath(); path(); g.fill("evenodd"); g.restore();
}
const disc = (x, y, r, c, a) => r > 0 && fill(() => g.arc(x, y, r, 0, TAU), c, a);
const poly = (pts, c, a) => fill(() => { pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }, c, a);
const solid = (pts, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.globalAlpha = 1; };

function dot(x, y, c, a = 1, r = 11) {
  if (a <= .01) return;
  g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1;
  circle(x, y, r * 2, { c, a: a * .8, w: 2.5, s: 4 });
}
const cross = (x, y, a, p = 1, z = 34) => {
  seg(x - z, y - z, x + z, y + z, { c: ROD, w: 7, a, p: cl(p * 2), s: 2, r: 3 });
  seg(x + z, y - z, x - z, y + z, { c: ROD, w: 7, a, p: cl(p * 2 - 1), s: 5, r: 3 });
};

// Papirkorn: visker bort litt av all strek, som når stiften hopper over fibrene
let grainPat;
function grain() {
  if (!grainPat) {
    const S = 256, k = document.createElement("canvas"); k.width = k.height = S;
    const q = k.getContext("2d"), d = q.createImageData(S, S);
    for (let i = 0; i < S * S; i++) { const v = hash(i * 1.37) * .7 + hash((i >> 1) * 2.1) * .3; d.data[i * 4 + 3] = v > .62 ? (v - .62) * 330 : 0; }
    q.putImageData(d, 0, 0); grainPat = g.createPattern(k, "repeat");
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out"; g.fillStyle = grainPat;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
}

// ——— figurer ———
function local(x, y, k, a, rot, fn) {
  if (a <= .01) return;
  const old = g.globalAlpha; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); fn(a); g.restore(); g.globalAlpha = old;
}
function sat(x, y, c, { a = 1, k = 1, rot = -.25, n = "" } = {}) {
  local(x, y, k, a, rot, a => {
    for (const s of [-1, 1]) {
      const P = [[s * 24, -15], [s * 82, -15], [s * 82, 15], [s * 24, 15], [s * 24, -15]];
      solid(P, "#fbf8f0", a); poly(P, c, a * .8); line(P, { w: 2.6, a, s: 3 + s, r: 1 });
      for (const q of [43, 62]) seg(s * q, -15, s * q, 15, { w: 1.6, a, r: .8 });
      seg(s * 24, 0, s * 82, 0, { w: 1.4, a, r: .8 });
    }
    const B = [[-20, -24], [20, -24], [20, 24], [-20, 24], [-20, -24]];
    solid(B, "#fbf8f0", a); poly(B, c, a * .45); line(B, { w: 3.2, a, r: 1.2 });
    line([[-10, 24], [-15, 37], [15, 37], [10, 24]], { w: 2.4, a, r: .8 });
  });
  if (n) text(n, x + 2, y + 1, { z: 32 * k, a, b: 700, halo: false });
}
function car(x, y, k, dist, { a = 1, c = "#e8b23a", ghost = false } = {}) {
  local(x, y, k, a, 0, a => {
    const B = [[-70, -16], [-72, -34], [-46, -39], [-26, -62], [24, -62], [44, -39], [68, -34], [71, -16], [-70, -16]];
    if (!ghost) { solid(B, "#fbf8f0", a); poly(B, c, a); }
    const o = { w: ghost ? 2.4 : 3.4, a, r: 1.4, c: ghost ? c : G };
    line(B, o); line([[-42, -39], [42, -39]], { ...o, w: 2 }); line([[-1, -61], [-1, -39]], { ...o, w: 2 });
    line([[-14, -62], [-14, -74]], o);
    for (const wx of [-40, 40]) {
      if (!ghost) { g.globalAlpha = a; g.fillStyle = "#fbf8f0"; g.beginPath(); g.arc(wx, -14, 15, 0, TAU); g.fill(); g.globalAlpha = 1; }
      circle(wx, -14, 14, { ...o, r: 1 });
      for (let i = 0; i < 3; i++) { const t = dist / 14 + i * TAU / 3; seg(wx, -14, wx + Math.cos(t) * 10, -14 + Math.sin(t) * 10, { ...o, w: 1.8, r: .4 }); }
    }
  });
}
function carTop(x, y, k, { a = 1, c = "#e8b23a", ghost = false } = {}) {
  local(x, y, k, a, 0, a => {
    const B = [[-58, -22], [-50, -27], [50, -27], [60, -18], [60, 18], [50, 27], [-50, 27], [-58, 22], [-58, -22]];
    if (!ghost) { solid(B, "#fbf8f0", a); poly(B, c, a); }
    const o = { w: ghost ? 2.6 : 3.2, a, r: 1.2, c: ghost ? c : G };
    line(B, o); line([[22, -21], [34, -18], [34, 18], [22, 21], [22, -21]], o); line([[-34, -20], [-40, -17], [-40, 17], [-34, 20], [-34, -20]], { ...o, w: 2 });
  });
}
function dish(x, y, rot, k, a, c = G) {
  local(x, y, k, a, rot, a => {
    line([[-12, 0], [0, -20], [12, 0]], { w: 2.6, a, c, r: .8 });
    arc(0, -40, 22, .3, Math.PI - .3, { w: 3, a, c }); seg(0, -19, 0, -42, { w: 2, a, c, r: .5 });
  });
}
function clock(x, y, r, turn, { a = 1, c = G, p = 1 } = {}) {
  if (a <= .01) return;
  g.globalAlpha = a; g.fillStyle = "#fbf8f0"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1;
  disc(x, y, r, c, a * .22); circle(x, y, r, { c, a, p, w: 4 });
  for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; seg(x + Math.cos(t) * r * .84, y + Math.sin(t) * r * .84, x + Math.cos(t) * r * .93, y + Math.sin(t) * r * .93, { a, w: 2.4, r: .5 }); }
  const h = turn * TAU - TAU / 4; seg(x, y, x + Math.cos(h) * r * .74, y + Math.sin(h) * r * .74, { a, w: 4, c, r: 1 });
  g.globalAlpha = a; g.fillStyle = G; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.globalAlpha = 1;
}
