/* ──────────────────────────────────────────────────────────────
   scenes.js – fortellingen: ni kapitler, én sammenhengende film
   ────────────────────────────────────────────────────────────── */
(function () {
  "use strict";
  const G = window.GPS;
  const {
    C, FONT, ART, TAU, clamp, lerp, mix, mixWhite, rgba, seg, band, smooth,
    easeOut, easeOutQuint, easeInOut, easeInOutSine, easeOutBack, easeIn,
  } = G;

  const W = 1920;
  const H = 1080;
  const PI = Math.PI;

  function clipArt(ctx) {
    // Bevisst ingen hard rektangel-clip: fargestoffet skal kunne flyte ut
    // mot kantene. Mot fortellingskolonnen og avspilleren bruker vi en myk
    // overgang i stedet (G.fadeEdges).
  }

  function bg(ctx, variant, t) {
    G.paintBackground(ctx, variant, t);
  }

  function satLabel(ctx, str, x, y, color, opts = {}) {
    G.drawText(ctx, str, x, y, {
      face: "hand",
      size: opts.size ?? 26,
      color: opts.color || mixWhite(color, 0.35),
      alpha: opts.alpha ?? 1,
      shadow: true,
      shadowBlur: 10,
      rotate: opts.rotate ?? -0.018,
      align: opts.align || "left",
    });
  }

  // Et lite håndskrevet notat med mykt mørkt underlag, slik at formelen
  // kan ligge oppå både papir, stjerner og halvgjennomsiktige kuler.
  function noteScrim(ctx, alpha, x = 84, y = 112, w = 520, h = 125) {
    if (alpha <= 0.002) return;
    G.softScrim(ctx, x + w / 2, y + h / 2, w * 0.64, h * 0.9, 0.62 * alpha);
  }

  function lineNote(ctx, str, x, y, color, alpha, size = 24) {
    G.drawText(ctx, str, x, y, {
      face: "hand",
      size,
      color: color || C.muted,
      alpha,
      rotate: -0.008,
      shadow: true,
      shadowBlur: 7,
    });
  }

  function labelWithLeader(ctx, text, x, y, tx, ty, color, alpha, opts = {}) {
    if (alpha <= 0.003) return;
    const seed = opts.seed ?? 23;
    const size = opts.size ?? 25;
    G.sketchLine(ctx, x + (opts.lineOffX ?? 0), y + (opts.lineOffY ?? 6), tx, ty, {
      color,
      width: 2,
      alpha: alpha * 0.62,
      seed,
      roughness: 1.4,
      passes: 1,
    });
    G.glowDot(ctx, tx, ty, 3.2, color, alpha * 0.9, 3.4);
    G.drawText(ctx, text, x, y, {
      face: "hand",
      size,
      color,
      alpha,
      align: opts.align || "left",
      shadow: true,
      shadowBlur: 8,
      rotate: opts.rotate ?? -0.015,
    });
  }

  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 0 · ÅPNING
     ══════════════════════════════════════════════════════════════ */
  function renderIntro(ctx, t) {
    bg(ctx, "intro", t);
    const dur = 12;
    ctx.save();
    clipArt(ctx);

    // Varm horisont bak bilen.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const warm = ctx.createRadialGradient(860, 905, 20, 860, 880, 560);
    warm.addColorStop(0, "rgba(255,182,112,0.19)");
    warm.addColorStop(0.42, "rgba(255,152,95,0.075)");
    warm.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(ART.x, ART.y, ART.w, ART.h);
    ctx.restore();

    // En myk, mørk ås ved horisonten.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(40, 930);
    ctx.bezierCurveTo(250, 856, 520, 880, 760, 892);
    ctx.bezierCurveTo(980, 902, 1170, 858, 1342, 880);
    ctx.lineTo(1342, 960);
    ctx.lineTo(40, 960);
    ctx.closePath();
    const hill = ctx.createLinearGradient(0, 850, 0, 960);
    hill.addColorStop(0, "rgba(32,45,55,0.45)");
    hill.addColorStop(1, "rgba(6,10,16,0.92)");
    ctx.fillStyle = hill;
    ctx.fill();
    ctx.restore();

    // En stor, rolig bane som satellittene sitter på.
    const orbitC = { x: 784, y: 420 };
    const orbitRx = 478;
    const orbitRy = 300;
    const orbitRot = -0.29;
    const orbitPoint = (a) => {
      const ex = Math.cos(a) * orbitRx;
      const ey = Math.sin(a) * orbitRy;
      return {
        x: orbitC.x + ex * Math.cos(orbitRot) - ey * Math.sin(orbitRot),
        y: orbitC.y + ex * Math.sin(orbitRot) + ey * Math.cos(orbitRot),
      };
    };
    const orbitArc = [];
    for (let a = -1.24; a <= 1.48; a += 0.035) orbitArc.push(orbitPoint(a));
    G.strokeSketch(ctx, orbitArc, {
      color: C.paper,
      width: 2.2,
      alpha: 0.2,
      seed: 3.7,
      roughness: 1.7,
      passes: 2,
      step: 12,
    });

    // Bilen kommer sakte til syne og ruller et lite stykke inn i bildet.
    const carX = 878 + 26 * easeInOut(clamp(t / 9));
    const carY = 915;
    const carScale = 0.92;
    const bounce = Math.sin(t * 4.6) * 0.55 + Math.sin(t * 2.3) * 0.4;
    const antenna = G.carSideAntenna(carX, carY, carScale, { bounce });

    // Veien under bilen.
    G.sketchLine(ctx, 60, 939, 1332, 919, {
      color: C.paper,
      width: 4.2,
      alpha: 0.28,
      seed: 11,
      roughness: 2.0,
    });
    G.sketchLine(ctx, 60, 962, 1332, 943, {
      color: C.paper,
      width: 2.2,
      alpha: 0.13,
      seed: 12,
      roughness: 2.2,
      passes: 1,
    });
    for (let i = 0; i < 13; i++) {
      const u = ((i / 13 + (t * 0.009) % 1) % 1);
      const x = 80 + u * 1220;
      const y = 951 - u * 19;
      G.sketchLine(ctx, x, y, x + 30, y - 0.5, {
        color: C.paper,
        width: 2.6,
        alpha: 0.2,
        seed: 60 + i,
        roughness: 0.9,
        passes: 1,
      });
    }

    // Fire satellitter rundt banen.
    const introSats = [
      { a: -1.05, color: C.coral },
      { a: -0.38, color: C.teal },
      { a: 0.4, color: C.gold },
      { a: 1.2, color: C.lilac },
    ];
    const introSatPts = introSats.map((s, i) => {
      const a = s.a + Math.sin(t * 0.13 + i * 1.7) * 0.012;
      return { p: orbitPoint(a), color: s.color, i };
    });

    // Tynne, fargede forbindelser ned mot antennen.
    for (const s of introSatPts) {
      const p = s.p;
      G.strokeSketch(ctx, [{ x: p.x, y: p.y + 30 }, antenna], {
        color: s.color,
        width: 1.9,
        alpha: 0.2,
        seed: 30 + s.i,
        roughness: 1.3,
        passes: 1,
        glow: true,
        glowAlpha: 0.45,
      });
    }

    G.drawCarSide(ctx, carX, carY, carScale, {
      wheelPhase: t * 2.1,
      bounce,
    });

    for (const s of introSatPts) {
      const float = Math.sin(t * 0.52 + s.i * 1.4) * 4;
      G.drawSatellite(ctx, s.p.x, s.p.y + float, 0.58, s.color, {
        angle: -0.22 + s.i * 0.14,
        glow: true,
      });
      G.glowDot(ctx, s.p.x, s.p.y + float, 2.2, s.color, 0.75, 4);
    }
    G.glowDot(ctx, antenna.x, antenna.y, 4.2, C.gold, 0.95, 5.5);

    // Tittelen. Den er synlig fra første bilde, slik at filmen åpner rolig
    // og ikke med en tom skjerm.
    const titleIn = 0.88 + 0.12 * easeOut(clamp(t / 1.6));
    G.softScrim(ctx, 420, 398, 600, 320, 0.5);
    G.drawText(ctx, "GPS  ·  EN HÅNDTEGNET FORKLARING", 136, 229, {
      face: "sans",
      size: 13.5,
      weight: 650,
      color: C.gold,
      letterSpacing: 3.5,
      alpha: titleIn,
    });
    G.drawText(ctx, "Prikken", 126, 356, {
      face: "serif",
      size: 140,
      color: C.paperBright,
      alpha: titleIn,
      shadow: true,
      shadowBlur: 28,
    });
    G.drawText(ctx, "der alt møtes", 128, 474, {
      face: "serif",
      size: 122,
      color: C.paperBright,
      alpha: titleIn,
      shadow: true,
      shadowBlur: 28,
    });
    // Fargestiftstrek under tittelen, med fire små satellittfarger.
    const ul = clamp((t - 0.2) / 1.9);
    G.sketchLine(ctx, 132, 498, 132 + 506 * easeOut(ul), 498, {
      color: C.gold,
      width: 5.5,
      alpha: 0.9,
      seed: 18,
      roughness: 2.8,
      glow: true,
    });
    [C.coral, C.teal, C.gold, C.lilac].forEach((c, i) => {
      G.glowDot(ctx, 154 + i * 24, 498, 3.4, c, 0.95, 4);
    });
    G.drawText(ctx, "En håndtegnet reise gjennom GPS – fra én sirkel", 136, 554, {
      face: "serif",
      size: 29,
      style: "italic",
      color: "rgba(243,238,226,0.82)",
      alpha: titleIn,
    });
    G.drawText(ctx, "til fire kuler, og en bil som vet hvor den er.", 136, 594, {
      face: "serif",
      size: 29,
      style: "italic",
      color: "rgba(243,238,226,0.82)",
      alpha: titleIn,
    });
    ctx.restore();
    G.fadeEdges(ctx, 0.86);
  }

  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 1 OG 2 · DEN FLATE VERDENEN
     ══════════════════════════════════════════════════════════════ */
  // P er bilens posisjon i kartplanet. Alle fire sirkler går gjennom P.
  const FLAT = {
    P: { x: 700, y: 500 },
    sats: [
      { x: 250, y: 355, color: C.coral, name: "S1", off: { x: -105, y: -165 } },
      { x: 1085, y: 340, color: C.teal, name: "S2", off: { x: 130, y: -150 } },
      { x: 290, y: 830, color: C.gold, name: "S3", off: { x: -115, y: 165 } },
      { x: 1080, y: 810, color: C.lilac, name: "S4", off: { x: 125, y: 155 } },
    ],
  };
  FLAT.sats.forEach((s) => {
    s.r = Math.hypot(FLAT.P.x - s.x, FLAT.P.y - s.y);
  });
  const Q12 = G.circleIntersections(FLAT.sats[0], FLAT.sats[0].r, FLAT.sats[1], FLAT.sats[1].r)
    .sort((a, b) => Math.hypot(a.x - FLAT.P.x, a.y - FLAT.P.y) - Math.hypot(b.x - FLAT.P.x, b.y - FLAT.P.y))[1];

  const ROAD = {
    left: { p0: { x: -110, y: 748 }, p1: { x: 130, y: 690 }, p2: { x: 430, y: 556 }, p3: { x: 700, y: 500 } },
    right: { p0: { x: 700, y: 500 }, p1: { x: 930, y: 458 }, p2: { x: 1120, y: 436 }, p3: { x: 1390, y: 452 } },
  };

  // ── felles hjelpere for det flate kartet ─────────────────────
  function flatWashes(ctx, state) {
    for (let i = 0; i < 4; i++) {
      const s = state[i];
      if (!s || s.circleP <= 0.001) continue;
      const r = FLAT.sats[i].r + (s.extra || 0);
      const a = clamp(s.circleP * 2.4) * (s.circleAlpha ?? 1);
      G.circleWash(ctx, FLAT.sats[i].x, FLAT.sats[i].y, r, FLAT.sats[i].color, a * 0.88);
      if ((s.extra || 0) > 0.4 && s.showOriginal) {
        // Den opprinnelige, kortere sirkelen ligger som en blek skygge.
        const r0 = FLAT.sats[i].r;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const ring = ctx.createRadialGradient(FLAT.sats[i].x, FLAT.sats[i].y, r0 * 0.93, FLAT.sats[i].x, FLAT.sats[i].y, r0 * 1.02);
        ring.addColorStop(0, rgba(FLAT.sats[i].color, 0));
        ring.addColorStop(0.6, rgba(FLAT.sats[i].color, 0.035 * (s.extra / 30) * (s.circleAlpha ?? 1)));
        ring.addColorStop(1, rgba(FLAT.sats[i].color, 0));
        ctx.fillStyle = ring;
        ctx.beginPath();
        ctx.arc(FLAT.sats[i].x, FLAT.sats[i].y, r0 * 1.02, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function flatRoad(ctx) {
    const fillCurve = (curve, flip) => {
      const pts = [];
      const n = 38;
      const half = 27;
      const A = [];
      const B = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const p = G.cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, u);
        const tng = G.cubicTangent(curve.p0, curve.p1, curve.p2, curve.p3, u);
        const len = Math.hypot(tng.x, tng.y) || 1;
        const nx = -tng.y / len;
        const ny = tng.x / len;
        A.push({ x: p.x + nx * half, y: p.y + ny * half });
        B.push({ x: p.x - nx * half, y: p.y - ny * half });
      }
      return { A, B };
    };
    const L = fillCurve(ROAD.left);
    const R = fillCurve(ROAD.right);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(L.A[0].x, L.A[0].y);
    for (const p of L.A) ctx.lineTo(p.x, p.y);
    for (let i = L.B.length - 1; i >= 0; i--) ctx.lineTo(L.B[i].x, L.B[i].y);
    ctx.closePath();
    ctx.moveTo(R.A[0].x, R.A[0].y);
    for (const p of R.A) ctx.lineTo(p.x, p.y);
    for (let i = R.B.length - 1; i >= 0; i--) ctx.lineTo(R.B[i].x, R.B[i].y);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 420, 0, 760);
    g.addColorStop(0, "rgba(35,48,62,0.86)");
    g.addColorStop(0.5, "rgba(25,37,49,0.86)");
    g.addColorStop(1, "rgba(17,27,38,0.88)");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();

    // Kant og midtlinje.
    for (const side of ["A", "B"]) {
      G.strokeSketch(ctx, L[side], {
        color: C.paper, width: 2.7, alpha: 0.28, seed: 70 + (side === "A" ? 0 : 5),
        roughness: 1.5, passes: 2, step: 11,
      });
      G.strokeSketch(ctx, R[side], {
        color: C.paper, width: 2.7, alpha: 0.28, seed: 80 + (side === "A" ? 0 : 5),
        roughness: 1.5, passes: 2, step: 11,
      });
    }
    // Stiplede midtlinjer – korte håndtegnede strøk, ikke prikker.
    for (const curve of [ROAD.left, ROAD.right]) {
      for (let i = 0; i < 7; i++) {
        const u0 = 0.06 + i * 0.133;
        const u1 = u0 + 0.052;
        const p0 = G.cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, u0);
        const p1 = G.cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, u1);
        G.sketchLine(ctx, p0.x, p0.y, p1.x, p1.y, {
          color: C.paper, width: 3.4, alpha: 0.24, seed: 100 + i + (curve === ROAD.right ? 20 : 0),
          roughness: 1.0, passes: 1,
        });
      }
    }
  }

  function flatTrees(ctx, alpha = 1) {
    if (alpha <= 0.002) return;
    const trees = [
      [622, 150, 27], [672, 122, 22], [754, 137, 29], [818, 170, 24],
      [590, 246, 25], [760, 268, 24], [610, 318, 20], [838, 262, 19],
    ];
    for (let i = 0; i < trees.length; i++) {
      const [x, y, s] = trees[i];
      G.drawTree(ctx, x, y, s, alpha * (0.36 + (i % 3) * 0.08), mix(C.mint, C.teal, 0.35));
    }
    G.drawText(ctx, "veien", 902, 554, {
      face: "hand", size: 23, color: "rgba(238,232,217,0.36)", alpha, rotate: 0.03,
    });
  }

  function flatCircleOutlines(ctx, state) {
    for (let i = 0; i < 4; i++) {
      const s = state[i];
      if (!s || s.circleP <= 0.001 || s.circleAlpha <= 0.002) continue;
      const sat = FLAT.sats[i];
      const r = sat.r + (s.extra || 0);
      const cp = s.circleP;
      const start = Math.atan2(FLAT.P.y - sat.y, FLAT.P.x - sat.x);
      const sweep = TAU * cp;
      const pts = G.circlePoints(sat.x, sat.y, r, { start, sweep, step: 10 });
      G.strokeSketch(ctx, pts, {
        color: sat.color,
        width: 4.2,
        alpha: (s.outlineAlpha ?? 1) * 0.95,
        seed: 300 + i * 17,
        roughness: 1.8,
        passes: 2,
        closed: cp >= 0.999,
        glow: true,
        glowAlpha: 0.7,
        step: 8,
      });
      if ((s.extra || 0) > 0.4 && s.showOriginal) {
        G.strokeSketch(ctx, G.circlePoints(sat.x, sat.y, sat.r, { start, sweep: TAU, step: 11 }), {
          color: sat.color,
          width: 2.2,
          alpha: 0.25 * (s.circleAlpha ?? 1) * clamp((s.extra || 0) / 10),
          seed: 520 + i * 9,
          roughness: 1.6,
          passes: 1,
          closed: true,
          glow: false,
        });
      }
    }
  }

  function flatSatelliteDraw(ctx, i, enter, t, opts = {}) {
    if (enter <= 0.001) return;
    const fade = opts.alpha ?? 1;
    if (fade <= 0.002) return;
    const sat = FLAT.sats[i];
    const e = easeOut(clamp(enter));
    const x = sat.x + (1 - e) * sat.off.x;
    const y = sat.y + (1 - e) * sat.off.y;
    const alpha = clamp(enter * 3.2) * fade;
    // En svak bane bak satellitten mens den kommer inn.
    if (enter < 0.999) {
      const trail = [];
      for (let k = 0; k <= 14; k++) {
        const u = clamp(enter - (1 - k / 14) * 0.38);
        const te = easeOut(u);
        trail.push({ x: sat.x + (1 - te) * sat.off.x, y: sat.y + (1 - te) * sat.off.y });
      }
      G.strokeSketch(ctx, trail, {
        color: sat.color, width: 2.2, alpha: alpha * 0.28, seed: 700 + i, roughness: 1.2, passes: 1,
      });
    }
    G.drawSatellite(ctx, x, y, 0.66, sat.color, {
      angle: -0.17 + (1 - e) * 0.55 * Math.sign(sat.off.x || 1) * 0.45,
      alpha,
    });
    const tagA = clamp((enter - 0.45) / 0.45) * fade;
    satLabel(ctx, sat.name, sat.x + 26, sat.y - 57, sat.color, {
      size: 28,
      alpha: tagA,
    });
  }

  function flatCarU(ctx, u, alpha = 1) {
    const p = G.cubicPoint(ROAD.left.p0, ROAD.left.p1, ROAD.left.p2, ROAD.left.p3, u);
    const tng = G.cubicTangent(ROAD.left.p0, ROAD.left.p1, ROAD.left.p2, ROAD.left.p3, u);
    const angle = Math.atan2(tng.y, tng.x);
    G.drawCarTop(ctx, p.x, p.y, angle, 0.98, { alpha });
    return { x: p.x, y: p.y, angle };
  }

  function otherIntersection(i, j, extra = 0) {
    const a = FLAT.sats[i];
    const b = FLAT.sats[j];
    const pts = G.circleIntersections(a, a.r + extra, b, b.r + extra);
    if (!pts.length) return null;
    return pts.sort((p, q) => Math.hypot(p.x - FLAT.P.x, p.y - FLAT.P.y) - Math.hypot(q.x - FLAT.P.x, q.y - FLAT.P.y))[1] || pts[0];
  }

  function errorTriangle(extra) {
    const pts = [];
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      const a = FLAT.sats[i];
      const b = FLAT.sats[j];
      const hits = G.circleIntersections(a, a.r + extra, b, b.r + extra);
      if (!hits.length) continue;
      hits.sort((p, q) => Math.hypot(p.x - FLAT.P.x, p.y - FLAT.P.y) - Math.hypot(q.x - FLAT.P.x, q.y - FLAT.P.y));
      pts.push(hits[0]);
    }
    if (pts.length < 3) return pts;
    const cx = (pts[0].x + pts[1].x + pts[2].x) / 3;
    const cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
    return pts.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  }

  // Alle radiuslinjer, alle vinkler og alle satellitt-kanter for de aktive.
  function drawFlatGeometry(ctx, count, progress, opts = {}) {
    if (progress <= 0.001) return;
    const alpha = opts.alpha ?? 1;
    const P = FLAT.P;
    const active = [];
    for (let i = 0; i < count; i++) active.push(FLAT.sats[i]);
    // Polygon mellom satellittene, tynt som en blyantkonstruksjon.
    if (count >= 3) {
      const order = count === 4 ? [0, 1, 3, 2] : [0, 1, 2];
      const edgeP = easeOut(clamp(progress * 1.25 - 0.15));
      for (let k = 0; k < order.length; k++) {
        const a = FLAT.sats[order[k]];
        const b = FLAT.sats[order[(k + 1) % order.length]];
        G.sketchLine(ctx, a.x, a.y, b.x, b.y, {
          color: C.paper, width: 1.8, alpha: 0.24 * alpha * edgeP,
          seed: 820 + k + count * 7, roughness: 1.5, passes: 1,
        });
      }
    } else if (count === 2) {
      const edgeP = easeOut(clamp(progress * 1.5 - 0.3));
      G.sketchLine(ctx, active[0].x, active[0].y, active[1].x, active[1].y, {
        color: C.paper, width: 2.2, alpha: 0.34 * alpha * edgeP,
        seed: 811, roughness: 1.5, passes: 1,
      });
    }

    // Vinkelbuer ved P, en for hvert par. De ligger i ulike radier for å
    // ikke skjære gjennom hverandre, og holdes svake så radiuslinjene og
    // selve skjæringspunktene er det som dominerer.
    const pairs = [];
    for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) pairs.push([i, j]);
    const angleBase = count === 2 ? 84 : count === 3 ? 88 : 100;
    const angleAlpha = count === 2 ? 0.55 : count === 3 ? 0.3 : 0.18;
    pairs.forEach(([i, j], k) => {
      const a = FLAT.sats[i];
      const b = FLAT.sats[j];
      const a1 = Math.atan2(a.y - P.y, a.x - P.x);
      const a2 = Math.atan2(b.y - P.y, b.x - P.x);
      let diff = a2 - a1;
      while (diff > PI) diff -= TAU;
      while (diff < -PI) diff += TAU;
      const rr = (opts.angleBase ?? angleBase) + k * (count >= 3 ? 8 : 0);
      const p = easeOut(clamp(progress * 1.3 - 0.18 - k * 0.04));
      if (p <= 0) return;
      const pts = G.circlePoints(P.x, P.y, rr, { start: a1, sweep: diff * p, step: 6 });
      G.strokeSketch(ctx, pts, {
        color: C.paper,
        width: 2,
        alpha: alpha * angleAlpha,
        seed: 860 + k + count * 17,
        roughness: 1.1,
        passes: 1,
      });
      if (opts.labelAngle && count === 2 && k === 0) {
        const mid = a1 + diff * 0.5;
        const lx = P.x + Math.cos(mid) * (rr + 42) - 9;
        const ly = P.y + Math.sin(mid) * (rr + 42) + 10;
        G.drawMath(ctx, lx, ly, "θ", {
          size: 35,
          color: C.paperBright,
          alpha: alpha * clamp(p * 0.9),
          shadow: true,
          shadowBlur: 8,
        });
      }
    });

    // Radier til alle aktive satellitter.
    active.forEach((sat, i) => {
      const p = easeOut(clamp(progress * 1.35 - i * 0.07));
      if (p <= 0) return;
      const ex = lerp(sat.x, P.x, p);
      const ey = lerp(sat.y, P.y, p);
      G.sketchLine(ctx, sat.x, sat.y, ex, ey, {
        color: mixWhite(sat.color, 0.4),
        width: 2.4,
        alpha: 0.86 * alpha,
        seed: 900 + i + count * 13,
        roughness: 1.2,
        passes: 2,
        progress: 1,
      });
      if (p > 0.72) {
        const lx = lerp(sat.x, P.x, 0.52);
        const ly = lerp(sat.y, P.y, 0.52);
        const dx = P.x - sat.x;
        const dy = P.y - sat.y;
        const len = Math.hypot(dx, dy) || 1;
        const ox = -dy / len;
        const oy = dx / len;
        G.drawMath(ctx, lx + ox * 22 - 14, ly + oy * 22 + 8, `r_${i + 1}`, {
          size: 31,
          color: mixWhite(sat.color, 0.5),
          alpha: alpha * clamp((p - 0.72) / 0.28),
          shadow: true,
          shadowBlur: 8,
        });
      }
    });
  }

  function drawFixRing(ctx, alpha, radius = 61, color = C.gold) {
    if (alpha <= 0.002) return;
    G.ringMarker(ctx, FLAT.P.x, FLAT.P.y, radius, color, {
      alpha,
      width: 3.4,
      seed: 44,
      fill: false,
    });
  }

  function flatNoteR(ctx, alpha) {
    noteScrim(ctx, alpha, 80, 104, 360, 122);
    G.drawMath(ctx, 88, 154, "r_1 = c · Δt_1", {
      size: 44, color: C.paperBright, alpha, shadow: true, shadowBlur: 10,
    });
    G.underline(ctx, 92, 169, 252, C.coral, { alpha: alpha * 0.8, seed: 5, width: 4.2 });
    lineNote(ctx, "lysets fart ganger gangtiden", 92, 204, "rgba(232,226,211,0.66)", alpha, 22);
  }

  function flatNoteCos(ctx, alpha) {
    noteScrim(ctx, alpha, 80, 96, 610, 135);
    G.drawMath(ctx, 88, 143, "r_1^2 + r_2^2 − 2 r_1 r_2 cos θ = d_{12}^2", {
      size: 33, color: C.paperBright, alpha, shadow: true, shadowBlur: 9,
    });
    G.underline(ctx, 92, 157, 512, C.teal, { alpha: alpha * 0.72, seed: 9, width: 4 });
    lineNote(ctx, "cosinussetningen i trekanten vår", 92, 194, "rgba(232,226,211,0.66)", alpha, 22);
  }

  function flatNoteCircle(ctx, alpha, text = "én ligning per satellitt  ·  tre sirkler → ett punkt") {
    noteScrim(ctx, alpha, 80, 96, 680, 138);
    G.drawMath(ctx, 88, 146, "(x − x_1)^2 + (y − y_1)^2 = r_1^2", {
      size: 35, color: C.paperBright, alpha, shadow: true, shadowBlur: 9,
    });
    G.underline(ctx, 92, 160, 458, C.gold, { alpha: alpha * 0.72, seed: 13, width: 4 });
    lineNote(ctx, text, 92, 197, "rgba(232,226,211,0.66)", alpha, 22);
  }

  function flatNoteClock(ctx, alpha) {
    noteScrim(ctx, alpha, 80, 96, 760, 140);
    G.drawMath(ctx, 88, 146, "(x − x_i)^2 + (y − y_i)^2 = (r_i + c · b)^2", {
      size: 32, color: C.paperBright, alpha, shadow: true, shadowBlur: 9,
    });
    G.underline(ctx, 92, 160, 560, C.gold, { alpha: alpha * 0.72, seed: 17, width: 4 });
    lineNote(ctx, "klokkeavviket b gjør alle radiene like mye for lange", 92, 197, "rgba(232,226,211,0.66)", alpha, 22);
  }

  function flatNoteFour(ctx, alpha) {
    noteScrim(ctx, alpha, 80, 96, 610, 136);
    lineNote(ctx, "I 3D trenger vi:", 92, 136, "rgba(232,226,211,0.62)", alpha, 23);
    G.drawMath(ctx, 92, 194, "x, y, z, b   →   4 satellitter", {
      size: 36, color: C.paperBright, alpha, shadow: true, shadowBlur: 9, italic: false,
    });
    G.underline(ctx, 94, 207, 500, C.gold, { alpha: alpha * 0.72, seed: 21, width: 4 });
  }

  /* ── kapittel 1: 1, 2, 3 satellitter i 2D ─────────────────── */
  function renderFlat(ctx, t) {
    const dur = 60;
    bg(ctx, "flat", t);
    ctx.save();
    clipArt(ctx);

    const satEnter = [
      { start: 6.25, dur: 1.75 },
      { start: 21.8, dur: 1.75 },
      { start: 45.0, dur: 1.75 },
      { start: 999, dur: 1 },
    ];
    const circleStart = [9.25, 24.65, 47.65, 999];
    const state = [];
    satEnter.forEach((e, i) => {
      const enter = clamp((t - e.start) / e.dur);
      const circleP = easeInOut(clamp((t - circleStart[i]) / (i === 0 ? 3.5 : i === 1 ? 3.25 : 3.8)));
      state.push({ enter, circleP, extra: 0, circleAlpha: 1, showOriginal: false });
    });

    // Kartet bygges opp i riktig lagrekkefølge.
    flatWashes(ctx, state);
    flatRoad(ctx);
    flatTrees(ctx);
    flatCircleOutlines(ctx, state);

    // To-satellitt-geometrien og radikalaksen.
    const g2 = band(t, 27.9, 45.4, 1.1, 0.9);
    if (g2 > 0) {
      const prog2 = clamp((t - 27.9) / 2.9);
      drawFlatGeometry(ctx, 2, prog2, { alpha: g2, labelAngle: true });
      // Radikalaksen gjennom de to skjæringspunktene.
      const Q = Q12;
      const P = FLAT.P;
      const dx = P.x - Q.x;
      const dy = P.y - Q.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const pRad = easeOut(clamp((t - 28.4) / 2.2));
      if (pRad > 0) {
        const a0 = { x: Q.x - ux * 150, y: Q.y - uy * 150 };
        const a1 = { x: Q.x + ux * (len + 170), y: Q.y + uy * (len + 170) };
        G.sketchLine(ctx, a0.x, a0.y, a1.x, a1.y, {
          color: C.gold, width: 2.4, alpha: 0.42 * g2,
          seed: 970, roughness: 1.3, passes: 1, glow: true, glowAlpha: 0.4,
        });
        // Liten ledetekst et stykke unna bilen, med en tynn strek bort til aksen.
        const lx = Q.x + 46;
        const ly = Q.y + 98;
        G.sketchLine(ctx, lx - 4, ly - 4, Q.x + 5, ly - 16, {
          color: C.gold, width: 1.8, alpha: 0.48 * g2, seed: 972, roughness: 1.1, passes: 1,
        });
        G.drawText(ctx, "radikalakse", lx, ly, {
          face: "hand", size: 23, color: "rgba(255,209,102,0.72)", alpha: g2,
          shadow: true, shadowBlur: 8, rotate: -0.012,
        });
      }
    }

    // Tre-satellitt-geometrien.
    const g3 = band(t, 51.0, 60.8, 1.1, 0.7);
    if (g3 > 0) {
      drawFlatGeometry(ctx, 3, clamp((t - 51.0) / 2.9), { alpha: g3 });
    }

    // Q-markøren: det andre skjæringspunktet mellom sirkel 1 og 2.
    const qIn = band(t, 27.8, 29.4, 0.8, 0.01);
    const qStay = clamp((t - 27.8) / 0.9);
    const qReject = easeOut(clamp((t - 38.8) / 1.5));
    const qFade = 1 - easeInOut(clamp((t - 41.1) / 1.1));
    if (t >= 27.8 && t < 43.0) {
      const qa = clamp((t - 27.8) / 0.9) * qFade;
      if (qa > 0.003) {
        G.ringMarker(ctx, Q12.x, Q12.y, 16, C.paperBright, {
          alpha: qa * (1 - qReject * 0.55), width: 3.2, seed: 39, fill: false, glow: true,
        });
        G.glowDot(ctx, Q12.x, Q12.y, 3.2, C.paperBright, qa * 0.85, 4.5);
        if (qReject > 0.02) {
          G.crossMark(ctx, Q12.x, Q12.y, 21, C.coral, {
            progress: qReject, alpha: qa, width: 4.8, seed: 47,
          });
        }
        // Et lite «Q» og en forklarende håndskrift.
        const gone = qReject * 0.65;
        G.drawText(ctx, "Q", Q12.x + 27, Q12.y - 1, {
          face: "hand", size: 31, color: C.paperBright, alpha: qa * (1 - gone), shadow: true, shadowBlur: 8,
        });
        G.drawText(ctx, qReject > 0.25 ? "ikke på veien" : "mulig punkt", Q12.x + 28, Q12.y + 27, {
          face: "hand", size: 24,
          color: qReject > 0.25 ? C.coral : "rgba(238,232,217,0.72)",
          alpha: qa, shadow: true, shadowBlur: 8, rotate: -0.02,
        });
      }
    }

    // Bilen kjører inn og stopper der den er.
    const u = easeOut(clamp((t - 0.45) / 5.55));
    const car = flatCarU(ctx, u, clamp((t - 0.3) * 2.2));
    // Når bilen har stoppet, markerer vi mottakerpunktet forsiktig.
    const stopp = clamp((t - 26.2) / 1.2);
    const fixAlpha = stopp * (0.48 + 0.3 * (1 - easeInOut(clamp((t - 51.2) / 1.5))));
    drawFixRing(ctx, fixAlpha * 0.9, 64, C.gold);
    if (t > 5.8) {
      // En bitteliten tekst nær bilen når punktet er låst.
      const unique = band(t, 51.5, 60.8, 0.8, 0.7);
      if (unique > 0) {
        G.drawText(ctx, "én løsning", FLAT.P.x - 104, FLAT.P.y - 77, {
          face: "hand", size: 27, color: C.gold, alpha: unique, shadow: true, shadowBlur: 9, rotate: -0.035,
        });
      }
    }
    // Stor, myk låsering ved det unike treffpunktet.
    const unique = band(t, 51.5, 60.8, 0.7, 0.7);
    if (unique > 0) {
      G.glowDot(ctx, FLAT.P.x, FLAT.P.y, 4.5, C.gold, unique * 0.9, 6);
      G.ringMarker(ctx, FLAT.P.x, FLAT.P.y, 70, C.gold, {
        alpha: unique * 0.5, width: 2.2, seed: 52, fill: false, glow: true,
      });
    }

    // Satellittene ligger over kartet, men under notatene.
    for (let i = 0; i < 4; i++) flatSatelliteDraw(ctx, i, state[i].enter, t);

    // Håndskrevne notater som følger fortellingen.
    flatNoteR(ctx, band(t, 9.3, 22.0, 0.8, 0.7));
    flatNoteCos(ctx, band(t, 27.8, 38.5, 0.9, 0.7));
    flatNoteCircle(ctx, band(t, 47.5, 59.4, 0.9, 0.7));

    ctx.restore();
    G.fadeEdges(ctx, 1);
    G.drawChapterCard(ctx, CHAPTER_BY_ID.flat, t, { start: 0.55, end: 4.75 });
  }

  /* ── kapittel 2: feiltrekanten og den fjerde satellitten ───── */
  function renderClock(ctx, t) {
    bg(ctx, "flat", t);
    ctx.save();
    clipArt(ctx);

    // Klokkefeilen vokser, ligger der en stund, og krymper mot null.
    let extra = 38 * easeInOut(clamp((t - 2.9) / 3.5));
    if (t > 18.6) extra = 38 * (1 - easeInOut(clamp((t - 18.6) / 4.4)));
    const bias = clamp(extra / 12);
    const s4enter = clamp((t - 12.2) / 1.8);
    const s4circle = easeInOut(clamp((t - 14.2) / 3.5));
    const state = [
      { enter: 1, circleP: 1, extra, circleAlpha: 1, showOriginal: true, outlineAlpha: 1 - 0.2 * bias },
      { enter: 1, circleP: 1, extra, circleAlpha: 1, showOriginal: true, outlineAlpha: 1 - 0.2 * bias },
      { enter: 1, circleP: 1, extra, circleAlpha: 1, showOriginal: true, outlineAlpha: 1 - 0.2 * bias },
      { enter: s4enter, circleP: s4circle, extra, circleAlpha: 1, showOriginal: true, outlineAlpha: 1 - 0.2 * bias },
    ];

    // De tre første sirklene får en litt blekere rolle mens feiltrekanten
    // vises, slik at den gule trekanten er det som fanger blikket.
    const triAlpha = band(t, 6.1, 23.0, 1.0, 1.1) * 0.95;

    flatWashes(ctx, state);
    flatRoad(ctx);
    flatTrees(ctx);
    // Ekstra vask inne i feiltrekanten.
    if (triAlpha > 0.003) {
      const tri = errorTriangle(extra);
      if (tri.length === 3) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.beginPath();
        ctx.moveTo(tri[0].x, tri[0].y);
        ctx.lineTo(tri[1].x, tri[1].y);
        ctx.lineTo(tri[2].x, tri[2].y);
        ctx.closePath();
        const cx = (tri[0].x + tri[1].x + tri[2].x) / 3;
        const cy = (tri[0].y + tri[1].y + tri[2].y) / 3;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 95);
        g.addColorStop(0, rgba(C.gold, 0.26 * triAlpha));
        g.addColorStop(1, rgba(C.gold, 0.025 * triAlpha));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
      }
    }
    flatCircleOutlines(ctx, state);

    // Feiltrekanten: de tre sirklene møtes ikke lenger i ett punkt, men
    // omslutter et lite, trekantet område rundt P.
    if (triAlpha > 0.003) {
      const tri = errorTriangle(extra);
      if (tri.length === 3) {
        const pts = [...tri, tri[0]];
        G.strokeSketch(ctx, pts, {
          color: C.gold, width: 4.2, alpha: triAlpha, seed: 401, roughness: 1.6, passes: 2,
          closed: true, glow: true, glowAlpha: 0.9,
        });
        // Hjørnene får små, varme prikker.
        tri.forEach((p, i) => G.glowDot(ctx, p.x, p.y, 3.6, C.gold, triAlpha * 0.95, 4.6));
        // Håndskrevet ledetekst mot trekanten.
        const cx = (tri[0].x + tri[1].x + tri[2].x) / 3;
        const cy = (tri[0].y + tri[1].y + tri[2].y) / 3;
        labelWithLeader(ctx, "feiltrekanten", FLAT.P.x + 100, FLAT.P.y - 96, tri[1].x - 6, cy - 16, C.gold, triAlpha, {
          seed: 417, size: 28, lineOffX: 130, lineOffY: 94, align: "left",
        });
        lineNote(ctx, "alle radiene er litt for lange", FLAT.P.x + 100, FLAT.P.y - 54, "rgba(238,232,211,0.62)", triAlpha * 0.9, 21);
      }
    }

    // Geometri for de tre og deretter alle fire satellittene.
    const g3 = 1 - easeInOut(clamp((t - 1.1) / 1.9));
    if (g3 > 0) drawFlatGeometry(ctx, 3, 1, { alpha: g3 * 0.9 });
    const g4p = clamp((t - 23.0) / 3.1);
    const g4a = band(t, 23.0, 38.8, 0.8, 0.8);
    if (g4a > 0) drawFlatGeometry(ctx, 4, g4p, { alpha: g4a });

    // Bilen står der den stoppet i forrige kapittel.
    flatCarU(ctx, 1, 1);
    drawFixRing(ctx, 0.78 * (1 - 0.72 * bias), 64, C.gold);

    // En myk «låst»-ring når feiltrekanten faller sammen til ett punkt.
    const solve = seg(t, 22.5, 24.6);
    if (t > 22.3 && t < 25.6) {
      const p = easeOut(clamp(solve));
      G.ringMarker(ctx, FLAT.P.x, FLAT.P.y, 68 + p * 46, C.gold, {
        alpha: (1 - p) * 0.85, width: 3, seed: 433, fill: false, glow: true,
      });
      G.glowDot(ctx, FLAT.P.x, FLAT.P.y, 4.8, C.gold, (1 - p) * 0.9, 6);
    }
    const solved = band(t, 23.0, 38.8, 0.7, 0.8);
    if (solved > 0.003) {
      G.ringMarker(ctx, FLAT.P.x, FLAT.P.y, 70, C.gold, {
        alpha: solved * 0.58, width: 2.3, seed: 451, fill: false, glow: true,
      });
      G.glowDot(ctx, FLAT.P.x, FLAT.P.y, 4.4, C.gold, solved * 0.9, 5.5);
    }

    for (let i = 0; i < 4; i++) flatSatelliteDraw(ctx, i, state[i].enter, t);

    // Notatene.
    flatNoteClock(ctx, band(t, 2.9, 23.2, 0.8, 0.8) * clamp(extra / 22 + 0.25));
    flatNoteFour(ctx, band(t, 23.6, 37.5, 0.9, 0.8));

    ctx.restore();
    G.fadeEdges(ctx, 1);
    G.drawChapterCard(ctx, CHAPTER_BY_ID.clock, t, { start: 0.55, end: 4.3 });
  }

  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 3 · ROMLIGE KULER
     ══════════════════════════════════════════════════════════════ */
  const v3 = {
    norm: (a) => Math.hypot(a.x, a.y, a.z),
    dot: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z,
    sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
    add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }),
    scale: (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k }),
    cross: (a, b) => ({
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x,
    }),
  };

  // Tre kuler som alle går gjennom P = (0,0,0) og det felles punktet R.
  // Den fjerde går bare gjennom P. Det gir den naturskjønne «to kandidater»-
  // geometrien: P på jorden og R ute i rommet.
  const SPACE_SATS = [
    { p: { x: -3.82940909, y: 3.99310549, z: -1.01227303 }, color: C.coral, name: "S1", entry: { x: -225, y: -160 } },
    { p: { x: 4.05088681, y: 3.80916581, z: 1.13262195 }, color: C.teal, name: "S2", entry: { x: 240, y: -150 } },
    { p: { x: -1.04800661, y: -2.13317823, z: 5.94284648 }, color: C.gold, name: "S3", entry: { x: -200, y: 180 } },
    { p: { x: 4.6, y: -3.0, z: -1.4 }, color: C.lilac, name: "S4", entry: { x: 240, y: 175 } },
  ];
  SPACE_SATS.forEach((s) => {
    s.r = v3.norm(s.p);
    s.ui = 0;
  });
  const SPACE_ORIGIN = { x: 0, y: 0, z: 0 };

  function tripleOtherPoint(a, b, c) {
    const n1 = v3.sub(b, a);
    const n2 = v3.sub(c, a);
    const dir = v3.cross(n1, n2);
    const denom = v3.dot(dir, dir);
    if (Math.abs(denom) < 1e-8) return null;
    const k = (2 * v3.dot(dir, a)) / denom;
    return v3.scale(dir, k);
  }
  const SPACE_R = tripleOtherPoint(SPACE_SATS[0].p, SPACE_SATS[1].p, SPACE_SATS[2].p);

  function spherePairCircle(a, b) {
    const ra = a.r;
    const rb = b.r;
    const diff = v3.sub(b.p, a.p);
    const d = v3.norm(diff);
    const n = v3.scale(diff, 1 / d);
    const along = (ra * ra - rb * rb + d * d) / (2 * d);
    const center = v3.add(a.p, v3.scale(n, along));
    const rhoSq = ra * ra - along * along;
    if (rhoSq <= 0) return null;
    const helper = Math.abs(n.x) < 0.8 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
    const uRaw = v3.cross(n, helper);
    const u = v3.scale(uRaw, 1 / v3.norm(uRaw));
    const v = v3.cross(n, u);
    const rho = Math.sqrt(rhoSq);
    // Start buen nærmest mulig P, slik at skjæringen «vokser ut» fra bilen.
    let bestI = 0;
    let bestD = Infinity;
    const N = 112;
    for (let i = 0; i < N; i++) {
      const ang = (i / N) * TAU;
      const p = v3.add(center, v3.add(v3.scale(u, Math.cos(ang) * rho), v3.scale(v, Math.sin(ang) * rho)));
      const dd = v3.dot(p, p);
      if (dd < bestD) {
        bestD = dd;
        bestI = i;
      }
    }
    const pts = [];
    for (let k = 0; k < N; k++) {
      const ang = ((k + bestI) / N) * TAU;
      pts.push(v3.add(center, v3.add(v3.scale(u, Math.cos(ang) * rho), v3.scale(v, Math.sin(ang) * rho))));
    }
    return { pts, center, radius: rho, normal: n };
  }

  const SPACE_PAIRS = [
    { i: 0, j: 1, circle: spherePairCircle(SPACE_SATS[0], SPACE_SATS[1]) },
    { i: 0, j: 2, circle: spherePairCircle(SPACE_SATS[0], SPACE_SATS[2]) },
    { i: 1, j: 2, circle: spherePairCircle(SPACE_SATS[1], SPACE_SATS[2]) },
    { i: 0, j: 3, circle: spherePairCircle(SPACE_SATS[0], SPACE_SATS[3]) },
    { i: 1, j: 3, circle: spherePairCircle(SPACE_SATS[1], SPACE_SATS[3]) },
    { i: 2, j: 3, circle: spherePairCircle(SPACE_SATS[2], SPACE_SATS[3]) },
  ];
  SPACE_PAIRS.forEach((pair, idx) => {
    pair.a = SPACE_SATS[pair.i].color;
    pair.b = SPACE_SATS[pair.j].color;
    pair.color = mixWhite(mix(pair.a, pair.b, 0.5), 0.22);
    pair.seed = 1200 + idx * 23;
  });

  function makeSpaceCam(t) {
    const zoomP = easeInOut(clamp((t - 65.4) / 8.0));
    const manual = G.camManual || { yaw: 0, pitch: 0 };
    const yaw = Math.sin(t * 0.07 + 0.35) * 0.07 + manual.yaw;
    const pitch = 0.095 + Math.sin(t * 0.055 + 1.4) * 0.018 + manual.pitch;
    const zoom = lerp(1, 1.5, zoomP);
    return {
      yaw,
      pitch,
      scale: 52 * zoom,
      ox: lerp(690, 642, zoomP),
      oy: lerp(510, 588, zoomP),
      zoom,
      zoomP,
    };
  }

  function proj3(p, cam) {
    const cy = Math.cos(cam.yaw);
    const sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    const x1 = p.x * cy + p.z * sy;
    const z1 = -p.x * sy + p.z * cy;
    const y1 = p.y;
    const y2 = y1 * cp - z1 * sp;
    const z2 = y1 * sp + z1 * cp;
    return { x: cam.ox + x1 * cam.scale, y: cam.oy - y2 * cam.scale, depth: z2 };
  }

  function drawSpaceTriad(ctx, alpha) {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const ox = 112;
    const oy = 850;
    G.sketchArrow(ctx, ox, oy, ox + 54, oy, {
      color: C.paper, width: 2, alpha: 0.38, seed: 1501, roughness: 1.1, head: 10, passes: 1,
    });
    G.sketchArrow(ctx, ox, oy, ox, oy - 54, {
      color: C.paper, width: 2, alpha: 0.38, seed: 1502, roughness: 1.1, head: 10, passes: 1,
    });
    G.sketchArrow(ctx, ox, oy, ox + 34, oy - 34, {
      color: C.paper, width: 2, alpha: 0.34, seed: 1503, roughness: 1.1, head: 9, passes: 1,
    });
    G.drawText(ctx, "x", ox + 62, oy + 7, { face: "math", style: "italic", size: 24, color: C.paper, alpha: 0.46 });
    G.drawText(ctx, "y", ox - 8, oy - 62, { face: "math", style: "italic", size: 24, color: C.paper, alpha: 0.46 });
    G.drawText(ctx, "z", ox + 38, oy - 36, { face: "math", style: "italic", size: 24, color: C.paper, alpha: 0.4 });
    ctx.restore();
  }

  function drawSpaceAxesHint(ctx, alpha) {
    if (alpha <= 0.003) return;
    G.drawText(ctx, "dra for å vri rommet", 100, 902, {
      face: "hand", size: 21, color: "rgba(238,232,217,0.44)", alpha, rotate: -0.02, shadow: true, shadowBlur: 6,
    });
  }

  function spaceNoteScrim(ctx, alpha, x = 80, y = 96, w = 690, h = 145) {
    if (alpha <= 0.002) return;
    G.softScrim(ctx, x + w / 2, y + h / 2, w * 0.62, h * 0.92, 0.66 * alpha);
  }

  function spaceNoteOne(ctx, alpha) {
    if (alpha <= 0.002) return;
    spaceNoteScrim(ctx, alpha, 78, 94, 620, 132);
    G.drawMath(ctx, 88, 148, "|p − s_1| = r_1", {
      size: 42, color: C.paperBright, alpha, shadow: true, shadowBlur: 10,
    });
    G.underline(ctx, 92, 163, 238, C.coral, { alpha: alpha * 0.8, seed: 31, width: 4.2 });
    lineNote(ctx, "alle punkter på kuleflaten har samme avstand", 92, 202, "rgba(232,226,211,0.66)", alpha, 22);
  }

  function spaceNotePlane(ctx, alpha) {
    if (alpha <= 0.002) return;
    spaceNoteScrim(ctx, alpha, 78, 88, 640, 154);
    G.drawMath(ctx, 88, 134, "|p − s_1|^2 = r_1^2", {
      size: 30, color: C.paperBright, alpha, shadow: true, shadowBlur: 8,
    });
    G.drawMath(ctx, 88, 171, "|p − s_2|^2 = r_2^2", {
      size: 30, color: C.paperBright, alpha, shadow: true, shadowBlur: 8,
    });
    G.sketchLine(ctx, 88, 185, 420, 185, {
      color: C.paper, width: 2.4, alpha: alpha * 0.5, seed: 33, roughness: 1.3, passes: 1,
    });
    G.drawText(ctx, "trekk fra", 434, 182, {
      face: "hand", size: 20, color: "rgba(232,226,211,0.55)", alpha, rotate: -0.01,
    });
    lineNote(ctx, "planet  ∩  kule  =  sirkel", 88, 217, C.paperBright, alpha, 26);
  }

  function spaceNoteThree(ctx, alpha) {
    if (alpha <= 0.002) return;
    spaceNoteScrim(ctx, alpha, 78, 94, 560, 128);
    G.drawText(ctx, "3 kuler  →  2 punkter", 90, 150, {
      face: "hand", size: 38, color: C.paperBright, alpha, shadow: true, shadowBlur: 9, rotate: -0.012,
    });
    lineNote(ctx, "det ene kan forkastes: bilen er på jorden", 92, 196, "rgba(232,226,211,0.66)", alpha, 22);
  }

  function spaceNoteFour(ctx, alpha) {
    if (alpha <= 0.002) return;
    spaceNoteScrim(ctx, alpha, 78, 94, 600, 140);
    lineNote(ctx, "fire målinger  ·  fire ukjente", 92, 132, "rgba(232,226,211,0.62)", alpha, 23);
    G.drawMath(ctx, 92, 186, "x, y, z, b   →   4 kuler", {
      size: 36, color: C.paperBright, alpha, shadow: true, shadowBlur: 9, italic: false,
    });
    G.underline(ctx, 94, 199, 466, C.teal, { alpha: alpha * 0.72, seed: 37, width: 4 });
  }

  function drawSpaceEarthBlob(ctx, x, y, w, h, seed, alpha = 1) {
    ctx.save();
    ctx.beginPath();
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      const k = 0.78 + 0.22 * G.hash(seed + i * 2.17);
      const px = x + Math.cos(a) * (w / 2) * k;
      const py = y + Math.sin(a) * (h / 2) * k;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(53,109,92,${0.34 * alpha})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(172,226,198,${0.2 * alpha})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawSpaceEarth(ctx, cam, zoomP) {
    if (zoomP <= 0.002) return null;
    const carScale = 1.06;
    const cx = cam.ox;
    const groundY = cam.oy + 104 * carScale;
    const Re = 1500;
    const cy = groundY + Re;

    ctx.save();
    ctx.globalAlpha = zoomP;

    // Varm og kald glød langs horisonten, som en atmosfære i motlys.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    let g = ctx.createLinearGradient(0, groundY - 290, 0, groundY + 230);
    g.addColorStop(0, "rgba(95,160,210,0)");
    g.addColorStop(0.58, "rgba(80,155,200,0.06)");
    g.addColorStop(0.82, "rgba(255,176,110,0.12)");
    g.addColorStop(0.92, "rgba(255,205,150,0.08)");
    g.addColorStop(1, "rgba(40,70,90,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, groundY - 300, ART.x + ART.w + 100, 560);
    ctx.restore();

    // Selve kloden – en veldig stor sirkel, slik at horisonten krummer seg
    // naturlig over bildet.
    const eg = ctx.createRadialGradient(cx, cy, Re * 0.52, cx, cy, Re);
    eg.addColorStop(0, "#06121c");
    eg.addColorStop(0.5, "#0b2030");
    eg.addColorStop(0.83, "#11364a");
    eg.addColorStop(0.945, "#1b5065");
    eg.addColorStop(0.985, "#448ea5");
    eg.addColorStop(1, "#71bdce");
    ctx.beginPath();
    ctx.arc(cx, cy, Re, 0, TAU);
    ctx.fillStyle = eg;
    ctx.fill();

    // Alt det følgende ligger inne på kloden.
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, Re, 0, TAU);
    ctx.clip();

    // Strøk av land og hav. Ikke et kart, men en antydning.
    for (let i = 0; i < 4; i++) {
      const rr = Re - 130 - i * 105;
      const a0 = -Math.PI / 2 - 0.74;
      const a1 = -Math.PI / 2 + 0.74;
      G.strokeSketch(ctx, G.circlePoints(cx, cy, rr, { start: a0, sweep: a1 - a0, step: 18 }), {
        color: C.paper, width: 1.7, alpha: 0.075, seed: 1600 + i, roughness: 2.2, passes: 1,
      });
    }
    drawSpaceEarthBlob(ctx, cx - 400, groundY + 150, 330, 100, 11, 0.86);
    drawSpaceEarthBlob(ctx, cx + 250, groundY + 180, 400, 120, 23, 0.8);
    drawSpaceEarthBlob(ctx, cx - 30, groundY + 370, 300, 100, 37, 0.7);
    drawSpaceEarthBlob(ctx, cx + 560, groundY + 110, 220, 76, 49, 0.66);
    drawSpaceEarthBlob(ctx, cx - 640, groundY + 250, 240, 90, 57, 0.6);
    drawSpaceEarthBlob(ctx, cx + 80, groundY + 120, 170, 56, 71, 0.5);

    // En og annen sky som en lys, myk strek.
    for (let i = 0; i < 4; i++) {
      const x = cx - 470 + i * 300 + G.hash(i + 2) * 70;
      const y = groundY + 95 + i * 36;
      G.strokeSketch(ctx, [
        { x, y },
        { x: x + 62, y: y - 12 },
        { x: x + 140, y: y - 2 },
        { x: x + 188, y: y + 8 },
      ], {
        color: C.paper, width: 8, alpha: 0.055, seed: 1660 + i, roughness: 3, passes: 1, glow: false,
      });
    }

    // Veien. Den følger klodens krumning og ender under bilen.
    const Rr = Re - 6;
    const roadHalfAngle = 0.385;
    const a0 = -Math.PI / 2 - roadHalfAngle;
    const a1 = -Math.PI / 2 + roadHalfAngle;
    ctx.save();
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, Rr, a0, a1);
    ctx.strokeStyle = "rgba(17,27,39,0.96)";
    ctx.lineWidth = 76;
    ctx.stroke();
    ctx.strokeStyle = "rgba(40,56,72,0.58)";
    ctx.lineWidth = 64;
    ctx.stroke();
    ctx.restore();
    G.strokeSketch(ctx, G.circlePoints(cx, cy, Rr + 38, { start: a0, sweep: a1 - a0, step: 14 }), {
      color: C.paper, width: 2.6, alpha: 0.28, seed: 1701, roughness: 1.7, passes: 2,
    });
    G.strokeSketch(ctx, G.circlePoints(cx, cy, Rr - 38, { start: a0, sweep: a1 - a0, step: 14 }), {
      color: C.paper, width: 2.6, alpha: 0.24, seed: 1702, roughness: 1.7, passes: 2,
    });
    for (let i = 0; i < 11; i++) {
      const start = -Math.PI / 2 - roadHalfAngle + 0.028 + i * 0.069;
      G.strokeSketch(ctx, G.circlePoints(cx, cy, Rr, { start, sweep: 0.022, step: 10 }), {
        color: C.paper, width: 3.4, alpha: 0.26, seed: 1720 + i, roughness: 0.9, passes: 1,
      });
    }
    ctx.restore(); // Earth clip

    // Tynn, lysende atmosfærekant.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.beginPath();
    ctx.arc(cx, cy, Re - 3, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5);
    ctx.strokeStyle = "rgba(150,225,245,0.22)";
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    return { cx, groundY, Re, cy, carScale };
  }

  function renderSpace(ctx, t) {
    bg(ctx, "space", t);
    const cam = makeSpaceCam(t);
    const card = CHAPTER_BY_ID.space;
    const dur = 84;

    const enterStarts = [3.0, 21.8, 38.2, 55.9];
    const curveStarts = [23.9, 40.3, 40.3, 58.0, 58.0, 58.0];
    const state = SPACE_SATS.map((s, i) => {
      const e = clamp((t - enterStarts[i]) / 2.25);
      return { enter: e, circleP: e };
    });

    // Kulen tegnes først, med myk, gjennomsiktig fargestoff.
    const sphereItems = [];
    SPACE_SATS.forEach((sat, i) => {
      const e = state[i].enter;
      if (e <= 0.001) return;
      const p = proj3(sat.p, cam);
      const ee = easeOut(e);
      const x = p.x + (1 - ee) * sat.entry.x;
      const y = p.y + (1 - ee) * sat.entry.y;
      const grow = easeOut(clamp(e * 1.04));
      const R = sat.r * cam.scale * grow;
      sphereItems.push({ i, sat, x, y, R, alpha: clamp(e * 2.4), e, ee, finalX: p.x, finalY: p.y });
    });
    // Kloden og veien dukker opp under zoomingen – bak kulene, slik at
    // fargestoffet fra kulene legger seg som et slør over landskapet.
    const earth = drawSpaceEarth(ctx, cam, cam.zoomP);
    sphereItems.sort((a, b) => a.x - b.x);
    for (const it of sphereItems) {
      const zoomDim = 1 - 0.14 * cam.zoomP;
      G.softOrb(ctx, it.x, it.y, it.R, it.sat.color, it.alpha * zoomDim, {
        inner: 0.05,
        rim: 0.2,
        hatch: true,
        hatchAngle: it.i * 1.3,
      });
    }

    const carScale = 1.06;
    const groundY = cam.oy + 104 * carScale;
    const carAlpha = easeInOut(clamp((t - 69.0) / 4.2));

    // Skjæringssirklene. De ligger som lysende, sammenhengende striper –
    // aldri stiplet – og får en farge som er en blanding av de to kulene.
    const zoomCurveOld = 1 - 0.72 * cam.zoomP;
    const zoomCurveNew = 1 - 0.12 * cam.zoomP;
    SPACE_PAIRS.forEach((pair, idx) => {
      const e1 = state[pair.i].enter;
      const e2 = state[pair.j].enter;
      if (e1 < 0.985 || e2 < 0.985) return;
      const cp = easeOut(clamp((t - curveStarts[idx]) / 1.65));
      if (cp <= 0.001) return;
      let a = 0.94;
      if (idx < 3) {
        a *= t >= 55.9 ? lerp(0.78, 0.5, easeInOut(clamp((t - 55.9) / 1.5))) : 0.86;
        a *= zoomCurveOld;
      } else {
        a *= zoomCurveNew;
      }
      const pts = pair.circle.pts.map((p) => proj3(p, cam));
      G.strokeSketch(ctx, pts, {
        color: pair.color,
        width: 4.7,
        alpha: a * 0.95,
        seed: pair.seed,
        roughness: 1.7,
        passes: 2,
        closed: cp >= 0.999,
        progress: cp,
        glow: true,
        glowAlpha: 0.9,
        step: 9,
      });
    });

    // En ledetekst for den første skjæringssirkelen.
    const labelA = band(t, 24.6, 37.9, 0.9, 0.7) * (1 - cam.zoomP);
    if (labelA > 0.003 && state[0].enter > 0.985 && state[1].enter > 0.985) {
      const pts = SPACE_PAIRS[0].circle.pts.map((p) => proj3(p, cam));
      // Velg et punkt på høyre side, et stykke fra midten, og skriv
      // ledeteksten på venstre side av buen så den ikke kolliderer med S2.
      let best = pts[0];
      for (const p of pts) {
        if (p.y > 130 && p.y < 760 && p.x > best.x && p.x < 1130) best = p;
      }
      const lx = clamp(best.x - 30, 700, 900);
      const ly = clamp(best.y - 34, 200, 680);
      labelWithLeader(ctx, "skjæringssirkel", lx, ly, best.x - 3, best.y - 4, C.teal, labelA, {
        seed: 1801, size: 25, lineOffX: 12, lineOffY: 8, align: "right",
      });
    }

    // Satellittene kommer flyvende inn, med en løkke av fargestift etter seg.
    for (const it of sphereItems) {
      const { sat, i, e, ee } = it;
      const tagA = clamp((e - 0.45) / 0.45) * (1 - clamp(cam.zoomP * 2.0));
      const glyphA = clamp(e * 2) * (1 - clamp(cam.zoomP * 2.0));
      if (glyphA > 0.003) {
        if (e < 0.999) {
          const trail = [];
          for (let k = 0; k <= 16; k++) {
            const pe = easeOut(clamp(e - (1 - k / 16) * 0.28));
            const tangle = e;
            trail.push({
              x: it.finalX + (1 - pe) * sat.entry.x,
              y: it.finalY + (1 - pe) * sat.entry.y,
            });
          }
          G.strokeSketch(ctx, trail, {
            color: sat.color, width: 2.4, alpha: 0.3 * glyphA, seed: 1840 + i, roughness: 1.6, passes: 1, glow: true,
          });
        }
        G.softScrim(ctx, it.x, it.y, 74, 78, 0.36 * glyphA);
        G.drawSatellite(ctx, it.x, it.y, 0.8, sat.color, {
          angle: -0.2 + (1 - ee) * 0.55 * Math.sign(sat.entry.x) * 0.5,
          alpha: glyphA,
        });
        if (tagA > 0.003) {
          satLabel(ctx, sat.name, it.x + 28, it.y + 62, sat.color, {
            size: 29, alpha: tagA,
          });
        }
      }
    }

    // Bilen og jordoverflaten i innzoomingens siste del.
    if (carAlpha > 0.003) {
      G.drawCarSide(ctx, cam.ox - 8 * carScale, groundY, carScale, {
        alpha: carAlpha,
        wheelPhase: 0.3,
        bounce: 0,
      });
    }

    // P er alltid der bilen er. R er den andre kandidaten fra de tre første.
    const P2 = proj3(SPACE_ORIGIN, cam);
    const pAlpha = cam.zoomP > 0.4 ? 1 : 1;
    const Pshow = clamp(t / 1.2);
    G.glowDot(ctx, P2.x, P2.y, 4.8, C.gold, Pshow * 0.92 * (0.82 + 0.18 * cam.zoomP), 6);
    if (t > 23.0 && cam.zoomP < 0.6) {
      const pa = clamp((t - 23.0) / 1.0) * (1 - smooth(cam.zoomP / 0.6));
      G.ringMarker(ctx, P2.x, P2.y, 19, C.gold, {
        alpha: pa * 0.9, width: 3, seed: 1851, fill: false, glow: true,
      });
      G.drawText(ctx, "P", P2.x + 26, P2.y + 9, {
        face: "hand", size: 31, color: C.paperBright, alpha: pa, shadow: true, shadowBlur: 8,
      });
    }

    // Den andre kandidaten R, og forkastelsen av den.
    if (SPACE_R) {
      const R2 = proj3(SPACE_R, cam);
      const ra = band(t, 42.3, 66.2, 0.9, 1.0) * (1 - smooth(clamp((cam.zoomP - 0.015) / 0.16)));
      if (ra > 0.003) {
        const rejected = easeOut(clamp((t - 48.5) / 1.5));
        G.ringMarker(ctx, R2.x, R2.y, 17, C.paperBright, {
          alpha: ra * (1 - rejected * 0.45), width: 3, seed: 1867, fill: false, glow: true,
        });
        G.glowDot(ctx, R2.x, R2.y, 3.8, C.paperBright, ra * 0.9, 5);
        if (rejected > 0.01) {
          G.crossMark(ctx, R2.x, R2.y, 22, C.coral, {
            progress: rejected, alpha: ra, width: 4.9, seed: 1881,
          });
        }
        G.drawText(ctx, "R", R2.x + 33, R2.y - 2, {
          face: "hand", size: 31, color: C.paperBright, alpha: ra * (1 - rejected * 0.45), shadow: true, shadowBlur: 8,
        });
        G.drawText(ctx, rejected > 0.4 ? "ikke på jorden" : "mulig punkt", R2.x + 34, R2.y + 26, {
          face: "hand", size: 23,
          color: rejected > 0.4 ? C.coral : "rgba(238,232,217,0.72)",
          alpha: ra, shadow: true, shadowBlur: 8, rotate: -0.015,
        });
      }
    }

    // Notatene svever øverst til venstre, med et mykt mørkt underlag.
    const zoomFade = 1 - clamp(cam.zoomP * 2.4);
    spaceNoteOne(ctx, band(t, 6.5, 21.9, 0.9, 0.8) * zoomFade);
    spaceNotePlane(ctx, band(t, 24.2, 38.1, 0.9, 0.7) * zoomFade);
    spaceNoteThree(ctx, band(t, 42.2, 55.4, 0.9, 0.7) * zoomFade);
    spaceNoteFour(ctx, band(t, 58.1, 67.6, 0.9, 0.9) * zoomFade);

    // Et lite koordinatkors og et hint om at rommet kan vris.
    const uiA = (1 - clamp(cam.zoomP * 2.4)) * clamp(t / 1.5);
    drawSpaceTriad(ctx, uiA * 0.9);
    drawSpaceAxesHint(ctx, uiA * 0.9);

    G.fadeEdges(ctx, 1);
    G.drawChapterCard(ctx, card, t, { start: 0.55, end: 4.7 });
  }

  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 4 · BANEN OG KONTROLLSEGMENTET
     ══════════════════════════════════════════════════════════════ */
  const ORB = {
    E: { x: 632, y: 870 },
    R: 300,
    rx: 600,
    ry: 470,
    rot: -0.14,
    stations: [-2.08, -1.57, -1.02],
  };
  ORB.stationsPx = ORB.stations.map((th) => ({
    th,
    x: ORB.E.x + ORB.R * Math.cos(th),
    y: ORB.E.y + ORB.R * Math.sin(th),
    nx: Math.cos(th),
    ny: Math.sin(th),
  }));

  function orbitPoint(a, drift = 0) {
    const lx = ORB.rx * Math.cos(a);
    const ly = ORB.ry * Math.sin(a);
    const c = Math.cos(ORB.rot);
    const s = Math.sin(ORB.rot);
    const x = lx * c - ly * s;
    const y = lx * s + ly * c;
    const rr = Math.hypot(x, y) || 1;
    return {
      x: ORB.E.x + x + (x / rr) * drift,
      y: ORB.E.y + y + (y / rr) * drift,
      baseX: ORB.E.x + x,
      baseY: ORB.E.y + y,
      nx: x / rr,
      ny: y / rr,
    };
  }

  function orbitAt(t) {
    return -2.25 + 1.9 * easeInOut(clamp(t / 47.2));
  }

  function drawOrbitGlobe(ctx, t) {
    const { E, R } = ORB;
    ctx.save();

    // Atmosfæren rundt kloden.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    let g = ctx.createRadialGradient(E.x, E.y, R * 0.93, E.x, E.y, R * 1.31);
    g.addColorStop(0, "rgba(92,185,220,0.24)");
    g.addColorStop(0.32, "rgba(80,160,200,0.11)");
    g.addColorStop(1, "rgba(70,150,195,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(E.x, E.y, R * 1.31, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Kloden.
    const eg = ctx.createRadialGradient(E.x - 30, E.y - 40, R * 0.1, E.x, E.y, R);
    eg.addColorStop(0, "#0b1b28");
    eg.addColorStop(0.55, "#102e42");
    eg.addColorStop(0.83, "#174258");
    eg.addColorStop(0.955, "#2b6d86");
    eg.addColorStop(1, "#73bfd1");
    ctx.beginPath();
    ctx.arc(E.x, E.y, R, 0, TAU);
    ctx.fillStyle = eg;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(E.x, E.y, R, 0, TAU);
    ctx.clip();
    // Land og hav, som løse, håndtegnede felt.
    drawSpaceEarthBlob(ctx, E.x - 150, E.y - 200, 235, 86, 81, 0.9);
    drawSpaceEarthBlob(ctx, E.x + 92, E.y - 160, 270, 96, 93, 0.82);
    drawSpaceEarthBlob(ctx, E.x - 45, E.y - 66, 200, 76, 105, 0.72);
    drawSpaceEarthBlob(ctx, E.x + 190, E.y - 266, 130, 48, 117, 0.68);
    drawSpaceEarthBlob(ctx, E.x - 236, E.y - 78, 150, 60, 129, 0.62);
    drawSpaceEarthBlob(ctx, E.x + 36, E.y - 268, 150, 48, 139, 0.55);
    for (let i = 0; i < 4; i++) {
      const rr = R * (0.46 + i * 0.135);
      G.strokeSketch(ctx, G.circlePoints(E.x, E.y, rr, { start: -PI * 0.97, sweep: PI * 0.94, step: 16 }), {
        color: C.paper, width: 1.7, alpha: 0.07, seed: 2100 + i, roughness: 2.0, passes: 1,
      });
    }
    // Et par skyer.
    for (let i = 0; i < 3; i++) {
      const x = E.x - 190 + i * 150;
      const y = E.y - 300 + i * 35;
      G.strokeSketch(ctx, [
        { x, y }, { x: x + 56, y: y - 12 }, { x: x + 120, y: y - 4 }, { x: x + 160, y: y + 8 },
      ], { color: C.paper, width: 8, alpha: 0.05, seed: 2130 + i, roughness: 3, passes: 1 });
    }
    ctx.restore();

    // Tynn, lysende kant.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.beginPath();
    ctx.arc(E.x, E.y, R - 2, -PI * 0.86, -PI * 0.14);
    ctx.strokeStyle = "rgba(150,226,245,0.28)";
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawOrbitDish(ctx, x, y, nx, ny, scale, alpha, color) {
    if (alpha <= 0.002) return;
    const phi = Math.atan2(nx, -ny); // lokal «opp» blir radialretningen ut fra kloden
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(phi);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Mast
    ctx.strokeStyle = rgba(mixWhite(color, 0.35), 0.8);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -22);
    ctx.stroke();
    // Feste
    ctx.fillStyle = "rgba(9,18,28,0.9)";
    ctx.strokeStyle = rgba(mixWhite(color, 0.35), 0.7);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -2, 18, 6, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Parabolskål som åpner seg mot satellitten.
    ctx.beginPath();
    ctx.arc(0, -44, 22, 0, PI);
    ctx.closePath();
    ctx.fillStyle = rgba(C.ink, 0.86);
    ctx.fill();
    ctx.strokeStyle = rgba(mixWhite(color, 0.42), 0.92);
    ctx.lineWidth = 3;
    ctx.stroke();
    // Fôringsarm og fokuspunkt.
    ctx.strokeStyle = rgba(mixWhite(color, 0.45), 0.8);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(0, -64);
    ctx.stroke();
    ctx.fillStyle = rgba(mixWhite(color, 0.65), 0.95);
    ctx.beginPath();
    ctx.arc(0, -66, 4.2, 0, TAU);
    ctx.fill();
    // En liten lysbue i skålen.
    ctx.strokeStyle = rgba(color, 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -44, 13, 0.25 * PI, 0.75 * PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawEphemerisDoc(ctx, x, y, scale, alpha, rot = -0.18) {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    // Papiret
    ctx.beginPath();
    ctx.moveTo(-26, -32);
    ctx.lineTo(14, -32);
    ctx.lineTo(28, -18);
    ctx.lineTo(28, 32);
    ctx.lineTo(-26, 32);
    ctx.closePath();
    ctx.fillStyle = "#f2ead9";
    ctx.fill();
    ctx.strokeStyle = "rgba(15,25,38,0.55)";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -32);
    ctx.lineTo(14, -18);
    ctx.lineTo(28, -18);
    ctx.strokeStyle = "rgba(15,25,38,0.35)";
    ctx.lineWidth = 1.7;
    ctx.stroke();
    // "Banen" på papiret: en liten ellipse med en prikk.
    ctx.strokeStyle = "rgba(27,77,98,0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-2, -2, 15, 8, -0.25, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = rgba(C.teal, 0.95);
    ctx.beginPath();
    ctx.arc(9, -6, 3.4, 0, TAU);
    ctx.fill();
    // Linjer.
    ctx.strokeStyle = "rgba(27,77,98,0.55)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-16, 14 + i * 6.5);
      ctx.lineTo(i === 2 ? 3 : 16, 14 + i * 6.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawClockIcon(ctx, x, y, r, alpha) {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Krone og maljer
    ctx.strokeStyle = rgba(C.gold, 0.8);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - r - 2);
    ctx.lineTo(x, y - r - 10);
    ctx.moveTo(x - 7, y - r - 12);
    ctx.lineTo(x + 7, y - r - 12);
    ctx.stroke();
    ctx.fillStyle = "rgba(10,22,34,0.9)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    G.sketchCircle(ctx, x, y, r, {
      color: mixWhite(C.gold, 0.35), width: 3.2, alpha: 0.95, seed: 2211, roughness: 1.2, glow: true, glowAlpha: 0.5,
    });
    // Timevisere
    ctx.strokeStyle = C.paperBright;
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - r * 0.5);
    ctx.moveTo(x, y);
    ctx.lineTo(x + r * 0.4, y + r * 0.18);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.strokeStyle = "rgba(243,238,226,0.45)";
      ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
      ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9);
      ctx.stroke();
    }
    ctx.fillStyle = rgba(C.gold, 0.95);
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function orbitNoteScrim(ctx, alpha, x = 80, y = 96, w = 540, h = 140) {
    if (alpha <= 0.002) return;
    G.softScrim(ctx, x + w / 2, y + h / 2, w * 0.62, h * 0.92, 0.55 * alpha);
  }

  function renderOrbit(ctx, t) {
    bg(ctx, "orbit", t);
    const { E, R } = ORB;
    ctx.save();
    clipArt(ctx);

    drawOrbitGlobe(ctx, t);

    // Den forutsagte banen tegnes opp som en rolig blyantellipse.
    const orbitPts = [];
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * TAU;
      const p = orbitPoint(a, 0);
      orbitPts.push({ x: p.x, y: p.y });
    }
    G.strokeSketch(ctx, orbitPts, {
      color: C.paper,
      width: 2.7,
      alpha: 0.32,
      seed: 2301,
      roughness: 1.7,
      passes: 2,
      closed: true,
      progress: easeInOut(clamp(t / 2.6)),
      glow: false,
    });
    // En liten retningspil på banen.
    const arrowA = -1.05;
    const ap = orbitPoint(arrowA, 0);
    const ap2 = orbitPoint(arrowA + 0.08, 0);
    G.sketchArrow(ctx, ap2.x, ap2.y, ap.x, ap.y, {
      color: C.paper, width: 2, alpha: 0.3, seed: 2306, roughness: 1, head: 11, passes: 1,
    });
    G.drawText(ctx, "forutsagt bane", 146, 492, {
      face: "hand", size: 23, color: "rgba(232,226,211,0.5)", alpha: clamp(t / 2), rotate: -0.03,
      shadow: true, shadowBlur: 6,
    });

    const aSat = orbitAt(t);
    const drift = 34 * easeInOut(clamp((t - 13.2) / 7.4)) * (1 - easeInOut(clamp((t - 35.8) / 3.8)));
    const pred = orbitPoint(aSat, 0);
    const sat = orbitPoint(aSat, drift);
    const satAlpha = clamp(t / 1.1);

    // Høydelinjen fra bakken til satellitten.
    const dirLen = Math.hypot(pred.baseX - E.x, pred.baseY - E.y) || 1;
    const ux = (pred.baseX - E.x) / dirLen;
    const uy = (pred.baseY - E.y) / dirLen;
    const groundP = { x: E.x + ux * R, y: E.y + uy * R };
    const heightAlpha = clamp(t / 1.6) * (1 - 0.25 * clamp(drift / 34));
    G.sketchLine(ctx, groundP.x, groundP.y, pred.baseX, pred.baseY, {
      color: C.paper, width: 2.1, alpha: 0.3 * heightAlpha, seed: 2311, roughness: 1.3, passes: 1,
    });
    G.sketchLine(ctx, groundP.x - uy * 10, groundP.y + ux * 10, groundP.x + uy * 10, groundP.y - ux * 10, {
      color: C.paper, width: 2.4, alpha: 0.3 * heightAlpha, seed: 2312, roughness: 0.8, passes: 1,
    });
    G.drawText(ctx, "20 200 km", lerp(groundP.x, pred.baseX, 0.5) + uy * 26, lerp(groundP.y, pred.baseY, 0.5) - ux * 26, {
      face: "hand", size: 24, color: "rgba(232,226,211,0.63)", alpha: heightAlpha, rotate: 0.02,
      shadow: true, shadowBlur: 6, align: "center",
    });

    // Bakkestasjonene tegnes oppå kloden.
    const stationAlpha = clamp((t - 0.6) / 1.4);
    ORB.stationsPx.forEach((s, i) => {
      drawOrbitDish(ctx, s.x, s.y, s.nx, s.ny, 0.95, stationAlpha, i === 1 ? C.gold : C.teal);
    });
    // En liten håndskrevet merkelapp ved den midterste stasjonen.
    const stationLabelA = band(t, 12.6, 24.3, 0.8, 0.7);
    if (stationLabelA > 0.003) {
      const s0 = ORB.stationsPx[0];
      labelWithLeader(ctx, "kontrollstasjon", 144, 616, s0.x - s0.nx * 44, s0.y - s0.ny * 44, C.teal, stationLabelA, {
        seed: 2331, size: 23, lineOffX: 188, lineOffY: -10,
      });
    }

    // Radar- og klokkemålingene: tynne linjer med små målemerker.
    const trackA = band(t, 12.4, 37.2, 0.9, 0.9);
    if (trackA > 0.003) {
      ORB.stationsPx.forEach((s, i) => {
        const p = easeOut(clamp((t - 12.5 - i * 0.25) / 2.4));
        if (p <= 0) return;
        const from = { x: s.x + s.nx * 64, y: s.y + s.ny * 64 };
        const to = { x: sat.x, y: sat.y + 26 };
        const ex = lerp(from.x, to.x, p);
        const ey = lerp(from.y, to.y, p);
        G.sketchLine(ctx, from.x, from.y, ex, ey, {
          color: i === 1 ? C.gold : C.teal,
          width: 1.9,
          alpha: 0.32 * trackA,
          seed: 2340 + i,
          roughness: 1.2,
          passes: 1,
          glow: true,
          glowAlpha: 0.35,
        });
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const len = Math.hypot(dx, dy) || 1;
        const px = -dy / len;
        const py = dx / len;
        for (let k = 0; k < 3; k++) {
          const u = 0.32 + k * 0.17;
          if (u > p) continue;
          const mx = from.x + dx * u;
          const my = from.y + dy * u;
          G.sketchLine(ctx, mx - px * 7, my - py * 7, mx + px * 7, my + py * 7, {
            color: i === 1 ? C.gold : C.teal,
            width: 1.8,
            alpha: 0.34 * trackA,
            seed: 2360 + i * 7 + k,
            roughness: 0.8,
            passes: 1,
          });
        }
      });
    }

    // Avviket: satellitten har dreid bittelitt ut av den forutsagte banen.
    const driftA = band(t, 14.0, 35.6, 1.0, 0.8);
    if (drift > 1.0 && driftA > 0.003) {
      G.sketchArrow(ctx, pred.baseX, pred.baseY, sat.x, sat.y, {
        color: C.coral, width: 3.3, alpha: 0.86 * driftA, seed: 2381, roughness: 1.2, head: 14,
        glow: true, glowAlpha: 0.55,
      });
      G.ringMarker(ctx, pred.baseX, pred.baseY, 8, C.paper, {
        alpha: 0.7 * driftA, width: 2, seed: 2387, fill: false, glow: false,
      });
      const lx = sat.x + 46;
      const ly = sat.y - 24;
      G.drawText(ctx, "avvik", lx, ly, {
        face: "hand", size: 28, color: C.coral, alpha: driftA, shadow: true, shadowBlur: 8, rotate: -0.02,
      });
      lineNote(ctx, "banen har dreid litt", lx, ly + 28, "rgba(238,232,211,0.6)", driftA * 0.92, 21);
    }

    // Den nye efemeriden sendes opp fra bakken.
    const packetStart = { x: ORB.stationsPx[1].x, y: ORB.stationsPx[1].y - 64 };
    const packetEnd = { x: sat.x - 64, y: sat.y - 42 };
    const packetP = easeInOut(clamp((t - 25.5) / 4.9));
    const packetVisible = t >= 25.5 && t <= 33.3;
    if (packetVisible) {
      const ctrl = { x: (packetStart.x + packetEnd.x) / 2 - 80, y: Math.min(packetStart.y, packetEnd.y) - 130 };
      const posAt = (u) => {
        const v = 1 - u;
        return {
          x: v * v * packetStart.x + 2 * v * u * ctrl.x + u * u * packetEnd.x,
          y: v * v * packetStart.y + 2 * v * u * ctrl.y + u * u * packetEnd.y,
        };
      };
      const pathPts = [];
      for (let i = 0; i <= 30; i++) pathPts.push(posAt(i / 30));
      const pathA = band(t, 25.4, 33.4, 0.7, 0.9);
      G.strokeSketch(ctx, pathPts, {
        color: C.gold, width: 2.2, alpha: 0.26 * pathA, seed: 2401, roughness: 1.4, passes: 1,
        progress: packetP, glow: true, glowAlpha: 0.35,
      });
      const pp = posAt(packetP);
      drawEphemerisDoc(ctx, pp.x, pp.y, 0.9, pathA * (packetP > 0.02 ? 1 : 0), -0.22 + packetP * 0.28);
      if (packetP < 0.97) {
        G.drawText(ctx, "ny efemeride", pp.x + 42, pp.y + 4, {
          face: "hand", size: 24, color: C.gold, alpha: pathA * 0.95, shadow: true, shadowBlur: 8, rotate: -0.02,
        });
      }
    }
    // Når pakken har kommet frem, får satellitten en vennlig blink.
    const gotIt = clamp((t - 30.4) / 1.4) * (1 - clamp((t - 33.8) / 2.2));
    if (gotIt > 0.003) {
      G.ringMarker(ctx, sat.x, sat.y, 64 + gotIt * 14, C.gold, {
        alpha: gotIt * 0.75, width: 3, seed: 2417, fill: false, glow: true,
      });
      G.glowDot(ctx, sat.x, sat.y, 4, C.gold, gotIt * 0.9, 5);
    }
    const savedA = band(t, 30.9, 36.6, 0.8, 0.7);
    if (savedA > 0.003) {
      lineNote(ctx, "lagret om bord", sat.x - 96, sat.y + 92, C.gold, savedA, 23);
    }

    // Satellitten.
    G.softScrim(ctx, sat.x, sat.y, 86, 86, 0.4 * satAlpha);
    G.drawSatellite(ctx, sat.x, sat.y, 0.94, C.coral, {
      angle: -0.24 + 0.2 * Math.sin(t * 0.2),
      alpha: satAlpha,
    });
    G.drawText(ctx, "S1", sat.x + 32, sat.y + 64, {
      face: "hand", size: 27, color: mixWhite(C.coral, 0.35), alpha: satAlpha, shadow: true, shadowBlur: 8,
    });

    // Et lite dytt: tre støt fra en thruster og banen rettes opp.
    const puffA = band(t, 36.3, 39.6, 0.45, 0.6);
    if (puffA > 0.003) {
      const angle = -2.6;
      for (let i = 0; i < 3; i++) {
        const a = angle + (i - 1) * 0.26;
        const x0 = sat.x - 30;
        const y0 = sat.y + 20;
        G.sketchLine(ctx, x0, y0, x0 + Math.cos(a) * (26 + i * 6), y0 + Math.sin(a) * (26 + i * 6), {
          color: C.paperBright, width: 2.6, alpha: 0.55 * puffA, seed: 2430 + i, roughness: 1.5, passes: 1,
          glow: true, glowAlpha: 0.4,
        });
      }
    }
    const correctedA = band(t, 39.6, 47.6, 0.8, 0.7);
    if (correctedA > 0.003) {
      G.checkMark(ctx, sat.x + 70, sat.y - 50, 11, C.mint, {
        progress: easeOut(clamp((t - 39.7) / 1.2)), alpha: correctedA, width: 4, seed: 2444,
      });
      lineNote(ctx, "tilbake i banen", sat.x - 74, sat.y - 86, C.mint, correctedA, 24);
      // Satellitten sender posisjon og tid videre mot bakken.
      const waveA = band(t, 40.6, 47.7, 0.9, 0.8);
      if (waveA > 0.003) {
        for (let k = 0; k < 3; k++) {
          const r = 26 + k * 14;
          G.sketchArc(ctx, sat.x, sat.y + 24, r, 0.28 * PI, 0.72 * PI, {
            color: C.gold, width: 2.4, alpha: (0.55 - k * 0.12) * waveA, seed: 2460 + k, roughness: 1.2, passes: 1,
            glow: true, glowAlpha: 0.35,
          });
        }
        G.drawText(ctx, "posisjon + tid", sat.x + 38, sat.y + 124, {
          face: "hand", size: 23, color: "rgba(255,209,102,0.8)", alpha: waveA, shadow: true, shadowBlur: 6, rotate: 0.02,
        });
      }
    }

    // Notatene.
    const noteK = band(t, 4.9, 11.9, 0.8, 0.6);
    if (noteK > 0.003) {
      orbitNoteScrim(ctx, noteK, 80, 94, 560, 135);
      G.drawMath(ctx, 92, 148, "T^2 ∝ a^3", {
        size: 43, color: C.paperBright, alpha: noteK, shadow: true, shadowBlur: 10,
      });
      G.underline(ctx, 96, 163, 178, C.gold, { alpha: noteK * 0.75, seed: 41, width: 4 });
      lineNote(ctx, "Keplers tredje lov: jo lenger ut, jo roligere bane", 94, 203, "rgba(232,226,211,0.66)", noteK, 22);
    }
    const noteC = band(t, 25.1, 37.0, 0.9, 0.75);
    if (noteC > 0.003) {
      orbitNoteScrim(ctx, noteC, 80, 90, 620, 155);
      drawClockIcon(ctx, 128, 155, 27, noteC);
      G.drawText(ctx, "Atomklokke", 176, 138, {
        face: "hand", size: 25, color: C.paperBright, alpha: noteC, shadow: true, shadowBlur: 8,
      });
      G.drawMath(ctx, 176, 180, "+38 µs / døgn", {
        size: 36, color: C.gold, alpha: noteC, shadow: true, shadowBlur: 8,
      });
      lineNote(ctx, "relativitet: uten korreksjon ≈ 11 km feil i døgnet", 92, 224, "rgba(232,226,211,0.66)", noteC, 21);
    }
    ctx.restore();
    G.fadeEdges(ctx, 1);
    G.drawChapterCard(ctx, CHAPTER_BY_ID.orbit, t, { start: 0.55, end: 4.6 });
  }
  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 5 · FARTEN I LYSET (DOPPLER)
     ══════════════════════════════════════════════════════════════ */
  const DOP_SATS = [
    { x: 818, y: 186, color: C.coral, name: "S1", ang: -0.2 },
    { x: 1062, y: 266, color: C.teal, name: "S2", ang: 0.16 },
    { x: 892, y: 456, color: C.gold, name: "S3", ang: -0.1 },
    { x: 1190, y: 470, color: C.lilac, name: "S4", ang: 0.2 },
  ];

  function renderDoppler(ctx, t) {
    bg(ctx, "speed", t);
    ctx.save();
    clipArt(ctx);

    // Noen få stjerner over den varme kveldsranden.
    G.drawStars(ctx, t, 0.5, { x: 0, y: 0, w: 1400, h: 620 });

    // Fjell og en fjern byrand.
    const horizonY = 712;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 26);
    ctx.bezierCurveTo(180, horizonY - 36, 330, horizonY + 16, 520, horizonY - 8);
    ctx.bezierCurveTo(720, horizonY - 34, 900, horizonY + 8, 1080, horizonY - 18);
    ctx.bezierCurveTo(1190, horizonY - 34, 1300, horizonY + 2, 1400, horizonY + 10);
    ctx.lineTo(1400, 980);
    ctx.lineTo(0, 980);
    ctx.closePath();
    const hillG = ctx.createLinearGradient(0, horizonY - 30, 0, 960);
    hillG.addColorStop(0, "rgba(33,44,57,0.72)");
    hillG.addColorStop(0.45, "rgba(19,29,40,0.9)");
    hillG.addColorStop(1, "rgba(7,12,19,0.96)");
    ctx.fillStyle = hillG;
    ctx.fill();
    ctx.restore();
    G.strokeSketch(ctx, [
      { x: 20, y: horizonY + 2 },
      { x: 150, y: horizonY - 24 },
      { x: 260, y: horizonY + 6 },
      { x: 420, y: horizonY - 16 },
      { x: 560, y: horizonY - 6 },
      { x: 720, y: horizonY - 26 },
      { x: 900, y: horizonY + 2 },
      { x: 1080, y: horizonY - 18 },
      { x: 1240, y: horizonY - 8 },
      { x: 1340, y: horizonY + 6 },
    ], { color: C.paper, width: 2.3, alpha: 0.16, seed: 2501, roughness: 2.2, passes: 1 });
    // Små, varme lys i det fjerne.
    for (let i = 0; i < 9; i++) {
      const x = 140 + i * 132 + G.hash(i + 3) * 40;
      const y = horizonY + 2 - G.hash(i + 7) * 12;
      G.glowDot(ctx, x, y, 1.8, i % 3 === 0 ? C.teal : C.gold, 0.55, 4);
    }

    // Veien og landskapet i forgrunnen.
    ctx.save();
    const roadTop = 792;
    const roadBottom = 950;
    const roadG = ctx.createLinearGradient(0, roadTop, 0, roadBottom);
    roadG.addColorStop(0, "rgba(25,35,47,0.72)");
    roadG.addColorStop(0.45, "rgba(14,22,33,0.9)");
    roadG.addColorStop(1, "rgba(6,10,16,0.97)");
    ctx.fillStyle = roadG;
    ctx.fillRect(0, roadTop, 1440, roadBottom - roadTop);
    ctx.restore();
    G.sketchLine(ctx, 0, roadTop, 1380, roadTop - 4, {
      color: C.paper, width: 3, alpha: 0.24, seed: 2510, roughness: 2.0,
    });
    G.sketchLine(ctx, 0, roadBottom, 1380, roadBottom - 2, {
      color: C.paper, width: 2, alpha: 0.12, seed: 2511, roughness: 2.0, passes: 1,
    });
    // Stoler og gjerdestolper som glir forbi i bakgrunnen.
    for (let i = 0; i < 5; i++) {
      const px = ((i * 360 - t * 80) % 1720 + 1720) % 1720 - 100;
      const pyTop = horizonY - 26 - (i % 2) * 8;
      G.sketchLine(ctx, px, pyTop, px, roadTop + 4, {
        color: C.paper, width: 1.6, alpha: 0.2, seed: 2520 + i, roughness: 1.2, passes: 1,
      });
      G.sketchLine(ctx, px - 11, pyTop + 18, px + 11, pyTop + 18, {
        color: C.paper, width: 1.5, alpha: 0.18, seed: 2530 + i, roughness: 1.0, passes: 1,
      });
    }
    // Stiplede kjørefeltmerker som ruller mot venstre.
    for (let i = 0; i < 11; i++) {
      const dx = ((i * 150 - t * 128) % 1720 + 1720) % 1720 - 170;
      G.sketchLine(ctx, dx, 900, dx + 56, 900, {
        color: C.paper, width: 5, alpha: 0.23, seed: 2540 + i, roughness: 1.4, passes: 1,
      });
    }
    // Fartsstriper bak bilen.
    for (let i = 0; i < 5; i++) {
      const lx = 200 - ((t * 150 + i * 63) % 240);
      const ly = 786 + i * 12;
      G.sketchLine(ctx, lx, ly, lx + 36 + i * 6, ly, {
        color: C.paper, width: 2.2, alpha: 0.14, seed: 2560 + i, roughness: 1.1, passes: 1,
      });
    }

    // Bilen kjører rolig videre mot høyre.
    const carX = 426;
    const carY = 862;
    const carScale = 1.1;
    const bounce = Math.sin(t * 6.4) * 1.5 + Math.sin(t * 3.1) * 0.8;
    const antenna = G.carSideAntenna(carX, carY, carScale, { bounce });
    const O = { x: antenna.x, y: antenna.y };

    // Skjulte varsellys i det fjerne og en myk veibelysning.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lampG = ctx.createRadialGradient(820, roadTop - 6, 10, 820, roadTop - 6, 330);
    lampG.addColorStop(0, "rgba(255,190,110,0.1)");
    lampG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lampG;
    ctx.fillRect(460, roadTop - 260, 700, 430);
    ctx.restore();

    // Siktelinjer fra satellittene mot antennen.
    const losAlpha = clamp((t - 0.5) / 1.6);
    DOP_SATS.forEach((s, i) => {
      const p = easeOut(clamp((t - 0.8 - i * 0.18) / 1.6));
      if (p <= 0) return;
      const ex = lerp(s.x, O.x, p);
      const ey = lerp(s.y, O.y, p);
      G.sketchLine(ctx, s.x, s.y, ex, ey, {
        color: mixWhite(s.color, 0.25),
        width: 2.2,
        alpha: 0.38 * losAlpha,
        seed: 2600 + i,
        roughness: 1.4,
        passes: 1,
        glow: true,
        glowAlpha: 0.45,
      });
      // Tre rolige bølgebuer på vei mot bilen (ingen blinking).
      const dx = O.x - s.x;
      const dy = O.y - s.y;
      const ang = Math.atan2(dy, dx);
      for (let k = 0; k < 3; k++) {
        const rr = 64 + k * 17;
        G.sketchArc(ctx, s.x, s.y, rr, ang - 0.36, ang + 0.36, {
          color: s.color,
          width: 2.3 - k * 0.3,
          alpha: (0.36 - k * 0.08) * losAlpha,
          seed: 2620 + i * 7 + k,
          roughness: 1.1,
          passes: 1,
          glow: true,
          glowAlpha: 0.3,
        });
      }
    });

    // Bilens fartsvektor og projeksjonene ned på alle fire siktelinjer.
    const L = 184;
    const V = { x: O.x + L, y: O.y };
    const velP = easeOut(clamp((t - 5.4) / 1.4));
    if (velP > 0) {
      G.sketchArrow(ctx, O.x, O.y, V.x, V.y, {
        color: C.gold, width: 5.2, alpha: 0.94, seed: 2701, roughness: 1.3, head: 17,
        progress: velP, glow: true, glowAlpha: 0.65,
      });
      G.drawMath(ctx, V.x + 14, V.y - 10, "v", {
        size: 41, color: C.gold, alpha: clamp((velP - 0.55) / 0.4), shadow: true, shadowBlur: 8,
      });
      lineNote(ctx, "bil", V.x + 14, V.y + 20, "rgba(255,209,102,0.62)", clamp((velP - 0.55) / 0.4) * 0.9, 19);
    }
    // Rette hjelpelinjer fra v-spissen og komponentene. Alle fire tegnes,
    // så geometrien gjelder hele systemet – ikke bare én satellitt.
    DOP_SATS.forEach((s, i) => {
      let nx = s.x - O.x;
      let ny = s.y - O.y;
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      const comp = L * nx;
      const endpoint = { x: O.x + comp * nx, y: O.y + comp * ny };
      const gp = easeOut(clamp((t - 14.0 - i * 0.22) / 2.1));
      if (gp <= 0) return;
      // Komponent langs siktelinjen.
      G.sketchArrow(ctx, O.x, O.y, endpoint.x, endpoint.y, {
        color: mixWhite(s.color, 0.12),
        width: 4.2,
        alpha: 0.94,
        seed: 2720 + i,
        roughness: 1.1,
        head: 13,
        progress: gp,
        glow: true,
        glowAlpha: 0.45,
      });
      // Hjelpelinje fra v-spissen ned til komponenten (vinkelrett på n).
      G.sketchLine(ctx, V.x, V.y, endpoint.x, endpoint.y, {
        color: mixWhite(s.color, 0.2),
        width: 1.7,
        alpha: 0.24 * gp,
        seed: 2740 + i,
        roughness: 1.3,
        passes: 1,
      });
      // Lite rettvinklet merke ved fotpunktet.
      const ux = nx;
      const uy = ny;
      const sq = 8;
      const bx = endpoint.x - ux * sq;
      const by = endpoint.y - uy * sq;
      // Retningen fra fotpunktet mot V er vinkelrett på n.
      const vx = V.x - endpoint.x;
      const vy = V.y - endpoint.y;
      const vl = Math.hypot(vx, vy) || 1;
      const wx = vx / vl;
      const wy = vy / vl;
      G.strokeSketch(ctx, [
        { x: bx, y: by },
        { x: bx + wx * sq, y: by + wy * sq },
        { x: bx + wx * sq - ux * sq, y: by + wy * sq - uy * sq },
      ], {
        color: s.color, width: 1.8, alpha: 0.45 * gp, seed: 2750 + i, roughness: 0.6, passes: 1,
      });
    });

    // Bilen tegnes etter hjelpelinjene, slik at den står rent i forgrunnen.
    G.drawCarSide(ctx, carX, carY, carScale, {
      wheelPhase: t * 4.3,
      bounce,
    });
    G.glowDot(ctx, O.x, O.y, 4.2, C.gold, 0.95, 5.5);

    // Satellittene, med små fartsbuer.
    DOP_SATS.forEach((s, i) => {
      const sa = clamp((t - 0.3 - i * 0.12) / 1.2);
      if (sa <= 0.002) return;
      const bob = Math.sin(t * 0.6 + i * 1.3) * 3.2;
      G.softScrim(ctx, s.x, s.y + bob, 68, 66, 0.34 * sa);
      G.drawSatellite(ctx, s.x, s.y + bob, 0.62, s.color, {
        angle: s.ang + Math.sin(t * 0.18 + i) * 0.08,
        alpha: sa,
      });
      satLabel(ctx, s.name, s.x + 26, s.y + 48 + bob, s.color, { size: 25, alpha: sa });
      // En liten bue med pil som antyder satellittens egen bevegelse.
      const arcX = s.x - 76;
      const arcY = s.y - 4 + bob;
      G.sketchArc(ctx, arcX, arcY - 6, 24, -0.9 + Math.sin(t * 0.8 + i) * 0.1, 0.8, {
        color: s.color, width: 2.2, alpha: 0.4 * sa, seed: 2780 + i, roughness: 1.0, passes: 1,
      });
      G.sketchArrow(ctx, arcX + 15, arcY + 10, arcX + 26, arcY + 8, {
        color: s.color, width: 2, alpha: 0.45 * sa, seed: 2790 + i, roughness: 0.8, head: 9, passes: 1,
      });
    });
    // Fartsmåleren, håndskrevet i venstre bildekant.
    const speedA = band(t, 26.2, 39.4, 0.9, 0.8);
    if (speedA > 0.003) {
      const speed = 82 * easeOut(clamp((t - 27.0) / 4.5));
      const speedStr = t < 27.0 ? "?" : String(Math.round(speed));
      G.drawText(ctx, "MÅLT FART", 106, 590, {
        face: "sans", size: 13, weight: 650, color: C.gold, alpha: speedA, letterSpacing: 3.2, shadow: true, shadowBlur: 6,
      });
      ctx.save();
      ctx.font = `400 96px ${FONT.hand}`;
      const numW = ctx.measureText("82").width;
      ctx.restore();
      G.drawText(ctx, speedStr, 104, 684, {
        face: "hand", size: 96, color: C.paperBright, alpha: speedA, shadow: true, shadowBlur: 14,
      });
      G.drawText(ctx, "km/t", 124 + numW, 678, {
        face: "hand", size: 31, color: "rgba(243,238,226,0.72)", alpha: speedA, shadow: true, shadowBlur: 8,
      });
      lineNote(ctx, "fra fire doppler-målinger", 108, 720, "rgba(232,226,211,0.58)", speedA, 21);
    }

    // Formelnotatet.
    const noteA = band(t, 5.0, 39.4, 0.9, 0.8);
    if (noteA > 0.003) {
      noteScrim(ctx, noteA, 78, 90, 760, 158);
      G.drawMath(ctx, 88, 142, "Δf / f = (v_{bil} − v_{sat}) · n / c", {
        size: 35, color: C.paperBright, alpha: noteA, shadow: true, shadowBlur: 9,
      });
      G.underline(ctx, 92, 157, 405, C.gold, { alpha: noteA * 0.72, seed: 47, width: 4 });
      lineNote(ctx, "n er enhetsvektoren fra bilen mot satellitten", 92, 194, "rgba(232,226,211,0.66)", noteA, 22);
      G.drawMath(ctx, 88, 234, "Δf / f = −(Δr / Δt) / c", {
        size: 27, color: "rgba(243,238,226,0.82)", alpha: noteA, shadow: true, shadowBlur: 8,
      });
    }

    ctx.restore();
    G.fadeEdges(ctx, 1);
    G.drawChapterCard(ctx, CHAPTER_BY_ID.doppler, t, { start: 0.55, end: 4.65 });
  }
  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 6 · EKKOET I GLASSFASADEN
     ══════════════════════════════════════════════════════════════ */
  const ECHO = (() => {
    const P = { x: 600, y: 720 };
    const G = { x: 560, y: 430 };
    const S1 = { x: 1150, y: 650 };
    const r1E = Math.hypot(S1.x - G.x, S1.y - G.y);
    const r1D = Math.hypot(S1.x - P.x, S1.y - P.y);
    // Speilbildet av P om fasaden y = f. F er valgt slik at
    // |S1 − P'| = |S1 − G|: ekkoets omvei treffer spøkelsespunktet.
    const dx = P.x - S1.x;
    const dyPart = Math.sqrt(Math.max(0, r1E * r1E - dx * dx));
    const f = (S1.y + P.y - dyPart) / 2;
    const P2 = { x: P.x, y: 2 * f - P.y };
    const tCross = (S1.y - f) / (S1.y - P2.y);
    const R = { x: S1.x + tCross * (P2.x - S1.x), y: f };
    const M = { x: (P.x + G.x) / 2, y: (P.y + G.y) / 2 };
    let nx = -(G.y - P.y);
    let ny = G.x - P.x;
    const nl = Math.hypot(nx, ny);
    nx /= nl;
    ny /= nl;
    const S2 = { x: M.x - 200 * nx, y: M.y - 200 * ny };
    const S3 = { x: M.x - 420 * nx, y: M.y - 420 * ny };
    const S4 = { x: 1085, y: 360 };
    return {
      P, G, S1, S2, S3, S4, R, f, P2, nx, ny,
      r1E, r1D,
      r2: Math.hypot(S2.x - P.x, S2.y - P.y),
      r3: Math.hypot(S3.x - P.x, S3.y - P.y),
      r4: Math.hypot(S4.x - P.x, S4.y - P.y),
    };
  })();

  // Små hjelpere for satellittikonene i bykartet.
  function drawEchoSat(ctx, sat, color, name, alpha, x, y, labelOff = { x: 28, y: -46 }) {
    if (alpha <= 0.002) return;
    const angle = -0.17;
    G.softScrim(ctx, x, y, 66, 64, 0.24 * alpha);
    G.drawSatellite(ctx, x, y, 0.68, color, { angle, alpha });
    satLabel(ctx, name, x + labelOff.x, y + labelOff.y, color, { size: 27, alpha });
  }

  function echoCircle(ctx, cx, cy, r, cp, start, color, alpha, seed) {
    if (cp <= 0.001 || alpha <= 0.002) return;
    const pts = G.circlePoints(cx, cy, r, { start, sweep: TAU * cp, step: 10 });
    G.strokeSketch(ctx, pts, {
      color,
      width: 4.3,
      alpha: 0.95 * alpha,
      seed,
      roughness: 1.75,
      passes: 2,
      closed: cp >= 0.999,
      glow: true,
      glowAlpha: 0.8,
      step: 8,
    });
  }

  function echoRadii(ctx, entries, target, progress, alpha) {
    if (progress <= 0.001 || alpha <= 0.002) return;
    entries.forEach((entry, i) => {
      const p = easeOut(clamp(progress * 1.35 - i * 0.09));
      if (p <= 0) return;
      const a = entry.sat;
      const color = entry.color;
      G.sketchLine(ctx, a.x, a.y, lerp(a.x, target.x, p), lerp(a.y, target.y, p), {
        color: mixWhite(color, 0.42),
        width: 2.2,
        alpha: 0.8 * alpha,
        seed: 3000 + i + (entry.seedOff || 0),
        roughness: 1.2,
        passes: 2,
      });
      if (p > 0.68) {
        const lx = lerp(a.x, target.x, 0.53);
        const ly = lerp(a.y, target.y, 0.53);
        const dx = target.x - a.x;
        const dy = target.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const ox = -dy / len;
        const oy = dx / len;
        const la = alpha * clamp((p - 0.68) / 0.32);
        G.drawMath(ctx, lx + ox * 22 - 8, ly + oy * 22 + 7, entry.label, {
          size: entry.labelSize || 28,
          color: mixWhite(color, 0.5),
          alpha: la,
          shadow: true,
          shadowBlur: 8,
        });
      }
    });
  }

  function echoWaveNote(ctx, alpha) {
    if (alpha <= 0.002) return;
    noteScrim(ctx, alpha, 78, 88, 590, 185);
    G.drawText(ctx, "signalet kommer to ganger", 94, 126, {
      face: "hand", size: 25, color: C.paperBright, alpha, shadow: true, shadowBlur: 8, rotate: -0.01,
    });
    // Akser
    G.sketchLine(ctx, 106, 236, 610, 236, {
      color: C.paper, width: 2.2, alpha: 0.5 * alpha, seed: 2901, roughness: 1.2, passes: 1,
    });
    G.sketchLine(ctx, 106, 236, 106, 142, {
      color: C.paper, width: 2.2, alpha: 0.5 * alpha, seed: 2902, roughness: 1.2, passes: 1,
    });
    // To mottatte pulser: direkte og ekko, med en liten tidsforsinkelse τ.
    const bump = (xc, w, h, seed) => {
      const pts = [];
      for (let i = 0; i <= 30; i++) {
        const u = i / 30;
        const x = xc - w + u * w * 2;
        const y = 236 - h * Math.exp(-Math.pow((u - 0.5) * 2.6, 2));
        pts.push({ x, y });
      }
      return pts;
    };
    G.strokeSketch(ctx, bump(196, 42, 54, 2910), {
      color: C.coral, width: 4, alpha: 0.88 * alpha, seed: 2911, roughness: 1.4, passes: 2, glow: true, glowAlpha: 0.5,
    });
    G.strokeSketch(ctx, bump(368, 50, 45, 2920), {
      color: C.gold, width: 4, alpha: 0.9 * alpha, seed: 2912, roughness: 1.4, passes: 2, glow: true, glowAlpha: 0.5,
    });
    // Tidsforskjellen τ.
    G.sketchArrow(ctx, 214, 150, 350, 150, {
      color: C.gold, width: 2.4, alpha: 0.76 * alpha, seed: 2913, roughness: 1.1, head: 11, passes: 1,
    });
    G.sketchArrow(ctx, 350, 150, 214, 150, {
      color: C.gold, width: 2.4, alpha: 0.76 * alpha, seed: 2914, roughness: 1.1, head: 11, passes: 1,
    });
    G.drawMath(ctx, 270, 138, "τ", { size: 31, color: C.gold, alpha, shadow: true, shadowBlur: 6 });
    G.drawText(ctx, "direkte", 150, 264, {
      face: "hand", size: 23, color: mixWhite(C.coral, 0.2), alpha, shadow: true, shadowBlur: 6,
    });
    G.drawText(ctx, "ekko", 340, 264, {
      face: "hand", size: 23, color: C.gold, alpha, shadow: true, shadowBlur: 6,
    });
    lineNote(ctx, "samme satellitt, men en lenger vei", 424, 264, "rgba(232,226,211,0.62)", alpha * 0.95, 21);
  }

  function echoNoteGeom(ctx, alpha) {
    if (alpha <= 0.002) return;
    noteScrim(ctx, alpha, 78, 92, 640, 140);
    G.drawMath(ctx, 90, 148, "r_{ekko} = r_{direkte} + c · τ", {
      size: 35, color: C.paperBright, alpha, shadow: true, shadowBlur: 9,
    });
    G.underline(ctx, 96, 163, 366, C.coral, { alpha: alpha * 0.75, seed: 51, width: 4 });
    lineNote(ctx, "sirkelen blir for stor – og møter de andre et annet sted", 94, 200, "rgba(232,226,211,0.66)", alpha, 21);
  }

  function echoNoteFinal(ctx, alpha) {
    if (alpha <= 0.002) return;
    noteScrim(ctx, alpha, 78, 92, 600, 132);
    G.drawText(ctx, "ekko forkastet", 92, 148, {
      face: "hand", size: 36, color: C.mint, alpha, shadow: true, shadowBlur: 9, rotate: -0.012,
    });
    G.underline(ctx, 96, 163, 220, C.mint, { alpha: alpha * 0.7, seed: 53, width: 4 });
    G.checkMark(ctx, 372, 136, 12, C.mint, {
      progress: easeOut(clamp((alpha - 0.2) / 0.8)), alpha, width: 4, seed: 54,
    });
    lineNote(ctx, "fire direkte signaler møtes i P", 94, 200, "rgba(232,226,211,0.66)", alpha, 22);
  }

  function renderEcho(ctx, t) {
    bg(ctx, "city", t);
    const { P, G: GH, S1, S2, S3, S4, R, r1E, r1D, r2, r3, r4, f } = ECHO;
    const facade = f;
    const sats = [
      { c: S1, color: C.coral, name: "S1" },
      { c: S2, color: C.teal, name: "S2" },
      { c: S3, color: C.gold, name: "S3" },
      { c: S4, color: C.lilac, name: "S4" },
    ];
    ctx.save();
    clipArt(ctx);

    const carU = easeOut(clamp((t - 0.5) / 4.6));
    const car = { x: lerp(-130, P.x, carU), y: P.y, angle: 0 };

    // En rolig park ovenfor gaten, der spøkelset senere dukker opp.
    G.drawTree(ctx, 466, 340, 27, 0.45, mix(C.mint, C.teal, 0.4));
    G.drawTree(ctx, 656, 318, 23, 0.42, mix(C.mint, C.teal, 0.4));
    G.drawTree(ctx, 430, 468, 21, 0.34, mix(C.mint, C.teal, 0.4));
    G.sketchLine(ctx, 404, 560, 738, 560, {
      color: C.paper, width: 1.8, alpha: 0.12, seed: 3101, roughness: 2, passes: 1,
    });
    G.drawText(ctx, "park", 452, 596, { face: "hand", size: 22, color: "rgba(238,232,217,0.32)", rotate: -0.02 });

    // Sirkelvaskene ligger under gate og bygg, slik at arkitekturen er ren.
    const cp1 = easeInOut(clamp((t - 12.4) / 3.7));
    const cp2 = easeInOut(clamp((t - 12.0) / 3.1));
    const cp3 = easeInOut(clamp((t - 12.15) / 3.25));
    const cp4 = easeInOut(clamp((t - 25.4) / 3.1));
    const fixP = easeInOut(clamp((t - 29.9) / 3.1));
    const r1 = lerp(r1E, r1D, fixP);
    const ghostA = band(t, 16.0, 31.5, 0.9, 1.6);

    if (cp1 > 0.001) G.circleWash(ctx, S1.x, S1.y, r1, C.coral, clamp(cp1 * 2.3) * 0.82);
    if (cp2 > 0.001) G.circleWash(ctx, S2.x, S2.y, r2, C.teal, clamp(cp2 * 2.3) * 0.9);
    if (cp3 > 0.001) G.circleWash(ctx, S3.x, S3.y, r3, C.gold, clamp(cp3 * 2.3) * 0.88);
    if (cp4 > 0.001) G.circleWash(ctx, S4.x, S4.y, r4, C.lilac, clamp(cp4 * 2.3) * 0.82);

    // Gate og fortau.
    ctx.save();
    ctx.fillStyle = "rgba(22,34,46,0.82)";
    ctx.fillRect(0, 692, W, 56);
    ctx.fillStyle = "rgba(94,100,106,0.12)";
    ctx.fillRect(0, 668, W, 23);
    ctx.fillRect(0, 748, W, 24);
    ctx.restore();
    G.sketchLine(ctx, 0, 692, 1430, 692, { color: C.paper, width: 2.7, alpha: 0.26, seed: 3111, roughness: 1.8 });
    G.sketchLine(ctx, 0, 748, 1430, 748, { color: C.paper, width: 2.7, alpha: 0.26, seed: 3112, roughness: 1.8 });
    G.sketchLine(ctx, 0, 668, 1430, 668, { color: C.paper, width: 1.7, alpha: 0.12, seed: 3113, roughness: 1.8, passes: 1 });
    G.sketchLine(ctx, 0, 772, 1430, 772, { color: C.paper, width: 1.7, alpha: 0.12, seed: 3114, roughness: 1.8, passes: 1 });
    for (let i = 0; i < 10; i++) {
      const x = 74 + i * 142;
      G.sketchLine(ctx, x, 720, x + 58, 720, {
        color: C.paper, width: 4, alpha: 0.22, seed: 3120 + i, roughness: 1.2, passes: 1,
      });
    }
    // Fortauskant og et par gatesteiner.
    G.sketchLine(ctx, 0, 666, 1430, 666, { color: C.paper, width: 1.8, alpha: 0.12, seed: 3125, roughness: 1.5, passes: 1 });

    // Glassbygget. Fasaden er den nederste kanten, der ekkoet speiles.
    G.drawGlassBuildingTop(ctx, 770, 208, 240, facade - 208, {
      color: C.glass,
      alpha: 1,
      lip: false,
    });
    // Fasadekanten får en tydelig, kald glød.
    G.sketchLine(ctx, 772, facade, 1008, facade, {
      color: mixWhite(C.glass, 0.3), width: 4.4, alpha: 0.88, seed: 3131, roughness: 1.5, glow: true, glowAlpha: 0.8,
    });
    // Litt glasstekstur i form av skrå reflekser.
    for (let i = 0; i < 4; i++) {
      const x = 798 + i * 54;
      G.sketchLine(ctx, x, 236, x - 36, facade - 22, {
        color: "rgba(210,246,255,0.12)", width: 8, alpha: 0.3, seed: 3140 + i, roughness: 2.6, passes: 1,
      });
    }
    const facadeLabelA = band(t, 1.0, 26.0, 0.8, 0.9);
    if (facadeLabelA > 0.003) {
      lineNote(ctx, "glassfasade", 786, facade + 36, mixWhite(C.glass, 0.2), facadeLabelA * 0.9, 23);
    }

    // Hvite, tynne husktsirkler under.
    echoCircle(ctx, S1.x, S1.y, r1, cp1, Math.atan2((t > 29.8 ? P.y : GH.y) - S1.y, (t > 29.8 ? P.x : GH.x) - S1.x), C.coral, 1, 3211);
    echoCircle(ctx, S2.x, S2.y, r2, cp2, Math.atan2(GH.y - S2.y, GH.x - S2.x), C.teal, 1, 3212);
    echoCircle(ctx, S3.x, S3.y, r3, cp3, Math.atan2(GH.y - S3.y, GH.x - S3.x), C.gold, 1, 3213);
    echoCircle(ctx, S4.x, S4.y, r4, cp4, Math.atan2(P.y - S4.y, P.x - S4.x), C.lilac, 1, 3214);

    // Signalveiene. Den direkte er svak, ekkoet er sterkt – og fargen
    // skifter rolle når ekkoet til slutt forkastes.
    const directFix = easeInOut(clamp((t - 29.9) / 3.0));
    const pDirect = easeOut(clamp((t - 5.1) / 2.2));
    const pLeg1 = easeOut(clamp((t - 5.5) / 1.6));
    const pLeg2 = easeOut(clamp((t - 6.8) / 1.8));
    const echoA = 1 - easeInOut(clamp((t - 29.9) / 3.1));
    const directA = 0.32 + 0.6 * directFix;
    if (pDirect > 0) {
      G.sketchLine(ctx, S1.x, S1.y, lerp(S1.x, P.x, pDirect), lerp(S1.y, P.y, pDirect), {
        color: C.coral, width: 2.3 + directFix * 1.2, alpha: directA * 0.8, seed: 3221, roughness: 1.3,
        glow: true, glowAlpha: 0.4 + directFix * 0.3, passes: 2,
      });
    }
    if (pLeg1 > 0) {
      G.sketchLine(ctx, S1.x, S1.y, lerp(S1.x, R.x, pLeg1), lerp(S1.y, R.y, pLeg1), {
        color: mix(C.coral, C.gold, 0.45), width: 3.2, alpha: 0.9 * echoA, seed: 3222, roughness: 1.3,
        glow: true, glowAlpha: 0.75,
      });
    }
    if (pLeg2 > 0) {
      G.sketchLine(ctx, R.x, R.y, lerp(R.x, P.x, pLeg2), lerp(R.y, P.y, pLeg2), {
        color: mix(C.coral, C.gold, 0.55), width: 3.2, alpha: 0.9 * echoA, seed: 3223, roughness: 1.3,
        glow: true, glowAlpha: 0.75,
      });
    }
    // Refleksjonspunktet i fasaden.
    if (pLeg1 > 0.7) {
      const ra = clamp((pLeg1 - 0.7) / 0.3) * (0.45 + 0.55 * echoA);
      G.glowDot(ctx, R.x, R.y, 5.5, C.gold, ra, 6);
      G.ringMarker(ctx, R.x, R.y, 15, C.gold, { alpha: ra, width: 2.8, seed: 3225, fill: false, glow: true });
    }
    const pathLabelsA = band(t, 6.6, 11.9, 0.8, 0.6);
    if (pathLabelsA > 0.003) {
      G.drawText(ctx, "direkte (svak)", 844, 686, {
        face: "hand", size: 22, color: mixWhite(C.coral, 0.15), alpha: pathLabelsA * 0.74,
        rotate: -0.08, shadow: true, shadowBlur: 7,
      });
      G.drawText(ctx, "ekko via glasset", 1024, 574, {
        face: "hand", size: 23, color: C.gold, alpha: pathLabelsA * 0.95,
        rotate: -0.42, shadow: true, shadowBlur: 7,
      });
    }

    // Den røde, utvidede sirkelen og de tre andre møtes i G.
    // Løsningen er falsk, men geometrisk konsistent.
    const ghostRejectP = easeOut(clamp((t - 28.8) / 1.3));
    if (ghostA > 0.003) {
      const gx = GH.x + Math.sin(t * 1.9) * 2.2;
      const gy = GH.y + Math.cos(t * 1.6) * 1.7;
      G.softScrim(ctx, gx, gy, 78, 68, 0.28 * ghostA);
      G.ringMarker(ctx, GH.x, GH.y, 67, C.paperBright, {
        alpha: ghostA * 0.8, width: 3, seed: 3231, fill: false, glow: true,
      });
      G.drawCarTop(ctx, gx, gy, 0.08, 0.96, { alpha: ghostA * 0.8, ghost: true, ghostColor: C.sky });
      if (ghostRejectP > 0.01) {
        G.crossMark(ctx, GH.x, GH.y, 24, C.coral, {
          progress: ghostRejectP, alpha: ghostA, width: 5, seed: 3241,
        });
      }
      G.drawText(ctx, "G", GH.x + 84, GH.y - 26, {
        face: "hand", size: 31, color: C.paperBright, alpha: ghostA, shadow: true, shadowBlur: 8,
      });
      G.drawText(ctx, ghostRejectP > 0.35 ? "spøkelset forkastes" : "spøkelsesbil", GH.x + 84, GH.y + 2, {
        face: "hand", size: 24,
        color: ghostRejectP > 0.35 ? C.coral : "rgba(238,232,217,0.75)",
        alpha: ghostA, shadow: true, shadowBlur: 8, rotate: -0.02,
      });
    }
    // Radiuslinjer til alle tre satellittene som møtes i G.
    const ghostGeomA = band(t, 16.2, 29.9, 1.0, 0.8);
    if (ghostGeomA > 0.003) {
      echoRadii(ctx, [
        { sat: S1, color: C.coral, label: "r_1 + cτ" },
        { sat: S2, color: C.teal, label: "r_2" },
        { sat: S3, color: C.gold, label: "r_3" },
      ], GH, clamp((t - 16.4) / 2.3), ghostGeomA);
    }
    // Den ekte bilen står der den stoppet.
    const carStopped = t > 4.9;
    if (t > 0.4) {
      G.drawCarTop(ctx, car.x, car.y, car.angle, 0.98, { alpha: clamp((t - 0.4) * 2) });
    }
    // Låseringen rundt den ekte bilen.
    const trueRingA = band(t, 25.4, 42.2, 1.0, 0.8);
    if (trueRingA > 0.003) {
      const ringB = fixP;
      G.ringMarker(ctx, P.x, P.y, 64, C.mint, {
        alpha: (0.4 + 0.55 * ringB) * trueRingA, width: 3.4, seed: 3251, fill: false, glow: true,
      });
      if (ringB > 0.02) G.glowDot(ctx, P.x, P.y, 4.2, C.mint, ringB * trueRingA * 0.9, 5.5);
    }

    // Den fjerde satellitten kommer inn fra høyre og avslører spøkelset.
    const s4e = easeOut(clamp((t - 25.0) / 1.35));
    const s4x = lerp(S4.x + 150, S4.x, s4e);
    const s4y = lerp(S4.y - 90, S4.y, s4e);
    const s4A = clamp((t - 25.0) / 0.8);
    // Alle satellittene; den fjerde med en liten ankomst.
    const baseSatA = clamp((t - 0.3) / 1.2);
    drawEchoSat(ctx, S1, C.coral, "S1", baseSatA, S1.x, S1.y, { x: 34, y: 8 });
    drawEchoSat(ctx, S2, C.teal, "S2", baseSatA, S2.x, S2.y, { x: 26, y: -46 });
    drawEchoSat(ctx, S3, C.gold, "S3", baseSatA, S3.x, S3.y, { x: 22, y: -48 });
    if (s4A > 0.002) {
      drawEchoSat(ctx, S4, C.lilac, "S4", baseSatA * s4A, s4x, s4y, { x: 30, y: 52 });
    }
    // Satellittmerkelapper for ekkoet.
    const satNoteA = band(t, 6.0, 12.2, 0.8, 0.7);
    if (satNoteA > 0.003) {
      G.drawText(ctx, "samme satellitt", S1.x - 76, S1.y + 86, {
        face: "hand", size: 21, color: "rgba(255,220,195,0.62)", alpha: satNoteA, rotate: -0.02, shadow: true, shadowBlur: 6,
      });
    }

    // Når ekkoet er forkastet, vises radiuslinjer til alle fire mot P.
    const finalGeomA = band(t, 33.0, 42.3, 1.0, 0.8);
    if (finalGeomA > 0.003) {
      echoRadii(ctx, [
        { sat: S1, color: C.coral, label: "r_1", seedOff: 100 },
        { sat: S2, color: C.teal, label: "r_2", seedOff: 100 },
        { sat: S3, color: C.gold, label: "r_3", seedOff: 100 },
        { sat: S4, color: C.lilac, label: "r_4", seedOff: 100 },
      ], P, clamp((t - 33.1) / 2.5), finalGeomA);
    }

    // Notatene.
    echoWaveNote(ctx, band(t, 6.2, 12.0, 0.9, 0.65));
    echoNoteGeom(ctx, band(t, 12.4, 25.2, 0.9, 0.8));
    echoNoteFinal(ctx, band(t, 33.0, 41.3, 0.9, 0.8));

    ctx.restore();
    G.fadeEdges(ctx, 1);
    G.drawChapterCard(ctx, CHAPTER_BY_ID.echo, t, { start: 0.55, end: 4.6 });
  }
  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 7 · STØYEN (JAMMING OG SPOOFING)
     ══════════════════════════════════════════════════════════════ */
  function drawJaggedRing(ctx, cx, cy, r, seed, color, alpha, width = 2.3) {
    if (alpha <= 0.003 || r <= 1) return;
    const n = 150;
    const pts = [];
    const phase = G.hash(seed * 0.37 + 1) * TAU;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      // Ragget, men organisk: noen få frekvenser pluss en kornete tilfeldighet.
      const jag =
        0.02 * Math.sin(a * 7 + phase) +
        0.014 * Math.sin(a * 12 + phase * 1.7) +
        0.01 * Math.sin(a * 23 + phase * 0.6) +
        (G.hash(seed + i * 3.71) * 2 - 1) * 0.012;
      const rr = r * (1 + jag);
      pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(color, alpha * 0.2);
    ctx.lineWidth = width * 3.8;
    ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = rgba(mixWhite(color, 0.25), alpha);
    ctx.lineWidth = width;
    ctx.stroke();
    // Noen korte, dirrende utfall langs ringen – som knitrende støy.
    ctx.strokeStyle = rgba(mixWhite(color, 0.3), alpha * 0.8);
    ctx.lineWidth = Math.max(1.2, width * 0.68);
    ctx.beginPath();
    for (let k = 0; k < 22; k++) {
      const a = G.hash(seed * 1.9 + k * 4.7) * TAU;
      const d = 6 + G.hash(seed + k * 2.3) * 15;
      const kink = (G.hash(seed + k * 6.1) > 0.5 ? 1 : -1) * 0.016;
      const x0 = cx + Math.cos(a) * r;
      const y0 = cy + Math.sin(a) * r;
      const x1 = cx + Math.cos(a + kink) * (r + d);
      const y1 = cy + Math.sin(a + kink) * (r + d);
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawJammer(ctx, x, baseY, alpha, on) {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const topY = baseY - 92;
    // En liten mørk bakke under masten.
    ctx.fillStyle = "rgba(5,9,15,0.55)";
    ctx.beginPath();
    ctx.ellipse(x, baseY + 2, 55, 16, 0, 0, TAU);
    ctx.fill();
    // Tårnføttene.
    ctx.strokeStyle = rgba(mixWhite(C.warn, 0.25), 0.85);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 28);
    ctx.lineTo(x - 23, baseY + 2);
    ctx.moveTo(x, baseY - 28);
    ctx.lineTo(x + 23, baseY + 2);
    ctx.moveTo(x - 14, baseY - 14);
    ctx.lineTo(x + 14, baseY - 14);
    ctx.moveTo(x - 7, baseY - 22);
    ctx.lineTo(x + 7, baseY - 22);
    ctx.stroke();
    // Mast og antenne.
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 26);
    ctx.lineTo(x, topY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 13, topY + 16);
    ctx.lineTo(x + 13, topY + 16);
    ctx.moveTo(x - 9, topY + 24);
    ctx.lineTo(x + 9, topY + 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x, topY - 12);
    ctx.stroke();
    // Senderboks.
    ctx.fillStyle = "rgba(12,18,26,0.95)";
    ctx.strokeStyle = rgba(mixWhite(C.warn, 0.3), 0.8);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(x - 16, baseY - 60, 32, 24, 5);
    ctx.fill();
    ctx.stroke();
    G.glowDot(ctx, x, topY - 14, 4, C.warn, on ? 0.95 : 0.35, on ? 7 : 3.5);
    if (on) {
      // Tre små, dirrende støyfnugger rundt antennen.
      for (let i = 0; i < 5; i++) {
        const a = -0.6 + i * 0.5;
        const d = 24 + (i % 2) * 12;
        G.sketchLine(ctx, x + Math.cos(a) * d, topY - 16 + Math.sin(a) * d,
          x + Math.cos(a + 0.3) * (d + 12), topY - 16 + Math.sin(a + 0.3) * (d + 12), {
            color: C.warn, width: 2.2, alpha: 0.55, seed: 3300 + i, roughness: 2.4, passes: 1,
          });
      }
    }
    G.drawText(ctx, "jammer", x + 34, baseY - 6, {
      face: "hand", size: 24, color: on ? C.warn : "rgba(255,180,84,0.6)", alpha, shadow: true, shadowBlur: 8, rotate: -0.025,
    });
    ctx.restore();
  }

  function drawSpoofSat(ctx, x, y, scale, alpha, color) {
    if (alpha <= 0.002) return;
    G.softScrim(ctx, x, y, 80, 78, 0.34 * alpha);
    G.drawSatellite(ctx, x, y, scale, color, { angle: -0.2, alpha });
    // En liten maske over kroppen: signaler som gir seg ut for å være ekte.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.2);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(6,12,20,0.92)";
    ctx.strokeStyle = rgba(mixWhite(color, 0.55), 0.9);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-20, -8, 40, 16, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rgba(C.paperBright, 0.94);
    ctx.beginPath();
    ctx.ellipse(-9, -1, 5.5, 3.2, -0.12, 0, TAU);
    ctx.ellipse(9, -1, 5.5, 3.2, 0.12, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function renderJam(ctx, t) {
    bg(ctx, "jam", t);
    G.drawGrid(ctx, 0.026, 79, t);
    const { P } = FLAT;
    const J = { x: 152, baseY: 594, topY: 500 };
    const jamOnAt = 10.8;
    const noiseBase = 1 - 0.82 * easeInOut(clamp((t - 23.4) / 2.8));
    const jamHit = easeInOut(clamp((t - 15.3) / 4.1));
    const fakeA = easeInOut(clamp((t - 23.8) / 1.7));
    const FS = { x: 1034, y: 208 };
    const F = { x: 844, y: 330 };
    ctx.save();
    clipArt(ctx);

    // De rene, låste sirklene – som gradvis mister grepet.
    const circleA = 1 - jamHit;
    const states = FLAT.sats.map((s, i) => ({ circleP: 1, extra: 0, circleAlpha: circleA, showOriginal: false }));
    if (circleA > 0.003) flatWashes(ctx, states);
    flatRoad(ctx);
    flatTrees(ctx);
    if (circleA > 0.003) {
      FLAT.sats.forEach((sat, i) => {
        const start = Math.atan2(P.y - sat.y, P.x - sat.x);
        const pts = G.circlePoints(sat.x, sat.y, sat.r, { start, sweep: TAU, step: 10 });
        G.strokeSketch(ctx, pts, {
          color: sat.color,
          width: 4.2,
          alpha: 0.93 * Math.pow(circleA, 1.1),
          seed: 3350 + i * 19,
          roughness: 1.85 + 5.4 * jamHit,
          passes: 2,
          closed: true,
          glow: true,
          glowAlpha: 0.7,
          step: 8,
        });
      });
    }

    // Bilen står der den er, med en lås som slipper.
    flatCarU(ctx, 1, 1);
    drawFixRing(ctx, 0.78 * (1 - jamHit), 64, C.gold);
    if (jamHit < 0.85) G.glowDot(ctx, P.x, P.y, 4.2, C.gold, (1 - jamHit) * 0.88, 5.5);
    // Spørsmålstegnet: mottakeren vet at den ikke vet.
    const qA = band(t, 18.1, 34.4, 0.9, 0.7);
    if (qA > 0.003) {
      G.drawText(ctx, "?", P.x - 22, P.y - 72, {
        face: "hand", size: 82, color: C.paperBright, alpha: qA, shadow: true, shadowBlur: 16,
      });
      G.drawText(ctx, "ingen lås", P.x - 56, P.y + 90, {
        face: "hand", size: 25, color: "rgba(243,238,226,0.72)", alpha: qA, shadow: true, shadowBlur: 9, rotate: -0.03,
      });
    }

    // De ekte satellittene toner ned når spoofing-historien tar over.
    const realSatA = 1 - 0.82 * fakeA;
    for (let i = 0; i < 4; i++) {
      flatSatelliteDraw(ctx, i, 1, t, { alpha: realSatA });
    }

    // Jammeren og støyen.
    drawJammer(ctx, J.x, J.baseY, 1, t > jamOnAt);
    if (t > jamOnAt) {
      const speed = 112;
      const cycle = 760;
      const spacing = 152;
      const noiseColors = [C.warn, C.paperBright, C.coral, C.gold, C.warn];
      for (let k = 0; k < 5; k++) {
        const phase = ((t - jamOnAt) * speed + k * spacing) % cycle;
        const r = 34 + phase;
        const env = Math.pow(Math.sin(Math.PI * clamp(phase / cycle)), 0.7);
        const shimmer = 0.78 + 0.22 * Math.sin(t * 7.1 + k * 1.9);
        drawJaggedRing(ctx, J.x, J.topY, r, 3400 + k * 31, noiseColors[k], 0.4 * env * shimmer * noiseBase, k % 2 === 0 ? 2.2 : 1.7);
      }
      // Litt ekstra støyfnug rundt senderen.
      for (let i = 0; i < 16; i++) {
        const a = G.hash(i * 2.9 + 1) * TAU;
        const d = 28 + G.hash(i * 4.7 + 2) * 150;
        const jx = J.x + Math.cos(a) * d + Math.sin(t * 2.2 + i) * 4;
        const jy = J.topY + Math.sin(a) * d + Math.cos(t * 2.6 + i) * 4;
        G.glowDot(ctx, jx, jy, 1.7 + (i % 3) * 0.5, i % 2 ? C.warn : C.paperBright, (0.34 + 0.22 * Math.sin(t * 3.1 + i)) * noiseBase, 2.6);
      }
    }

    // Spoofing: falske, pene signaler og en lås på feil sted.
    if (fakeA > 0.003) {
      const sv = G.easeOutBack(clamp((t - 23.8) / 1.7), 1.1);
      const fx = FS.x + (1 - sv) * 100;
      const fy = FS.y - (1 - sv) * 60 - Math.sin(t * 0.8) * 2;
      drawSpoofSat(ctx, fx, fy, 0.82, fakeA, C.sky);
      // Tre glatte, «veloppdragne» bølger mot spøkelsesposisjonen.
      const ang = Math.atan2(F.y - fy, F.x - fx);
      for (let k = 0; k < 3; k++) {
        G.sketchArc(ctx, fx, fy, 86 + k * 19, ang - 0.34, ang + 0.34, {
          color: C.sky, width: 2.4 - k * 0.25, alpha: (0.5 - k * 0.1) * fakeA,
          seed: 3460 + k, roughness: 1.0, passes: 1, glow: true, glowAlpha: 0.4,
        });
      }
      G.sketchLine(ctx, fx, fy, F.x, F.y, {
        color: C.sky, width: 1.9, alpha: 0.34 * fakeA, seed: 3470, roughness: 1.2, passes: 1,
      });
      G.drawText(ctx, "spoofing", fx + 44, fy + 4, {
        face: "hand", size: 30, color: mixWhite(C.sky, 0.2), alpha: fakeA, shadow: true, shadowBlur: 8,
      });
      G.drawText(ctx, "falske signaler", fx + 46, fy + 32, {
        face: "hand", size: 22, color: "rgba(198,231,255,0.72)", alpha: fakeA, shadow: true, shadowBlur: 7, rotate: -0.02,
      });

      // Spøkelsesbilen får en falsk, men veldig troverdig lås.
      G.softScrim(ctx, F.x, F.y, 76, 68, 0.28 * fakeA);
      G.ringMarker(ctx, F.x, F.y, 64, C.sky, {
        alpha: fakeA * 0.92, width: 3.4, seed: 3481, fill: false, glow: true,
      });
      G.drawCarTop(ctx, F.x, F.y + Math.sin(t * 1.6) * 1.8, 0.04, 0.92, {
        alpha: fakeA * 0.9, ghost: true, ghostColor: C.sky,
      });
      G.glowDot(ctx, F.x, F.y, 4, C.sky, fakeA * 0.9, 4.6);
      G.drawText(ctx, "falsk lås", F.x + 72, F.y - 16, {
        face: "hand", size: 28, color: mixWhite(C.sky, 0.25), alpha: fakeA, shadow: true, shadowBlur: 8, rotate: -0.02,
      });
      G.drawText(ctx, "ser ekte ut", F.x + 72, F.y + 12, {
        face: "hand", size: 22, color: "rgba(198,231,255,0.68)", alpha: fakeA, shadow: true, shadowBlur: 7, rotate: -0.015,
      });
    }

    // Notatet om det svake signalet.
    const noteA = band(t, 5.1, 11.0, 0.9, 0.7);
    if (noteA > 0.003) {
      noteScrim(ctx, noteA, 78, 92, 560, 145);
      lineNote(ctx, "signalet er bitte, bitte lite", 92, 136, "rgba(232,226,211,0.66)", noteA, 23);
      G.drawMath(ctx, 92, 186, "≈ −160 dBm", {
        size: 39, color: C.gold, alpha: noteA, shadow: true, shadowBlur: 9, italic: false,
      });
      G.underline(ctx, 94, 200, 244, C.gold, { alpha: noteA * 0.7, seed: 57, width: 4 });
      lineNote(ctx, "men mottakeren kjenner koden den leter etter", 92, 226, "rgba(232,226,211,0.62)", noteA, 21);
    }

    ctx.restore();
    G.fadeEdges(ctx, 1);
    G.drawChapterCard(ctx, CHAPTER_BY_ID.jam, t, { start: 0.55, end: 4.6 });
  }

  /* ══════════════════════════════════════════════════════════════
     KAPITTEL 8 · TILBAKE (AVSLUTNING)
     ══════════════════════════════════════════════════════════════ */
  function renderFinale(ctx, t) {
    bg(ctx, "finale", t);
    // Den samme nære verdenen som i 3D-kapitlet, nå i et varmere lys.
    // Kameraet står nesten stille, slik at slutten får hvile.
    const cam = {
      yaw: 0.115 + Math.sin(t * 0.19 + 0.6) * 0.035,
      pitch: 0.095 + Math.sin(t * 0.16 + 1.1) * 0.012,
      scale: 52 * 1.42,
      ox: 648,
      oy: 582,
      zoomP: 1,
      zoom: 1.42,
    };
    ctx.save();
    clipArt(ctx);

    const carScale = 1.06;
    const earth = drawSpaceEarth(ctx, cam, 1);
    const groundY = cam.oy + 104 * carScale;

    // Fire kuler i myke, gjennomsiktige farger.
    for (let i = 0; i < SPACE_SATS.length; i++) {
      const sat = SPACE_SATS[i];
      const p = proj3(sat.p, cam);
      G.softOrb(ctx, p.x, p.y, sat.r * cam.scale, sat.color, 0.9, {
        inner: 0.05,
        rim: 0.2,
        hatch: true,
        hatchAngle: i * 1.3,
      });
    }

    // Skjæringssirklene, med de nyeste løftet frem.
    SPACE_PAIRS.forEach((pair, idx) => {
      const pts = pair.circle.pts.map((p) => proj3(p, cam));
      G.strokeSketch(ctx, pts, {
        color: pair.color,
        width: 4.3,
        alpha: idx < 3 ? 0.28 : 0.82,
        seed: pair.seed + 20,
        roughness: 1.7,
        passes: 2,
        closed: true,
        glow: true,
        glowAlpha: 0.8,
        step: 9,
      });
    });

    // En varm soloppgang bak horisonten.
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    let g = ctx.createRadialGradient(cam.ox + 20, groundY - 10, 10, cam.ox + 20, groundY - 10, 650);
    g.addColorStop(0, "rgba(255,183,112,0.27)");
    g.addColorStop(0.38, "rgba(255,152,92,0.11)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 200, 1400, 800);
    ctx.restore();

    // Bilen står på den krumme veien med mottakeren tent.
    G.drawCarSide(ctx, cam.ox - 8 * carScale, groundY, carScale, {
      alpha: 1,
      wheelPhase: 0.3,
      bounce: 0,
    });
    const antenna = G.carSideAntenna(cam.ox - 8 * carScale, groundY, carScale, { bounce: 0 });
    G.glowDot(ctx, antenna.x, antenna.y, 5.4, C.gold, 1, 6);
    G.glowDot(ctx, antenna.x, antenna.y, 2.6, C.paperBright, 1, 4);
    // Fire små fargestiftprikker rundt antennen, som en siste hilsen.
    [C.coral, C.teal, C.gold, C.lilac].forEach((c, i) => {
      const a = -2.35 + i * 0.55;
      G.glowDot(ctx, antenna.x + Math.cos(a) * 24, antenna.y + Math.sin(a) * 24, 2.2, c, 0.8, 3.4);
    });

    // Sluttplakaten kommer rolig inn over landskapet.
    const titleA = easeInOut(clamp((t - 8.7) / 2.0));
    if (titleA > 0.002) {
      G.softScrim(ctx, 505, 330, 620, 290, 0.58 * titleA);
      G.drawText(ctx, "TAKK FOR AT DU BLE MED", 132, 218, {
        face: "sans", size: 13.5, weight: 650, color: C.gold, letterSpacing: 3.6, alpha: titleA,
      });
      G.drawText(ctx, "Prikken der alt møtes", 126, 318, {
        face: "serif", size: 86, color: C.paperBright, alpha: titleA, shadow: true, shadowBlur: 26,
      });
      ctx.save();
      ctx.font = `400 86px ${FONT.serif}`;
      const endW = Math.min(790, ctx.measureText("Prikken der alt møtes").width);
      ctx.restore();
      G.sketchLine(ctx, 132, 344, 148 + endW, 344, {
        color: C.gold, width: 4.8, alpha: 0.82 * titleA, seed: 3701, roughness: 2.6, glow: true,
      });
      [C.coral, C.teal, C.gold, C.lilac].forEach((c, i) => {
        G.glowDot(ctx, 154 + i * 24, 344, 3.2, c, titleA * 0.95, 4);
      });
      G.drawText(ctx, "Fire satellitter. Én posisjon. Én fart. Hele tiden.", 134, 398, {
        face: "serif", size: 30, style: "italic", color: "rgba(243,238,226,0.85)", alpha: titleA,
        shadow: true, shadowBlur: 10,
      });
    }

    ctx.restore();
    G.fadeEdges(ctx, 1);
  }

  /* ── kapittelregister med fortellingen ────────────────────── */
  const CHAPTERS = [
    {
      id: "intro", no: 0, title: "Åpning", cardTitle: "Åpning", menuTitle: "Åpning",
      subtitle: "Før vi begynner", kicker: "Før vi begynner", accent: C.gold,
      duration: 12, render: renderIntro,
      cues: [
        {
          start: -1.6, end: 11.2, kicker: "Før vi begynner",
          title: "Følg prikken",
          body: "Sett deg godt til rette. Vi skal finne ut hvordan en liten mottaker vet hvor den er og hvor fort den kjører – med geometri, lysets fart og litt relativitetsteori.",
        },
      ],
    },
    {
      id: "flat", no: 1, title: "Flaten", menuTitle: "Flaten: én, to, tre satellitter",
      subtitle: "2D · geometri på kartet", kicker: "2D", accent: C.gold,
      duration: 60, render: renderFlat,
      cues: [
        {
          start: 0.4, end: 9.5, kicker: "01 · 2D: flaten",
          title: "En mottaker som bare lytter",
          body: "Satellittene roper ut hva klokken var da signalet ble sendt, og hvor de var. Mottakeren sender ingenting. Den lytter – og regner ut hvor langt unna hver satellitt er.",
        },
        {
          start: 9.8, end: 21.8, kicker: "01 · én satellitt",
          title: "Én satellitt: én sirkel",
          body: "Signalet går med lysets fart. Avstanden blir <span class=\"math\">r₁ = c · Δt₁</span>. At bilen er nøyaktig r₁ fra satellitten, betyr at den ligger et sted på en sirkel – ikke på ett bestemt punkt.",
        },
        {
          start: 22.2, end: 38.4, kicker: "01 · to satellitter",
          title: "To satellitter: to punkter",
          body: "Den andre sirkelen skjærer den første i to punkter. Begge har riktig avstand til begge satellittene. Vi vet fortsatt ikke hvilket av dem som er bilen – men nå er det bare to kandidater igjen.",
        },
        {
          start: 38.8, end: 45.8, kicker: "01 · forkast det ene",
          title: "Det ene punktet kan forkastes",
          body: "Det ene punktet ligger langt ute i skogen. Bilen vet at den holder seg på veien. Da står én kandidat igjen – og den kan vi stole på.",
        },
        {
          start: 46.2, end: 59.4, kicker: "01 · tre satellitter",
          title: "Tre satellitter: ett svar",
          body: "Den tredje sirkelen går også gjennom det samme punktet. Nå møtes alle tre. Trekker vi ligningene fra hverandre, blir sirklene til rette linjer – og til slutt står én prikk igjen.",
        },
      ],
    },
    {
      id: "clock", no: 2, title: "Feiltrekanten", menuTitle: "Feiltrekanten: klokken og fjerde satellitt",
      subtitle: "2D · fire ukjente, fire målinger", kicker: "2D", accent: C.gold,
      duration: 38, render: renderClock,
      cues: [
        {
          start: 0.4, end: 12.2, kicker: "02 · 2D: feiltrekanten",
          title: "Klokken som ikke er helt enig",
          body: "Mottakerens klokke er ikke perfekt. Går den litt for fort, blir alle målte avstander for lange med samme lille <span class=\"math\">c · b</span>. Da møtes ikke lenger de tre sirklene i ett punkt – de omslutter en liten feiltrekant.",
        },
        {
          start: 12.6, end: 25.2, kicker: "02 · fjerde satellitt",
          title: "Fjerde satellitt løser låsen",
          body: "Den fjerde målingen tvinger frem én felles klokkekorreksjon. Feiltrekanten krymper til et punkt, og alle fire sirklene møtes. I 3D er dette ikke bare en ekstra sjekk: fire ukjente – x, y, z og klokkeavviket – krever fire satellitter.",
        },
        {
          start: 25.6, end: 37.2, kicker: "02 · fire stemmer",
          title: "Fire stemmer, én historie",
          body: "Nå stemmer alle avstandene. Hver satellitt har gitt oss en radius, og klokkeavviket er blitt en del av løsningen. Nå kan vi endelig løfte blikket ut av flaten.",
        },
      ],
    },
    {
      id: "space", no: 3, title: "Rommet", menuTitle: "Rommet: kuler, sirkler og fire satellitter",
      subtitle: "3D · skjæringer i rommet", kicker: "3D", accent: C.teal,
      duration: 84, render: renderSpace,
      cues: [
        {
          start: 0.4, end: 7.8, kicker: "03 · 3D: rommet",
          title: "Ut av flaten",
          body: "2D var en forenkling. I virkeligheten er vi i rommet: hver avstand blir en kuleflate, og bilen må ligge på alle kulene samtidig. La oss løfte blikket.",
        },
        {
          start: 8.2, end: 21.8, kicker: "03 · én satellitt",
          title: "Én satellitt: én kule",
          body: "Avstanden <span class=\"math\">r₁ = c · Δt₁</span> holder oss på overflaten av en kule rundt satellitten. Det er uendelig mange mulige punkter – men nå har mulighetene fått en form vi kan se.",
        },
        {
          start: 22.2, end: 38.2, kicker: "03 · to satellitter",
          title: "To satellitter: en sirkel",
          body: "Den andre kulen skjærer den første langs en sirkel. Hvert punkt på den ringen har riktig avstand til begge satellittene. Fortsatt uendelig mange muligheter – men bare én ring.",
        },
        {
          start: 38.6, end: 55.8, kicker: "03 · tre satellitter",
          title: "Tre satellitter: to punkter",
          body: "Den tredje kulen skjærer ringen i to punkter. Begge passer med alle tre avstandene. Det ene ligger langt ute i rommet. Bilen er på jorden, så det kan forkastes. Ett punkt står igjen.",
        },
        {
          start: 56.2, end: 68.4, kicker: "03 · fire satellitter",
          title: "Fire satellitter: én prikk",
          body: "Den fjerde satellitten bekrefter punktet – og gir den fjerde ligningen vi trenger for klokkeavviket. Fire kuler, fire ukjente: x, y, z og klokkefeil. Nå er prikken låst.",
        },
        {
          start: 68.8, end: 82.6, kicker: "03 · ned til bilen",
          title: "Ned til bilen",
          body: "Vi zoomer inn mot jordoverflaten der kulene møtes. Det som så ut som en prikk i rommet, er bilen din – med fire usynlige kuler som skjærer gjennom landskapet rundt den.",
        },
      ],
    },
    {
      id: "orbit", no: 4, title: "Banen", menuTitle: "Banen: hvordan satellitten vet hvor den er",
      subtitle: "Kontrollsegmentet · efemerider og relativitet", kicker: "Kontrollsegmentet", accent: C.coral,
      duration: 48, render: renderOrbit,
      cues: [
        {
          start: 0.4, end: 11.8, kicker: "04 · kontrollsegmentet",
          title: "Satellitten må vite hvor den er",
          body: "20 200 kilometer over bakken, i en bane som gjentar seg hvert 11. time og 58. minutt. Tyngdekraften og Keplers lover gjør bevegelsen forutsigbar – men aldri helt perfekt.",
        },
        {
          start: 12.2, end: 24.6, kicker: "04 · bakken følger med",
          title: "Bakken følger med",
          body: "Kontrollsegmentet har stasjoner rundt hele kloden. Med radar og presise klokker måler de banen, og fanger opp selv små avvik. Så beregner de en fersk efemeride: en oppskrift på hvor satellitten er.",
        },
        {
          start: 25.0, end: 36.8, kicker: "04 · klokke og efemeride",
          title: "Oppdatering og relativitet",
          body: "Den nye efemeriden sendes opp og lagres om bord. Samtidig holder atomklokkene takten: de går rundt 38 mikrosekunder fortere per døgn enn klokkene på bakken. Uten den korreksjonen ville feilen vokst med omtrent 11 kilometer i døgnet.",
        },
        {
          start: 37.2, end: 47.2, kicker: "04 · et lite dytt",
          title: "Et lite dytt",
          body: "En ørliten korreksjon bringer satellitten tilbake til den forutsagte banen. Nå vet den hvor den er og hva klokken er – og kan trygt fortelle bilen det.",
        },
      ],
    },
    {
      id: "doppler", no: 5, title: "Farten", menuTitle: "Farten: Doppler-effekten i lyset",
      subtitle: "Hastighet · hver satellitt gir én projeksjon", kicker: "Doppler", accent: C.gold,
      duration: 40, render: renderDoppler,
      cues: [
        {
          start: 0.4, end: 11.8, kicker: "05 · Doppler",
          title: "Farten ligger i lyset",
          body: "Hver satellitt sender på en kjent bærebølge. Beveger bilen seg mot satellitten, blir bølgene litt tettere og frekvensen litt høyere. Beveger den seg bort, blir de sjeldnere. Det er Doppler-effekten.",
        },
        {
          start: 12.2, end: 25.0, kicker: "05 · langs siktelinjen",
          title: "Bare farten langs siktelinjen teller",
          body: "For hver satellitt måler mottakeren hvor raskt avstanden endrer seg. Bilens fart blir til en liten komponent langs hver siktelinje. Pilen <span class=\"math\">v</span> ligger fast; det er projeksjonene som endrer seg.",
        },
        {
          start: 25.4, end: 39.2, kicker: "05 · fire målinger",
          title: "Fire målinger, én fart",
          body: "Fire satellitter gir fire projeksjoner av samme fart. Løsningen gir bilens hastighet i tre retninger – og korrigerer samtidig for klokkedriften. Farten er ikke et anslag. Den er målt i lyset.",
        },
      ],
    },
    {
      id: "echo", no: 6, title: "Ekkoet", menuTitle: "Ekkoet: spøkelset i glassfasaden",
      subtitle: "Signalforhold · direkte signal og ekko", kicker: "Signalforhold", accent: C.sky,
      duration: 42, render: renderEcho,
      cues: [
        {
          start: 0.4, end: 11.6, kicker: "06 · signalforhold",
          title: "Når glasset blir et speil",
          body: "Bilen glir inn bak et glassbygg. Signalet fra satellitten finner to veier frem: én direkte og én omvei via fasaden. Omveien tar litt lenger tid – og da ser satellitten lenger unna ut enn den er.",
        },
        {
          start: 12.0, end: 24.6, kicker: "06 · spøkelsesposisjonen",
          title: "Spøkelsesposisjonen",
          body: "Når ekkoet får bestemme, blir satellittens sirkel blåst opp. Tre sirkler møtes i et nytt punkt – et sted bilen aldri har vært. En spøkelsesbil lyser opp ved glasset, mens den ekte bilen står igjen på veien.",
        },
        {
          start: 25.0, end: 41.0, kicker: "06 · fjerde satellitt",
          title: "Den fjerde satellitten avslører løgnen",
          body: "Den fjerde satellitten passer ikke med spøkelset. Mottakeren ser at målingene ikke går opp, forkaster ekkoet og låser på nytt ved bilen. Flere satellitter og kontroll av at alt stemmer, er forskjellen mellom en lur løsning og en falsk.",
        },
      ],
    },
    {
      id: "jam", no: 7, title: "Støyen", menuTitle: "Støyen: jamming og falske signaler",
      subtitle: "Sårbarhet · støy i GPS-båndet", kicker: "Sårbarhet", accent: C.warn,
      duration: 34, render: renderJam,
      cues: [
        {
          start: 0.4, end: 10.8, kicker: "07 · sårbarhet",
          title: "Et svakt hvisken",
          body: "Signalet fra en GPS-satellitt er bitte lite – rundt −160 dBm når det når bakken. Mottakeren finner det likevel, fordi den vet hva den leter etter og lytter over et bredt bånd. Men et svakt signal kan overdøves.",
        },
        {
          start: 11.2, end: 23.2, kicker: "07 · støyen vinner",
          title: "Støyen vinner",
          body: "En jammer sender kraftig støy i samme frekvensbånd. Støyen løfter støygulvet så høyt at signalene drukner. Mottakeren mister låsen – og uten nok brukbare satellitter forsvinner både posisjonen og farten.",
        },
        {
          start: 23.6, end: 33.4, kicker: "07 · jamming og spoofing",
          title: "Jamming er ikke det samme som feil",
          body: "Jamming ødelegger tilgangen: mottakeren vet at den ikke vet. Spoofing sender falske signaler som ser ekte ut, og kan lure den til et sted den ikke er. Flere frekvenser, bedre antenner og kontroll av målingene gjør systemet mer motstandsdyktig.",
        },
      ],
    },
    {
      id: "finale", no: 8, title: "Tilbake", menuTitle: "Tilbake: prikken faller på plass",
      subtitle: "Avslutning · fire satellitter, én prikk", kicker: "Avslutning", accent: C.paper,
      duration: 16, render: renderFinale,
      cues: [
        {
          start: 0.6, end: 13.6, kicker: "08 · tilbake",
          title: "Prikken faller på plass",
          body: "Neste gang navigasjonspilen peker, vet du at bak den ligger fire satellitter, en klokke som måler nanosekunder og en prikk der alt møtes. God tur.",
        },
      ],
    },
  ];

  const CHAPTER_BY_ID = {};
  CHAPTERS.forEach((ch, i) => {
    ch.index = i;
    ch.cardTitle = ch.cardTitle || ch.title;
    CHAPTER_BY_ID[ch.id] = ch;
  });
  G.chapters = CHAPTERS;
  G.CHAPTER_BY_ID = CHAPTER_BY_ID;
})();
