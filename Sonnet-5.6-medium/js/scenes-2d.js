'use strict';
/* Part one: the idea in two dimensions. */

(() => {
  const ROAD = 782;
  const S = [[330, 420], [1060, 450], [800, 170], [190, 185]];
  const C = [COL.A, COL.B, COL.C, COL.D];
  const NAME = ['satellitt 1', 'satellitt 2', 'satellitt 3', 'satellitt 4'];
  const RX = 640, P = [RX, ROAD - 40]; // the antenna point we want to find

  /* satellite flying in, then its range circle drawing itself */
  function sat(i, t, t0, o = {}) {
    const k = at(t, t0, 1.8);
    if (!k) return;
    const s = S[i], x = lerp(s[0] + (i % 2 ? 500 : -500), s[0], k), y = lerp(s[1] - 260, s[1], k);
    satellite(x, y, C[i], o.label === false ? '' : NAME[i]);
  }
  function range(i, p, t, t0, o = {}) {
    const k = at(t, t0, 2.2);
    if (!k) return;
    const s = S[i], r = (o.r !== undefined ? o.r : dist(s, p));
    disc(s[0], s[1], r * k, C[i], o.fill === undefined ? .11 : o.fill);
    const from = Math.atan2(p[1] - s[1], p[0] - s[0]);
    circle(s[0], s[1], r, { c: C[i], w: o.w || 5, p: k, seed: i + 3, from, j: 1.4 });
  }
  function radius(i, p, t, t0, label) {
    const k = at(t, t0, 1.2), s = S[i];
    if (!k) return;
    line(s, p, { c: C[i], w: 3, p: k });
    if (label) text(label, lerp(s[0], p[0], .45) + 14, lerp(s[1], p[1], .45) - 14, { c: C[i], a: at(t, t0 + .8), size: 30 });
  }
  /* right triangle: horizontal and vertical leg of the distance */
  function triangle(i, p, t, t0) {
    const k = at(t, t0, 2), s = S[i];
    if (!k) return;
    const corner = [p[0], s[1]], n = '₁₂₃₄'[i], side = Math.sign(p[0] - s[0]) || 1;
    fillShape([s, corner, p], C[i], .16 * k);
    hatch([s, corner, p], C[i], .28 * k, 20);
    line(s, corner, { c: C[i], w: 3.4, p: k * 2 });
    line(corner, p, { c: C[i], w: 3.4, p: k * 2 - 1 });
    line(s, p, { c: C[i], w: 4.4, p: k });
    stroke([[corner[0] - 20 * side, corner[1]], [corner[0] - 20 * side, corner[1] + 20], [corner[0], corner[1] + 20]], { c: C[i], w: 2, a: k });
    text('Δx' + n, (s[0] + p[0]) / 2, s[1] - 18, { c: C[i], a: k, align: 'center' });
    text('Δy' + n, p[0] + 12 * side, lerp(s[1], p[1], .36 + i * .08), { c: C[i], a: k, align: side > 0 ? 'left' : 'right' });
    text('r' + n, lerp(s[0], p[0], .55) - 26 * side, lerp(s[1], p[1], .55) + 16, { c: C[i], a: k, size: 30, align: 'center' });
    const ang = Math.atan2(p[1] - s[1], p[0] - s[0]);
    stroke(arcPts(s[0], s[1], 62, side > 0 ? 0 : Math.PI, ang), { c: C[i], w: 2.4, p: k });
    text('θ' + n, s[0] + Math.cos(ang / 2 + (side > 0 ? 0 : Math.PI / 2)) * 88, s[1] + Math.sin(ang / 2 + (side > 0 ? 0 : Math.PI / 2)) * 80, { c: C[i], a: k, size: 22, align: 'center' });
  }
  function sky(t) {
    for (let i = 0; i < 16; i++) {
      const x = 80 + hash(i) * 1300, y = 130 + hash(i + 40) * 330, r = 4 + hash(i + 9) * 5;
      const a = .35 * at(t, hash(i + 3) * 2);
      line([x - r, y], [x + r, y], { c: COL.soft, w: 1.6, a, j: .5 });
      line([x, y - r], [x, y + r], { c: COL.soft, w: 1.6, a, j: .5 });
    }
  }
  function marker(p, t, t0, label) {
    const k = at(t, t0, .8);
    if (!k) return;
    circle(p[0], p[1], 30 - 12 * k, { w: 4.5, a: k });
    dot(p[0], p[1], 8 * k, COL.ink);
    if (label) text(label, p[0] + 34, p[1] - 30, { a: k, size: 26 });
  }

  /* ---------------------------------------------------------------- */
  SCENES.push({
    title: 'En bil og noen satellitter', dur: 15,
    cues: [
      [0.3, 'Hvor er jeg?', 'En bil kjører langs veien. Høyt over den går det satellitter i bane. Med hjelp av dem kan bilen finne ut både hvor den er og hvor fort den kjører.'],
      [7.5, 'Bare å lytte', 'Mottakeren i bilen sender ingenting. Den lytter – og regner. Alt vi trenger er litt geometri og en svært god klokke.']
    ],
    draw(t) {
      sky(t);
      earth(720, 1560, 830, { p: at(t, 0, 2.5), rot: t * .006 });
      [[360, 330, COL.A], [760, 210, COL.B], [1140, 350, COL.C]].forEach(([x, y, c], i) => {
        const k = at(t, 1.5 + i * .8, 2);
        stroke(arcPts(720, 1560, 1560 - y, -Math.PI / 2 - .5, -Math.PI / 2 + .5), { c, w: 2, a: .35, p: k });
        satellite(x + Math.sin(t * .25 + i) * 14, y - 60 * (1 - k), c, '', { a: k });
      });
      const x = 300 + driveTime(t, []) * 52;
      const ang = Math.atan2(x - 720, Math.sqrt(830 * 830 - (x - 720) ** 2));
      ctx.save();
      ctx.translate(x, 1560 - Math.sqrt(830 * 830 - (x - 720) ** 2)); ctx.rotate(ang);
      car(0, 0, { roll: t * 6, a: at(t, 1) });
      ctx.restore();
    }
  });

  SCENES.push({
    title: 'Signalet bærer tiden', dur: 27,
    cues: [
      [0.3, 'Et tidsstempel', 'Satellitten roper hele tiden ut to ting: «Klokka var nøyaktig dette da jeg sendte» og «jeg var akkurat her».'],
      [8, 'Lyset tar tid', 'Radiobølger går med lysets fart. Fra satellitten og ned bruker de omtrent sju hundredels sekund.'],
      [15.5, 'Tid blir avstand', 'Bilen sammenligner avsendertid og mottakstid. Forsinkelsen ganget med lysfarten er avstanden.', 'd = c · Δt\n300 000 km/s · 0,0674 s\n≈ 20 200 km'],
      [22, 'Kresne tall', 'En feil på bare ett mikrosekund gir 300 meter feil avstand. Derfor handler GPS mest om tid.']
    ],
    draw(t) {
      road(ROAD, { p: at(t, 0, 1.5) });
      car(1000, ROAD, { a: at(t, .5) });
      satellite(250, 260, COL.A, 'satellitt 1', { a: at(t, .3, 1.5), s: 1.2 });
      const src = [260, 300], dst = [990, ROAD - 85];
      line(src, dst, { c: COL.A, w: 2, a: .4, p: at(t, 3, 2) });
      /* the message travelling down, slowed enormously */
      const k = clamp((t - 8) / 7);
      if (t > 3 && k < 1) {
        const x = lerp(src[0], dst[0], k), y = lerp(src[1], dst[1], k), a = at(t, 3);
        disc(x, y, 30, COL.A, .3 * a); circle(x, y, 30, { c: COL.A, w: 4, a });
        const bx = x + 48, by = y - 46;
        fillShape(rect(bx, by - 36, 330, 72), '#fffaf0', .9 * a);
        stroke(rect(bx, by - 36, 330, 72), { w: 2.6, a, c: COL.A });
        text('sendt  12:00:00,000000', bx + 16, by - 14, { size: 22, a, halo: false });
        text('posisjon  (x₁, y₁, z₁)', bx + 16, by + 16, { size: 22, a, halo: false });
      }
      if (k > 0) line(src, [lerp(src[0], dst[0], k), lerp(src[1], dst[1], k)], { c: COL.A, w: 8, a: .8 });
      /* the two clocks */
      const clockAt = (x, y, label, val, col, a) => {
        circle(x, y, 62, { c: col, w: 4, a });
        for (let i = 0; i < 12; i++) line([x + Math.cos(i / 12 * 6.283) * 50, y + Math.sin(i / 12 * 6.283) * 50], [x + Math.cos(i / 12 * 6.283) * 58, y + Math.sin(i / 12 * 6.283) * 58], { w: 2, a });
        const ang = -Math.PI / 2 + val / .08 * Math.PI * 2;
        arrow([x, y], [x + Math.cos(ang) * 44, y + Math.sin(ang) * 44], { c: col, w: 4, head: 12, p: a });
        text(label, x, y + 90, { align: 'center', size: 22, a });
        text('12:00:00,' + String(Math.round(val * 1e6)).padStart(6, '0'), x, y + 120, { align: 'center', size: 22, c: col, a });
      };
      clockAt(130, 500, 'sendt', 0, COL.A, at(t, 4));
      clockAt(1290, 560, 'mottatt', .067375 * k, COL.ink, at(t, 8));
      text('Δt = 0,067375 s', 800, 220, { size: 38, c: COL.A, p: at(t, 15.5, 1.5) });
      text('d = c · Δt', 800, 288, { size: 44, p: at(t, 17.5, 1.5) });
      text('≈ 20 199 km', 800, 352, { size: 38, c: COL.B, p: at(t, 19.5, 1.5) });
      line([800, 378], [1050, 378], { c: COL.B, w: 4, p: at(t, 21, .8) });
    }
  });

  SCENES.push({
    title: 'To dimensjoner: én satellitt', dur: 19,
    cues: [
      [0.3, 'La oss tegne det flatt', 'Vi starter i to dimensjoner. Bilen har målt én avstand: r₁ til satellitt 1.'],
      [6, 'En hel sirkel av svar', 'Alle punkter med avstand r₁ passer like godt. Bilen kan være hvor som helst på sirkelen.', '(x − x₁)² + (y − y₁)² = r₁²'],
      [13, 'Ikke nok', 'Én satellitt gir en linje med muligheter, ikke ett sted.']
    ],
    draw(t) {
      road(ROAD, { p: at(t, 0, 1.2) });
      sat(0, t, .3);
      range(0, P, t, 4);
      radius(0, P, t, 2.5, 'r₁');
      /* a question mark wandering round the circle */
      if (t > 8) {
        const a = 1.15 - (Math.sin((t - 8) * .55) * .5 + .5) * 2.3, r = dist(S[0], P);
        const q = [S[0][0] + Math.cos(a) * r, S[0][1] + Math.sin(a) * r];
        line(S[0], q, { c: COL.A, w: 2.4, a: at(t, 8) });
        dot(q[0], q[1], 11, COL.ink, at(t, 8));
        text('her?', q[0] + 20, q[1] - 14, { a: at(t, 8) });
      }
      car(RX, ROAD, { a: .9 });
    }
  });

  SCENES.push({
    title: 'To dimensjoner: to satellitter', dur: 26,
    cues: [
      [0.3, 'En til', 'Satellitt 2 kommer inn og gir en ny avstand, r₂.'],
      [6.5, 'To sirkler krysser', 'Bare punktene som ligger på begge sirklene passer. Det er to av dem.', '(x − x₁)² + (y − y₁)² = r₁²\n(x − x₂)² + (y − y₂)² = r₂²'],
      [15, 'Den ene kan vi stryke', 'Det øverste punktet ligger høyt oppe i lufta. Biler kjører på bakken, så det forkaster vi.'],
      [21, 'Men vent …', 'Dette forutsetter at klokka i bilen går helt likt med klokkene i satellittene. Det gjør den ikke.']
    ],
    draw(t) {
      road(ROAD);
      sat(0, t, -5); sat(1, t, .5);
      range(0, P, t, -5); range(1, P, t, 2.5);
      radius(0, P, t, -5, 'r₁'); radius(1, P, t, 2.5, 'r₂');
      car(RX, ROAD, { a: .9 });
      const hits = circleHits(S[0], dist(S[0], P), S[1], dist(S[1], P));
      const other = hits.sort((a, b) => a[1] - b[1])[0];
      marker(P, t, 7, 'mulig!');
      marker(other, t, 8, t < 17 ? 'mulig?' : '');
      if (t > 16) {
        cross(other[0], other[1], 30, COL.red, at(t, 16, 1));
        text('i lufta – forkastet', other[0] + 46, other[1] + 4, { c: COL.red, p: at(t, 17, 1.2), size: 28 });
      }
    }
  });

  /* clock error: every range is wrong by the same amount b */
  const bias = t => t < 11 ? 62 * at(t, 7, 3) : t < 20 ? 62 : t < 23.5 ? lerp(62, -38, at(t, 20, 3.5)) : lerp(-38, 0, at(t, 25, 4));
  SCENES.push({
    title: 'To dimensjoner: tre satellitter og klokkefeilen', dur: 38,
    cues: [
      [0.3, 'Satellitt 3', 'En tredje sirkel. Med perfekte klokker går alle tre gjennom ett og samme punkt.'],
      [7, 'Klokka i bilen går feil', 'Går bilklokka litt feil, blir ALLE avstandene like mye for lange eller for korte. Se hva som skjer.', 'målt: ρᵢ = rᵢ + c·δt = rᵢ + b'],
      [13.5, 'Feiltrekanten', 'Sirklene møtes ikke lenger i ett punkt. De lager en liten trekant. Trekanten forteller oss at noe er galt.'],
      [20, 'Skru på klokka', 'Vi justerer den ukjente feilen b – lengre, kortere – til trekanten krymper til et punkt.'],
      [30, 'Tre ligninger, tre ukjente', 'I planet løser tre satellitter x, y og klokkefeilen. Bilen får dermed en atomklokke nesten gratis.', 'ρ₁ = √((x−x₁)² + (y−y₁)²) + b\nρ₂ = √((x−x₂)² + (y−y₂)²) + b\nρ₃ = √((x−x₃)² + (y−y₃)²) + b']
    ],
    draw(t) {
      road(ROAD);
      const b = bias(t);
      const R = [0, 1, 2].map(i => dist(S[i], P) + b);
      sat(0, t, -5); sat(1, t, -5); sat(2, t, .5);
      [0, 1, 2].forEach(i => range(i, P, t, i < 2 ? -5 : 2.5, { r: R[i], fill: .09 }));
      car(RX, ROAD, { a: Math.abs(b) > 3 ? .4 : .9 });
      if (Math.abs(b) > 3) {
        const tri = [[0, 1, 2], [1, 2, 0], [0, 2, 1]].map(([i, j]) => nearest(circleHits(S[i], R[i], S[j], R[j]), P)).filter(Boolean);
        if (tri.length === 3) {
          fillShape(tri, COL.red, .34);
          hatch(tri, COL.red, .8, 9);
          stroke([...tri, tri[0]], { c: COL.ink, w: 4.5 });
          tri.forEach(q => dot(q[0], q[1], 7, COL.ink));
        }
        /* magnified view of the error triangle */
        const a = at(t, 13.5);
        if (a && tri.length === 3) {
          const m = [1210, 725], z = 1.9;
          const mid = [0, 1].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
          line([P[0] + 70, P[1] - 30], [m[0] - 160, m[1] - 10], { w: 2.4, a });
          circle(P[0], P[1], 74, { w: 2.4, a });
          const big = tri.map(q => [m[0] + (q[0] - mid[0]) * z, m[1] + (q[1] - mid[1]) * z]);
          fillShape(arcPts(m[0], m[1], 160), '#fffaf0', .9 * a);
          ctx.save(); ctx.beginPath(); ctx.arc(m[0], m[1], 158, 0, 7); ctx.clip();
          [0, 1, 2].forEach(i => circle(m[0] + (S[i][0] - mid[0]) * z, m[1] + (S[i][1] - mid[1]) * z, R[i] * z,
            { c: C[i], w: 6, a, from: Math.atan2(P[1] - S[i][1], P[0] - S[i][0]) - Math.PI }));
          hatch(big, COL.red, .85 * a, 11);
          stroke([...big, big[0]], { w: 4, a });
          ctx.restore();
          circle(m[0], m[1], 160, { w: 4, a });
          text('feiltrekanten', m[0], m[1] - 188, { c: COL.red, align: 'center', size: 30, a });
        }
      } else marker(P, t, t < 7 ? 5 : 28.4, 'ett punkt!');
      /* the knob for b */
      const a = at(t, 7);
      if (a) {
        const y = 908, x = 640 + b * 3.4;
        line([360, y], [920, y], { w: 3, a });
        line([640, y - 14], [640, y + 14], { w: 3, a });
        dot(x, y, 14, COL.red, a);
        text('klokkefeil  b = ' + (b >= 0 ? '+' : '−') + Math.abs(b / 30).toFixed(2).replace('.', ',') + ' µs', 950, y, { a, size: 26 });
        text('for kort', 345, y, { align: 'right', size: 20, c: COL.soft, a });
      }
    }
  });

  const STOPS = [[9, 19], [27, 35]];
  const carX = t => 420 + driveTime(t, STOPS, 1.4) * 29;
  SCENES.push({
    title: 'To dimensjoner: fire satellitter og bil i fart', dur: 40,
    cues: [
      [0.3, 'En fjerde, og bilen kjører', 'Nå ruller bilen. Avstandene endrer seg hele tiden, og sirklene følger med. Mottakeren løser ligningene mange ganger i sekundet.'],
      [9.3, 'Stopp her et øyeblikk', 'Hver avstand er hypotenusen i en rettvinklet trekant. Legg merke til alle fire samtidig.', 'rᵢ² = Δxᵢ² + Δyᵢ²\nΔxᵢ = x − xᵢ\nΔyᵢ = y − yᵢ'],
      [20.5, 'Videre', 'Bilen kjører igjen. Fire sirkler er én mer enn vi strengt tatt trenger i planet.'],
      [27.3, 'Overskuddet hjelper', 'Målingene har alltid litt støy. Med en ekstra satellitt velger mottakeren punktet som passer best med alle – og kan oppdage at noe er galt.', 'finn x, y, b slik at\nΣ (√(Δxᵢ² + Δyᵢ²) + b − ρᵢ)²\nblir minst mulig']
    ],
    draw(t) {
      road(ROAD);
      const x = carX(t), p = [x, ROAD - 40];
      const calc = at(t, 9, 1) - at(t, 19, 1);
      sat(0, t, -5); sat(1, t, -5); sat(2, t, -5); sat(3, t, .5);
      const noisy = at(t, 27, 1.5);
      const err = [7, -9, 10, -6].map(v => v * noisy * 1.2);
      for (let i = 0; i < 4; i++)
        range(i, p, t, i < 3 ? -5 : 2, { r: dist(S[i], p) + err[i], fill: .08 * (1 - .8 * calc), w: 5 - 2.6 * calc });
      car(x, ROAD, { roll: x / 14, a: 1 - .45 * calc });
      if (calc > 0) {
        ctx.save(); ctx.globalAlpha = calc;
        [0, 1, 2, 3].forEach(i => triangle(i, p, t, 10 + i * 1.6));
        ctx.restore();
      }
      if (noisy > .2) {
        const est = solvePos(S, S.map((s, i) => dist(s, p) + err[i]), p, true), eb = est[2];
        disc(est[0], est[1], 24, COL.ink, .25 * noisy);
        marker(est, t, 28);
        text('beste gjetning', est[0] - 40, est[1] - 75, { a: at(t, 29), align: 'right' });
        const m = [1240, 710], z = 3.2;
        const a = at(t, 29);
        fillShape(arcPts(m[0], m[1], 130), '#fffaf0', .92 * a);
        ctx.save(); ctx.beginPath(); ctx.arc(m[0], m[1], 128, 0, 7); ctx.clip();
        S.forEach((s, i) => circle(m[0] + (s[0] - est[0]) * z, m[1] + (s[1] - est[1]) * z, (dist(s, p) + err[i] - eb) * z,
          { c: C[i], w: 5, a, from: Math.atan2(est[1] - s[1], est[0] - s[0]) - Math.PI }));
        dot(m[0], m[1], 10, COL.ink, a);
        ctx.restore();
        circle(m[0], m[1], 130, { w: 4, a });
        line([est[0] + 36, est[1] - 20], [m[0] - 130, m[1]], { w: 2, a: a * .7 });
      } else if (!calc) marker(p, t, 4);
    }
  });
})();
