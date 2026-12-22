// Scenarier: posisjon og fart for en bil i bevegelse.
(() => {
  const GY = 830;
  const S = [[150, 330], [680, 200], [980, 190], [1340, 390]];
  const NAME = ['A', 'B', 'C', 'D'];
  const SUB = '₁₂₃₄';

  function sky(k = 1) { S.forEach((s, i) => satellite(s, SATC[i], { label: NAME[i], alpha: k, s: .95 })); }

  SCENES.push({
    name: 'Posisjon mens vi kjører', dur: 52,
    caps: [
      { at: .5, h: 'Nå kjører vi', p: 'Mottakeren gjør hele regnestykket om og om igjen, gjerne ti ganger i sekundet.' },
      { at: 9, h: 'Stopp litt her', p: 'La oss fryse øyeblikket. Fire signaler, fire kjøretider, fire avstander.<span class="m">ρᵢ = c · (t<sub>mottatt</sub> − t<sub>sendt,i</sub>)</span>' },
      { at: 18, h: 'Fire trekanter', p: 'Satellittens posisjon (Xᵢ, Yᵢ) kjenner vi fra signalet. Bilens (x, y) er det vi leter etter.<span class="m">ρᵢ = √((Xᵢ−x)² + (Yᵢ−y)²) + c·δ</span>' },
      { at: 29, h: 'Gjett, sjekk, forbedre', p: 'Ligningene har kvadratrøtter, så mottakeren gjetter en posisjon, ser hvor mye hver avstand bommer, og flytter gjetningen. Etter få runder sitter den.' },
      { at: 41, h: 'Videre!', p: 'Ny måling, nytt punkt. Perlene bak bilen er sporet av beregnede posisjoner.' }
    ],
    draw(t) {
      ground(GY);
      const xAt = u => 120 + driveTime(u, [[9, 39]]) * 52;
      const x = xAt(t), ant = [x, GY - 49];
      // spor av målinger
      for (let u = 1; u < t; u += 1) { const q = xAt(u); dot([q, GY + 22], 5, C.yellow, .9); }
      sky();
      const freeze = pulse(t, 8, 40, 1.2);
      S.forEach((s, i) => {
        const k = ramp(t, 11 + i * 1.2, 13 + i * 1.2) * (1 - ramp(t, 39, 40.5));
        if (freeze < 1) {
          const ph = (t * .55 + i * .23) % 1;
          line(mix(s, ant, ph), mix(s, ant, ph + .04), { color: SATC[i], width: 7, alpha: (1 - freeze) * Math.sin(ph * Math.PI) });
        }
        if (k <= 0) return;
        const corner = [s[0], ant[1]];
        const tk = k * ramp(t, 18, 20);
        fill([s, corner, ant], SATC[i], .07 * tk);
        line(ant, s, { color: SATC[i], width: 5, p: k, seed: i + 2 });
        line(s, corner, { color: SATC[i], width: 2.8, p: tk, seed: i + 12, alpha: tk });
        line(corner, ant, { color: SATC[i], width: 2.8, p: tk, seed: i + 22, alpha: tk });
        const m = mix(s, ant, .34);
        text(`ρ${SUB[i]}`, m[0] + 26, m[1], { math: true, size: 34, color: SATC[i], alpha: k });
        text(`Y${SUB[i]}−y`, s[0] + (s[0] < x ? -44 : 44), lerp(s[1], ant[1], .55 + .06 * i), { math: true, size: 25, color: SATC[i], alpha: tk });
        text(`X${SUB[i]}−x`, (s[0] + x) / 2, GY + 62 + (i % 2) * 30, { math: true, size: 25, color: SATC[i], alpha: tk });
      });
      // gjetninger som vandrer inn mot bilen
      if (t > 29 && t < 39.5) {
        const G = [[x + 330, GY - 300], [x + 140, GY - 130], [x + 45, GY - 75], [x, ant[1]]];
        G.forEach((g, j) => {
          const k = ramp(t, 30 + j * 2, 31 + j * 2);
          if (k <= 0) return;
          if (j) arrow(G[j - 1], g, { color: C.purple, width: 3, p: k });
          dot(g, 8, C.purple, k);
          text(['gjetning', 'runde 1', 'runde 2', ''][j], g[0] + 16, g[1] - 14, { align: 'left', size: 22, color: C.purple, alpha: k });
        });
      }
      car(x, GY, { roll: x });
      dot(ant, 6, C.yellow);
      if (freeze > 0) text(`x = ${(x * .1).toFixed(1)} m   y = 0,0 m   δ = 0,81 µs`, 700, 130, { size: 30, color: C.green, alpha: ramp(t, 36, 37) * freeze });
    }
  });

  // ---- Fart ---------------------------------------------------------------
  function wave(a, b, f, color, alpha, phase) {
    const L = hyp(a, b), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, pts = [];
    for (let d = 0; d <= L; d += 4) {
      const env = Math.sin(Math.PI * d / L);
      const o = Math.sin(d * f - phase) * 13 * env;
      pts.push([a[0] + ux * d - uy * o, a[1] + uy * d + ux * o]);
    }
    path(pts, { color, width: 3, alpha, rough: .8, passes: 2 });
  }

  SCENES.push({
    name: 'Fart: dopplereffekten', dur: 36,
    caps: [
      { at: .5, h: 'Hvor fort kjører vi?', p: 'Vi kunne delt avstand på tid mellom to posisjoner. Men det finnes en mye skarpere metode.' },
      { at: 8, h: 'Du har hørt den før', p: 'En sirene lyder lysere når den kommer mot deg og mørkere når den drar. Radiobølger gjør det samme.' },
      { at: 17, h: 'Mot: tettere bølger', p: 'Kjører vi mot satellitten, møter vi bølgetoppene oftere. Frekvensen går opp. Kjører vi fra, går den ned.' },
      { at: 26, h: 'Bitte små tall', p: 'GPS sender på 1575,42 MHz. En bil i 80 km/t flytter frekvensen med høyst 117 svingninger i sekundet. Mottakeren måler det likevel.<span class="m">Δf = f₀ · v<sub>r</sub> / c</span>' }
    ],
    draw(t) {
      ground(GY);
      const x = 230 + t * 27, ant = [x, GY - 49];
      const A = [140, 330], B = [1340, 330];
      satellite(A, C.red, { label: 'bak oss' }); satellite(B, C.blue, { label: 'foran oss' });
      const k = ramp(t, 8, 12);
      wave(A, ant, lerp(.11, .072, k), C.red, ramp(t, 1, 3), t * 6);
      wave(B, ant, lerp(.11, .17, k), C.blue, ramp(t, 1, 3), t * 9);
      car(x, GY, { roll: x });
      arrow([x + 60, GY - 30], [x + 200, GY - 30], { color: C.ink, width: 6, p: ramp(t, 3, 4) });
      text('v', x + 130, GY - 60, { math: true, size: 38, alpha: ramp(t, 3, 4) });
      text('strukket: lavere frekvens', 330, 640, { color: C.red, p: ramp(t, 17, 19) });
      text('presset: høyere frekvens', 1150, 640, { color: C.blue, p: ramp(t, 19, 21) });
      const q = ramp(t, 27, 29);
      text('f = f₀ · (1 − vᵣ / c)', 730, 190, { math: true, size: 52, p: q });
      text('1 575 420 000 Hz  ±  117 Hz', 730, 260, { size: 30, color: C.pencil, p: ramp(t, 30, 32) });
    }
  });

  SCENES.push({
    name: 'Fart: fra frekvens til vektor', dur: 68,
    caps: [
      { at: .5, h: 'Bare den delen som peker mot', p: 'Dopplereffekten merker kun farten <em>langs siktelinjen</em> til satellitten. Vi stopper bilen og ser på det.' },
      { at: 9, h: 'Skyggen av farten', p: 'Slipp en vinkelrett strek fra spissen av fartspilen ned på siktelinjen. Skyggen er det satellitten «hører».<span class="m">v<sub>r</sub> = v · eᵢ = |v| · cos θᵢ</span>' },
      { at: 22, h: 'Satellitten beveger seg også', p: 'Den farer av gårde i nesten 4 km/s. Men banen kjenner vi, så det bidraget regnes ut og trekkes fra.<span class="m">Δfᵢ = −(f₀/c) · (V<sub>sat,i</sub> − v) · eᵢ</span>' },
      { at: 33, h: 'Hver måling er en linje', p: 'Tegn alle tenkelige fartspiler som gir nettopp denne skyggen: spissene ligger på en rett linje, vinkelrett på siktelinjen.' },
      { at: 46, h: 'Der linjene krysser', p: 'Bare én fartspil passer med alle satellittene samtidig. Både størrelse og retning faller ut i ett jafs.' },
      { at: 57, h: 'Svært nøyaktig', p: 'Typisk bedre enn en halv km/t. Og klokkens <em>driftsfart</em> løses som en fjerde ukjent, akkurat som før.' }
    ],
    draw(t) {
      ground(GY);
      const x = 180 + driveTime(t, [[5, 62]]) * 62;
      const ant = [x, GY - 49];
      // fartsvektoren følger veien
      const V_ = [200, 0];
      const tip = [ant[0] + V_[0], ant[1] + V_[1]];
      sky(1 - .0);
      const fr = pulse(t, 4, 63, 1.2);
      const view = ramp(t, 33, 36) * (1 - ramp(t, 62, 63));
      S.forEach((s, i) => {
        const k = ramp(t, 6 + i * 1.4, 8 + i * 1.4) * fr;
        const e = [(s[0] - ant[0]) / hyp(s, ant), (s[1] - ant[1]) / hyp(s, ant)];
        const vr = V_[0] * e[0] + V_[1] * e[1];
        const foot = [ant[0] + e[0] * vr, ant[1] + e[1] * vr];
        line(ant, s, { color: SATC[i], width: 2.6, p: k, alpha: .65 * (1 - .5 * view), seed: i + 4 });
        const sk = ramp(t, 11 + i * 1.6, 13 + i * 1.6) * fr;
        if (sk > 0) {
          line(tip, foot, { color: SATC[i], width: 2.2, p: sk, alpha: .8 * (1 - view), seed: i + 14 });
          arrow(ant, foot, { color: SATC[i], width: 8, p: sk, alpha: sk, head: 14 });
          const out = vr < 0 ? -1 : 1;
          text(`v·e${SUB[i]}`, foot[0] + e[0] * out * 34, foot[1] + e[1] * out * 34 + (i === 3 ? 26 : 0), { math: true, size: 26, color: SATC[i], alpha: sk * (1 - view) });
        }
        // satellittens egen fart
        const sv = ramp(t, 22 + i * .8, 24 + i * .8) * (1 - ramp(t, 32, 33));
        if (sv > 0) {
          arrow(s, [s[0] + [90, 80, 85, -70][i], s[1] + [-30, 30, -35, -50][i]], { color: SATC[i], width: 4, p: sv });
          text(`V${SUB[i]}`, s[0] + [105, 100, 100, -90][i], s[1] + [-40, 40, -45, -60][i], { math: true, size: 28, color: SATC[i], alpha: sv });
        }
        const lk = ramp(t, 35 + i * 2.6, 37 + i * 2.6) * fr;
        if (lk > 0) {
          const n = [-e[1], e[0]];
          const d = (tip[0] - foot[0]) * n[0] + (tip[1] - foot[1]) * n[1];
          const lo = Math.min(0, d) - 130, hi = Math.max(0, d) + 130;
          line([foot[0] + n[0] * lo, foot[1] + n[1] * lo], [foot[0] + n[0] * hi, foot[1] + n[1] * hi], { color: SATC[i], width: 5, p: lk, seed: i + 40 });
        }
        // tabell med målingene, tegnet inn etter tur
        const df = Math.round(vr / hyp([0, 0], V_) * 117);
        const tk = ramp(t, 24 + i, 26 + i) * fr;
        text(`Δf${SUB[i]} → ${df > 0 ? '+' : '−'}${Math.abs(df)} Hz`, 210 + i * 300, 930, { size: 26, color: SATC[i], p: tk });
      });
      car(x, GY, { roll: x });
      arrow(ant, tip, { color: C.ink, width: 7, p: ramp(t, 4, 5.5), head: 22, alpha: fr * (t > 46 ? 1 : 1 - .8 * view) });
      text('v', tip[0] + 24, tip[1] - 14, { math: true, size: 42, alpha: ramp(t, 5, 6) * fr * (1 - view) });
      const th = ramp(t, 14, 16) * (1 - ramp(t, 32, 33));
      if (th > 0) {
        const a0 = Math.atan2(S[2][1] - ant[1], S[2][0] - ant[0]), a1 = Math.atan2(V_[1], V_[0]);
        path(circlePts(ant, 70, a0, a1), { width: 3, p: th });
        text('θ', ant[0] + 92 * Math.cos((a0 + a1) / 2), ant[1] + 92 * Math.sin((a0 + a1) / 2), { math: true, size: 34, alpha: th });
      }
      if (t > 47) {
        const k = ramp(t, 47, 49) * fr;
        circle(tip, 24, { color: C.ink, width: 5, p: k });
        dot(tip, 9, C.yellow, k);
        text('v = 80 km/t', tip[0] + 36, tip[1] - 34, { align: 'left', size: 36, color: C.green, p: ramp(t, 49, 51), alpha: fr });
      }
      text('vₓ·eₓ + vᵧ·eᵧ = kᵢ', 1040, 640, { math: true, size: 34, p: ramp(t, 38, 41), alpha: fr });
    }
  });
})();
