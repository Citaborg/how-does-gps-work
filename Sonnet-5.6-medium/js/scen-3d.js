// Scenarier 5–9: tre dimensjoner med strålesporede kuler, og jorden.
(() => {
  const P = [0, 0, 0];
  const S = [[-2.1, 1.5, .5], [2.0, 1.7, .5], [.1, 1.6, -2.1], [.5, 2.7, 1.3]];
  const R = S.map(s => V.len(V.sub(s, P)));
  const NAME = ['A', 'B', 'C', 'D'];
  const EARTH = { c: [0, -9, 0], r: 9, capC: P, capR: 2.9 };

  // Skjæring mellom kule 1 og 2: sirkel. Mellom tre: to punkter.
  function circle12() {
    const d = V.len(V.sub(S[1], S[0])), n = V.norm(V.sub(S[1], S[0]));
    const a = (R[0] ** 2 - R[1] ** 2 + d * d) / (2 * d);
    const c = V.add(S[0], V.mul(n, a)), r = Math.sqrt(R[0] ** 2 - a * a);
    const e1 = V.norm(V.cross(n, [0, 0, 1])), e2 = V.cross(n, e1);
    return { c, r, at: th => V.add(c, V.add(V.mul(e1, r * Math.cos(th)), V.mul(e2, r * Math.sin(th)))) };
  }
  const C12 = circle12();
  const n3 = V.norm(V.cross(V.sub(S[1], S[0]), V.sub(S[2], S[0])));
  const P2 = V.sub(P, V.mul(n3, 2 * V.dot(V.sub(P, S[0]), n3)));  // speilpunktet

  const yawAt = u => .28 + .24 * Math.sin(u * .045);

  function satAt(cam, i, k) {
    if (k <= 0) return;
    const q = cam.project(S[i]);
    const from = [i % 2 ? 1650 : -200, 100];
    satellite(flyIn(q, k / 2.4, from), SATC[i], { label: k > 2.2 ? NAME[i] : '' });
  }
  const sph = (i, k, extra = 0) => ({ c: S[i], r: (R[i] + extra) * ramp(k, 2.3, 6.5), color: SATC[i], a: ramp(k, 2.3, 3.5) });

  function radius(cam, i, k, label = true) {
    if (k <= 0) return;
    const a = cam.project(S[i]), b = cam.project(P);
    line(a, mix(a, b, k), { color: C.ink, width: 2.4, alpha: .75, seed: i + 3 });
    if (label) { const m = mix(a, b, .45); text(`d${'₁₂₃₄'[i]}`, m[0] + 20, m[1], { math: true, size: 30, color: SATC[i], alpha: k }); }
  }
  function spot(cam, q, k, label, dx = 34, color = C.ink) {
    if (k <= 0) return;
    const s = cam.project(q);
    dot(s, 10, C.yellow, k);
    circle(s, 25, { color, width: 4, p: k, seed: 12 });
    if (label) text(label, s[0] + dx, s[1] - 28, { align: dx < 0 ? 'right' : 'left', color, p: k });
  }

  SCENES.push({
    name: '3D · Én satellitt', dur: 30, gl: true,
    caps: [
      { at: .5, h: 'Nå løfter vi blikket', p: 'Det flate arket var en forenkling. Se: vi vipper det, og verden får dybde.' },
      { at: 10, h: 'Sirkelen blir en kule', p: 'Samme avstand i alle retninger – også opp og ned. Vi kan være hvor som helst på overflaten.<span class="m">(x−x₁)² + (y−y₁)² + (z−z₁)² = d₁²</span>' },
      { at: 20, h: 'En hel flate av muligheter', p: 'To frie retninger å bevege seg i. Det er fortsatt mye vi ikke vet.' }
    ],
    draw(t, at) {
      const tilt = ramp(t, 3, 11);
      const cam = camera({ yaw: yawAt(at) * tilt, pitch: lerp(1.5, .3, tilt), dist: 16, target: [0, 1.1, 0], scale: 112 });
      const s = sph(0, t + 1.5);
      Spheres.render(cam, [s]);
      // rutenettet fra arket
      const g = 1 - ramp(t, 14, 19);
      for (let i = -4; i <= 4; i++) {
        line(cam.project([i, 0, -4]), cam.project([i, 0, 4]), { color: C.pencil, width: 1.4, alpha: .45 * g, seed: i + 9 });
        line(cam.project([-4, 0, i]), cam.project([4, 0, i]), { color: C.pencil, width: 1.4, alpha: .45 * g, seed: i + 29 });
      }
      satAt(cam, 0, t);
      radius(cam, 0, ramp(t, 8, 10));
      // et punkt som vandrer på kuleflaten
      if (t > 19) {
        const a = (t - 19) * .55, th = 1.25 + .6 * Math.sin(a * .7);
        const q = V.add(S[0], V.mul([Math.sin(th) * Math.cos(a), -Math.cos(th), Math.sin(th) * Math.sin(a)], R[0]));
        line(cam.project(S[0]), cam.project(q), { color: C.red, width: 2, alpha: .6 });
        spot(cam, q, ramp(t, 19, 20), 'her? eller her?');
      }
    }
  });

  SCENES.push({
    name: '3D · To satellitter', dur: 30, gl: true, cont: true,
    caps: [
      { at: .5, h: 'Kule nummer to', p: 'Se hva som skjer der de to flatene møtes.' },
      { at: 9, h: 'En sirkel i rommet', p: 'Det eneste stedet som har riktig avstand til begge, er ringen der kulene skjærer hverandre.' },
      { at: 19, h: 'Fra flate til linje', p: 'Hver ny måling tar fra oss én frihetsgrad. Nå kan vi bare gli langs ringen.' }
    ],
    draw(t, at) {
      const cam = camera({ yaw: yawAt(at), pitch: .3, dist: 16, target: [0, 1.1, 0] });
      Spheres.render(cam, [sph(0, 99), sph(1, t)]);
      satAt(cam, 0, 99); satAt(cam, 1, t);
      radius(cam, 0, 1); radius(cam, 1, ramp(t, 7, 9));
      if (t > 14) {
        const th = (t - 14) * .5;
        const q = C12.at(th);
        spot(cam, q, ramp(t, 14, 15), 'langs ringen');
        line(cam.project(S[0]), cam.project(q), { color: C.red, width: 2, alpha: .5 });
        line(cam.project(S[1]), cam.project(q), { color: C.blue, width: 2, alpha: .5 });
        const c = cam.project(C12.c), e = cam.project(q);
        line(c, e, { color: C.purple, width: 3, alpha: ramp(t, 20, 21) });
        dot(c, 5, C.purple, ramp(t, 20, 21));
        text('r', (c[0] + e[0]) / 2, (c[1] + e[1]) / 2 - 18, { math: true, size: 30, color: C.purple, alpha: ramp(t, 20, 21) });
      }
    }
  });

  SCENES.push({
    name: '3D · Tre satellitter', dur: 32, gl: true, cont: true,
    caps: [
      { at: .5, h: 'Den tredje kulen', p: 'Den skjærer gjennom ringen vi allerede har.' },
      { at: 9, h: 'Bare to punkter igjen', p: 'En kule og en sirkel møtes i to punkter. De er speilbilder om planet gjennom de tre satellittene.' },
      { at: 20, h: 'Speilplanet', p: 'Trekanten mellom satellittene spenner ut planet. Vi er på den ene siden, «tvillingen» på den andre.' }
    ],
    draw(t, at) {
      const cam = camera({ yaw: yawAt(at), pitch: .3 - .12 * ramp(t, 12, 20), dist: 16, target: [0, 1.4, 0], scale: 108 });
      Spheres.render(cam, [sph(0, 99), sph(1, 99), sph(2, t)]);
      [0, 1].forEach(i => satAt(cam, i, 99)); satAt(cam, 2, t);
      [0, 1].forEach(i => radius(cam, i, 1, false)); radius(cam, 2, ramp(t, 7, 9), false);
      spot(cam, P, ramp(t, 9, 10), 'punkt 1', -34);
      spot(cam, P2, ramp(t, 10.5, 11.5), 'punkt 2');
      const k = ramp(t, 19, 22);
      if (k > 0) {
        const T = [0, 1, 2].map(i => cam.project(S[i]));
        hatch(T, C.pencil, { alpha: .35 * k, gap: 14 });
        poly(T, { color: C.ink, width: 4, p: k });
        line(cam.project(P), cam.project(P2), { color: C.purple, width: 4, p: ramp(t, 22, 24) });
        const m = cam.project(V.mix(P, P2, .5));
        dot(m, 6, C.purple, ramp(t, 23, 24));
        const low = cam.project(P);
        text('like langt til hver side av planet', low[0], low[1] + 110, { color: C.purple, p: ramp(t, 24, 26) });
      }
    }
  });

  SCENES.push({
    name: '3D · Fire satellitter', dur: 40, gl: true, cont: true,
    caps: [
      { at: .5, h: 'Hvorfor trenger vi fire?', p: 'Fordi vi har fire ukjente: x, y, z – og feilen i vår egen klokke.' },
      { at: 8, h: 'Med klokkefeil bommer kulene', p: 'Alle fire kuler er litt for store. De skjærer hverandre, men ikke i ett felles punkt.<span class="m">ρᵢ = |sᵢ − x| + c·δ</span>' },
      { at: 19, h: 'Justér til de møtes', p: 'Krymp alle radiene like mye. Det finnes bare én verdi av δ der de fire flatene går gjennom samme punkt.' },
      { at: 31, h: 'Ett punkt. Ett klokkeslett.', p: 'Fire ligninger, fire ukjente. Nå vet vi nøyaktig hvor vi er.' }
    ],
    draw(t, at) {
      const cam = camera({ yaw: yawAt(at), pitch: .2 + .14 * ramp(t, 0, 8), dist: 16, target: [0, 1.4, 0], scale: 108 });
      const bias = .34 * ramp(t, 8, 13) * (1 - ramp(t, 20, 30));
      Spheres.render(cam, [sph(0, 99, bias), sph(1, 99, bias), sph(2, 99, bias), sph(3, t, bias)]);
      [0, 1, 2].forEach(i => satAt(cam, i, 99)); satAt(cam, 3, t);
      [0, 1, 2, 3].forEach(i => radius(cam, i, i < 3 ? 1 : ramp(t, 6, 8), t > 31));
      if (t < 8) { spot(cam, P, 1, '', -34); spot(cam, P2, 1 - ramp(t, 6, 8)); }
      text(`c·δ = ${Math.round(bias / .34 * 300)} m`, 260, 880, { size: 34, color: C.purple, alpha: ramp(t, 9, 10) });
      const u = cam.project(P);
      if (bias > .01) text('møtes ikke!', u[0] - 70, u[1] + 70, { size: 30, color: C.purple, alpha: pulse(t, 12, 24) });
      spot(cam, P, ramp(t, 30, 31.5), 'her er vi', 40, C.green);
    }
  });

  SCENES.push({
    name: 'Jorden: hva kan vi forkaste?', dur: 44, gl: true,
    caps: [
      { at: .5, h: 'Sett på bakken', p: 'La oss zoome inn og legge et stykke av jorden under. Kulene fra satellittene treffer bare et lite område av kloden.' },
      { at: 10, h: 'Ringer på bakken', p: 'Hver kule tegner en bue i landskapet. Der buene krysser, kan bilen være.' },
      { at: 19, h: 'Forkast det umulige', p: 'Tre kuler ga to punkter. Det ene ligger høyt ute i rommet – en bil kan ikke være der. Jorden fungerer nesten som en ekstra kule.' },
      { at: 30, h: 'Andre ting vi kan stryke', p: 'Punkter under bakken. Hopp på flere kilometer på ett sekund. Farter ingen bil kan ha. Mottakeren bruker sunn fornuft.' }
    ],
    draw(t, at) {
      const z = ramp(t, 2, 12) * (1 - ramp(t, 17, 22));
      const cam = camera({
        yaw: yawAt(at), pitch: lerp(.3, .75, z), dist: 16,
        target: [0, lerp(1.2, 0, z), 0], scale: lerp(105, 165, z)
      });
      const n = [0, 1, 2].map(i => ({ ...sph(i, 99), a: 1 - .25 * z }));
      Spheres.render(cam, n, { ...EARTH, a: ramp(t, .5, 4) });
      // vei og bil på jordoverflaten
      const road = [];
      for (let x = -2.3; x <= 2.31; x += .2) road.push(cam.project([x, -x * x / 18 + .01, x * .28]));
      path(road, { color: C.ink, width: 14, alpha: .35 * ramp(t, 3, 5), seed: 33 });
      path(road, { color: C.paper, width: 3, alpha: ramp(t, 3, 5), seed: 34, passes: 2 });
      const u = cam.project(P);
      car(u[0], u[1] + 8, { s: lerp(.5, .9, z), alpha: ramp(t, 4, 6) });
      [0, 1, 2].forEach(i => satAt(cam, i, 99));
      text('jorden (utsnitt)', ...cam.project([-2.2, -.5, 1.2]), { color: C.green, alpha: ramp(t, 4, 5) });
      spot(cam, P, ramp(t, 12, 13), t < 40 ? 'på bakken' : 'bilen', 50, C.green);
      const q = cam.project(P2);
      spot(cam, P2, ramp(t, 20, 21), '', 40);
      if (t > 23) {
        cross(q, 32, ramp(t, 23, 24.5));
        const km = 'ute i rommet – forkastes';
        text(km, q[0] + 50, q[1], { align: 'left', color: C.red, p: ramp(t, 24.5, 26.5) });
        check([u[0] - 80, u[1] - 40], 24, ramp(t, 26, 27));
      }
      if (t > 31) {
        const list = ['✗ under bakken', '✗ 3 km hopp på 1 s', '✗ bil i 900 km/t', '✓ på en vei, rolig fart'];
        list.forEach((s, i) => text(s, 140, 690 + i * 56, { align: 'left', size: 30, color: i < 3 ? C.red : C.green, p: ramp(t, 31 + i * 2, 32.5 + i * 2) }));
      }
    }
  });
})();
