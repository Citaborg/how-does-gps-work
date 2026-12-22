// Scenarier: hvordan satellitten kjenner sin egen posisjon, og relativitet.
(() => {
  const E = [700, 590], ER = 190, A = 520, B = 390;   // jorden og banen (skråstilt)
  const orbit = (th, da = 0) => [E[0] + (A + da) * Math.cos(th), E[1] + (B + da) * Math.sin(th)];
  const onEarth = a => [E[0] + ER * Math.cos(a), E[1] + ER * Math.sin(a)];

  function earth(rot = 0) {
    disc(E, ER, C.blue, .2);
    hatch(circlePts(E, ER), C.blue, { alpha: .18, gap: 16 });
    const lands = [[[-.5, -.55], [-.1, -.7], [.2, -.4], [-.05, -.15], [-.35, -.2]], [[.1, .1], [.5, .0], [.55, .35], [.25, .65], [.05, .4]], [[-.8, .1], [-.5, .15], [-.55, .5], [-.75, .4]]];
    for (const l of lands) {
      const pts = l.map(([x, y]) => [E[0] + x * ER, E[1] + y * ER]);
      fill(pts, C.green, .45); poly(pts, { color: C.green, width: 3 });
    }
    circle(E, ER, { width: 4, seed: 61 });
  }
  function station(a, label, k = 1) {
    if (k <= 0) return;
    const b = onEarth(a), n = [Math.cos(a), Math.sin(a)], t = [-n[1], n[0]];
    const top = [b[0] + n[0] * 30, b[1] + n[1] * 30];
    line(b, top, { width: 4, alpha: k });
    path(circlePts(top, 17, a - Math.PI / 2, a + Math.PI / 2).map(p => [p[0] - n[0] * 4, p[1] - n[1] * 4]), { width: 4, alpha: k, color: C.red });
    line([b[0] + t[0] * 14, b[1] + t[1] * 14], [b[0] - t[0] * 14, b[1] - t[1] * 14], { width: 4, alpha: k });
    if (label) text(label, b[0] + n[0] * 72, b[1] + n[1] * 62, { size: 20, alpha: k });
  }

  SCENES.push({
    name: 'Satellittens egen posisjon', dur: 42,
    caps: [
      { at: .5, h: 'Men hvordan vet de det?', p: 'Alt vi har gjort forutsetter at satellittene vet hvor de er. Det er ikke gitt – de har ingen GPS å spørre.' },
      { at: 9, h: 'Fysikken holder dem i banen', p: 'De går i nesten sirkelrunde baner, 20 200 km over bakken, én runde på knapt tolv timer. Keplers lover gjør ferden forutsigbar.<span class="m">T² = (4π² / GM) · a³</span>' },
      { at: 21, h: 'Like flater på like tider', p: 'En strek fra jorden til satellitten sveiper over like store flater på like lange tidsrom.' },
      { at: 30, h: 'En oppskrift i signalet', p: 'Satellitten sender ikke bare «jeg er her», men en liten formel for banen sin: efemeriden. Mottakeren regner ut posisjonen selv.' }
    ],
    draw(t) {
      const full = [];
      for (let i = 0; i <= 120; i++) full.push(orbit(-Math.PI / 2 + i / 120 * TAU));
      path(full, { color: C.ink, width: 4, p: ramp(t, 8, 14) });
      earth();
      const th = -2.6 + t * .2;
      const q = orbit(th);
      if (t > 21 && t < 30.5) {
        const k = pulse(t, 21, 30.5);
        [[-.3, C.orange], [1.9, C.purple]].forEach(([a0, col], j) => {
          const pts = [E];
          for (let i = 0; i <= 14; i++) pts.push(orbit(a0 + i / 14 * .7 * ramp(t, 22 + j * 3, 25 + j * 3)));
          hatch(pts, col, { alpha: .7 * k }); poly(pts, { color: col, width: 3, alpha: k });
        });
        text('samme tid, samme areal', 1040, 170, { p: ramp(t, 24, 26) });
      }
      line(E, q, { color: C.pencil, width: 2, alpha: ramp(t, 10, 12) });
      satellite(q, C.red, { s: 1.1 });
      const m = mix(E, orbit(-.9), .72);
      text('a ≈ 26 600 km', m[0], m[1], { size: 24, alpha: pulse(t, 11, 21) });
      line(E, orbit(-.9), { color: C.ink, width: 3, p: ramp(t, 11, 12.5), alpha: pulse(t, 11, 21) });
      const k = ramp(t, 31, 32);
      if (k > 0) {
        const lines = ['efemeride', 'a  – størrelsen på banen', 'e  – hvor avlang', 'i  – hvor skråstilt', 't₀ – når den var hvor', '+ små korreksjoner'];
        lines.forEach((s, i) => text(s, 70, 180 + i * 48, { align: 'left', size: i ? 24 : 32, color: i ? C.ink : C.red, p: ramp(t, 31 + i * 1.3, 32.5 + i * 1.3) }));
      }
    }
  });

  SCENES.push({
    name: 'Overvåking og justering fra jorden', dur: 56,
    caps: [
      { at: .5, h: 'Noen må holde øye med dem', p: 'Jordens ujevne tyngdefelt, månen, solen og trykket fra sollys dytter dem sakte ut av kurs.' },
      { at: 9, h: 'GPS baklengs', p: 'Bakkestasjoner med nøyaktig kjent posisjon lytter til satellitten. Kjente mottakere, ukjent satellitt – samme geometri, snudd på hodet.' },
      { at: 22, h: 'Avviket', p: 'Hovedkontrollen i Colorado sammenligner hvor satellitten <em>burde</em> være med hvor den <em>er</em>.<span class="m">Δr = r<sub>målt</sub> − r<sub>spådd</sub></span>' },
      { at: 33, h: 'Ny efemeride sendes opp', p: 'Som regel flyttes ikke satellitten. Man oppdaterer beskrivelsen av banen og klokken, og laster den opp. Så videresender satellitten den til oss.' },
      { at: 45, h: 'Og en sjelden gang: et lite puff', p: 'Har den drevet for langt, tar den en pause fra tjenesten, fyrer rakettmotorene forsiktig og går tilbake på plass.' }
    ],
    draw(t) {
      const full = [];
      for (let i = 0; i <= 120; i++) full.push(orbit(-Math.PI / 2 + i / 120 * TAU));
      path(full, { color: C.pencil, width: 3 });
      earth();
      const st = [-2.45, -1.55, -.7];
      st.forEach((a, i) => station(a, ['målestasjon', 'målestasjon', 'målestasjon'][i], ramp(t, 8 + i, 9 + i)));
      station(.55, 'hovedkontroll', ramp(t, 20, 21));
      // satellitten driver ut av banen
      const drift = 62 * ramp(t, 2, 9) * (1 - ramp(t, 47, 53));
      const th = -1.62 + .08 * Math.sin(t * .11);
      const pred = orbit(th), real = orbit(th, drift);
      if (drift > 4) {
        circle(pred, 30, { color: C.pencil, width: 2.5, alpha: .8 });
        text('burde være her', pred[0] - 46, pred[1] + 6, { align: 'right', size: 22, color: C.pencil, alpha: ramp(t, 4, 5) * (drift / 62) });
      }
      st.forEach((a, i) => {
        const k = ramp(t, 11 + i * 1.5, 14 + i * 1.5) * (1 - ramp(t, 32, 33));
        if (k <= 0) return;
        const s = onEarth(a), n = [Math.cos(a), Math.sin(a)];
        const from = [s[0] + n[0] * 30, s[1] + n[1] * 30], r = hyp(from, real), ang = Math.atan2(real[1] - from[1], real[0] - from[0]);
        line(real, from, { color: SATC[i], width: 2.5, p: k, seed: i });
        path(circlePts(from, r, ang - .3, ang + .3), { color: SATC[i], width: 5, alpha: k, p: ramp(t, 15 + i, 18 + i), seed: i + 5 });
        const m = mix(from, real, .55);
        text(`d${'₁₂₃'[i]}`, m[0] + 20, m[1], { math: true, size: 30, color: SATC[i], alpha: k });
      });
      satellite(real, C.red, { s: 1.05 });
      if (t > 23 && t < 46) {
        arrow(pred, real, { color: C.purple, width: 6, p: ramp(t, 23, 25), head: 14 });
        text('Δr', real[0] + 80, (real[1] + pred[1]) / 2, { math: true, size: 40, color: C.purple, p: ramp(t, 24, 25) });
      }
      // data ned til kontroll og opp igjen
      const master = onEarth(.55);
      const d = ramp(t, 24, 26) * (1 - ramp(t, 32, 33));
      st.forEach(a => line(onEarth(a), master, { color: C.blue, width: 2.5, alpha: .7 * d, p: d }));
      const up = [master[0] + 30, master[1] + 20];
      if (t > 34 && t < 46) {
        line(up, real, { color: C.purple, width: 2, alpha: .4 });
        for (let i = 0; i < 4; i++) {
          const k = ((t - 34) * .25 + i / 4) % 1;
          const p = mix(up, real, k);
          text(['101', '{a,e,i}', 'Δt', '011'][i], p[0], p[1], { size: 24, color: C.purple, alpha: Math.sin(k * Math.PI) });
        }
        text('opplasting', 1150, 560, { color: C.purple, p: ramp(t, 35, 36) });
      }
      if (t > 46 && t < 54) {
        const n = [Math.cos(th), Math.sin(th)];
        for (let i = -2; i <= 2; i++) {
          const a = [real[0] + n[0] * 30 + i * 7, real[1] + n[1] * 30];
          line(a, [a[0] + i * 6, a[1] - 26 - hash(i + Math.floor(t * 12)) * 22], { color: C.orange, width: 4, alpha: pulse(t, 46.5, 53) });
        }
      }
      if (t > 53) { check([real[0] + 110, real[1]], 30, ramp(t, 53, 54.5)); }
    }
  });

  SCENES.push({
    name: 'Einstein og atomklokkene', dur: 36,
    caps: [
      { at: .5, h: 'Klokkene ombord', p: 'Hver satellitt har atomklokker. De må være det: ett nanosekund feil er allerede 30 centimeter.' },
      { at: 8, h: 'Fart gjør tiden treg', p: 'Spesiell relativitet: en klokke som farer i 14 000 km/t går saktere, omtrent 7 mikrosekunder i døgnet.' },
      { at: 16, h: 'Svakere tyngde gjør den rask', p: 'Generell relativitet: høyt oppe går klokken fortere, omtrent 45 mikrosekunder i døgnet.' },
      { at: 24, h: 'Til sammen +38 µs', p: 'Uten korreksjon ville avstandene skli med rundt 11 km hver dag. Derfor stilles klokkene bevisst litt «feil» før oppskyting.<span class="m">38 µs · c ≈ 11 km</span>' }
    ],
    draw(t) {
      const clock = (c, r, ang, color, label) => {
        disc(c, r, color, .14); circle(c, r, { color, width: 6 });
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line([c[0] + Math.cos(a) * r * .82, c[1] + Math.sin(a) * r * .82], [c[0] + Math.cos(a) * r * .93, c[1] + Math.sin(a) * r * .93], { width: 3, seed: i }); }
        line(c, [c[0] + Math.sin(ang) * r * .75, c[1] - Math.cos(ang) * r * .75], { width: 5 });
        line(c, [c[0] + Math.sin(ang / 12) * r * .5, c[1] - Math.cos(ang / 12) * r * .5], { width: 8 });
        text(label, c[0], c[1] + r + 40);
      };
      const drift = .9 * ramp(t, 24, 30);
      clock([360, 430], 150, t * .5, C.green, 'klokke på bakken');
      clock([1060, 430], 150, t * .5 + drift, C.red, 'klokke i bane');
      satellite([1060, 195], C.red);
      ground(690, { x0: 180, x1: 560 });
      const bar = (y, v, color, label, k) => {
        if (k <= 0) return;
        const x0 = 700, x1 = x0 + v * 9 * k;
        const pts = [[x0, y], [x1, y], [x1, y + 34], [x0, y + 34]];
        hatch(pts, color, { alpha: .9, gap: 8 }); poly(pts, { color, width: 3 });
        text(label, x0 - 180, y + 17, { align: 'right', size: 24, color });
        text(`${v > 0 ? '+' : '−'}${Math.abs(v)} µs/døgn`, Math.max(x0, x1) + 20, y + 17, { align: 'left', size: 26, color });
      };
      line([700, 730], [700, 920], { width: 4, alpha: ramp(t, 7, 8) });
      bar(740, -7, C.blue, 'fart', ramp(t, 9, 12));
      bar(800, 45, C.orange, 'tyngdekraft', ramp(t, 17, 20));
      bar(862, 38, C.purple, 'sum', ramp(t, 25, 28));
    }
  });
})();
