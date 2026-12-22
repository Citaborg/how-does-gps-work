// Filmen. Alt er en ren funksjon av tiden T, så man kan spole fritt og alltid få samme bilde.
const KAP = [
  ["start", "På vei", 10], ["en", "Én satellitt", 34], ["to", "To satellitter", 30], ["tre", "Tre, og en klokke som går feil", 46], ["fire", "Fire satellitter", 24],
  ["rom1", "Ut i rommet: én kule", 22], ["rom2", "To kuler møtes", 24], ["rom3", "Tre kuler, to punkter", 28], ["rom4", "Den fjerde kula", 40],
  ["fart", "Farten: Doppler", 52], ["bane", "Satellittens egen posisjon", 50], ["klokke", "Klokkene og Einstein", 34],
  ["ekko", "Ekko mellom husene", 56], ["forhold", "Signalforhold", 38], ["jam", "Jamming", 48], ["slutt", "Hjemme", 20],
].reduce((l, [id, navn, d]) => { const p = l[l.length - 1]; l.push({ id, navn, d, t0: p ? p.t0 + p.d : 0 }); return l; }, []);
const S0 = Object.fromEntries(KAP.map(k => [k.id, k.t0]));
const VARIGHET = KAP.reduce((s, k) => s + k.d, 0);

// Nøkkelverdier med monoton, myk interpolasjon (ingen hopp, ingen oversving)
function track(keys) {
  const t = keys.map(k => S0[k[0]] + k[1]), v = keys.map(k => k[2]), n = t.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (t[i + 1] - t[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return T => {
    if (T <= t[0]) return v[0]; if (T >= t[n - 1]) return v[n - 1];
    let i = 0; while (T > t[i + 1]) i++;
    const h = t[i + 1] - t[i], x = (T - t[i]) / h, a = x * x * x, b = x * x;
    return (2 * a - 3 * b + 1) * v[i] + (a - 2 * b + x) * h * m[i] + (3 * b - 2 * a) * v[i + 1] + (a - b) * h * m[i + 1];
  };
}
const logTrack = keys => { const f = track(keys.map(([c, t, v]) => [c, t, Math.log(v)])); return T => Math.exp(f(T)); };

const CITY = 3000, JAM = 5100;
const carX = track([["start", 0, -1050], ["start", 10, -600], ["en", 13, -260], ["to", 3, -260], ["to", 12, -60], ["fire", 9, -60], ["fire", 15, 0], ["fart", 1, 0], ["fart", 3, 110],
  ["fart", 11.6, 830], ["fart", 12, 848], ["fart", 43, 848], ["fart", 43.4, 866], ["bane", 0, 1500], ["bane", 6, 1700], ["ekko", 0, 2350], ["ekko", 11, 2800], ["ekko", 19, 3000], ["ekko", 44, 3000], ["ekko", 52, 3420], ["forhold", 0, 3560],
  ["forhold", 8, 4000], ["forhold", 32, 4000], ["jam", 7, 4400], ["jam", 18, 4400], ["jam", 27, 4985], ["jam", 36, 4985], ["jam", 48, 5750], ["slutt", 9, 6200]]);
const camX = track([["start", 0, -500], ["en", 20, -300], ["en", 25, -330], ["to", 3, -330], ["to", 9, -30], ["tre", 14, -30], ["tre", 19, -60], ["tre", 38, -60], ["tre", 43, 0], ["rom4", 0, 0], ["rom4", 30, 150], ["fart", 1, 150], ["fart", 3, 260],
  ["fart", 11.6, 980], ["fart", 12, 998], ["fart", 43, 998], ["fart", 43.4, 1016], ["bane", 0, 1650], ["bane", 6, 1850], ["ekko", 0, 2500], ["ekko", 10, 3000], ["ekko", 45, 3000], ["forhold", 0, 3650], ["forhold", 8, 4000], ["forhold", 32, 4000],
  ["jam", 6, 4700], ["jam", 18, 4700], ["jam", 27, 5000], ["jam", 36, 5000], ["jam", 48, 5700], ["slutt", 9, 6100]]);
const camY = track([["start", 0, -230], ["en", 20, -230], ["en", 25, -545], ["to", 3, -545], ["to", 9, -560], ["tre", 14, -560], ["tre", 19, -150], ["tre", 38, -150], ["tre", 43, -560], ["rom4", 0, -560], ["rom4", 30, -230],
  ["fart", 48, -230], ["bane", 3, -900], ["ekko", 0, -700], ["ekko", 4, -30], ["ekko", 20, -30], ["ekko", 23.5, 75], ["ekko", 33.5, 75], ["ekko", 36.5, -30], ["ekko", 56, -30], ["forhold", 7, -430], ["forhold", 32, -430], ["jam", 5, -490], ["slutt", 10, -490], ["slutt", 20, -430]]);
const camZ = logTrack([["start", 0, 1], ["en", 20, 1], ["en", 25, .7], ["to", 3, .7], ["to", 9, .6], ["tre", 14, .6], ["tre", 19, 2.6], ["tre", 38, 2.6], ["tre", 43, .6], ["rom4", 0, .6], ["rom4", 30, 1],
  ["ekko", 0, 1], ["ekko", 7, .9], ["ekko", 20, .9], ["ekko", 23.5, .62], ["ekko", 33.5, .62], ["ekko", 36.5, .9], ["ekko", 56, .9], ["forhold", 7, .74], ["forhold", 32, .74], ["jam", 5, .62], ["slutt", 10, .62], ["slutt", 20, .7]]);

let cam, cx; // kamera og bilens x i sideverdenen
const W = (x, y) => [700 + (x - cam.x) * cam.z, 600 + (y - cam.y) * cam.z];
const AY = -74; // antennens høyde over veien
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const P2 = p => W(p[0], p[1]);
const lin = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

function isect(a, ra, b, rb) {
  const d = dist(a, b), u = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - u * u));
  const ex = (b[0] - a[0]) / d, ey = (b[1] - a[1]) / d, x = a[0] + ex * u, y = a[1] + ey * u;
  return [[x - ey * h, y + ex * h], [x + ey * h, y - ex * h]];
}
const near = (ps, q) => dist(ps[0], q) < dist(ps[1], q) ? ps[0] : ps[1];

// ——— landskap ———
const hill = x => -70 - 45 * Math.sin(x * .0041) - 26 * Math.sin(x * .0113 + 1);
function landskap(a, p = 1) {
  if (a <= .01) return;
  const z = cam.z, x0 = cam.x - 720 / z, x1 = cam.x + 1240 / z, [, gy] = W(0, 0);
  if (gy < 1200) {
    const px = cam.x * .45, pts = [], st = 30 / z;
    for (let x = Math.floor(x0 / st) * st; x < x1 + st; x += st) pts.push([W(x, 0)[0], W(0, hill(x - px))[1]]);
    line(pts, { c: GL, w: 2.4, a: a * .8, p, s: 11 });
    for (let i = Math.floor((x0 - px) / 46); i < (x1 - px) / 46; i++) {
      if ((i * 46 - (x0 - px)) / (x1 - x0) > p) break;
      const x = i * 46, y = hill(x) + 14 + hash(i) * 20; if (y > -12) continue;
      const [X, Y] = W(x + px, y); seg(X, Y, X - 13 * z, Y + 17 * z, { c: GL, w: 1.8, a: a * .5, s: i, r: .8 });
    }
    for (let i = Math.floor(x0 / 210) - 1; i < x1 / 210 + 1; i++) {
      const x = i * 210 + hash(i + 3) * 120; if (hash(i + 17) < .38 || (x - x0) / (x1 - x0) > p || Math.abs(x - 6420) < 170 || Math.abs(x - JAM) < 100 || Math.abs(x - 3938) < 120) continue;
      tre(x, .7 + hash(i + 8) * .5, a, i);
    }
    seg(-20, gy, mix(-20, 1960, p), gy, { w: 4, a, s: 21 }); seg(-20, gy + 13, mix(-20, 1960, p), gy + 13, { w: 1.8, a: a * .5, s: 22 });
  }
}
function tre(x, k, a, i = 0) {
  const [X, Y] = W(x, -4), z = cam.z * k;
  seg(X, Y, X + 2 * z, Y - 50 * z, { w: 3, a: a * .85, s: i });
  const pts = []; for (let j = 0; j <= 22; j++) { const t = j / 22 * TAU, r = (36 + 6 * Math.sin(j * 2.4 + i)) * z; pts.push([X + Math.cos(t) * r, Y - 82 * z + Math.sin(t) * r * 1.15]); }
  poly(pts, "#6da356", a * .75); line(pts, { w: 2.2, a: a * .75, s: i });
}
const tegnBil = (T, a = 1, o) => { const [X, Y] = W(cx, 0); car(X, Y, cam.z, cx, { a, ...o }); };

function ring2(s, r, c, a, { f = .62, w = 4.5, p = 1 } = {}) { const [X, Y] = P2(s); disc(X, Y, r * cam.z, c, a * f); circle(X, Y, r * cam.z, { c, w, a, p }); }
function satW(s, n, a, enter = 1) { const [X, Y] = P2(s); sat(X, Y - (1 - enter) * 260, FARGE[n], { a: a * enter, k: mix(.8, 1, cl(cam.z)), n }); }

// Pytagoras-trekant fra satellitt til antenne
function trekant(s, q, c, a, p, lab) {
  if (a <= .01 || p <= 0) return;
  const A = P2(s), Q = P2(q), H = [A[0], Q[1]], m = Math.sign(Q[0] - A[0]) || 1;
  poly([A, H, Q], c, a * .35 * ss(.8, 1, p));
  line([A, Q], { w: 5, c, a, p: cl(p * 2.5) }); line([A, H, Q], { w: 3, a: a * .85, p: cl(p * 2 - .8), s: 6 });
  const k = ss(.75, 1, p) * a; line([[H[0] + m * 20, H[1]], [H[0] + m * 20, H[1] - 20], [H[0], H[1] - 20]], { w: 2.2, a: k, r: .8 });
  if (lab) {
    const M = lin(A, Q, .45); text(lab[0], M[0] + m * 34, M[1] - 24, { c, z: 40, a: k });
    if (lab[1]) text(lab[1], H[0] - m * 28, (H[1] + A[1]) / 2 + 30, { z: 38, a: k });
    if (lab[2]) text(lab[2], (H[0] + Q[0]) / 2, H[1] + 34, { z: 38, a: k });
  }
}

// ——— 2D: én til fire satellitter ———
const S2 = { A: [-520, -582], B: [500, -612], C: [90, -800], D: [820, -330] };
function flat(T) {
  const en = T - S0.en, to = T - S0.to, tr = T - S0.tre, fi = T - S0.fire, r1 = T - S0.rom1;
  if (en < 0 || r1 > 3) return;
  const q = [cx, AY], ut = 1 - ss(21, 24, fi), utA = 1 - ss(1, 2.6, r1);
  const b = -72 * ss(15, 20, tr) * (1 - ss(31, 37, tr));
  const zoomIn = win(tr, 15, 18, 38, 42);
  const D = { A: [ss(1, 4, en), ss(5, 11.5, en), utA], B: [ss(4, 6.5, to), ss(6.5, 12, to), ut], C: [ss(1, 3, tr), ss(3, 8, tr), ut], D: [ss(1.5, 3.5, fi), ss(3.5, 8, fi), ut] };
  const R = n => dist(S2[n], q) + b;
  for (const n in D) { const [i, v, u] = D[n]; if (v > 0) ring2(S2[n], (R(n)) * v, FARGE[n], u, { f: mix(.62, .4, Math.max(zoomIn, ss(3, 8, fi) * .6)) }); }

  // tidsstempelet følger fronten ned til bilen
  const note = win(en, 5, 6, 12.5, 14);
  if (note) { const [X, Y] = P2(lin(S2.A, q, ss(5, 11.5, en))); text("sendt 12:00:00,000", X + 36, Y - 30, { c: FARGE.A, z: 38, a: note, al: "left" }); }
  if (en > 11.5) { const [X, Y] = P2(q); text("mottatt 0,07 s senere", X + 50, Y - 30, { z: 38, a: win(en, 12.5, 13.5, 16, 17), al: "left" }); }

  trekant(S2.A, q, FARGE.A, 1 - ss(21.5, 23, en), ss(14.5, 19, en), ["r", "høyde", "avstand bortover"]);

  // gjenferd rundt hele sirkelen
  const gh = win(en, 25, 27, 32.5, 34);
  if (gh) for (let i = 0; i < 7; i++) { const t = 1.1 + i * TAU / 7 + (en - 25) * .09, r = R("A"), [X, Y] = W(S2.A[0] + Math.cos(t) * r, S2.A[1] + Math.sin(t) * r + 40); if (Math.abs(((t - 1.1) % TAU)) > .3) { car(X, Y, .5, 0, { a: gh * .8, ghost: true, c: FARGE.A }); text("?", X, Y - 58, { c: FARGE.A, z: 40, a: gh }); } }

  // to skjæringspunkter
  const two = ss(11.5, 13, to) * (1 - ss(1, 4, tr));
  if (two) {
    const [i1, i2] = isect(S2.A, R("A"), S2.B, R("B")), nn = near([i1, i2], q), m = nn === i1 ? i2 : i1;
    const [mx, my] = P2(m), [nx, ny] = P2(nn);
    dot(nx, ny, "#6b2f63", two); dot(mx, my, "#6b2f63", two);
    cross(mx, my, two, ss(21, 23, to)); text("langt ute i rommet", mx + 56, my - 6, { c: ROD, z: 40, a: two * ss(22, 23.5, to), al: "left" });
    const tp = ss(13.5, 18, to), ta = 1 - ss(27, 29.5, to);
    trekant(S2.A, q, FARGE.A, ta, tp, ["r₁"]); trekant(S2.B, q, FARGE.B, ta, tp, ["r₂"]);
  }
  // tre møtes, og feiltrekanten
  const v = ["A", "B", "C"], prs = [["A", "B"], ["B", "C"], ["A", "C"]].map(([m, n]) => near(isect(S2[m], R(m), S2[n], R(n)), q));
  const cor = prs.map(P2);
  const feil = ss(17, 20, tr) * (1 - ss(36.5, 38, tr));
  if (feil) {
    poly(cor, ROD, feil * 1.3); line([...cor, cor[0]], { c: ROD, w: 5, a: feil, s: 9 }); cor.forEach(p => dot(...p, ROD, feil, 7));
    text("feiltrekanten", cor[0][0] + 40, cor[0][1] - 40, { c: ROD, z: 54, a: feil * ss(20, 21.5, tr) * (1 - ss(31, 33, tr)), al: "left" });
    const k = win(tr, 18, 20, 37, 38.5); clock(260, 300, 84, .02 + b * .0022, { a: k, c: ROD });
    text("bilens klokke", 260, 412, { a: k, z: 38 });
    text(b < -4 ? `${Math.round(-b / 72 * 100) / 100 + ""} µs feil`.replace(".", ",") : "stilt!", 260, 452, { a: k, z: 38, c: b < -4 ? ROD : FARGE.C });
  }
  const meet = win(tr, 8, 9, 14, 15.5) + ss(37, 38, tr) * (1 - ss(19, 22, fi));
  if (meet > .01) dot(...P2(q), ROD, meet, 9);
  // alle fire trekanter samtidig
  const fp = ss(11, 16, fi), fa = 1 - ss(20, 22, fi);
  ["A", "B", "C", "D"].forEach((n, i) => trekant(S2[n], q, FARGE[n], fa, cl(fp * 1.4 - i * .13), ["r" + "₁₂₃₄"[i]]));
  for (const n in D) satW(S2[n], n, n === "A" ? utA : D[n][2], D[n][0]);
}

// ——— 3D ———
const RE = 213, KM = 6371 / RE, E3 = [0, RE, 0], A3 = [-520, -508, 0];
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]);
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.sqrt(dot3(a, a)), nrm = a => a.map(v => v / len(a));
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// riktig målestokk: banen er 4,17 jordradier, satellitten står i en gitt himmelretning over bilen
const satPos = (az, el) => { const c = Math.cos(el), s = Math.sin(el), d = RE * (Math.sqrt(4.169 ** 2 - c * c) - s); return [d * c * Math.cos(az), -d * s, d * c * Math.sin(az)]; };
const S3 = { A: A3, B: satPos(.35, .72), C: satPos(-1.75, .62), D: satPos(1.75, .95) }, R3 = {}; for (const n in S3) R3[n] = len(S3[n]);
function tri3(a, ra, b, rb, c, rc) {
  const ex = nrm(sub(b, a)), i = dot3(ex, sub(c, a)), ey = nrm(sub(sub(c, a), ex.map(v => v * i))), ez = crs(ex, ey), d = len(sub(b, a)), j = dot3(ey, sub(c, a));
  const x = (ra * ra - rb * rb + d * d) / 2 / d, y = (ra * ra - rc * rc + i * i + j * j - 2 * i * x) / 2 / j, z = Math.sqrt(Math.max(0, ra * ra - x * x - y * y));
  const m = add(add(a, ex, x), ey, y); return [add(m, ez, z), add(m, ez, -z)];
}
const Q3 = tri3(S3.A, R3.A, S3.B, R3.B, S3.C, R3.C).sort((a, b) => len(b) - len(a))[0];
const Q3KM = Math.round((len(sub(Q3, E3)) * KM - 6371) / 1000) * 1000;
const c3 = {
  x: track([["rom1", 1, 0], ["rom1", 7, -500], ["rom2", 1, -430], ["rom2", 8, 0], ["rom4", 7, 0]]),
  y: track([["rom1", 1, -486], ["rom1", 7, -440], ["rom2", 1, -440], ["rom2", 8, -430], ["rom3", 8, -430], ["rom4", 7, -430], ["rom4", 14, 0]]),
  z: logTrack([["rom1", 1, .6], ["rom1", 7, .56], ["rom2", 1, .55], ["rom2", 8, .4], ["rom3", 8, .4], ["rom4", 7, .4], ["rom4", 16, 4.6], ["rom4", 33, 4.6], ["rom4", 40, 11]]),
  yaw: track([["rom1", 1, 0], ["rom1", 22, -.75], ["rom2", 24, -.5], ["rom3", 28, -.3], ["rom4", 16, .1], ["rom4", 40, 0]]),
  pitch: track([["rom1", 1, 0], ["rom1", 9, .32], ["rom2", 24, .34], ["rom3", 9, .5], ["rom4", 7, .5], ["rom4", 16, .95], ["rom4", 32, .95], ["rom4", 38, 0]]),
  D: logTrack([["rom1", 1, 40000], ["rom1", 9, 3600], ["rom4", 7, 3600], ["rom4", 16, 5000]]),
  sx: track([["rom4", 32, 700], ["rom4", 38, 550]]), sy: track([["rom4", 7, 560], ["rom4", 16, 560], ["rom4", 32, 560], ["rom4", 38, 756]]),
};
let k3;
const view = p => { const [x, y, z] = [p[0] - k3.x, p[1] - k3.y, p[2] - k3.zt], a = x * k3.cy + z * k3.s, b = -x * k3.s + z * k3.cy; return [a, y * k3.cp + b * k3.sp, -y * k3.sp + b * k3.cp]; };
const pr3 = p => { const v = view(p), f = k3.D / (k3.D - v[2]) * k3.z; return [k3.sx + v[0] * f, k3.sy + v[1] * f, v[2]]; };
const seg3 = (a, b, o) => { const p = pr3(a), q = pr3(b); seg(p[0], p[1], q[0], q[1], o); };

function rom(T) {
  const r1 = T - S0.rom1, r2 = T - S0.rom2, r3 = T - S0.rom3, r4 = T - S0.rom4;
  if (r1 < 0 || r4 > 40) { Kuler.hide(); return; }
  k3 = {}; for (const n in c3) k3[n] = c3[n](T);
  k3.sy = mix(600, k3.sy, ss(1, 7, r1)); k3.zt = 0;
  k3.cy = Math.cos(k3.yaw); k3.s = Math.sin(k3.yaw); k3.cp = Math.cos(k3.pitch); k3.sp = Math.sin(k3.pitch);
  const b = -15 * ss(4, 8, r4) * (1 - ss(25, 32, r4)), zoom = ss(9, 15, r4);
  const inn = { A: 1, B: ss(.5, 8, r2), C: ss(.5, 8, r3), D: ss(.5, 7, r4) }, far = { A: [0, 0, 0], B: [1500, -260, 300], C: [500, -900, -1500], D: [-700, -1500, 900] };
  const pos = {}, al = {}; for (const n in S3) { pos[n] = add(S3[n], far[n], 1 - inn[n]); al[n] = ss(0, .3, inn[n]); }
  const jord = ss(12, 15, r3), fade = ss(0, 1.8, r1) * (1 - ss(35.5, 39, r4));
  const ks = ["A", "B", "C", "D"], shell = mix(1, .34, zoom);
  if (Kuler.ok) Kuler.draw([...ks.map(n => ({ v: view(pos[n]), r: R3[n] + b, c: FARGE[n], a: al[n] * mix(shell, shell * .8, inn.D) })), { v: view(E3), r: RE, c: "#88aa77", a: jord }], k3, fade, k3);
  else ks.forEach(n => { const p = pr3(pos[n]); disc(p[0], p[1], R3[n] * k3.z, FARGE[n], fade * al[n] * .6); });

  const P = [0, 0, 0], p = pr3(P);
  // 1: Pytagoras i tre retninger
  const py = ss(8, 14, r1), pa = 1 - ss(19, 21.5, r1);
  if (py && pa) {
    const u = nrm([.7, .42, .58]).map(v => v * R3.A), a = S3.A, b1 = add(a, [u[0], 0, 0]), b2 = add(b1, [0, 0, u[2]]), e = add(a, u);
    seg3(a, b1, { w: 3.4, a: pa, p: cl(py * 4) }); seg3(b1, b2, { w: 3.4, a: pa, p: cl(py * 4 - 1), s: 3 }); seg3(b2, e, { w: 3.4, a: pa, p: cl(py * 4 - 2), s: 5 }); seg3(a, e, { w: 6, c: FARGE.A, a: pa, p: cl(py * 4 - 3) });
    seg3(a, b2, { w: 1.8, c: GL, a: pa * ss(.6, .8, py) });
    const M = (v, w, s, dx, dy, c, k) => { const m = pr3(lin3(v, w, .5)); text(s, m[0] + dx, m[1] + dy, { a: pa * ss(k, k + .15, py), z: 42, c }); };
    M(a, b1, "x", 0, -26, G, .15); M(b1, b2, "z", 28, 0, G, .4); M(b2, e, "y", 26, 0, G, .65); M(a, e, "r", -22, 26, FARGE.A, .85);
    const q = pr3(e); dot(q[0], q[1], FARGE.A, pa * ss(.9, 1, py), 9);
  }
  // 2: skjæringssirkelen og trekanten som gir radien
  const d = sub(S3.B, S3.A), L = len(d), u = nrm(d), aa = (R3.A ** 2 - R3.B ** 2 + L * L) / 2 / L, hh = Math.sqrt(R3.A ** 2 - aa * aa), M3 = add(S3.A, u, aa);
  const e1 = nrm(crs(u, [0, 0, 1])), e2 = crs(u, e1), on = t => add(add(M3, e1, Math.cos(t) * hh), e2, Math.sin(t) * hh);
  const rp = ss(10, 14, r2), ra = 1 - ss(21, 23.5, r2);
  if (rp && ra) {
    const e = on(3.5 + (r2 - 10) * .13), A = pr3(S3.A), B = pr3(S3.B), m = pr3(M3), q = pr3(e);
    poly([A, m, q].map(v => v.slice(0, 2)), FARGE.A, ra * .5 * ss(.8, 1, rp)); poly([B, m, q].map(v => v.slice(0, 2)), FARGE.B, ra * .5 * ss(.8, 1, rp));
    seg3(S3.A, S3.B, { w: 3, a: ra, p: cl(rp * 2) }); seg3(S3.A, e, { w: 5.5, c: FARGE.A, a: ra, p: cl(rp * 3 - 1) }); seg3(S3.B, e, { w: 5.5, c: FARGE.B, a: ra, p: cl(rp * 3 - 1) }); seg3(M3, e, { w: 5, c: "#6b2f63", a: ra, p: cl(rp * 3 - 2) });
    const k = ra * ss(.85, 1, rp), t = (a, b, s, c, dx, dy) => text(s, (a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy, { a: k, c, z: 42 });
    t(A, q, "r₁", FARGE.A, -26, 14); t(B, q, "r₂", FARGE.B, 28, 14); t(m, q, "h", "#6b2f63", 24, 0); dot(q[0], q[1], "#6b2f63", k, 9);
  }
  // 3: to punkter, ett forkastes
  const pt = ss(7.5, 9, r3), pq = pt * (1 - ss(6, 9, r4));
  if (pq) {
    const q = pr3(Q3); dot(q[0], q[1], "#4a2a4a", pq); if (r3 < 12) text("?", q[0] + 44, q[1] - 14, { z: 60, a: pt * (1 - ss(11, 12, r3)) });
    cross(q[0], q[1], pq, ss(18, 20, r3)); text(`${Q3KM.toLocaleString("nb-NO")} km over bakken`, q[0] + 52, q[1] - 8, { c: ROD, z: 42, al: "left", a: pq * ss(19.5, 21, r3) });
    dot(p[0], p[1], "#4a2a4a", pq); text("?", p[0] + 44, p[1] - 14, { z: 60, a: pt * (1 - ss(11, 12, r3)) });
    text("her!", p[0] + 48, p[1] - 30, { z: 48, a: pq * ss(21, 22.5, r3) });
  }
  // 4: feiltrekanten på jordoverflaten
  if (r4 > 8 && r4 < 36) {
    const pt = [["A", "B"], ["B", "C"], ["A", "C"]].map(([m, n]) => tri3(E3, RE, S3[m], R3[m] + b, S3[n], R3[n] + b).sort((a, b) => len(a) - len(b))[0]).map(v => pr3(v).slice(0, 2));
    const k = ss(15, 17, r4) * (1 - ss(31.5, 33, r4));
    poly(pt, ROD, k * 1.2); line([...pt, pt[0]], { c: ROD, w: 4.5, a: k }); pt.forEach(v => dot(...v, ROD, k, 6));
    const lo = pt.reduce((a, b) => a[1] > b[1] ? a : b); text("feiltrekanten", lo[0] + 20, lo[1] + 46, { c: ROD, z: 50, a: k * ss(17, 19, r4) * (1 - ss(26, 28, r4)) });
    const kk = win(r4, 16, 18, 33, 35); clock(210, 260, 76, .02 + b * .011, { a: kk, c: ROD }); text("bilens klokke", 210, 362, { a: kk });
  }
  for (const n of ks) { const q = pr3(pos[n]); sat(q[0], q[1], FARGE[n], { a: al[n] * fade * (1 - ss(8, 11, r4)), k: .72, n, rot: -.2 }); }
  const bil = ss(31.5, 33.5, r4), bk = mix(.42, 1, ss(33, 38.5, r4));
  if (bil) car(p[0], p[1] - AY * bk, bk, 0, { a: bil });
}
const lin3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

// ——— fart ———
function fart(T) {
  const t = T - S0.fart; if (t < 0 || t > 53) return;
  const q = W(cx, AY), ut = 1 - ss(42, 44, t);
  const sats = [["A", 560, -500, ss(1, 3.5, t)], ["B", -420, -520, ss(21.5, 23.5, t)], ["C", 90, -600, ss(22.5, 24.5, t)]];
  const siste = 1 - ss(47, 50, t);
  // bølgen langs siktlinjen
  const A = [q[0] + 560, q[1] - 500], L = Math.hypot(560, 500), wv = win(t, 3, 5, 12.5, 14.5) * siste;
  if (wv) {
    const o = [], tx = -560 / L, ty = 500 / L, L2 = L - 70;
    for (let s = 0; s <= L2 * ss(3, 6, t); s += 4) { const h = Math.sin((s - t * 60) / 40 * TAU) * 13; o.push([A[0] + tx * (s + 40) - ty * h, A[1] + ty * (s + 40) + tx * h]); }
    line(o, { c: FARGE.A, w: 3.4, a: wv, r: .5 });
    const st = (y, lam, s, c) => { const o = []; for (let x = 0; x <= 430; x += 4) o.push([150 + x, y + Math.sin((x - t * 45) / lam * TAU) * 20]); line(o, { c, w: 4, a: wv, r: .6, p: ss(4, 7, t) }); text(s, 150, y - 44, { al: "left", a: wv, c, z: 38 }); };
    st(230, 62, "sendt fra satellitten", G); st(360, 44, "hørt fra bilen (overdrevet)", FARGE.A);
  }
  const v = 300, tip = [q[0] + v, q[1]], fr = win(t, 13, 15, 41, 43);
  text("tiden står stille", q[0] - 60, q[1] + 118, { z: 36, a: win(t, 12.3, 13.5, 41, 42.5), c: GL });
  if (fr) {
    sats.forEach(([n, x, y], i) => {
      const l = Math.hypot(x, y), ux = x / l, uy = y / l, pj = v * ux, e = [q[0] + ux * pj, q[1] + uy * pj], c = FARGE[n];
      const p = i ? ss(24 + i, 28 + i, t) : ss(15.5, 20.5, t), a = fr, S = [q[0] + x, q[1] + y];
      if (p <= 0) return;
      seg(q[0], q[1], S[0], S[1], { c, w: 1.8, a: a * .6, p: cl(p * 3) });
      if (pj < 0) seg(q[0], q[1], e[0], e[1], { c, w: 1.8, a: a * .6 });
      const k = cl(p * 3 - 1), k2 = cl(p * 3 - 2);
      poly([q, e, tip], c, a * .5 * k2); seg(tip[0], tip[1], e[0], e[1], { w: 2.6, a, p: k, s: i + 3 });
      arrow(q[0], q[1], e[0], e[1], { c, w: 7, a, p: k2, h: 24 });
      if (Math.abs(pj) > 80) { const m = 18, w1 = [e[0] - ux * m * Math.sign(pj), e[1] - uy * m * Math.sign(pj)], nx = (tip[0] - e[0]), ny = (tip[1] - e[1]), nl = Math.hypot(nx, ny), w2 = [w1[0] + nx / nl * m, w1[1] + ny / nl * m]; line([w1, w2, [e[0] + nx / nl * m, e[1] + ny / nl * m]], { w: 2, a: a * k2, r: .6 }); }
      // linjen hver satellitt gir: spissen ligger et sted her
      const ln = ss(31 + i, 34 + i, t) * (1 - ss(40.5, 42, t)), nx = -uy, ny = ux; if (ln) seg(tip[0] - nx * 330 * ln, tip[1] - ny * 330 * ln, tip[0] + nx * 330 * ln, tip[1] + ny * 330 * ln, { c, w: 6, a: a * .9 });
      if (!i) {
        const one = a * k2 * (1 - ss(23.5, 25, t)); arc(q[0], q[1], 82, Math.atan2(uy, ux), 0, { w: 2.6, a: one }); text("θ", q[0] + 106, q[1] - 38, { a: one, z: 40 });
        text("v · cos θ", q[0] + ux * pj * .55 - 92, q[1] + uy * pj * .55 - 22, { c, a: one, z: 46 });
        text(`${Math.round(25 * ux)} m/s mot satellitten = ${Math.round(25 * ux / .1903)} Hz høyere tone`, q[0] - 380, 200, { c, a: one * ss(20, 21.5, t), z: 42, al: "left" });
      }
    });
    arrow(q[0], q[1], tip[0], tip[1], { w: 8, a: fr, p: ss(13, 15.5, t), h: 28 }); text("v", tip[0] + 30, tip[1] + 6, { z: 52, a: fr * ss(15, 16, t) });
    const f = win(t, 35.5, 37, 41, 42.5); dot(tip[0], tip[1], ROD, f, 12);
  }
  text("90 km/t", W(cx, 0)[0], W(0, 0)[1] - 104, { z: 44, a: win(t, 43, 45, 49, 51) });
  for (const [n, x, y, a] of sats) sat(q[0] + x, q[1] + y - (1 - a) * 200, FARGE[n], { a: a * siste, n });
}

// ——— banen ———
const oz = logTrack([["bane", 0, .8], ["bane", 4, 1], ["bane", 21, 1], ["bane", 25, 2], ["bane", 38, 2], ["bane", 43, 1]]);
const ophi = track([["bane", 0, -3.1], ["bane", 11, -1.75], ["bane", 24, -1.42], ["bane", 38, -1.3], ["bane", 50, -.8]]);
function bane(T) {
  const t = T - S0.bane; if (t < 1 || t > 51) return;
  const al = ss(1.5, 4, t) * (1 - ss(47.5, 50, t)), Re = 100, Ro = 417, phi = ophi(T), z = oz(T);
  const pol = (r, f) => [r * Math.cos(f), r * Math.sin(f)], f0 = ophi(S0.bane + 30), k = Math.max(0, z - 1), foc = [pol(Ro * .8, f0)[0] * k, pol(Ro * .8, f0)[1] * k];
  const O = p => [690 + (p[0] - foc[0]) * z, 505 + (p[1] - foc[1]) * z];
  const dev = 36 * ss(17, 27, t), real = f => Ro + dev * ss(f0 - .95, f0 - .1, f), fix = ss(33, 37, t);
  const s = pol(real(phi), phi), Sx = O(s), C = O([0, 0]);
  // jorden
  g.globalAlpha = al; g.fillStyle = "#fbf8f0"; g.beginPath(); g.arc(...C, Re * z, 0, TAU); g.fill(); g.globalAlpha = 1;
  disc(...C, Re * z, "#5f9fc4", al * .8); circle(...C, Re * z, { a: al, w: 4, p: ss(2, 5, t) });
  for (const [f, r, w, h] of [[-2.2, 52, 34, 24], [-.5, 50, 30, 38], [1.3, 45, 40, 22], [2.8, 60, 18, 26]]) { const pts = []; for (let i = 0; i <= 16; i++) { const q = i / 16 * TAU, m = 1 + .22 * Math.sin(i * 2.1 + f * 5); const c = pol(r, f); pts.push(O([c[0] + Math.cos(q) * w * m, c[1] + Math.sin(q) * h * m])); } poly(pts, "#6da356", al); line(pts, { w: 2, a: al * .6 }); }
  // forventet bane
  const orb = (fn, a0, a1, o) => { const pts = []; for (let i = 0; i <= 90; i++) { const f = mix(a0, a1, i / 90); pts.push(O(pol(fn(f), f))); } line(pts, o); };
  orb(() => Ro, -3.6, -3.6 + TAU, { c: GL, w: 3, a: al * mix(1, .4, fix), p: ss(3, 9, t) });
  if (dev > 1) orb(real, f0 - 1, phi, { c: ROD, w: 4.5, a: al * (1 - ss(38, 41, t) * .7) });
  if (fix) orb(real, f0 - 1, f0 + 1.1, { c: FARGE.B, w: 5.5, a: al, p: fix, s: 8 });

  // fart og tyngde
  const fa = win(t, 6, 8, 11, 13) * al;
  if (fa) { const u = [Math.cos(phi), Math.sin(phi)]; arrow(...Sx, Sx[0] - u[1] * 150, Sx[1] + u[0] * 150, { w: 5, a: fa, c: FARGE.B }); arrow(...Sx, Sx[0] - u[0] * 130, Sx[1] - u[1] * 130, { w: 5, a: fa, c: ROD }); text("fart", Sx[0] - u[1] * 185, Sx[1] + u[0] * 180, { a: fa, c: FARGE.B, z: 42 }); text("tyngde", Sx[0] - u[0] * 160 + 60, Sx[1] - u[1] * 160, { a: fa, c: ROD, z: 42 });  }

  const hø = al * win(t, 7, 9, 11.5, 13); arrow(C[0] - Re * z, C[1], C[0] - (Ro - 4) * z, C[1], { a: hø, w: 3 }); text("20 200 km", C[0] - 260 * z, C[1] - 30, { a: hø, z: 42 });

  // stasjonene måler satellitten: samme sirkler, motsatt vei
  const st = [[-2.35, "A"], [-1.5, "B"], [-.72, "C"]], ma = al * win(t, 13, 15, 23, 26), da = al * ss(11, 13, t);
  st.forEach(([f, n], i) => {
    const b = pol(Re, f), B = O(b), d = dist(b, s), gr = ss(13 + i, 17 + i, t), c = FARGE[n];
    if (ma) { disc(...B, d * gr * z, c, ma * .42); circle(...B, d * gr * z, { c, a: ma, w: 4 }); }
    const seer = al * ss(14 + i, 18 + i, t) * (1 - ss(29, 31, t)); seg(...B, ...Sx, { c, w: 3.6, a: seer * .9, p: ss(14 + i, 17 + i, t) });
    dish(...B, f + TAU / 4, mix(.95, 1.25, k), da, c);
  });
  dot(...Sx, ROD, al * win(t, 19, 20, 23, 25), 8);
  // avviket
  const dv = al * win(t, 26, 28, 35, 37), pp = O(pol(Ro, phi));
  if (dv) { sat(...pp, GL, { a: dv * .45, k: .8 * 1.2 }); arrow(...pp, ...Sx, { c: ROD, w: 6, a: dv }); text("avvik", (pp[0] + Sx[0]) / 2 - 78, (pp[1] + Sx[1]) / 2 + 4, { c: ROD, z: 48, a: dv }); }
  const mk = al * win(t, 29.5, 31, 41, 43), B0 = O(pol(Re, -1.5));
  // nye banedata opp, og videre ned til bilen
  const up = win(t, 30, 31, 34, 35) * al, dn = win(t, 41, 42, 46, 47.5) * al, bf = -.95, cB = O(pol(Re, bf));
  const lapp = (p, a, rot) => local(...p, 1, a, rot, a => { const Q = [[-34, -23], [34, -23], [34, 23], [-34, 23], [-34, -23]]; solid(Q, "#fffdf6", a); line(Q, { w: 2.6, a, r: 1 }); for (const y of [-9, 1, 11]) seg(-22, y, 20 - Math.abs(y), y, { w: 2, a, c: FARGE.B, r: .8 }); });
  if (up) { seg(...B0, ...Sx, { c: FARGE.B, w: 5, a: up, p: ss(30, 31.5, t) }); const p = lin(B0, Sx, ss(30.8, 33.6, t)); lapp(p, up, -.1); text("nye banedata", p[0] + 52, p[1], { a: up, c: FARGE.B, z: 42, al: "left" }); }
  if (dn) { seg(...Sx, ...cB, { c: FARGE.B, w: 4, a: dn, p: ss(41, 42.5, t) }); lapp(lin(Sx, cB, ss(42, 45, t)), dn, .1); text("«her er jeg»", lin(Sx, cB, .5)[0] + 54, lin(Sx, cB, .5)[1], { a: dn, c: FARGE.B, z: 42, al: "left" }); }
  local(...cB, .3, al * ss(39, 41, t), bf + TAU / 4, a => car(0, 0, 1, 0, { a }));
  if (mk) text("kontrollstasjon", B0[0] - 70, B0[1] - 26, { a: mk * .9, z: 34, al: "right" });
  sat(...Sx, FARGE.B, { a: al, k: mix(.8, 1.15, k), rot: phi + TAU / 4 });
}

// ——— klokkene ———
function klokker(T) {
  const t = T - S0.klokke; if (t < -1 || t > 35) return;
  const al = ss(0, 2, t) * (1 - ss(32, 34, t)), dr = ss(3, 26, t);
  const X1 = 400, X2 = 980, Y = 225;
  clock(X1, Y, 110, .1 + t * .035 + dr * .16, { a: al, c: FARGE.B, p: ss(.5, 3, t) }); clock(X2, Y, 110, .1 + t * .035, { a: al, c: FARGE.D, p: ss(.5, 3, t) });
  sat(X1 - 190, Y - 40, FARGE.B, { a: al, k: .62 }); car(X2 + 200, Y + 40, .7, 0, { a: al });
  text("i banen", X1, Y + 142, { a: al, z: 40 }); text("på bakken", X2, Y + 142, { a: al, z: 40 });
  // lysklokke: skrå vei er lengre vei
  const a1 = al * ss(6, 8, t), bx = 170, by = 690, h = 170, w = 150;
  if (a1 > .01) {
    const p = ss(7, 13, t), z = []; for (let i = 0; i <= 3; i++) z.push([bx + i * w, by - (i % 2 ? h : 0)]);
    seg(bx - 40, by, bx + 3 * w + 40, by, { a: a1, w: 4 }); seg(bx - 40, by - h, bx + 3 * w + 40, by - h, { a: a1, w: 4 });
    poly([z[0], z[1], [z[1][0], by]], FARGE.B, a1 * .6 * ss(.4, .7, p)); seg(z[1][0], by, z[1][0], by - h, { a: a1 * ss(.3, .5, p), w: 2.6 });
    line(z, { c: ROD, w: 5.5, a: a1, p }); arrow(bx + 130, by + 40, bx + 330, by + 40, { a: a1, c: FARGE.B, w: 4, p });
    text("satellitten farer av sted", bx + 230, by + 76, { a: a1, z: 38, c: FARGE.B });
    text("−7 µs i døgnet", bx + 230, by - h - 46, { a: al * ss(12, 13.5, t), z: 52, c: ROD });
  }
  // tyngdebrønnen
  const a2 = al * ss(14, 16, t), wx = 1000, wy = 520;
  if (a2 > .01) {
    const f = x => wy + 210 / (1 + (x / 58) ** 2), p = ss(14.5, 18, t);
    for (let r = 0; r < 3; r++) { const o = []; for (let x = -290; x <= 290; x += 10) o.push([wx + x, f(x * (1 + r * .35)) + r * -16 + 0]); line(o, { a: a2 * (1 - r * .28), w: 3.4 - r * .7, c: r ? GL : G, p, s: r }); }
    disc(wx, f(0) - 32, 30, "#5f9fc4", a2 * 1.4); circle(wx, f(0) - 32, 30, { a: a2, w: 3 });
    sat(wx + 215, f(215) - 40, FARGE.B, { a: a2, k: .5 }); arrow(wx + 60, f(0) - 40, wx + 172, f(215) - 6, { a: a2 * ss(18, 19.5, t), c: FARGE.C, w: 4 });
    text("svakere tyngde, raskere tid", wx, by + 76, { a: a2, z: 38, c: FARGE.C });
    text("+46 µs i døgnet", wx - 20, by - h - 46, { a: al * ss(18.5, 20, t), z: 52, c: FARGE.C });
  }
  const s = al * ss(22, 24, t);
  text("samlet: 38 µs for fort hvert døgn", 690, 850, { a: s, z: 60, b: 700 }); seg(360, 890, 1020, 890, { a: s, c: ROD, w: 5, p: ss(23, 25, t) });
  text("× lysets hastighet = 11 km feil per døgn", 690, 930, { a: al * ss(25, 26.5, t), z: 48, c: ROD });
}

// ——— ekko, sett ovenfra ———
const K = [CITY - 300, -190, CITY - 130, -88], GX = [CITY - 420, CITY + 130], GY = 95;
const SE = { A: [CITY - 640, -400], B: [CITY + 640, -170], C: [CITY + 330, -470], D: [CITY + 540, 330] };
const hits = (a, b, r) => { let lo = 0, hi = 1; for (const i of [0, 1]) { const d = b[i] - a[i], u = (r[i] - a[i]) / d, v = (r[i + 2] - a[i]) / d; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); } return hi > lo ? lo : 0; };
function ekkoState(x) {
  const c = [x, 0], S = SE.A, m = [S[0], 2 * GY - S[1]], gx = mix(c[0], m[0], GY / m[1]), gp = [gx, GY], block = hits(S, c, K);
  return { m, gp, block, echo: gx > GX[0] && gx < GX[1] && !hits(S, gp, K) && !hits(gp, c, K), L: dist(m, c) };
}
const EKKO = { inn: 0, ut: 0, fri: 0 };
for (let x = 2500; x < 3700; x++) { const s = ekkoState(x); if (s.block && !EKKO.inn) EKKO.inn = x; if (EKKO.inn && !EKKO.ut && !(s.block && s.echo)) EKKO.ut = x; if (EKKO.inn && !EKKO.fri && !s.block) EKKO.fri = x; }

function by(T) {
  const t = T - S0.ekko, f = T - S0.forhold; if (t < 0 || f > 5) return;
  const u = ss(3, 7, t) * (1 - ss(0, 4, f)); if (u <= 0) return;
  const V = (x, y) => W(x, y * u), al = ss(0, .35, u), z = cam.z, q = [cx, 0], Q = V(...q);
  const wg = al * ss(8, 11, t) * (1 - ss(52, 54.5, t));
  const st = ekkoState(cx), inE = ss(EKKO.inn, EKKO.inn + 22, cx) * (1 - ss(EKKO.ut - 8, EKKO.ut + 14, cx)), frie = 1 - ss(EKKO.inn, EKKO.inn + 22, cx) + ss(EKKO.fri, EKKO.fri + 25, cx);
  const rA = dist(SE.A, q), rE = mix(rA, st.L, inE), rB = dist(SE.B, q), ute = win(t, 37, 39, 43.5, 45);
  const aA = wg * Math.min(1, inE + frie) * (1 - ute * .85);
  const cg = (s, r, c, a, f = .5) => { const [X, Y] = V(...s); disc(X, Y, r * z, c, a * f); circle(X, Y, r * z, { c, a, w: 4.5 }); };
  cg(SE.B, rB, FARGE.B, wg); cg(SE.A, rE, FARGE.A, aA);
  const cd = wg * win(t, 34.5, 37, 43.5, 45); if (cd) { cg(SE.C, dist(SE.C, q), FARGE.C, cd, .4); cg(SE.D, dist(SE.D, q), FARGE.D, cd, .4); }
  // vei
  const [, y1] = V(0, -72), [, y2] = V(0, 72);
  seg(-20, y1, 1960, y1, { a: al, w: 3.4, s: 2 }); seg(-20, y2, 1960, y2, { a: al, w: 3.4, s: 4 });
  for (let i = 0; i < 40; i++) { const [X, Y] = V(2100 + i * 70, 0); if (X > -50 && X < 1950) seg(X, Y + 40 * u, X + 32 * z, Y + 40 * u, { a: al * .35, w: 2.4, s: i }); }
  // hus
  const hus = (x1, y1, x2, y2, c, s) => {
    const p = [V(x1, y1), V(x2, y1), V(x2, y2), V(x1, y2)]; if (p[0][0] > 1950 || p[1][0] < -50) return;
    solid(p, "#f7f2e6", al * .55); poly(p, c, al * .8); line([...p, p[0]], { a: al, w: 3.4, s });
    for (let x = x1 + 24; x < x2 - 10; x += 34) seg(...V(x, y1 + 12), ...V(x - 14, y1 + 44), { a: al * .3, w: 2, s: x });
  };
  hus(CITY - 700, -230, CITY - 480, -100, "#c9b79a", 3); hus(...K, "#8f867b", 5); hus(CITY + 560, 130, CITY + 800, 290, "#c9b79a", 7); hus(CITY - 720, 120, CITY - 520, 300, "#c9b79a", 8); hus(CITY + 60, -330, CITY + 210, -210, "#c9b79a", 9);
  const gl = [V(GX[0], GY), V(GX[1], GY), V(GX[1], 300), V(GX[0], 300)];
  if (gl[1][0] > -50) {
    solid(gl, "#f7f2e6", al * .4); poly(gl, "#7ec0cf", al * .75); line([...gl, gl[0]], { a: al, w: 3 }); line([gl[0], gl[1]], { c: "#2f8ea3", w: 9, a: al });
    for (let x = GX[0] + 40; x < GX[1]; x += 55) seg(...V(x, GY), ...V(x, 300), { a: al * .22, w: 2, c: "#2f8ea3" });
    text("glassfasade", ...V(GX[0] + 100, 272), { a: al * u, z: 36, c: "#23707f" }); text("høyhus", ...V(CITY - 215, -214), { a: al * u, z: 36 });
  }
  // stråler
  const ra = wg * (1 - ute * .8), A = V(...SE.A), GP = V(...st.gp);
  seg(...V(...SE.B), ...Q, { c: FARGE.B, w: 3.4, a: wg * .8 });
  if (cd) { seg(...V(...SE.C), ...Q, { c: FARGE.C, w: 3.4, a: cd * .8 }); seg(...V(...SE.D), ...Q, { c: FARGE.D, w: 3.4, a: cd * .8 }); }
  if (st.block) { const h = V(...lin(SE.A, q, st.block)), bl = ra * (1 - .3 * ss(19, 22, t)); seg(...A, ...h, { c: FARGE.A, w: 3.4, a: bl * .7 }); cross(...h, bl, 1, 17); }
  else seg(...A, ...Q, { c: FARGE.A, w: 4, a: ra * frie });
  if (inE > .01) {
    line([A, GP, Q], { c: FARGE.A, w: 5.5, a: ra * inE });
    // like vinkler, og speilbildet som retter ut banen
    const an = ra * win(t, 19.5, 21, 34, 35.5), th = Math.atan2(GP[1] - A[1], A[0] - GP[0]);
    if (an) { seg(GP[0], GP[1], GP[0], GP[1] - 100, { a: an, w: 2.2, c: GL }); poly([GP, ...Array.from({ length: 7 }, (_, i) => { const w = Math.PI + mix(0, th, i / 6); return [GP[0] + Math.cos(w) * 62, GP[1] + Math.sin(w) * 62]; })], FARGE.D, an); poly([GP, ...Array.from({ length: 7 }, (_, i) => { const w = -mix(0, th, i / 6); return [GP[0] + Math.cos(w) * 62, GP[1] + Math.sin(w) * 62]; })], FARGE.D, an); }
    const mr = ra * win(t, 22.5, 24, 33, 35), Mx = V(...st.m);
    if (mr) { const p = ss(23, 27, t); seg(...GP, ...Mx, { c: FARGE.A, w: 3.6, a: mr * .8, p }); sat(...Mx, FARGE.A, { a: mr * .55 * ss(.7, 1, p), k: .85 }); poly([A, GP, Mx], FARGE.A, mr * .22 * p); text("speilbildet av A", Mx[0] + 96, Mx[1] - 4, { c: FARGE.A, a: mr * ss(.8, 1, p), al: "left", z: 40 }); }
    const gq = near(isect(SE.A, st.L, SE.B, rB), q), GG = V(...lin(q, gq, inE)), sp = wg * inE * (1 - ute);
    carTop(...GG, z * .95, { a: sp, ghost: true, c: ROD }); dot(...GG, ROD, sp, 8);
    if (t > 14) { arrow(...Q, ...GG, { c: ROD, w: 4.5, a: sp * ss(27, 29, t), h: 20 }); text("spøkelsesbil", GG[0] + 74, GG[1] + 18, { c: ROD, a: sp, al: "left", z: 46 }); }
  }
  carTop(...Q, z * .95, { a: al });
  if (cd) dot(...Q, ROD, cd * ss(37, 38.5, t), 8);
  sat(...A, FARGE.A, { a: wg * (1 - ute * .4), k: .85, n: "A" }); cross(...A, wg * ute, ss(38, 40, t), 40);
  sat(...V(...SE.B), FARGE.B, { a: wg, k: .85, n: "B" }); sat(...V(...SE.C), FARGE.C, { a: cd, k: .85, n: "C" }); sat(...V(...SE.D), FARGE.D, { a: cd, k: .85, n: "D" });
}

// ——— signalforhold ———
function forhold(T) {
  const t = T - S0.forhold; if (t < 5 || t > 38) return;
  const al = ss(5, 7.5, t) * (1 - ss(34, 37, t)), q = [cx, AY], Q = P2(q), z = cam.z;
  const io = al * win(t, 7, 9, 17.5, 19.5);
  if (io) {
    const top = [], bot = []; for (let x = -20; x <= 1950; x += 40) { top.push([x, 395 + n1(x / 160, 3) * 18]); bot.push([x, 500 + n1(x / 130, 8) * 18]); }
    poly([...top, ...bot.slice().reverse()], FARGE.D, io * .75); line(top, { c: FARGE.D, a: io * .7, w: 3 }); line(bot, { c: FARGE.D, a: io * .7, w: 3 });
    text("ionosfæren", 200, 446, { a: io, z: 40, c: "#9a6400" });
    const A = W(4000 - 560, -790), p = ss(9, 13, t), i1 = [lin(A, Q, .32)[0] - 30, 395], i2 = [i1[0] + 62, 500], o = (y) => [A[0], y];
    line([A, i1, i2, Q], { c: FARGE.A, w: 5, a: io, p }); sat(...A, FARGE.A, { a: io, k: .9, n: "A" });
    text("bremses litt", i2[0] + 40, 446, { a: io * ss(12, 13, t), z: 38, al: "left", c: FARGE.A });
    text("løvverk demper", W(3938, 0)[0] - 60, W(0, -215)[1], { a: io * ss(13.5, 14.5, t), z: 38, c: FARGE.C, al: "right" });
  }
  tre(3938, 1.7, al, 5);
  // geometrien: tykke bånd, smal eller bred vinkel
  const b = al * ss(18.5, 20.5, t), sp = ss(26, 31, t);
  if (b) {
    const s1 = [cx + mix(-105, -520, sp), mix(-800, -590, sp)], s2 = [cx + mix(105, 520, sp), mix(-800, -590, sp)], hw = 34, P1 = P2(s1), P22 = P2(s2), r1 = dist(s1, q), r2 = dist(s2, q);
    const ann = (P, r, k = 0) => { g.moveTo(P[0] + (r + hw) * z, P[1]); g.arc(...P, (r + hw) * z, 0, TAU); g.moveTo(P[0] + (r - hw) * z, P[1]); g.arc(...P, (r - hw) * z, 0, TAU); };
    [[P1, r1, FARGE.A], [P22, r2, FARGE.B]].forEach(([P, r, c]) => { fill(() => ann(P, r), c, b * .8); circle(...P, (r + hw) * z, { c, a: b * .5, w: 2 }); circle(...P, (r - hw) * z, { c, a: b * .5, w: 2 }); });
    // overlappet nær bilen
    g.save(); g.beginPath(); g.rect(0, Q[1] - 260, 1400, 420); g.clip(); g.beginPath(); ann(P1, r1); g.clip("evenodd"); fill(() => ann(P22, r2), ROD, b); g.restore();
    seg(...P1, ...Q, { c: FARGE.A, a: b * .7, w: 3 }); seg(...P22, ...Q, { c: FARGE.B, a: b * .7, w: 3 });
    const f1 = Math.atan2(P1[1] - Q[1], P1[0] - Q[0]), f2 = Math.atan2(P22[1] - Q[1], P22[0] - Q[0]); arc(...Q, 130, f1, f2, { a: b, w: 3 });
    text("smal vinkel, stor usikkerhet", Q[0], Q[1] - 235, { a: b * win(t, 21, 22, 26, 27), c: ROD, z: 46 }); text("bred vinkel, liten usikkerhet", Q[0], Q[1] - 235, { a: b * ss(30, 31, t), c: FARGE.C, z: 46 });
    sat(...P1, FARGE.A, { a: b, n: "A", k: .9 }); sat(...P22, FARGE.B, { a: b, n: "B", k: .9 });
  }
}

// ——— jamming ———
const J3 = [["A", -560, -640], ["B", 600, -660], ["C", 30, -830]];
function jamming(T) {
  const t = T - S0.jam, h = T - S0.slutt; if (t < 1 || h > 20) return;
  const al = ss(1.5, 4, t), q = [cx, AY], Q = P2(q), z = cam.z, d = Math.abs(cx - JAM);
  const jm = ss(18, 20.5, t) * (t < 48 ? 1 : 1 - ss(0, 3, h)), J = (1 - ss(300, 560, d)) * jm;
  const vis = ss(12.5, 15, t), sats = [...J3, ...(h > 0 ? [["D", -900, -420]] : [])];
  // sirklene: rolige i ren luft, skjelver og løses opp i støyen
  sats.forEach(([n, x, y], i) => {
    const s = [cam.x + x, y], jit = J * (n1(T * 1.7, i * 9) * 70 + n1(T * 5, i * 4) * 18), a = al * vis * (1 - J) * (n === "D" ? ss(0, 4, h) : 1) * (1 - ss(15, 19, h) * .75);
    const P = P2(s), r = (dist(s, q) + jit) * z; disc(...P, r, FARGE[n], a * .45); circle(...P, r, { c: FARGE[n], a, w: 4.5, r: 1.8 + J * 26 });
  });
  // invers kvadrat: samme lys over 1, 4, 9 ruter
  const sq = al * win(t, 4, 5.5, 12, 14);
  if (sq) {
    const A = P2([cam.x - 420, -800]), dirx = .42, S = 60, C = i => [A[0] + dirx * i * 165, A[1] + i * 165], cor = (i, u, v) => { const c = C(i), w = S * i; return [c[0] + u * w + v * w * .45, c[1] - v * w * .42]; };
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) seg(...A, ...cor(3, u, v), { c: FARGE.A, a: sq * .7, w: 2.4, p: ss(5, 9.5, t) });
    for (let i = 1; i <= 3; i++) {
      const k = sq * ss(4.5 + i * 1.4, 5.5 + i * 1.4, t); poly([cor(i, -1, -1), cor(i, 1, -1), cor(i, 1, 1), cor(i, -1, 1)], FARGE.A, k * 1.8 / i);
      for (let j = 0; j <= i; j++) { const u = j / i * 2 - 1; seg(...cor(i, u, -1), ...cor(i, u, 1), { a: k, w: 2.6, s: j }); seg(...cor(i, -1, u), ...cor(i, 1, u), { a: k, w: 2.6, s: j + 5 }); }
      text(["", "1", "¼", "⅑"][i], cor(i, 1, 0)[0] + 56 + i * 8, cor(i, 1, 0)[1], { a: k, z: 48, c: FARGE.A });
    }
  }
  // støysenderen
  const [jx, jy] = W(JAM, 0);
  if (jm > 0 || t > 14) {
    const v = al * ss(14, 17, t) * (t < 48 ? 1 : 1 - ss(0, 3, h));
    for (let i = 0; i < 5; i++) disc(jx, jy - 60 * z, (110 + i * 105) * z * jm, ROD, v * .3);
    g.save(); g.beginPath(); g.rect(0, 0, 1920, jy); g.clip();
    for (let i = 0; i < 46; i++) { const f = -hash(i) * Math.PI, r0 = (90 + hash(i + 50) * 420) * jm, p = []; for (let k = 0; k <= 9; k++) { const r = r0 + k * 9; p.push([jx + Math.cos(f) * r * z + n1(k * 1.9 + Math.floor(T * 5) * 3, i) * 13, jy - 60 * z + Math.sin(f) * r * z + n1(k * 2.3 + Math.floor(T * 5) * 3, i + 60) * 13]); } line(p, { c: ROD, w: 2.6, a: v * .7 * jm, r: 0, s: i }); }
    g.restore();
    local(jx, jy, z * 1.25, v, 0, a => { const B = [[-24, 0], [-24, -40], [24, -40], [24, 0], [-24, 0]]; solid(B, "#fbf8f0", a); poly(B, ROD, a); line(B, { a, w: 3.4 }); seg(0, -40, 0, -96, { a, w: 3.4 }); circle(0, -100, 6, { a, c: ROD, w: 4 }); });
    text("støysender", jx + 10, jy - 160 * z, { a: v * (1 - J), c: ROD, z: 40 });
  }
  // hva mottakeren hører
  const m = al * win(t, 25.5, 27.5, 35.5, 37);
  if (m) {
    const bølge = (y, s, amp, nz, c) => { const o = []; for (let x = 0; x <= 440; x += 5) { const bit = Math.sign(Math.sin(x / 38) + .6 * Math.sin(x / 17 + 1)); o.push([150 + x, y + bit * amp + nz * n1(x / 6 + Math.floor(T * 7) * 31, 5)]); } line(o, { c, w: 3.4, a: m, r: .4 }); text(s, 150, y - 62, { a: m, al: "left", c, z: 38 }); };
    bølge(165, "det vi leter etter", 16, 0, FARGE.C); bølge(320, "det vi hører", 5, 48, ROD);
  }
  // blind kjøring: gyro og hjulteller, usikkerheten vokser
  const bl = win(t, 35, 37.5, 45.5, 47.5) * al;
  if (bl) { const k = ss(35, 42, t) * (1 - ss(43.5, 47, t)), w = 70 + 150 * k; const e = []; for (let i = 0; i <= 40; i++) { const f = i / 40 * TAU; e.push([Q[0] + Math.cos(f) * w, Q[1] + 10 + Math.sin(f) * w * .36]); } poly(e, FARGE.D, bl); line(e, { c: FARGE.D, a: bl, w: 4 }); text("gjetter på hjul og gyro", Q[0], Q[1] - 104, { a: bl * k, z: 42, c: "#9a6400" }); }
  text("?", Q[0], Q[1] - 40, { a: J * al * (1 - bl), z: 80, c: ROD });
  if (vis && J < .3) dot(...Q, ROD, al * vis * (1 - J * 3) * (1 - ss(12, 14, h)), 7);
  sats.forEach(([n, x, y]) => { const P = P2([cam.x + x, y]); sat(...P, FARGE[n], { a: al * (n === "D" ? ss(0, 3, h) : vis) * (1 - J * .6), n, k: .85 }); });
  if (sq) sat(...P2([cam.x - 420, -800]), FARGE.A, { a: sq, k: .85, n: "A" });
}
function hjem(T) {
  const h = T - S0.slutt; if (h < -8) return; const [X, Y] = W(6420, 0), z = cam.z; if (X > 2100) return;
  local(X, Y, z * 1.25, 1, 0, a => {
    const B = [[-90, 0], [-90, -86], [0, -150], [90, -86], [90, 0], [-90, 0]]; solid(B, "#fbf8f0", 1); poly(B, "#c94f3a", .7); line(B, { w: 4 }); line([[-108, -76], [0, -153], [108, -76]], { w: 4.5 });
    const D = [[-18, 0], [-18, -52], [18, -52], [18, 0]]; poly(D, "#7a5a3a", 1.2); line(D, { w: 3 });
    for (const x of [-60, 36]) { const V = [[x, -62], [x + 26, -62], [x + 26, -34], [x, -34], [x, -62]]; poly(V, FARGE.D, .4 + ss(8, 11, h)); line(V, { w: 2.6 }); }
    for (let i = 0; i < 3; i++) circle(48 + Math.sin(T * .6 + i) * 6 + i * 8, -165 - i * 26, 9 + i * 4, { a: .35, w: 2.2, c: GL, s: i });
  });
}

// ——— fortellingen ———
const REPLIKKER = [];
const si = (k, ...l) => l.forEach(([a, b, h, ...p]) => REPLIKKER.push({ a: S0[k] + a, b: S0[k] + b, h, p }));
si("en", [1, 12, "En stemme fra oven", "GPS-en i bilen sender ingenting. Den bare lytter.", "Satellitten sier det samme hele tiden: «Her er jeg, og klokka er nå …»"],
  [13, 23, "Tid blir avstand", "Radiosignalet går med lysets fart. Vet vi hvor lenge det var underveis, vet vi hvor langt unna satellitten er.", "=r = c · tid", "=r² = x² + y²"],
  [24, 33.5, "Et sted på sirkelen", "Men avstanden sier ingenting om retningen. Bilen kan være hvor som helst på denne sirkelen."]);
si("to", [4, 13, "En stemme til", "Vi kjører litt videre, og en ny satellitt kommer til orde. Den gir sin egen avstand og sin egen sirkel."],
  [14, 20.5, "To trekanter", "Hver avstand er langsiden i en rettvinklet trekant. Bilen må passe i begge på én gang, og det skjer bare der sirklene krysser."],
  [21.5, 29.5, "Ett punkt kan strykes", "To kryss, men det øverste ligger langt ute i rommet. Dit kjører ingen bil, så det forkaster vi."]);
si("tre", [2, 14, "Tre på rad", "Den tredje sirkelen går gjennom det samme punktet, og bekrefter at vi valgte riktig.", "Så lenge alle klokker går helt likt, da."],
  [16.5, 30, "Den billige klokka", "Satellittene har atomklokker. Bilen har omtrent det som sitter i et armbåndsur.", "Går den ett milliondels sekund feil, bommer <b>alle</b> avstandene med de samme 300 meterne. Sirklene møtes ikke lenger."],
  [31, 43, "Skru til den lukker seg", "Siden feilen er lik for alle, finnes det bare én korreksjon som får trekanten til å krympe til et punkt.", "Slik får bilen både stedet og riktig tid."]);
si("fire", [2, 10, "Den fjerde stemmen", "På papiret holder det med tre. En fjerde gir oss noe å kontrollere mot."],
  [11, 21, "Alle samtidig", "Fire trekanter, ett hjørne felles. Mottakeren løser dem i samme slengen, gjerne flere ganger i sekundet.", "Men verden er ikke flat som et ark."]);
si("rom1", [2.5, 11, "Sirkelen var en kule", "Vi løfter tegningen opp fra papiret. Signalet brer seg jo i alle retninger."],
  [12, 21.5, "Pytagoras, en gang til", "Nå har trekanten fått dybde. Bilen kan være hvor som helst på kuleskallet.", "=r² = x² + y² + z²"]);
si("rom2", [1.5, 9.5, "To såpebobler", "Når den andre kula kommer inn, berører de hverandre først i ett punkt. Så åpner punktet seg til en ring."],
  [10.5, 23, "Fra flate til ring", "Bare på ringen er begge avstandene riktige. Resten av begge kulene kan vi glemme.", "Radien i ringen finner vi med en rettvinklet trekant.", "=h² = r₁² − a²"]);
si("rom3", [1.5, 11.5, "Ringen kuttes", "Den tredje kula skjærer over ringen. Av en hel sirkel står det igjen to punkter."],
  [12.5, 27, "Hvilket av dem?", "Setter vi inn jorden, i riktig målestokk, svarer det seg selv.", "Det ene punktet ligger på bakken. Det andre henger høyere enn satellittene, så det stryker vi."]);
si("rom4", [1.5, 9, "Hvorfor enda en?", "Tre kuler gir stedet bare hvis bilens klokke er perfekt. Det er den ikke, så vi har fire ukjente:", "=x, y, z og tid"],
  [10.5, 24.5, "Helt nede ved bakken", "Vi går tett på. Hver kule treffer jorden som en fargestrek.", "Med feil tid bommer strekene på hverandre, og vi får feiltrekanten igjen."],
  [25.5, 37, "Fire kuler, ett punkt", "Vi stiller klokka. Alle kulene vokser like mye, til de møtes i ett eneste punkt.", "Der står bilen."]);
si("fart", [1.5, 12, "Hvor fort går det?", "Bilen kjører mot satellitten og møter bølgetoppene litt tidligere. Tonen blir lysere, som en ambulanse som nærmer seg.", "Det er <b>dopplereffekten</b>."],
  [13.5, 23, "Vi fryser øyeblikket", "Satellitten merker bare den delen av farten som peker mot den. Den delen er en side i en rettvinklet trekant.", "=Δf = v · cos θ / λ"],
  [24, 31, "Flere vinkler", "Hver satellitt ser sin egen skygge av den samme fartspilen. Den blå ligger bak oss, så der er tonen dypere."],
  [32, 42, "Spissen på pilen", "Hver måling sier: «Spissen ligger et sted på denne linjen.» Der linjene krysser, er farten. Både hvor fort og hvilken vei."],
  [43.5, 51, "Tideler av en km/t", "Satellittens egen fart er kjent og trekkes fra. Også her trengs fire satellitter i rommet, for bilens klokke påvirker tonen."]);
si("bane", [2.5, 11.5, "Men hvor er satellitten?", "Den faller rundt jorden, 20 200 kilometer oppe. Tyngden bøyer farten akkurat nok til at den aldri treffer.", "=v = √(GM / r)"],
  [12.5, 23.5, "Samme triks, motsatt vei", "På bakken står stasjoner som vet nøyaktig hvor de er. De lytter alle på satellitten, og avstandssirklene møtes der den er."],
  [24.5, 33, "Den driver litt av", "Sollys dytter, og jordens tyngde er ujevn. Den virkelige banen glir bort fra den vi regnet ut. Her er avviket kraftig overdrevet."],
  [34, 40, "Kartet rettes", "Som regel flytter vi ikke satellitten. Vi retter beskrivelsen av banen, og bruker bare av og til de små rakettmotorene."],
  [41, 49, "Efemeriden", "De nye banedataene lagres om bord og sendes videre til bilen. Derfor kan satellitten si «her er jeg» og bli trodd."]);
si("klokke", [1, 13.5, "Tid er ikke lik overalt", "Satellitten går nesten 14 000 km/t. Lyset i en klokke som beveger seg, må gå skrått, altså lengre. Klokka sakker."],
  [14.5, 22, "Einstein, del to", "Samtidig er tyngden svakere der oppe, og det får tiden til å gå fortere. Den virkningen er størst."],
  [23, 32.5, "Rettet før avreise", "Uten korreksjon ville kartet vårt glidd av gårde på en dag. Derfor stilles klokkene litt sakte før oppskyting."]);
si("ekko", [1, 8.5, "Inn i byen", "Vi legger verden ned og ser den ovenfra."],
  [9.5, 19, "Et hopp", "Høyhuset stenger for A. Men signalet spretter i glasset på andre siden og når fram likevel. Plutselig tror bilen at den er inne i bygget."],
  [20, 34, "Omveien", "Signalet går ut av glasset i samme vinkel som det kom inn. Brett ut knekken, og det ser ut som det kommer rett fra et speilbilde.", "Omveien er lengre. Sirkelen blir for stor, og krysset flytter seg."],
  [35, 44.5, "Avstemning", "C og D ser bilen uten hindringer. De er enige med B, og A blir stående alene. En god mottaker lar være å høre på den."],
  [45.5, 55, "Fri sikt igjen", "Når A dukker fram bak høyhuset, faller sirkelen på plass."]);
si("forhold", [6, 18, "Luft, løv og vær", "I ionosfæren blir signalet litt forsinket, og under trærne blir det svakere. Hver avstand får en liten usikkerhet."],
  [19.5, 27, "Smal vinkel", "Da er ikke sirkelen en strek lenger, men et bånd. Står satellittene tett, overlapper båndene i en lang flis. Bilen kan være hvor som helst i den."],
  [28, 36, "Bred vinkel", "Samme usikkerhet, bedre geometri. Spredte satellitter gir en liten rute. Derfor velger mottakeren gjerne dem som står langt fra hverandre."]);
si("jam", [3, 14, "En hvisken", "Dobbelt så langt unna betyr en firedel av styrken. Etter 20 200 kilometer er signalet svakere enn støyen i mottakeren selv."],
  [16, 25, "Noen som roper", "En sender på én watt, én kilometer unna, er rundt 800 000 ganger sterkere. Den trenger ikke si noe fornuftig."],
  [26, 35.5, "Mønsteret drukner", "Mottakeren leter etter en kjent kode i støyen. Nå finner den ingen. Avstandene er borte, og dermed sirklene."],
  [36.5, 47, "Klarer seg litt", "Hjul og gyro kan ta over, men usikkerheten vokser for hver meter.", "Verre er <b>spoofing</b>: falske signaler som får sirklene til å møtes på feil sted."]);
si("slutt", [2, 11, "Tilbake i ren luft", "Støyen slipper, og fire svake stemmer finner hverandre igjen."],
  [12, 20.5, "Framme", "Noen klokker, litt Pytagoras og kuler som møtes i ett punkt.", "Takk for turen."]);

// ——— ett bilde ———
function tegn(T) {
  cam = { x: camX(T), y: camY(T), z: camZ(T) }; cx = carX(T);
  const by_ = ss(3, 6, T - S0.ekko) * (1 - ss(1, 4, T - S0.forhold));
  let side = 1 - ss(20.5, 23.5, T - S0.fire); if (T > S0.rom1) side = ss(36, 39, T - S0.rom4); if (T > S0.bane) side = 1 - ss(1, 3, T - S0.bane); if (T > S0.ekko) side = ss(0, 2, T - S0.ekko) * (1 - by_);
  const land = T > S0.jam ? 1 : side;
  landskap(land, ss(0, 5, T)); hjem(T);
  flat(T); rom(T); fart(T); bane(T); klokker(T); by(T); forhold(T); jamming(T);
  const bilA = T > S0.rom1 && T < S0.fart ? 0 : T <= S0.rom1 ? side : side;
  tegnBil(T, bilA * (T < S0.rom4 + 40 && T > S0.rom1 ? 0 : 1));
}
