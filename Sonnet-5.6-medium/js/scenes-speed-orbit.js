'use strict';
/* Part three: velocity from Doppler, and how the satellites know where they are. */

(() => {
  const ROAD = 782;

  SCENES.push({
    title: 'Farten: dopplereffekten', dur: 32,
    cues: [
      [0.3, 'Hvor fort?', 'Vi kunne målt to posisjoner og delt på tiden. Men det finnes en mye finere metode.'],
      [6, 'Bølger som presses sammen', 'Når avstanden til satellitten minker, kommer bølgetoppene tettere: frekvensen øker. Øker avstanden, synker den.', 'Δf ≈ f₀ · vᵣ / c'],
      [17, 'Bittesmå forskyvninger', 'GPS L1 sender på 1575,42 MHz. En bil i 100 km/t rett mot satellitten endrer frekvensen med rundt 146 Hz. Det kan mottakeren måle.', '1575,42 MHz · 27,8 / 300 000 000\n≈ 146 Hz'],
      [26, 'Bare langs siktlinjen', 'Doppler forteller kun hvor fort avstanden endrer seg – farten langs linjen mot satellitten.', 'vᵣ = (v_bil − v_sat) · û']
    ],
    draw(t) {
      road(ROAD);
      /* source moving to the right: each crest is centred where it was emitted */
      const speed = 62, c = 165, T = .8, y = 320;
      const pos = tt => 230 + speed * .42 * tt, sx = pos(t);
      for (let n = Math.floor(t / T); n >= 0 && n > t / T - 6; n--) {
        const te = n * T, r = (t - te) * c * .8;
        const a = clamp(1 - r / 640) * at(t, 1.5);
        if (r > 4) circle(pos(te), y, r, { c: COL.B, w: 3.4, a: a * .85, seed: n % 17, j: 1.2 });
      }
      satellite(sx, y, COL.B, 'satellitt');
      arrow([sx + 70, y], [sx + 165, y], { c: COL.B, w: 5, p: at(t, 2) * (1 - at(t, 15)) });
      car(1220, ROAD, { a: 1 });
      text('foran: tette topper → høyere frekvens', 900, 160, { c: COL.B, a: at(t, 7), size: 24 });
      text('bak: glisne topper → lavere', 60, 160, { c: COL.B, a: at(t, 9), size: 24 });
      /* the maths, drawn as two waves */
      const wave = (y0, f, col, a, p, label) => {
        if (!a) return;
        const pts = [];
        for (let x = 120; x <= 800; x += 4) pts.push([x, y0 + Math.sin(f * (x - 120 - 45 * t)) * 30]);
        stroke(pts, { c: col, w: 4, p, j: .8 });
        text(label, 820, y0, { c: col, a, size: 26 });
      };
      if (t > 11) {
        fillShape(rect(90, 530, 1000, 220), '#fffaf0', .82 * at(t, 11));
        wave(590, .055, COL.soft, at(t, 11), at(t, 11, 2), 'sendt: f₀');
        wave(690, .074, COL.red, at(t, 13), at(t, 13, 2), 'mottatt: f₀ + Δf');
      }
      text('f = f₀ (1 + vᵣ / c)', 120, 880, { size: 40, p: at(t, 14, 2) });
      text('vᵣ = c · Δf / f₀', 620, 880, { size: 40, c: COL.red, p: at(t, 19, 2) });
    }
  });

  /* velocity vector from several line-of-sight projections */
  const STOP = [[7, 29]];
  const cx = t => 420 + driveTime(t, STOP, 1.6) * 38;
  const SATS = [[180, 250, COL.A], [560, 190, COL.B], [1010, 215, COL.C], [1330, 390, COL.D]];
  SCENES.push({
    title: 'Farten: fire siktlinjer gir én pil', dur: 40,
    cues: [
      [0.3, 'Flere vinkler', 'Bilen kjører. Mottakeren i bilen måler en egen dopplerforskyvning for hvert satellittsignal, avhengig av retningen.'],
      [7.5, 'Skyggen av farten', 'Vi stopper bildet. Signalet fra satellitt 1 gir bare skyggen av fartspilen på siktlinjen – projeksjonen. (Satellittens egen fart trekker vi fra; den er kjent.)', 'v · û₁ = |v| cos θ₁ = m₁'],
      [15, 'Et mulig område', 'Alle pilspisser på denne vinkelrette streken gir samme måling.'],
      [20, 'Strekene krysser', 'Med flere satellitter krysser strekene i ett punkt. Der er spissen på fartspilen. Tegningen er flat og klokken alt korrigert; i virkeligheten løses også høydefart og klokkedrift.', 'v · ûᵢ + ḃ = mᵢ,   i = 1…4\nukjente: vx, vy, vz og ḃ\n(ḃ = hvor fort bilklokka driver)'],
      [31, 'Svært nøyaktig', 'Fartsmåling med doppler er typisk god til noen få cm/s – bedre enn bilens eget speedometer.']
    ],
    draw(t) {
      road(ROAD);
      const x = cx(t), o = [x, ROAD - 45];
      const calc = at(t, 7, 1.2) - at(t, 29, 1.2);
      SATS.forEach(([sx, sy, c], i) => {
        satellite(sx, sy, c, 'satellitt ' + (i + 1), { a: at(t, i * .4) });
        line([sx, sy + 30], o, { c, w: 2.4, a: .5 * at(t, 1 + i * .4) });
      });
      car(x, ROAD, { roll: x / 14, a: 1 - .5 * calc });
      const v = [270, 0], tip = [o[0] + v[0], o[1] + v[1]];
      const big = calc > .01;
      arrow(o, tip, { w: 7, c: COL.ink, p: at(t, 2) * (big ? at(t, 27, 1) : 1) });
      if (!big) text('v = 83 km/t →', o[0] + 40, o[1] - 58, { size: 34, a: at(t, 3) });
      if (big) {
        ctx.save(); ctx.globalAlpha = calc;
        SATS.forEach(([sx, sy, c], i) => {
          const t0 = [9, 17, 21, 23][i];
          const d = dist(o, [sx, sy]), u = [(sx - o[0]) / d, (sy - o[1]) / d];
          const m = v[0] * u[0] + v[1] * u[1];
          const foot = [o[0] + u[0] * m, o[1] + u[1] * m], n = [-u[1], u[0]];
          arrow(o, foot, { c, w: 8, p: at(t, t0, 1.5) * calc, head: 20 });
          /* perpendicular line: every velocity tip consistent with this measurement */
          const len = dist(foot, tip) + 150, side = Math.sign((tip[0] - foot[0]) * n[0] + (tip[1] - foot[1]) * n[1]) || 1;
          const a0 = [foot[0] - n[0] * side * 110, foot[1] - n[1] * side * 110];
          const a1 = [foot[0] + n[0] * side * len, foot[1] + n[1] * side * len];
          if (calc > .5) line(a0, a1, { c, w: 3.6, p: at(t, t0 + 2, 1.8) });
          const s = 18, mu = Math.sign(m) || 1;
          if (at(t, t0 + 2) > .5) stroke([[foot[0] - u[0] * s * mu, foot[1] - u[1] * s * mu],
            [foot[0] - u[0] * s * mu + n[0] * side * s, foot[1] - u[1] * s * mu + n[1] * side * s],
            [foot[0] + n[0] * side * s, foot[1] + n[1] * side * s]], { c, w: 2 });
          text('m' + '₁₂₃₄'[i] + (m < 0 ? ' < 0' : ''), foot[0] + u[0] * 16 * mu, foot[1] + u[1] * 34 * mu - 8, { c, a: at(t, t0 + 1) * calc, size: 28 });
        });
        ctx.restore();
        if (t > 9) text('θ₁', o[0] - 58, o[1] - 24, { c: COL.A, a: at(t, 11) * calc });
        if (t > 25) {
          dot(tip[0], tip[1], 13, COL.ink, at(t, 25) * calc);
          circle(tip[0], tip[1], 28, { w: 4, p: at(t, 25.5), a: calc });
          text('spissen!', tip[0] + 36, tip[1] - 26, { a: at(t, 26) * calc, size: 30 });
        }
      }
    }
  });

  /* ---------- the satellites' own position ---------- */
  const EC = [700, 545];
  SCENES.push({
    title: 'Hvor er satellitten? Fysikken holder banen', dur: 28,
    cues: [
      [0.3, 'Et godt spørsmål', 'Alt bygger på at vi vet hvor satellittene er. Hvordan vet de det selv?'],
      [6, 'Fritt fall', 'Satellitten faller hele tiden mot jorden, men farer så fort sidelengs at den bommer. Tyngdekraften bøyer banen til en sirkel.', 'G·M·m / r² = m·v² / r\nv = √(GM / r) ≈ 3,9 km/s'],
      [15, 'Kepler', 'Banen er så jevn at den kan regnes ut lenge i forveien. Ett omløp tar knapt tolv timer.', 'T² = 4π² r³ / GM\nr ≈ 26 560 km  →  T ≈ 11 t 58 min'],
      [22, 'En hel flokk', 'Rundt 31 satellitter i seks baneplan sørger for at minst fire alltid er synlige.']
    ],
    draw(t) {
      earth(EC[0], EC[1], 150, { p: at(t, 0, 1.5), rot: t * .02 });
      /* the other orbital planes */
      const k = at(t, 22, 2);
      for (let i = 0; i < 5; i++) {
        const rot = -1.2 + i * .6, pts = arcPts(0, 0, 390, 0, 6.283, 120).map(([x, y]) =>
          [EC[0] + x * Math.cos(rot) - y * Math.sin(rot), EC[1] + x * Math.sin(rot) + y * Math.cos(rot)]);
        if (k) {
          stroke(pts, { c: [COL.B, COL.C, COL.D][i % 3], w: 2.4, a: .6, p: at(t, 22 + i * .4, 1.5), seed: i });
          for (let s = 0; s < 3; s++) {
            const q = pts[Math.floor(((t * .025 + s / 3 + i * .13) % 1) * (pts.length - 1))];
            satellite(q[0], q[1], COL.B, '', { s: .38, a: k });
          }
        }
      }
      circle(EC[0], EC[1], 380, { c: COL.A, w: 3.4, p: at(t, 1, 3), from: -Math.PI / 2 });
      const ang = -Math.PI / 2 + t * .17;
      const p = [EC[0] + Math.cos(ang) * 380, EC[1] + Math.sin(ang) * 380];
      satellite(p[0], p[1], COL.A, '', { rot: ang + Math.PI / 2 });
      const tang = [-Math.sin(ang), Math.cos(ang)], inw = [-Math.cos(ang), -Math.sin(ang)];
      const a = at(t, 6) * (1 - at(t, 21));
      if (a) {
        arrow(p, [p[0] + tang[0] * 170, p[1] + tang[1] * 170], { c: COL.B, w: 6, p: a });
        arrow(p, [p[0] + inw[0] * 130, p[1] + inw[1] * 130], { c: COL.red, w: 6, p: a });
        text('fart v', p[0] + tang[0] * 190, p[1] + tang[1] * 190, { c: COL.B, a, align: 'center' });
        text('tyngde', p[0] + inw[0] * 140 + 14, p[1] + inw[1] * 140, { c: COL.red, a });
        /* where it would have gone without gravity */
        line([p[0] + tang[0] * 170, p[1] + tang[1] * 170],
          [EC[0] + Math.cos(ang + .42) * 380, EC[1] + Math.sin(ang + .42) * 380], { c: COL.red, w: 2.4, a: a * .7 });
      }
      const r = at(t, 15);
      if (r) {
        line(EC, p, { w: 3, p: r });
        text('r ≈ 26 560 km', (EC[0] + p[0]) / 2 + 12, (EC[1] + p[1]) / 2, { a: r });
        text('20 200 km over bakken', EC[0], EC[1] + 408, { a: r, align: 'center', size: 24 });
      }
    }
  });

  const stations = [[-.56, 'målestasjon'], [-.2, 'hovedkontroll'], [.2, 'målestasjon'], [.55, 'sendeantenne']];
  SCENES.push({
    title: 'Bakken overvåker og justerer', dur: 46,
    cues: [
      [0.3, 'Ingen bane er perfekt', 'Jordens ujevne tyngdefelt, Månen, Solen og lyset fra Solen dytter satellitten litt ut av den beregnede banen.'],
      [9, 'GPS baklengs', 'Målestasjoner med nøyaktig kjent posisjon måler avstanden til satellitten. Samme geometri – nå er det satellitten som er ukjent.', 'kjent: stasjonene Gₖ\nukjent: satellitten S\n|S − Gₖ| = dₖ'],
      [19, 'Avviket', 'Hovedkontrollen i Colorado sammenligner målt og beregnet bane, og regner ut nye banedata (efemerider) og klokkekorreksjoner.', 'avvik = S_målt − S_beregnet'],
      [28, 'Opp igjen', 'En sendeantenne laster opp de nye tallene. Satellitten lagrer dem og forteller dem videre til bilen.'],
      [37, 'Av og til et dytt', 'Glir satellitten for langt fra sin plass, brukes små rakettmotorer til å flytte den tilbake.']
    ],
    draw(t) {
      const R = 900, o = [720, 1662];
      earth(o[0], o[1], R, { p: at(t, 0, 1.5) });
      const onEarth = a => [o[0] + Math.sin(a) * R, o[1] - Math.cos(a) * R];
      const planned = x => 260 + (x - 720) ** 2 / 3600;
      const path = [];
      for (let x = 100; x <= 1340; x += 20) path.push([x, planned(x)]);
      stroke(path, { c: COL.soft, w: 3.4, p: at(t, .5, 2) });
      text('beregnet bane', 130, planned(130) - 28, { c: COL.soft, a: at(t, 1.5) });
      const fix = at(t, 38.5, 4);
      const x = 340 + 420 * at(t, 1, 14) + 140 * at(t, 30, 14);
      const off = 75 * at(t, 2, 6) * (1 - fix);
      const p = [x, planned(x) + off];
      const trail = [];
      for (let q = 340; q <= x; q += 20) trail.push([q, planned(q) + 75 * at((q - 340) / 420 * 8, 0, 6) * (1 - fix * at(q, x - 130, 130))]);
      if (trail.length > 1) stroke(trail, { c: COL.red, w: 3 });
      satellite(p[0], p[1], COL.A, '', { rot: 0 });
      text('virkelig bane', 140, 420, { c: COL.red, a: at(t, 4) });

      stations.forEach(([a, name], i) => {
        const g = onEarth(a), k = at(t, 7 + i * .5);
        if (!k) return;
        const top = [g[0], g[1] - 46];
        line(g, top, { w: 4, a: k });
        stroke(arcPts(top[0], top[1] - 12, 26, .25, Math.PI - .25, 18), { w: 4, a: k });
        line([top[0], top[1] + 4], [top[0], top[1] - 20], { w: 2, a: k });
        text(name, g[0], g[1] + 30, { align: 'center', size: 21, a: k });
        if (i !== 3 && t > 9.5 && t < 30) {
          const m = at(t, 10 + i * 1.2, 2) * (1 - at(t, 28, 2));
          line([top[0], top[1] - 12], p, { c: [COL.B, COL.C, COL.D][i], w: 4, p: m });
          text('d' + '₁₂₃'[i], lerp(top[0], p[0], .4) + 8, lerp(top[1], p[1], .4), { c: [COL.B, COL.C, COL.D][i], a: m, size: 28 });
        }
      });
      const dev = at(t, 19) * (1 - at(t, 36));
      if (dev) {
        const q = [p[0], planned(p[0])];
        arrow(q, [p[0], p[1] - 22], { c: COL.red, w: 5, p: dev, head: 12 });
        text('avvik (kraftig overdrevet)', p[0] + 84, (q[1] + p[1]) / 2 + 4, { c: COL.red, a: dev });
      }
      /* data flows: station -> control -> antenna -> satellite */
      const packet = (a, b, k, label) => {
        if (k <= 0 || k >= 1) return;
        const q = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
        fillShape(rect(q[0] - 26, q[1] - 18, 52, 36), '#fffaf0', 1);
        stroke(rect(q[0] - 26, q[1] - 18, 52, 36), { w: 3, c: COL.B });
        stroke([[q[0] - 26, q[1] - 18], [q[0], q[1] + 4], [q[0] + 26, q[1] - 18]], { w: 2, c: COL.B });
        text(label, q[0] + 36, q[1], { c: COL.B, size: 22 });
      };
      const tops = stations.map(s => [onEarth(s[0])[0], onEarth(s[0])[1] - 70]);
      packet(tops[0], tops[1], clamp((t - 20) / 4), 'målinger');
      packet(tops[2], tops[1], clamp((t - 20.5) / 4), 'målinger');
      packet(tops[1], tops[3], clamp((t - 25) / 4), 'nye data');
      line(tops[3], p, { c: COL.B, w: 5, a: .6 * (at(t, 29) - at(t, 36)), p: at(t, 29, 1.5) });
      packet(tops[3], p, clamp((t - 30) / 5), 'efemerider');
      const burn = at(t, 38, .6) - at(t, 42.5, .6);
      if (burn) for (let i = -1; i <= 1; i++)
        line([p[0] + i * 9, p[1] + 34], [p[0] + i * 20, p[1] + 74 + Math.sin(t * 14 + i) * 10], { c: COL.D, w: 6, a: burn });
      if (fix > .95) text('tilbake på plass ✓', p[0] + 90, p[1] - 30, { c: COL.C, a: at(t, 43), size: 28 });
    }
  });

  SCENES.push({
    title: 'Klokkene og Einstein', dur: 30,
    cues: [
      [0.3, 'Atomklokker', 'Hver satellitt har flere atomklokker om bord. Men tiden går ikke like fort der oppe som her nede.'],
      [7, 'Farten bremser', 'Spesiell relativitet: en klokke i fart går saktere. Satellitten taper omtrent 7 mikrosekunder i døgnet.'],
      [13, 'Tyngden slipper taket', 'Generell relativitet: svakere tyngde gjør at klokken går fortere. Gevinsten er omtrent 45 mikrosekunder i døgnet.'],
      [19, 'Summen', 'Netto går satellittklokken 38 µs for fort hver dag. Uten korreksjon tilsvarer det omtrent 11 km feil i signalavstand per døgn, og navigasjonen blir ubrukelig. Derfor stilles klokken litt saktere før oppskyting.', '+45 − 7 = +38 µs/døgn\n38 µs · c ≈ 11 km\n10,23 MHz → 10,22999999543 MHz']
    ],
    draw(t) {
      const clock = (x, y, r, col, speed, label, a) => {
        disc(x, y, r, col, .16 * a);
        circle(x, y, r, { c: col, w: 5, p: a });
        for (let i = 0; i < 12; i++) line([x + Math.cos(i * .5236) * r * .8, y + Math.sin(i * .5236) * r * .8], [x + Math.cos(i * .5236) * r * .92, y + Math.sin(i * .5236) * r * .92], { w: 3, a });
        const h = -Math.PI / 2 + t * speed;
        arrow([x, y], [x + Math.cos(h) * r * .7, y + Math.sin(h) * r * .7], { w: 5, p: a });
        arrow([x, y], [x + Math.cos(h / 12) * r * .45, y + Math.sin(h / 12) * r * .45], { w: 7, p: a });
        text(label, x, y + r + 34, { align: 'center', a, c: col });
      };
      clock(330, 350, 130, COL.B, 1.2, 'på bakken', at(t, .5, 1.5));
      clock(1010, 350, 130, COL.A, 1.2 + .28 * at(t, 19, 2), 'i satellitten (overdrevet)', at(t, 1.5, 1.5));
      satellite(1010, 160, COL.A, '', { a: at(t, 2) });
      const base = 790, px = 17;
      line([380, base], [1080, base], { w: 3, p: at(t, 6) });
      const bar = (x, v, col, label, k) => {
        if (!k) return;
        const h = v * 4 * k, pts = [[x, base], [x + 120, base], [x + 120, base - h], [x, base - h], [x, base]];
        fillShape(pts, col, .4); hatch(pts, col, .7, 14); stroke(pts, { c: col, w: 4 });
        text(label, x + 60, base - h + (v < 0 ? 26 : -30), { align: 'center', c: col, size: 30, a: k });
      };
      bar(450, -7, COL.B, '−7 µs', at(t, 8, 2));
      bar(660, 45, COL.C, '+45 µs', at(t, 14, 2));
      bar(870, 38, COL.D, '= +38 µs', at(t, 20, 2));
      text('fart', 510, base + 86, { align: 'center', a: at(t, 8) });
      text('svakere tyngde', 720, base + 34, { align: 'center', a: at(t, 14) });
      text('netto per døgn', 940, base + 34, { align: 'center', a: at(t, 20) });
    }
  });
})();
