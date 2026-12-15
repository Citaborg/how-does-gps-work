/* ──────────────────────────────────────────────────────────────
   core.js – papir, fargestifter og matematikk
   Alle tegninger går gjennom canvas 2D og et fast 1920 × 1080-rom.
   ────────────────────────────────────────────────────────────── */
(function () {
  "use strict";

  const G = (window.GPS = window.GPS || {});
  const W = 1920;
  const H = 1080;
  const TAU = Math.PI * 2;

  // Området der selve illustrasjonen lever. Fortellingen har sin egen
  // kolonne til høyre, og avspilleren ligger nederst.
  const ART = { x: 34, y: 32, w: 1316, h: 920 };

  const C = {
    bg: "#08101a",
    bgDeep: "#05090f",
    paper: "#f3eee2",
    paperBright: "#fff8e8",
    ink: "#09111c",
    muted: "rgba(232,226,211,0.62)",
    faint: "rgba(232,226,211,0.3)",
    coral: "#ff7d6b",
    teal: "#5fe3d4",
    gold: "#ffd166",
    lilac: "#b497ff",
    mint: "#95e28f",
    sky: "#8ecbff",
    blue: "#4a8fff",
    glass: "#7fd9e8",
    warn: "#ffb454",
    danger: "#ff6f61",
    ghost: "#ffd9c6",
  };

  const FONT = {
    sans: '"Segoe UI", "Avenir Next", "Helvetica Neue", Arial, sans-serif',
    serif: '"Palatino Linotype", "Iowan Old Style", "Book Antiqua", Palatino, Georgia, serif',
    hand: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive',
    math: '"Cambria Math", "STIX Two Math", "Palatino Linotype", Georgia, serif',
  };

  G.W = W;
  G.H = H;
  G.TAU = TAU;
  G.ART = ART;
  G.C = C;
  G.FONT = FONT;

  /* ── enkel matematikk og tidsstyring ─────────────────────── */
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, x) => (b === a ? 0 : clamp((x - a) / (b - a)));
  const smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeOutQuint = (x) => 1 - Math.pow(1 - clamp(x), 5);
  const easeIn = (x) => Math.pow(clamp(x), 3);
  const easeInOut = (x) => {
    x = clamp(x);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeInOutSine = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
  const easeOutBack = (x, s = 1.45) => {
    x = clamp(x) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
  };
  // 0 → 1 → 0-vindu med myk start og slutt. Brukes til tekst og notater.
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const band = (t, start, end, fadeIn = 0.75, fadeOut = 0.65) => {
    if (t <= start || t >= end) return 0;
    const a = easeInOutSine(clamp((t - start) / fadeIn));
    const b = easeInOutSine(clamp((end - t) / fadeOut));
    return Math.min(a, b);
  };
  const windowPresence = (t, start, end) => (t >= start && t <= end ? 1 : 0);

  Object.assign(G, {
    clamp, lerp, invLerp, smooth, easeOut, easeOutQuint, easeIn, easeInOut,
    easeInOutSine, easeOutBack, seg, band, windowPresence, TAU,
  });

  /* ── determinisme: samme strek hver gang ──────────────────── */
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function hash2(a, b) {
    const x = Math.sin(a * 12.9898 + b * 78.233 + 37.719) * 43758.5453123;
    return x - Math.floor(x);
  }
  G.hash = hash;
  G.hash2 = hash2;

  /* ── farger ───────────────────────────────────────────────── */
  const rgbCache = new Map();
  function hexToRgb(hex) {
    let hit = rgbCache.get(hex);
    if (hit) return hit;
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    hit = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    rgbCache.set(hex, hit);
    return hit;
  }
  function rgba(hex, a = 1) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  }
  function mix(a, b, t) {
    const A = hexToRgb(a);
    const B = hexToRgb(b);
    t = clamp(t);
    const c = A.map((v, i) => Math.round(lerp(v, B[i], t)));
    return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  function mixWhite(a, t) {
    return mix(a, "#ffffff", t);
  }
  G.hexToRgb = hexToRgb;
  G.rgba = rgba;
  G.mix = mix;
  G.mixWhite = mixWhite;

  /* ── geometri ─────────────────────────────────────────────── */
  function circleIntersections(c1, r1, c2, r2) {
    const dx = c2.x - c1.x;
    const dy = c2.y - c1.y;
    const d = Math.hypot(dx, dy);
    if (d === 0 || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const hSq = r1 * r1 - a * a;
    const h = Math.sqrt(Math.max(0, hSq));
    const xm = c1.x + (a * dx) / d;
    const ym = c1.y + (a * dy) / d;
    return [
      { x: xm + (h * -dy) / d, y: ym + (h * dx) / d },
      { x: xm - (h * -dy) / d, y: ym - (h * dx) / d },
    ];
  }
  function cubicPoint(p0, p1, p2, p3, u) {
    const v = 1 - u;
    return {
      x: v * v * v * p0.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u * u * u * p3.x,
      y: v * v * v * p0.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u * u * u * p3.y,
    };
  }
  function cubicTangent(p0, p1, p2, p3, u) {
    const v = 1 - u;
    return {
      x: 3 * v * v * (p1.x - p0.x) + 6 * v * u * (p2.x - p1.x) + 3 * u * u * (p3.x - p2.x),
      y: 3 * v * v * (p1.y - p0.y) + 6 * v * u * (p2.y - p1.y) + 3 * u * u * (p3.y - p2.y),
    };
  }
  G.circleIntersections = circleIntersections;
  G.cubicPoint = cubicPoint;
  G.cubicTangent = cubicTangent;

  /* ── formatering ──────────────────────────────────────────── */
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec + 0.001));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  G.fmtTime = fmtTime;

  /* ── papir og bakgrunn ────────────────────────────────────── */
  let grainPattern = null;
  let grainTile = null;

  function initGrain() {
    if (grainTile) return;
    grainTile = document.createElement("canvas");
    grainTile.width = 256;
    grainTile.height = 256;
    const g = grainTile.getContext("2d");
    g.clearRect(0, 0, 256, 256);
    // Mikro-støy som gjør at flaten føles som grovt tegnepapir.
    for (let i = 0; i < 2400; i++) {
      const x = hash(i * 3.17 + 1) * 256;
      const y = hash(i * 7.71 + 2) * 256;
      const a = 0.018 + hash(i * 5.3 + 3) * 0.055;
      const light = hash(i * 2.2 + 4) > 0.38;
      g.fillStyle = light ? `rgba(255,248,230,${a})` : `rgba(0,0,0,${a * 1.5})`;
      const r = 0.5 + hash(i * 4.9 + 5) * 1.2;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    // Et par lengre papirfibre.
    for (let i = 0; i < 42; i++) {
      const x = hash(i * 8.1 + 11) * 256;
      const y = hash(i * 3.3 + 12) * 256;
      const len = 8 + hash(i * 5.7 + 13) * 28;
      const ang = hash(i * 7.9 + 14) * TAU;
      g.strokeStyle = `rgba(255,246,226,${0.018 + hash(i + 30) * 0.025})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + Math.cos(ang) * len * 0.5 + (hash(i + 2) - 0.5) * 8,
        y + Math.sin(ang) * len * 0.5 + (hash(i + 3) - 0.5) * 8,
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len
      );
      g.stroke();
    }
  }

  function ensureGrain(ctx) {
    if (!grainPattern) {
      initGrain();
      grainPattern = ctx.createPattern(grainTile, "repeat");
    }
    return grainPattern;
  }

  const stars = [];
  for (let i = 0; i < 190; i++) {
    stars.push({
      x: 20 + hash(i * 4.19 + 8) * 1870,
      y: 18 + hash(i * 9.07 + 9) * 1030,
      r: 0.6 + hash(i * 2.63 + 10) * 1.7,
      a: 0.14 + hash(i * 5.37 + 11) * 0.5,
      ph: hash(i * 8.91 + 12) * TAU,
      sp: 0.25 + hash(i * 3.71 + 13) * 0.55,
      warm: hash(i * 6.43 + 14) > 0.8,
      big: hash(i * 7.77 + 15) > 0.94,
    });
  }

  function drawStars(ctx, t, alpha, clip) {
    if (alpha <= 0) return;
    ctx.save();
    if (clip) {
      ctx.beginPath();
      ctx.rect(clip.x, clip.y, clip.w, clip.h);
      ctx.clip();
    }
    ctx.globalCompositeOperation = "lighter";
    for (const st of stars) {
      const tw = 0.72 + 0.28 * Math.sin(t * st.sp + st.ph);
      const a = st.a * tw * alpha;
      ctx.fillStyle = st.warm ? rgba(C.gold, a) : rgba("#dce9ff", a);
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, TAU);
      ctx.fill();
      if (st.big) {
        ctx.strokeStyle = rgba("#dce9ff", a * 0.42);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(st.x - st.r * 4.8, st.y);
        ctx.lineTo(st.x + st.r * 4.8, st.y);
        ctx.moveTo(st.x, st.y - st.r * 4.8);
        ctx.lineTo(st.x, st.y + st.r * 4.8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  G.drawStars = drawStars;

  const VARIANT_TINTS = {
    flat: ["#0b1823", "#070d15", "#0e1e2c"],
    city: ["#0b1722", "#060b12", "#141d26"],
    space: ["#081321", "#04070d", "#0a1625"],
    orbit: ["#08131f", "#04070d", "#0b1a2a"],
    speed: ["#0b1420", "#070b11", "#1b1d25"],
    jam: ["#0e1420", "#06080d", "#1c1418"],
    finale: ["#0a1522", "#05080e", "#1c1a20"],
    intro: ["#0a1624", "#05080e", "#132133"],
  };

  function drawGrid(ctx, alpha, step = 76, t = 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ART.x, ART.y, ART.w, ART.h);
    ctx.clip();
    const drift = (t * 0.4) % step;
    ctx.lineWidth = 1;
    for (let x = ART.x - step + drift; x <= ART.x + ART.w + step; x += step) {
      ctx.strokeStyle = `rgba(238,231,214,${alpha * (0.62 + 0.38 * hash(x * 0.031))})`;
      ctx.beginPath();
      ctx.moveTo(x, ART.y);
      ctx.lineTo(x, ART.y + ART.h);
      ctx.stroke();
    }
    for (let y = ART.y + (drift % step); y <= ART.y + ART.h + step; y += step) {
      ctx.strokeStyle = `rgba(238,231,214,${alpha * (0.62 + 0.38 * hash(y * 0.041 + 4))})`;
      ctx.beginPath();
      ctx.moveTo(ART.x, y);
      ctx.lineTo(ART.x + ART.w, y);
      ctx.stroke();
    }
    ctx.restore();
  }
  G.drawGrid = drawGrid;

  // Bakgrunnen males i et fast 1920 × 1080-rom, men med ulike stemninger
  // for skisseboka, verdensrommet, byen og finalen.
  function paintBackground(ctx, variant = "flat", t = 0) {
    const tint = VARIANT_TINTS[variant] || VARIANT_TINTS.flat;
    ctx.save();
    let g = ctx.createLinearGradient(0, 0, W * 0.9, H);
    g.addColorStop(0, tint[2]);
    g.addColorStop(0.32, tint[0]);
    g.addColorStop(1, tint[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = "screen";
    // Stor, myk lysvask bak illustrasjonen.
    g = ctx.createRadialGradient(620, 430, 40, 620, 430, 820);
    g.addColorStop(0, "rgba(95,150,190,0.085)");
    g.addColorStop(0.45, "rgba(55,95,125,0.04)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (variant === "flat" || variant === "city") {
      // Varm, svak papirvask i hjørnet.
      g = ctx.createRadialGradient(1010, 920, 10, 1010, 920, 540);
      g.addColorStop(0, "rgba(255,190,110,0.055)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (variant === "speed" || variant === "finale") {
      g = ctx.createLinearGradient(0, 610, 0, H);
      const warm = variant === "finale" ? 0.16 : 0.075;
      g.addColorStop(0, "rgba(255,170,105,0)");
      g.addColorStop(0.52, `rgba(255,158,100,${warm * 0.55})`);
      g.addColorStop(1, `rgba(255,198,130,${warm})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 560, W, H - 560);
    }
    if (variant === "jam") {
      g = ctx.createRadialGradient(1090, 500, 20, 1090, 500, 520);
      g.addColorStop(0, "rgba(255,125,90,0.075)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();

    if (variant === "space" || variant === "orbit" || variant === "intro" || variant === "jam" || variant === "finale") {
      drawStars(ctx, t, variant === "finale" ? 0.85 : 1);
    }
    if (variant === "flat" || variant === "city") {
      drawGrid(ctx, 0.032, 78, t);
    }

    // Papirkorn.
    ctx.save();
    const pattern = ensureGrain(ctx);
    if (pattern) {
      ctx.globalAlpha = variant === "spot" ? 0.4 : 0.62;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();

    // Vignett.
    ctx.save();
    g = ctx.createRadialGradient(W * 0.36, H * 0.46, 260, W * 0.44, H * 0.5, W * 0.84);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.62, "rgba(0,0,0,0.18)");
    g.addColorStop(1, "rgba(0,0,0,0.64)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Rolig mørk Kant mot fortellingskolonnen.
    g = ctx.createLinearGradient(1260, 0, 1500, 0);
    g.addColorStop(0, "rgba(5,9,15,0)");
    g.addColorStop(0.55, "rgba(5,9,15,0.7)");
    g.addColorStop(1, "rgba(5,9,15,0.94)");
    ctx.fillStyle = g;
    ctx.fillRect(1260, 0, W - 1260, H);
    ctx.restore();
  }
  G.paintBackground = paintBackground;

  // Et mykt mørkt felt bak håndskrevne notater, slik at de er lesbare
  // også når de ligger oppå en lysende kule.
  function softScrim(ctx, cx, cy, rx, ry, alpha = 0.5) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(5,9,15,${alpha})`);
    g.addColorStop(0.55, `rgba(5,9,15,${alpha * 0.64})`);
    g.addColorStop(1, "rgba(5,9,15,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  G.softScrim = softScrim;

  /* ── håndtegnede streker ──────────────────────────────────── */
  function densify(points, step = 10, closed = false) {
    if (!points || points.length < 2) return points || [];
    const out = [];
    const count = points.length;
    const last = closed ? count : count - 1;
    for (let i = 0; i < last; i++) {
      const a = points[i];
      const b = points[(i + 1) % count];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const n = Math.max(1, Math.ceil(len / step));
      for (let k = 0; k < n; k++) {
        const u = k / n;
        out.push({ x: a.x + dx * u, y: a.y + dy * u });
      }
    }
    if (!closed) out.push(points[points.length - 1]);
    else out.push({ x: points[0].x, y: points[0].y });
    return out;
  }

  function normalsOf(points) {
    const n = points.length;
    const normals = new Array(n);
    for (let i = 0; i < n; i++) {
      const prev = points[Math.max(0, i - 1)];
      const next = points[Math.min(n - 1, i + 1)];
      let tx = next.x - prev.x;
      let ty = next.y - prev.y;
      const len = Math.hypot(tx, ty) || 1;
      normals[i] = { x: -ty / len, y: tx / len };
    }
    return normals;
  }

  // Jitter er alltid den samme for samme seed, slik at streken ligger i ro
  // mellom bilder. Det er dette som gir «fargestift» i stedet for vektorlinje.
  function jitterPath(base, rough, seed, closed) {
    const normals = normalsOf(base);
    const n = base.length;
    const out = new Array(n);
    for (let i = 0; i < n; i++) {
      const u = n <= 1 ? 0 : i / (n - 1);
      const taper = closed ? 0.72 : Math.sin(Math.PI * u);
      const wobble = (hash(seed + i * 1.917) * 2 - 1) * rough * taper;
      const micro = (hash(seed * 0.7 + i * 6.11) * 2 - 1) * rough * 0.36 * taper;
      out[i] = {
        x: base[i].x + normals[i].x * (wobble + micro) + (hash(seed + i * 3.17) * 2 - 1) * 0.35 * taper,
        y: base[i].y + normals[i].y * (wobble + micro) + (hash(seed + i * 5.23) * 2 - 1) * 0.35 * taper,
      };
    }
    if (closed && out.length) out[out.length - 1] = out[0];
    return out;
  }

  function sliceByProgress(points, progress, closed) {
    if (progress >= 0.999) return { pts: points, complete: closed };
    if (progress <= 0.001) return { pts: [], complete: false };
    let total = 0;
    const lens = [];
    for (let i = 1; i < points.length; i++) {
      const l = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      lens.push(l);
      total += l;
    }
    const target = total * clamp(progress);
    let acc = 0;
    const out = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const l = lens[i - 1];
      if (acc + l >= target) {
        const u = l === 0 ? 0 : (target - acc) / l;
        out.push({
          x: lerp(points[i - 1].x, points[i].x, u),
          y: lerp(points[i - 1].y, points[i].y, u),
        });
        break;
      }
      out.push(points[i]);
      acc += l;
    }
    return { pts: out, complete: false };
  }

  // Kjernefunksjonen for alle håndtegnede baner.
  // base: punkter, opts: { color, width, alpha, seed, closed, progress,
  //   roughness, passes, glow, glowColor, glowAlpha, composite }
  function strokeSketch(ctx, base, opts = {}) {
    if (!base || base.length < 2) return;
    const color = opts.color || C.paper;
    const width = opts.width ?? 3;
    const alpha = opts.alpha ?? 1;
    const closed = !!opts.closed;
    const progress = clamp(opts.progress ?? 1);
    if (alpha <= 0.002 || progress <= 0.001) return;
    const seed = (opts.seed ?? 1) * 0.731;
    const rough = opts.roughness ?? 1.15;
    const passes = opts.passes ?? 2;
    const step = Math.max(4, opts.step ?? 9);
    const dense = densify(base, step, closed);
    if (dense.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Myk «fargestiftglød» uten shadowBlur – billigere og mer organisk.
    if (opts.glow) {
      ctx.globalCompositeOperation = "lighter";
      for (let layer = 0; layer < 2; layer++) {
        const gpts = jitterPath(dense, rough * 0.8, seed + 50 + layer * 13, closed);
        const sliced = sliceByProgress(gpts, progress, closed);
        if (sliced.pts.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(sliced.pts[0].x, sliced.pts[0].y);
        for (let i = 1; i < sliced.pts.length; i++) ctx.lineTo(sliced.pts[i].x, sliced.pts[i].y);
        if (sliced.complete) ctx.closePath();
        ctx.strokeStyle = opts.glowColor || color;
        ctx.globalAlpha = alpha * (layer === 0 ? 0.055 : 0.1) * (opts.glowAlpha ?? 1);
        ctx.lineWidth = width * (layer === 0 ? 9 : 4);
        ctx.stroke();
      }
    }

    ctx.globalCompositeOperation = opts.composite || "source-over";
    for (let p = 0; p < passes; p++) {
      const pts = jitterPath(
        dense,
        rough * (p === 0 ? 1 : 1.32),
        seed + p * 41.7,
        closed
      );
      const sliced = sliceByProgress(pts, progress, closed);
      if (sliced.pts.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(sliced.pts[0].x, sliced.pts[0].y);
      for (let i = 1; i < sliced.pts.length; i++) ctx.lineTo(sliced.pts[i].x, sliced.pts[i].y);
      if (sliced.complete) ctx.closePath();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha * (p === 0 ? 0.96 : 0.55);
      ctx.lineWidth = width * (p === 0 ? 1 : 0.7);
      ctx.stroke();
    }
    ctx.restore();
  }
  G.strokeSketch = strokeSketch;

  function sketchLine(ctx, x1, y1, x2, y2, opts = {}) {
    strokeSketch(ctx, [{ x: x1, y: y1 }, { x: x2, y: y2 }], opts);
  }
  G.sketchLine = sketchLine;

  function circlePoints(cx, cy, r, opts = {}) {
    const start = opts.start ?? 0;
    const sweep = opts.sweep ?? TAU;
    const step = opts.step ?? 9;
    const n = Math.max(12, Math.ceil((Math.abs(sweep) * r) / step));
    const pts = [];
    const full = Math.abs(sweep) >= TAU - 1e-6;
    const count = full ? n : n + 1;
    for (let i = 0; i < count; i++) {
      const a = start + (sweep * i) / n;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return pts;
  }
  G.circlePoints = circlePoints;

  // full sirkel med jevn fordeling (lukket bane)
  function sketchCircle(ctx, cx, cy, r, opts = {}) {
    const pts = circlePoints(cx, cy, r, { start: opts.start ?? -Math.PI / 2, sweep: TAU, step: opts.step ?? 10 });
    strokeSketch(ctx, pts, { ...opts, closed: true });
  }
  G.sketchCircle = sketchCircle;

  function sketchArc(ctx, cx, cy, r, a0, a1, opts = {}) {
    const pts = circlePoints(cx, cy, r, { start: a0, sweep: a1 - a0, step: opts.step ?? 8 });
    strokeSketch(ctx, pts, { ...opts, closed: false });
  }
  G.sketchArc = sketchArc;

  function sketchArrow(ctx, x1, y1, x2, y2, opts = {}) {
    const progress = clamp(opts.progress ?? 1);
    if (progress <= 0.001) return;
    const ex = lerp(x1, x2, progress);
    const ey = lerp(y1, y2, progress);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const head = opts.head ?? 15;
    const shaftOpts = { ...opts, glow: opts.glow && progress > 0.55 ? opts.glow : false };
    sketchLine(ctx, x1, y1, ex, ey, shaftOpts);
    const hp = clamp((progress - 0.62) / 0.38);
    if (hp > 0) {
      const hx1 = ex - Math.cos(ang - 0.48) * head * hp;
      const hy1 = ey - Math.sin(ang - 0.48) * head * hp;
      const hx2 = ex - Math.cos(ang + 0.48) * head * hp;
      const hy2 = ey - Math.sin(ang + 0.48) * head * hp;
      strokeSketch(ctx, [{ x: hx1, y: hy1 }, { x: ex, y: ey }, { x: hx2, y: hy2 }], {
        color: opts.color,
        width: opts.width ?? 3,
        alpha: opts.alpha ?? 1,
        seed: (opts.seed ?? 1) + 17.3,
        passCount: 1,
        passes: 1,
        roughness: (opts.roughness ?? 1.15) * 0.85,
        glow: false,
      });
    }
  }
  G.sketchArrow = sketchArrow;

  /* ── tekst, håndskrift og matematikk ──────────────────────── */
  function drawText(ctx, str, x, y, opts = {}) {
    const size = opts.size ?? 26;
    const color = opts.color || C.paper;
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.002) return;
    const family = opts.family || (opts.face === "serif" ? FONT.serif : opts.face === "sans" ? FONT.sans : opts.face === "math" ? FONT.math : FONT.hand);
    const weight = opts.weight || 400;
    const style = opts.style || "";
    ctx.save();
    ctx.translate(x, y);
    if (opts.rotate) ctx.rotate(opts.rotate);
    ctx.font = `${style ? style + " " : ""}${weight} ${size}px ${family}`;
    ctx.textAlign = opts.align || "left";
    ctx.textBaseline = opts.baseline || "alphabetic";
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    if (opts.letterSpacing && "letterSpacing" in ctx) ctx.letterSpacing = `${opts.letterSpacing}px`;
    if (opts.shadow) {
      ctx.shadowColor = opts.shadowColor || "rgba(2,6,12,0.85)";
      ctx.shadowBlur = opts.shadowBlur || 10;
      ctx.shadowOffsetY = 2;
    }
    if (opts.maxWidth) ctx.fillText(str, 0, 0, opts.maxWidth);
    else ctx.fillText(str, 0, 0);
    ctx.restore();
  }
  G.drawText = drawText;

  // Håndskrevne notater med litt rotasjon og valgfri understreking.
  function handNote(ctx, lines, x, y, opts = {}) {
    const size = opts.size ?? 25;
    const color = opts.color || C.paper;
    const alpha = opts.alpha ?? 1;
    const lineHeight = opts.lineHeight ?? size * 1.45;
    if (typeof lines === "string") lines = [lines];
    ctx.save();
    if (alpha > 0) {
      lines.forEach((line, i) => {
        drawText(ctx, line, x, y + i * lineHeight, {
          size: opts.size ?? size,
          color,
          alpha,
          face: "hand",
          rotate: opts.rotate ?? -0.012,
          shadow: opts.shadow,
          shadowBlur: opts.shadowBlur,
          letterSpacing: opts.letterSpacing,
        });
      });
    }
    ctx.restore();
  }
  G.handNote = handNote;

  const mathCache = new Map();
  function parseMath(str) {
    let hit = mathCache.get(str);
    if (hit) return hit;
    const groups = [];
    let i = 0;
    let current = { pos: "n", text: "" };
    const flush = () => {
      if (current.text) groups.push(current);
      current = { pos: current.pos, text: "" };
    };
    const push = (pos, text) => {
      if (current.pos !== pos) {
        flush();
        current.pos = pos;
      }
      current.text += text;
    };
    while (i < str.length) {
      const ch = str[i];
      if (ch === "_" || ch === "^") {
        const pos = ch === "_" ? "sub" : "sup";
        i++;
        let content = "";
        if (str[i] === "{") {
          const j = str.indexOf("}", i);
          content = str.slice(i + 1, j === -1 ? str.length : j);
          i = j === -1 ? str.length : j + 1;
        } else {
          content = str[i] || "";
          i++;
        }
        push(pos, content);
      } else {
        push("n", ch);
        i++;
      }
    }
    flush();
    // Slå sammen tilbake til en liste av {pos,text}-grupper.
    hit = groups.filter((g) => g.text.length);
    mathCache.set(str, hit);
    return hit;
  }

  // Skriver en matematisk setning med ekte hevet/senket skrift.
  // Eksempel: "r_1 = c · Δt_1" eller "|p − s_2|^2 = r_2^2".
  function drawMath(ctx, x, y, str, opts = {}) {
    const size = opts.size ?? 38;
    const color = opts.color || C.paperBright;
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.002) return 0;
    const groups = parseMath(str);
    const italic = opts.italic !== false;
    ctx.save();
    ctx.translate(x, y);
    if (opts.rotate) ctx.rotate(opts.rotate);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    if (opts.shadow) {
      ctx.shadowColor = "rgba(2,6,12,0.9)";
      ctx.shadowBlur = opts.shadowBlur || 8;
      ctx.shadowOffsetY = 1;
    }
    let cx = 0;
    const gapsN = size * 0.012;
    for (const grp of groups) {
      const small = grp.pos !== "n";
      const px = small ? size * 0.64 : size;
      ctx.font = `${italic ? "italic " : ""}${px}px ${FONT.math}`;
      const dy = grp.pos === "sub" ? size * 0.2 : grp.pos === "sup" ? -size * 0.47 : 0;
      const w = ctx.measureText(grp.text).width;
      ctx.fillText(grp.text, cx, dy);
      cx += w + (small ? size * 0.015 : gapsN);
    }
    ctx.restore();
    return cx;
  }
  G.drawMath = drawMath;

  // Linje under en formel eller et ord, som med fargestift.
  function underline(ctx, x, y, w, color, opts = {}) {
    sketchLine(ctx, x, y, x + w, y, {
      color,
      width: opts.width ?? 4,
      alpha: opts.alpha ?? 0.9,
      seed: opts.seed ?? 7,
      roughness: opts.roughness ?? 2.2,
      passes: 2,
    });
  }
  G.underline = underline;

  /* ── små markeringsgrep ───────────────────────────────────── */
  function glowDot(ctx, x, y, r, color, alpha = 1, halo = 4.5) {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * halo);
    g.addColorStop(0, rgba(mixWhite(color, 0.25), 0.58 * alpha));
    g.addColorStop(0.2, rgba(color, 0.36 * alpha));
    g.addColorStop(0.55, rgba(color, 0.12 * alpha));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * halo, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = rgba(mixWhite(color, 0.55), alpha);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  G.glowDot = glowDot;

  function ringMarker(ctx, x, y, r, color, opts = {}) {
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0) return;
    const seed = opts.seed ?? 13;
    sketchCircle(ctx, x, y, r, {
      color,
      width: opts.width ?? 3.5,
      alpha,
      seed,
      roughness: opts.roughness ?? 1.15,
      glow: opts.glow !== false,
      passes: 2,
      step: 6,
    });
    if (opts.fill) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = rgba(color, 0.16 * alpha);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  G.ringMarker = ringMarker;

  function crossMark(ctx, x, y, size, color, opts = {}) {
    const progress = clamp(opts.progress ?? 1);
    if (progress <= 0) return;
    const alpha = opts.alpha ?? 1;
    const a = size;
    strokeSketch(ctx, [{ x: x - a, y: y - a }, { x: x + a, y: y + a }], {
      color, width: opts.width ?? 4.5, alpha, seed: opts.seed ?? 31,
      progress, roughness: 2.4, glow: opts.glow ?? true,
    });
    strokeSketch(ctx, [{ x: x + a, y: y - a }, { x: x - a, y: y + a }], {
      color, width: opts.width ?? 4.5, alpha, seed: (opts.seed ?? 31) + 7.1,
      progress, roughness: 2.4, glow: opts.glow ?? true,
    });
  }
  G.crossMark = crossMark;

  function checkMark(ctx, x, y, size, color, opts = {}) {
    const progress = clamp(opts.progress ?? 1);
    if (progress <= 0) return;
    const pts = [
      { x: x - size, y: y },
      { x: x - size * 0.25, y: y + size * 0.68 },
      { x: x + size * 1.15, y: y - size * 0.85 },
    ];
    strokeSketch(ctx, pts, {
      color, width: opts.width ?? 5, alpha: opts.alpha ?? 1, seed: opts.seed ?? 53,
      progress, roughness: 1.8, glow: opts.glow ?? true,
    });
  }
  G.checkMark = checkMark;

  // Kulen/sirkelen får et mykt, nesten vannfarget indre. Ingen hard kant –
  // bare fargestoff som tetner mot randen, uten en tegnet ytterkontur.
  function softOrb(ctx, cx, cy, r, color, alpha = 1, opts = {}) {
    if (alpha <= 0.002 || r <= 1) return;
    ctx.save();
    // «screen» blander fargene lysere der to kuler overlapper, uten at alt
    // brenner ut til hvitt slik «lighter» fort gjør med fire kuler.
    ctx.globalCompositeOperation = "screen";
    const inner = opts.inner ?? 0.05;
    const rim = opts.rim ?? 0.2;
    const g = ctx.createRadialGradient(cx, cy, r * 0.04, cx, cy, r * 1.025);
    g.addColorStop(0, rgba(color, inner * alpha));
    g.addColorStop(0.38, rgba(color, (inner + 0.02) * alpha));
    g.addColorStop(0.72, rgba(color, (inner + rim) * 0.46 * alpha));
    g.addColorStop(0.9, rgba(color, rim * alpha));
    g.addColorStop(0.975, rgba(color, rim * 0.58 * alpha));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.025, 0, TAU);
    ctx.fill();
    // En sjelden, myk indre «penselstrøk»-bue som antyder dybde, ikke en kant.
    if (opts.hatch !== false) {
      const a0 = (opts.hatchAngle ?? 0) + 0.4;
      const rr = r * 0.8;
      ctx.strokeStyle = rgba(color, rim * 0.34 * alpha);
      ctx.lineWidth = Math.max(2, r * 0.012);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, rr, a0, a0 + 0.95);
      ctx.stroke();
    }
    ctx.restore();
  }
  G.softOrb = softOrb;

  // Myk mørk kant mot fortellingskolonnen. Den legges oppå ferdig tegnet
  // illustrasjon, slik at fargestoffet kan flyte helt ut til kanten uten
  // at noe blir kuttet av en hard rektangel-clip.
  function fadeEdges(ctx, strength = 1) {
    ctx.save();
    let g = ctx.createLinearGradient(1264, 0, 1512, 0);
    g.addColorStop(0, "rgba(5,9,15,0)");
    g.addColorStop(0.48, `rgba(5,9,15,${0.66 * strength})`);
    g.addColorStop(1, `rgba(5,9,15,${0.97 * strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(1264, 0, W - 1264, H);
    g = ctx.createLinearGradient(0, 958, 0, H);
    g.addColorStop(0, "rgba(5,9,15,0)");
    g.addColorStop(1, `rgba(5,9,15,${0.62 * strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 958, W, H - 958);
    ctx.restore();
  }
  G.fadeEdges = fadeEdges;

  // Klassisk, lett fargestiftfylt sirkel (2D-kartet).
  function circleWash(ctx, cx, cy, r, color, alpha = 1) {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    g.addColorStop(0, rgba(color, 0.034 * alpha));
    g.addColorStop(0.72, rgba(color, 0.06 * alpha));
    g.addColorStop(0.93, rgba(color, 0.1 * alpha));
    g.addColorStop(1, rgba(color, 0.04 * alpha));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  G.circleWash = circleWash;

  G.UI_COLORS = {
    flat: C.gold,
    clock: C.gold,
    space: C.teal,
    orbit: C.coral,
    doppler: C.gold,
    echo: C.sky,
    jam: C.warn,
    intro: C.gold,
    finale: C.paper,
  };

  // Enkel kollisjonssjekk for tekst som skal ligge fint i illustrasjonen.
  G.fitText = (ctx, text, maxWidth, size, family, weight = 400, style = "normal") => {
    let px = size;
    while (px > 8) {
      ctx.save();
      ctx.font = `${style} ${weight} ${px}px ${family}`;
      const w = ctx.measureText(text).width;
      ctx.restore();
      if (w <= maxWidth) break;
      px -= 1;
    }
    return px;
  };
})();
