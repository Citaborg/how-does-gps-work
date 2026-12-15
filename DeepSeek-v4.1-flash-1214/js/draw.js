/* ──────────────────────────────────────────────────────────────
   draw.js – gjenkjennelige små figurer: bilen, satellitten og kapittelkortet
   ────────────────────────────────────────────────────────────── */
(function () {
  "use strict";
  const G = window.GPS;
  const { C, FONT, TAU, strokeSketch, sketchCircle, sketchLine, sketchArrow, drawText, handNote, glowDot, softScrim, circlePoints } = G;
  const clamp = G.clamp;
  const lerp = G.lerp;
  const rgba = G.rgba;
  const mix = G.mix;
  const mixWhite = G.mixWhite;
  const ease = G.easeOut;

  // Hver scene får et rolig, håndskrevet kapittelkort øverst til venstre.
  G.drawChapterCard = function (ctx, ch, t, opts = {}) {
    const start = opts.start ?? 0.55;
    const end = opts.end ?? 4.7;
    const alpha = G.band(t, start, end, 0.8, 0.85);
    if (alpha <= 0.002) return;
    const slide = (1 - ease(clamp((t - start) / 1.1))) * 22;
    const x = 88;
    const y = 104 - slide;
    const accent = ch.accent || C.gold;
    softScrim(ctx, 338, 154, 470, 132, 0.55 * alpha);
    ctx.save();
    ctx.globalAlpha = alpha;
    drawText(ctx, `KAPITTEL ${String(ch.no).padStart(2, "0")}  ·  ${String(ch.kicker || "").toUpperCase()}`, x + 4, y, {
      face: "sans",
      size: 13,
      weight: 650,
      color: accent,
      letterSpacing: 3.1,
      alpha,
    });
    const title = ch.cardTitle || ch.title;
    const titleSize = 49;
    ctx.font = `400 ${titleSize}px ${FONT.serif}`;
    const titleW = Math.min(760, ctx.measureText(title).width);
    drawText(ctx, title, x, y + 58, {
      face: "serif",
      size: titleSize,
      color: C.paperBright,
      alpha,
      shadow: true,
      shadowBlur: 16,
    });
    sketchLine(ctx, x + 2, y + 78, x + titleW + 16, y + 78, {
      color: accent,
      width: 4.2,
      alpha: alpha * 0.85,
      seed: 4 + ch.no * 3.1,
      roughness: 2.4,
    });
    ctx.restore();
  };

  /* ── satellitten ─────────────────────────────────────────── */
  // En liten, vennlig satellitt med solcellevinger og antenne.
  // (x, y) er sentrum. scale = 1 gir omtrent 86 px bredde.
  G.drawSatellite = function (ctx, x, y, scale, color, opts = {}) {
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.002) return;
    const angle = opts.angle ?? -0.16;
    const glow = opts.glow ?? true;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    if (glow) {
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 72);
      halo.addColorStop(0, rgba(color, 0.22 * alpha));
      halo.addColorStop(0.45, rgba(color, 0.08 * alpha));
      halo.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const outline = mixWhite(color, 0.72);
    const dark = "#08111c";

    // Solcellevinger
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 38, 4);
      ctx.rotate(side * -0.08);
      const w = 38;
      const h = 22;
      const r = 4;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + r, -h / 2);
      ctx.lineTo(w / 2 - r, -h / 2);
      ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      ctx.lineTo(w / 2, h / 2 - r);
      ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
      ctx.lineTo(-w / 2 + r, h / 2);
      ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
      ctx.lineTo(-w / 2, -h / 2 + r);
      ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      ctx.closePath();
      ctx.fillStyle = rgba(color, 0.24);
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.3;
      ctx.stroke();
      ctx.strokeStyle = rgba(color, 0.8);
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 8, -h / 2 + 2);
      ctx.lineTo(-w / 2 + 8, h / 2 - 2);
      ctx.moveTo(-w / 2 + 17, -h / 2 + 2);
      ctx.lineTo(-w / 2 + 17, h / 2 - 2);
      ctx.moveTo(-w / 2 + 26, -h / 2 + 2);
      ctx.lineTo(-w / 2 + 26, h / 2 - 2);
      ctx.moveTo(-w / 2 + 2, 0);
      ctx.lineTo(w / 2 - 2, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Stag mellom vinge og kropp
    ctx.strokeStyle = rgba(outline, 0.7);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-17, 4);
    ctx.lineTo(-22, 4);
    ctx.moveTo(17, 4);
    ctx.lineTo(22, 4);
    ctx.stroke();

    // Kropp
    const bw = 47;
    const bh = 56;
    const br = 10;
    const roundRect = (x0, y0, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x0 - w / 2 + r, y0 - h / 2);
      ctx.arcTo(x0 + w / 2, y0 - h / 2, x0 + w / 2, y0 + h / 2, r);
      ctx.arcTo(x0 + w / 2, y0 + h / 2, x0 - w / 2, y0 + h / 2, r);
      ctx.arcTo(x0 - w / 2, y0 + h / 2, x0 - w / 2, y0 - h / 2, r);
      ctx.arcTo(x0 - w / 2, y0 - h / 2, x0 + w / 2, y0 - h / 2, r);
      ctx.closePath();
    };
    const bodyGrad = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
    bodyGrad.addColorStop(0, mix(dark, color, 0.45));
    bodyGrad.addColorStop(0.55, "#132132");
    bodyGrad.addColorStop(1, mix(dark, color, 0.28));
    roundRect(0, 0, bw, bh, br);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Høylys og detaljer på kroppen
    ctx.strokeStyle = rgba(color, 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -15);
    ctx.lineTo(11, -15);
    ctx.moveTo(-12, 12);
    ctx.lineTo(12, 12);
    ctx.stroke();
    ctx.fillStyle = rgba(color, 0.9);
    for (const [dx, dy] of [[-10, 4], [0, 4], [10, 4]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, TAU);
      ctx.fill();
    }
    // Parabolantenne øverst
    ctx.save();
    ctx.translate(0, -33);
    ctx.rotate(-0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 9, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fillStyle = "#142233";
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(0, -17);
    ctx.stroke();
    ctx.fillStyle = mixWhite(color, 0.68);
    ctx.beginPath();
    ctx.arc(0, -18, 3.2, 0, TAU);
    ctx.fill();
    ctx.restore();
    // Antenne nederst
    ctx.strokeStyle = rgba(outline, 0.75);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(9, 28);
    ctx.lineTo(13, 40);
    ctx.stroke();
    ctx.fillStyle = rgba(mixWhite(color, 0.6), 0.95);
    ctx.beginPath();
    ctx.arc(13, 41, 2.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  // Liten navnelapp ved siden av satellitten. Holdes enkel og luftig.
  G.drawTag = function (ctx, text, x, y, color, opts = {}) {
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawText(ctx, text, x, y, {
      face: opts.face || "hand",
      size: opts.size ?? 25,
      color: opts.color || mixWhite(color, 0.35),
      align: opts.align || "left",
      alpha,
      shadow: true,
      shadowBlur: 8,
    });
    ctx.restore();
  };

  /* ── bilen ovenfra (2D-kartet) ───────────────────────────── */
  // (x, y) er midt på bilen, angle peker i kjøreretningen.
  G.drawCarTop = function (ctx, x, y, angle, scale = 1, opts = {}) {
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.002) return;
    const color = opts.color || C.coral;
    const ghost = !!opts.ghost;
    const paint = ghost ? (opts.ghostColor || C.sky) : color;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (!ghost) {
      // Myk skygge
      ctx.save();
      ctx.globalAlpha = alpha * 0.36;
      ctx.fillStyle = "#01050a";
      ctx.beginPath();
      ctx.ellipse(2, 9, 54, 24, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 70);
      g.addColorStop(0, rgba(paint, 0.26 * alpha));
      g.addColorStop(1, rgba(paint, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 70, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    const bodyGrad = ctx.createLinearGradient(-44, -24, 44, 24);
    if (ghost) {
      bodyGrad.addColorStop(0, rgba(paint, 0.16));
      bodyGrad.addColorStop(1, rgba(paint, 0.06));
    } else {
      bodyGrad.addColorStop(0, mix(color, "#ffd2b8", 0.42));
      bodyGrad.addColorStop(0.55, color);
      bodyGrad.addColorStop(1, mix(color, "#5e1b1e", 0.38));
    }

    // Hjul
    ctx.fillStyle = ghost ? rgba(paint, 0.25) : "#060b12";
    const wheels = [[-24, -24], [24, -24], [-24, 24], [24, 24]];
    for (const [wx, wy] of wheels) {
      ctx.beginPath();
      ctx.roundRect(wx - 10, wy - 5, 20, 10, 4);
      ctx.fill();
      if (!ghost) {
        ctx.strokeStyle = rgba(mixWhite(color, 0.25), 0.35);
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // Karosseri
    ctx.beginPath();
    ctx.moveTo(-42, -17);
    ctx.quadraticCurveTo(-48, -17, -48, -9);
    ctx.lineTo(-48, 9);
    ctx.quadraticCurveTo(-48, 17, -41, 18);
    ctx.lineTo(34, 20);
    ctx.quadraticCurveTo(48, 19, 49, 8);
    ctx.lineTo(49, -8);
    ctx.quadraticCurveTo(48, -19, 35, -20);
    ctx.lineTo(-30, -18);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = ghost ? rgba(mixWhite(paint, 0.48), 0.9) : rgba(mixWhite(color, 0.55), 0.9);
    ctx.lineWidth = ghost ? 2.8 : 2.4;
    ctx.stroke();

    // Vinduer
    const glass = ghost ? rgba("#d9f4ff", 0.22) : "#0d2b3a";
    ctx.fillStyle = glass;
    // frontrute
    ctx.beginPath();
    ctx.moveTo(16, -16);
    ctx.lineTo(33, -15);
    ctx.quadraticCurveTo(39, -12, 38, -6);
    ctx.lineTo(36, 6);
    ctx.quadraticCurveTo(38, 12, 32, 15);
    ctx.lineTo(16, 15);
    ctx.quadraticCurveTo(21, 0, 16, -16);
    ctx.closePath();
    ctx.fill();
    // bakrute
    ctx.beginPath();
    ctx.moveTo(-34, -13);
    ctx.lineTo(-21, -13);
    ctx.quadraticCurveTo(-26, 0, -22, 14);
    ctx.lineTo(-34, 14);
    ctx.quadraticCurveTo(-37, 0, -34, -13);
    ctx.closePath();
    ctx.fill();
    // tak
    ctx.fillStyle = ghost ? rgba("#fff2e2", 0.07) : rgba(mixWhite(color, 0.1), 0.42);
    ctx.beginPath();
    ctx.roundRect(-19, -13, 34, 27, 8);
    ctx.fill();
    ctx.strokeStyle = rgba(mixWhite(color, 0.6), ghost ? 0.45 : 0.3);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (!ghost) {
      // Lykter
      ctx.fillStyle = "#ffe8ad";
      ctx.beginPath();
      ctx.ellipse(43, -11, 3.6, 2.6, 0, 0, TAU);
      ctx.ellipse(43, 11, 3.6, 2.6, 0, 0, TAU);
      ctx.fill();
      // Lite takantenne-punkt: her er mottakeren.
      ctx.fillStyle = rgba(C.paperBright, 0.95);
      ctx.beginPath();
      ctx.arc(-5, 0, 2.6, 0, TAU);
      ctx.fill();
    } else {
      // Spøkelsesbil: en vuggende, lysende kontur i tillegg.
      ctx.strokeStyle = rgba(mixWhite(paint, 0.6), 0.55);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-45, -22, 90, 44, 14);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ── bilen fra siden ─────────────────────────────────────── */
  // (x, y) er der hjulene møter veien. Bilen peker mot høyre.
  // Returnerer antennepunktet (GPS-mottakeren) i samme koordinatsystem.
  G.carSideAntenna = function (x, y, scale = 1, opts = {}) {
    const bounce = opts.bounce || 0;
    return { x: x + 8 * scale, y: y - 104 * scale - bounce };
  };

  G.drawCarSide = function (ctx, x, y, scale = 1, opts = {}) {
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.002) return;
    const color = opts.color || C.coral;
    const wheelPhase = opts.wheelPhase || 0;
    const bounce = opts.bounce || 0;
    const ghost = !!opts.ghost;
    const paint = ghost ? C.sky : color;
    ctx.save();
    ctx.translate(x, y - bounce);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Skygge under bilen
    if (!ghost) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.34;
      ctx.fillStyle = "#02060b";
      ctx.beginPath();
      ctx.ellipse(0, 2, 128, 16, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Hjul
    const wheel = (wx) => {
      ctx.save();
      ctx.translate(wx, -24);
      ctx.fillStyle = "#05090f";
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba(mixWhite(paint, 0.24), 0.55);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = ghost ? rgba(paint, 0.2) : "#cbbf9f";
      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = ghost ? rgba(paint, 0.5) : "rgba(11,18,28,0.55)";
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) {
        const a = wheelPhase + i * Math.PI * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
        ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
        ctx.stroke();
      }
      ctx.restore();
    };
    wheel(-70);
    wheel(72);

    // Karosseri
    const grad = ctx.createLinearGradient(0, -92, 0, -18);
    if (ghost) {
      grad.addColorStop(0, rgba(paint, 0.2));
      grad.addColorStop(1, rgba(paint, 0.06));
    } else {
      grad.addColorStop(0, mix(color, "#ffd6bb", 0.5));
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, mix(color, "#5e1d20", 0.42));
    }
    ctx.beginPath();
    ctx.moveTo(-114, -28);
    ctx.quadraticCurveTo(-122, -34, -116, -47);
    ctx.lineTo(-90, -55);
    ctx.quadraticCurveTo(-74, -80, -38, -88);
    ctx.lineTo(64, -88);
    ctx.quadraticCurveTo(94, -82, 108, -58);
    ctx.lineTo(126, -45);
    ctx.quadraticCurveTo(134, -40, 128, -28);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = ghost ? rgba(mixWhite(paint, 0.5), 0.9) : rgba(mixWhite(color, 0.52), 0.9);
    ctx.lineWidth = 3;
    ctx.stroke();

    // Vinduer
    const glass = ghost ? rgba("#d9f4ff", 0.18) : "#0d2b3a";
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(-72, -60);
    ctx.quadraticCurveTo(-60, -77, -32, -81);
    ctx.lineTo(-20, -81);
    ctx.lineTo(-20, -58);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -58);
    ctx.lineTo(2, -81);
    ctx.lineTo(60, -81);
    ctx.quadraticCurveTo(80, -76, 94, -59);
    ctx.closePath();
    ctx.fill();
    // Vindusrefleks
    if (!ghost) {
      ctx.strokeStyle = "rgba(145,220,235,0.45)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(24, -75);
      ctx.lineTo(38, -62);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-54, -74);
      ctx.lineTo(-44, -62);
      ctx.stroke();
    }
    // Dør og håndtak
    if (!ghost) {
      ctx.strokeStyle = rgba(mix(color, "#3d1116", 0.45), 0.7);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -56);
      ctx.lineTo(-10, -34);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,240,210,0.55)";
      ctx.beginPath();
      ctx.roundRect(12, -55, 14, 5, 2.5);
      ctx.fill();
    }

    // Lykt
    ctx.fillStyle = ghost ? rgba("#ffe9ae", 0.25) : "#ffe6a4";
    ctx.beginPath();
    ctx.ellipse(116, -44, 9, 5.5, -0.15, 0, TAU);
    ctx.fill();

    // Takantenne (GPS)
    ctx.strokeStyle = rgba(mixWhite(paint, 0.58), ghost ? 0.6 : 0.9);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(8, -88);
    ctx.lineTo(8, -104);
    ctx.stroke();
    ctx.fillStyle = ghost ? rgba(C.paper, 0.4) : rgba(C.paperBright, 0.95);
    ctx.beginPath();
    ctx.arc(8, -105, 3.2, 0, TAU);
    ctx.fill();

    if (ghost) {
      ctx.strokeStyle = rgba(mixWhite(paint, 0.6), 0.45);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-122, -98, 258, 86, 26);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ── små hjelpere til bakker, trær og bygg ───────────────── */
  G.drawTree = function (ctx, x, y, size, alpha = 1, color = C.mint) {
    if (alpha <= 0.002) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(197,190,170,0.55)";
    ctx.lineWidth = size * 0.12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + size * 0.45);
    ctx.stroke();
    ctx.fillStyle = rgba(mix(color, "#18352c", 0.55), 0.85);
    ctx.strokeStyle = rgba(mixWhite(color, 0.2), 0.65);
    ctx.lineWidth = Math.max(1.4, size * 0.055);
    for (let k = 0; k < 3; k++) {
      const hy = y - k * size * 0.3;
      const hw = size * (0.5 - k * 0.1);
      ctx.beginPath();
      ctx.moveTo(x, hy - size * 0.55);
      ctx.lineTo(x + hw, hy);
      ctx.lineTo(x - hw, hy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  // En liten glassblokk sett ovenfra, med fasade, vindusruter og reflekser.
  G.drawGlassBuildingTop = function (ctx, x, y, w, h, opts = {}) {
    const alpha = opts.alpha ?? 1;
    if (alpha <= 0.002) return;
    const paint = opts.color || C.glass;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Grunnflate
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, rgba(paint, 0.24));
    g.addColorStop(0.38, "rgba(20,52,68,0.82)");
    g.addColorStop(0.7, rgba("#2d6f85", 0.5));
    g.addColorStop(1, "rgba(11,27,39,0.92)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = rgba(mixWhite(paint, 0.5), 0.86);
    ctx.lineWidth = 3.2;
    ctx.stroke();
    // Vindusrutenett
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 7);
    ctx.clip();
    ctx.strokeStyle = rgba(mixWhite(paint, 0.42), 0.25);
    ctx.lineWidth = 1.5;
    const cols = Math.max(4, Math.round(w / 46));
    const rows = Math.max(5, Math.round(h / 46));
    for (let i = 1; i < cols; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w * i) / cols, y);
      ctx.lineTo(x + (w * i) / cols, y + h);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      ctx.beginPath();
      ctx.moveTo(x, y + (h * j) / rows);
      ctx.lineTo(x + w, y + (h * j) / rows);
      ctx.stroke();
    }
    // Refleksstriper
    ctx.globalCompositeOperation = "screen";
    const sweep = ctx.createLinearGradient(x, y, x + w, y + h);
    sweep.addColorStop(0, "rgba(220,250,255,0)");
    sweep.addColorStop(0.35, "rgba(205,248,255,0.16)");
    sweep.addColorStop(0.45, "rgba(205,248,255,0.04)");
    sweep.addColorStop(0.62, "rgba(255,241,198,0.14)");
    sweep.addColorStop(0.7, "rgba(255,241,198,0)");
    ctx.fillStyle = sweep;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    // Liten veranda/gesims mot gaten (valgfritt)
    if (opts.lip) {
      ctx.strokeStyle = rgba(mixWhite(paint, 0.56), 0.7);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + h + 4);
      ctx.lineTo(x + w - 8, y + h + 4);
      ctx.stroke();
    }
    ctx.restore();
  };
})();
