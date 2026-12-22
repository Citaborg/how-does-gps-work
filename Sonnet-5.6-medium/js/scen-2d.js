// Scenarier 0–4: innledning og to dimensjoner.
(() => {
  const GY = 830;
  const P = [700, 796];                                   // mottakeren (på biltaket)
  const S = [[290, 520], [1110, 440], [940, 200], [350, 230]];
  const R = S.map(s => hyp(s, P));
  const NAME = ['A', 'B', 'C', 'D'];

  function world(alpha = 1) {
    ground(GY, { alpha });
    car(P[0], GY, { alpha });
  }
  // Satellitt i med sirkel. k = sekunder siden den ble introdusert.
  function sat(i, k, o = {}) {
    const { r = R[i], dim = 1, lab = true } = o;
    const pos = flyIn(S[i], k / 2.2, i % 2 ? [1600, 60] : [-160, 80]);
    const g = ramp(k, 2.4, 6.5);
    if (g > 0) {
      const rr = r * g;
      disc(S[i], rr, SATC[i], .055 * dim);
      circle(S[i], rr, { color: SATC[i], width: 6, seed: i + 1, alpha: dim });
      if (g < 1) circle(S[i], Math.max(0, rr - 26), { color: SATC[i], width: 3, alpha: .3, seed: i + 30 });
    }
    satellite(pos, SATC[i], { label: k > 2 ? `satellitt ${NAME[i]}` : '' });
    if (lab && k > 6.5) {
      const p = ramp(k, 6.5, 8), e = mix(S[i], P, p);
      line(S[i], e, { color: SATC[i], width: 2.6, seed: i + 50, alpha: .9 * dim });
      const m = mix(S[i], P, .45);
      text(`d${'₁₂₃₄'[i]}`, m[0] + 22, m[1] - 8, { math: true, size: 32, color: SATC[i], p: ramp(k, 8, 8.6), alpha: dim });
    }
  }
  function mark(q, p, label, color = C.ink) {
    if (p <= 0) return;
    dot(q, 9 * p, C.yellow);
    circle(q, 24, { color, width: 4, p, seed: 77 });
    if (label) text(label, q[0] + 36, q[1] - 24, { align: 'left', size: 25, color, p });
  }

  SCENES.push({
    name: 'Velkommen', dur: 24,
    caps: [
      { at: .5, h: 'Hei. Sett deg godt til rette.', p: 'Om litt skal vi finne en liten bil – hvor den er, og hvor fort den kjører – bare ved å lytte til klokker i verdensrommet.' },
      { at: 8, h: 'Mottakeren sier ingenting', p: 'Telefonen din sender aldri noe til satellittene. Den bare lytter, omtrent som du lytter til radio.' },
      { at: 16, h: 'Vi begynner flatt', p: 'Først i to dimensjoner, der alt kan tegnes på et ark. Etterpå løfter vi det opp i rommet.' }
    ],
    draw(t) {
      ground(GY, { alpha: ramp(t, 0, 1.5) });
      const x = lerp(-60, P[0], 1 - Math.pow(1 - clamp(t / 17), 2));
      car(x, GY, { roll: x });
      for (let i = 0; i < 4; i++) {
        const q = flyIn(S[i], (t - 3 - i * 1.3) / 2.5, i % 2 ? [1600, 60] : [-160, 80]);
        if (t > 3 + i * 1.3) satellite(q, SATC[i]);
        // små signaler på vei ned
        if (t > 9) for (let j = 0; j < 3; j++) {
          const k = ((t - 9) * .22 + j / 3 + i * .13) % 1;
          const a = mix(S[i], [x, GY - 34], k), b = mix(S[i], [x, GY - 34], k + .035);
          line(a, b, { color: SATC[i], width: 7, alpha: Math.sin(k * Math.PI) * ramp(t, 9, 11) });
        }
      }
      text('« klokka var 12:00:00,000 000 000 – og jeg var her »', 700, 140, { size: 30, color: C.pencil, p: ramp(t, 10, 14) });
    }
  });

  SCENES.push({
    name: '2D · Én satellitt', dur: 30, cont: false,
    caps: [
      { at: .5, h: 'Ett signal, ett tidsstempel', p: 'Satellitt A roper ut: «Klokka er nå t, og jeg er her.»' },
      { at: 7, h: 'Tid blir til avstand', p: 'Radiobølger går med lysets fart, c ≈ 300 000 km/s. Måler vi hvor lenge signalet var underveis, vet vi hvor langt det har gått.<span class="m">d = c · (t<sub>mottatt</sub> − t<sub>sendt</sub>)</span>' },
      { at: 15, h: 'Men i hvilken retning?', p: 'Det vet vi ikke. Alle punkter i avstanden d fra satellitten passer like godt. Det er definisjonen på en sirkel.<span class="m">(x − x₁)² + (y − y₁)² = d₁²</span>' },
      { at: 23, h: 'Vi kan være hvor som helst på ringen', p: 'Én satellitt gjør verden mye mindre, men ikke liten nok.' }
    ],
    draw(t) {
      world();
      sat(0, t - 1);
      text('d = c · Δt', 1050, 690, { math: true, size: 46, color: C.red, p: ramp(t, 9, 11) });
      text('67 ms  →  ca. 20 000 km', 1050, 748, { size: 25, color: C.pencil, p: ramp(t, 11.5, 13.5) });
      // spøkelsesbiler rundt sirkelen
      if (t > 17) for (let j = 0; j < 4; j++) {
        const a = [-.45, .15, 1.62, 2.1][j];
        const q = [S[0][0] + Math.cos(a) * R[0], S[0][1] + Math.sin(a) * R[0]];
        const al = ramp(t, 17 + j, 18 + j);
        car(q[0], q[1] + 22, { s: .6, alpha: al * .5, color: C.grey });
        text('?', q[0] + 34, q[1] - 26, { size: 40, color: C.red, alpha: al });
      }
    }
  });

  SCENES.push({
    name: '2D · To satellitter', dur: 32, cont: true,
    caps: [
      { at: .5, h: 'En til blir med', p: 'Satellitt B sender også tiden og posisjonen sin. Ny måling, ny sirkel.' },
      { at: 9, h: 'Begge må stemme samtidig', p: 'Vi må ligge på den røde <em>og</em> den blå ringen. To sirkler møtes i høyst to punkter.' },
      { at: 17, h: 'To kandidater', p: 'Det andre punktet er speilbildet, på motsatt side av linjen mellom satellittene.' },
      { at: 24, h: 'Ett kan vi kaste', p: 'Det øverste henger høyt oppe i løse luften. Der kjører det ingen biler.' }
    ],
    draw(t) {
      world();
      sat(0, 99); sat(1, t - 1);
      const X = circleX(S[0], R[0], S[1], R[1]);
      const good = nearest(X, P), bad = farthest(X, P);
      const p = ramp(t, 9, 10.5);
      mark(good, p, t > 24 ? '' : 'her?');
      mark(bad, ramp(t, 17, 18.5), t < 26 ? 'eller her?' : '');
      line(S[0], S[1], { color: C.pencil, width: 2, p: ramp(t, 18, 20), alpha: .7 });
      line(bad, good, { color: C.pencil, width: 2, p: ramp(t, 19, 21), alpha: .6 });
      if (t > 25) { cross(bad, 26, ramp(t, 25, 26.5)); text('ute i rommet', bad[0] + 40, bad[1], { align: 'left', color: C.red, p: ramp(t, 26, 27.5) }); }
      if (t > 27) { check([good[0] + 70, good[1] - 50], 24, ramp(t, 27, 28)); }
    }
  });

  SCENES.push({
    name: '2D · Tre satellitter og klokkefeilen', dur: 52, cont: true,
    caps: [
      { at: .5, h: 'Tredje satellitt', p: 'Med perfekte klokker ville den grønne ringen gått rett gjennom det samme punktet.' },
      { at: 11, h: 'Men telefonen har en billig klokke', p: 'Den går kanskje en mikrosekund feil. Det høres ufarlig ut, men på den tiden går lyset 300 meter.' },
      { at: 19, h: 'Feiltrekanten', p: 'Alle avstandene blir feil med <em>nøyaktig like mye</em>. Sirklene møtes ikke lenger, de lager en liten trekant.<span class="m">ρᵢ = dᵢ + c·δ</span>' },
      { at: 29, h: 'Skru på klokka', p: 'Mottakeren prøver seg frem: trekk like mye fra alle tre ringene, og se trekanten krympe.' },
      { at: 40, h: 'Punktet – og riktig tid', p: 'Når trekanten forsvinner, kjenner vi både posisjonen (x, y) og klokkefeilen δ. Tre ukjente, tre ligninger. Telefonen har fått en atomklokke på kjøpet.' }
    ],
    draw(t) {
      world();
      const bias = 72 * ramp(t, 13, 19) * (1 - ramp(t, 31, 40));
      sat(0, 99, { r: R[0] + bias }); sat(1, 99, { r: R[1] + bias }); sat(2, t - 1, { r: R[2] + bias });
      const pairs = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => {
        const X = circleX(S[i], R[i] + bias, S[j], R[j] + bias);
        return X && nearest(X, P);
      });
      if (bias > 3 && pairs.every(Boolean)) {
        const a = ramp(t, 19, 21);
        hatch(pairs, C.purple, { alpha: .8 * a, gap: 9 });
        poly(pairs, { color: C.purple, width: 6, alpha: a, seed: 5 });
        pairs.forEach(q => dot(q, 7, C.purple, a));
        line([P[0] + 30, P[1] - 30], [950, 680], { color: C.purple, width: 2.5, alpha: a * (1 - ramp(t, 37, 39)) });
        text('feiltrekanten', 960, 665, { align: 'left', color: C.purple, size: 32, alpha: a * (1 - ramp(t, 37, 39)) });
      }
      text(`ρ = d + c·δ`, 1120, 720, { math: true, size: 40, color: C.purple, p: ramp(t, 21, 23) });
      text(`c·δ ≈ ${Math.round(bias * 300 / 72)} m`, 1120, 775, { size: 28, color: C.purple, alpha: ramp(t, 23, 24) });
      if (t > 39.5) { mark(P, ramp(t, 39.5, 41)); text('der er bilen!', P[0] - 40, P[1] - 110, { size: 34, color: C.green, p: ramp(t, 41, 43) }); check([P[0] + 110, P[1] - 115], 22, ramp(t, 43, 44)); }
    }
  });

  SCENES.push({
    name: '2D · Fire satellitter', dur: 34, cont: true,
    caps: [
      { at: .5, h: 'En fjerde, for sikkerhets skyld', p: 'I planet klarer vi oss med tre. En fjerde satellitt er en kontrollør: stemmer den også, kan vi stole på svaret.' },
      { at: 12, h: 'Og i virkeligheten?', p: 'Målingene har alltid litt støy. Med flere ringer enn ukjente velger mottakeren punktet som passer <em>best</em> med alle.<span class="m">min Σ (ρᵢ − |sᵢ − x| − c·δ)²</span>' },
      { at: 23, h: 'Geometrien bak', p: 'Hver avstand er hypotenusen i en rettvinklet trekant. Pythagoras, gjentatt én gang for hver satellitt.<span class="m">dᵢ² = Δxᵢ² + Δyᵢ²</span>' }
    ],
    draw(t) {
      world();
      const tri = ramp(t, 22, 24);
      for (let i = 0; i < 3; i++) sat(i, 99, { dim: 1 - .65 * tri, lab: tri < .5 });
      sat(3, t - 1, { dim: 1 - .65 * tri, lab: tri < .5 });
      mark(P, ramp(t, 8, 9));
      for (let i = 0; i < 4; i++) {
        const k = ramp(t, 23 + i * 1.6, 25 + i * 1.6);
        if (k <= 0) continue;
        const corner = [S[i][0], P[1]];
        fill([S[i], corner, P], SATC[i], .08 * k);
        line(P, corner, { color: SATC[i], width: 4, p: k, seed: i + 60 });
        line(corner, S[i], { color: SATC[i], width: 4, p: k, seed: i + 61 });
        line(S[i], P, { color: SATC[i], width: 5, p: k, seed: i + 62 });
        const sx = Math.sign(P[0] - S[i][0]);
        path([[corner[0] + 20 * sx, corner[1]], [corner[0] + 20 * sx, corner[1] - 20], [corner[0], corner[1] - 20]], { color: SATC[i], width: 2, alpha: k });
        const n = '₁₂₃₄'[i];
        text(`Δx${n}`, (corner[0] + P[0]) / 2, P[1] + 56 + (i % 2) * 34 + (i > 1 ? 4 : 0), { math: true, color: SATC[i], size: 28, p: k });
        text(`Δy${n}`, corner[0] - 38 * sx, lerp(S[i][1], P[1], .4 + i * .07), { math: true, color: SATC[i], size: 28, p: k });
        const m = mix(S[i], P, .3);
        text(`d${n}`, m[0] + 22, m[1], { math: true, color: SATC[i], size: 32, p: k });
      }
    }
  });
})();
