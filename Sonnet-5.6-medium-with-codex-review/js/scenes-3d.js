'use strict';
/* Part two: the same story with spheres in space. */

(() => {
  const V = Spheres;
  const P = [0, -.7, .2];                                  // where the car really is
  const SAT = [[-2.5, 1.0, .7], [2.6, 1.3, .1], [.5, 1.5, -2.6], [-1.3, 3.0, 1.5]];
  const C = [COL.A, COL.B, COL.C, COL.D];
  const R = SAT.map(s => V.len(V.sub(P, s)));
  const Q = V.mirror(P, SAT[0], SAT[1], SAT[2]);           // the false solution of three spheres

  /* sphere i inflating from its satellite, starting at t0 */
  function ball(i, t, t0, o = {}) {
    const k = at(t, t0 + 1.2, 2.6);
    return { c: SAT[i], r: ((o.r !== undefined ? o.r : R[i])) * k, color: C[i], a: (o.a || .2) * Math.min(1, k * 3) };
  }
  /* satellite icons fly in along their own direction; radius line to a point */
  function icons(view, t, list) {
    list.forEach(([i, t0]) => {
      const k = at(t, t0, 1.6);
      if (!k) return;
      const s = view.project(V.add(SAT[i], V.mul(V.norm(SAT[i]), 5 * (1 - k))));
      satellite(s[0], s[1], C[i], 'satellitt ' + (i + 1), { a: k, s: .9 });
    });
  }
  function ray(view, i, p, k, label) {
    if (k <= 0) return;
    const a = view.project(SAT[i]), b = view.project(p);
    line([a[0], a[1]], [b[0], b[1]], { c: C[i], w: 3.4, p: k });
    if (label) text(label, lerp(a[0], b[0], .5) + 10, lerp(a[1], b[1], .5) - 14, { c: C[i], size: 30, a: k });
  }
  function point(view, p, k, label, o = {}) {
    if (k <= 0) return;
    const s = view.project(p);
    circle(s[0], s[1], 30 - 12 * k, { w: 4.5, a: k, c: o.c });
    dot(s[0], s[1], 9 * k, o.c || COL.ink);
    if (label) text(label, s[0] + 32, s[1] + (o.dy === undefined ? 28 : o.dy), { a: k, c: o.c || COL.ink, size: 27 });
  }
  const orbit = (t, o = {}) => V.camera(Object.assign({ yaw: .15 + Math.sin(t * .13) * .45, pitch: .3, dist: 17, target: [0, .4, -.2], focal: 1750 }, o));

  SCENES.push({
    title: 'Fra sirkel til kule: én satellitt', dur: 23,
    cues: [
      [0.3, 'Ut i rommet', 'I virkeligheten er verden tredimensjonal. Se hva sirkelen blir til når vi vrir på den.'],
      [8, 'En kuleflate', 'Alle punkter med avstand r₁ fra satellitten danner en kule. Bilen kan være hvor som helst på overflaten.', '(x−x₁)² + (y−y₁)² + (z−z₁)² = r₁²'],
      [16, 'Én kule', 'Et helt skall av muligheter. Vi må ha flere.']
    ],
    draw(t) {
      const turn = at(t, 5, 7);
      const view = V.camera({ yaw: lerp(0, .55, turn) + Math.sin(t * .2) * .1, pitch: lerp(0, .38, turn), dist: 17, target: [-.9 * (1 - turn), .4, 0], focal: 1750 });
      const grow = at(t, 3, 4);
      V.draw(view, [{ c: SAT[0], r: R[0], color: C[0], a: .24 * grow }]);
      /* the flat circle from before, fading as the sphere appears */
      const s = view.project(SAT[0]), e = view.project(P);
      circle(s[0], s[1], dist(s, e), { c: C[0], w: 5, p: at(t, .4, 2.2), a: 1 - grow });
      icons(view, t, [[0, -3]]);
      ray(view, 0, P, at(t, 1.5, 1.5), 'r₁');
      /* dots travelling over the surface */
      for (let i = 0; i < 6; i++) {
        const u = i * 1.9 + t * .25, v = .2 + .9 * noise1(i * 3 + t * .08, 2);
        const q = V.add(SAT[0], V.mul([Math.cos(u) * Math.cos(v), Math.sin(v), Math.sin(u) * Math.cos(v)], R[0]));
        const w = view.project(q);
        dot(w[0], w[1], 7, COL.ink, at(t, 11 + i * .4));
        text('?', w[0] + 14, w[1] - 14, { a: at(t, 11 + i * .4), size: 24 });
      }
    }
  });

  SCENES.push({
    title: 'To kuler gir en sirkel', dur: 22,
    cues: [
      [0.3, 'Kule nummer to', 'Satellitt 2 legger til sin egen kule.'],
      [7, 'De møtes i en ring', 'To kuler som skjærer hverandre, deler nøyaktig en sirkel. Følg den sterke streken: bare der kan bilen være.', 'trekk de to ligningene fra hverandre\n→ et plan\nplan ∩ kule = sirkel'],
      [15, 'Fra flate til linje', 'Hver ny satellitt fjerner en dimensjon av tvil.']
    ],
    draw(t) {
      const view = orbit(t, { yaw: .5 - at(t, 3, 14) * .75 });
      V.draw(view, [ball(0, t, -9, { a: .2 }), ball(1, t, .5, { a: .2 })]);
      icons(view, t, [[0, -9], [1, .5]]);
      ray(view, 0, P, at(t, 4.5), 'r₁'); ray(view, 1, P, at(t, 4.8), 'r₂');
      point(view, P, at(t, 8), 'bilen er et sted på ringen', { dy: 40 });
    }
  });

  const earthBall = { c: V.add(P, [0, -3.1, 0]), r: 3.1 };
  SCENES.push({
    title: 'Tre kuler: to punkter – og hvorfor ett forkastes', dur: 34,
    cues: [
      [0.3, 'Kule nummer tre', 'Den tredje kulen skjærer ringen.'],
      [7, 'Nøyaktig to punkter', 'Tre kuler har bare to felles punkter. Geometrisk er de speilbilder av hverandre i planet gjennom satellittene.', 'Q = P speilet i planet\ngjennom S₁, S₂, S₃'],
      [15.5, 'Legg inn jorden', 'Ett punkt ligger på jordoverflaten. Det andre ligger langt ute i rommet, på feil side av satellittene.'],
      [24, 'Enkelt å stryke', 'En bil kan ikke være der. Jorden er en gratis fjerde «kule»: vi forkaster punktet ute i rommet.', '|P| ≈ 6 371 km  ✓\n|Q| ≫ 6 371 km  ✗']
    ],
    draw(t) {
      const out = at(t, 8, 8);
      const view = orbit(t, { yaw: .3 + Math.sin(t * .11) * .5, pitch: .2, dist: lerp(17, 23, out), target: [0, lerp(.4, -.5, out), -.3], focal: 1700 });
      const e = at(t, 15.5, 2.5);
      V.draw(view, [ball(0, t, -9, { a: .15 }), ball(1, t, -9, { a: .15 }), ball(2, t, .5, { a: .17 })],
        { earth: { c: earthBall.c, r: earthBall.r, a: .88 * e }, lines: 1 });
      /* the plane through the three satellites */
      const k = at(t, 10, 2) * (1 - at(t, 21, 2));
      if (k > 0) {
        const s = [0, 1, 2].map(i => view.project(SAT[i]).slice(0, 2));
        fillShape(s, COL.ink, .1 * k);
        stroke([...s, s[0]], { w: 3, a: k });
        const a = view.project(P), b = view.project(Q);
        line([a[0], a[1]], [b[0], b[1]], { w: 2.6, p: at(t, 11.5, 2), a: k });
      }
      icons(view, t, [[0, -9], [1, -9], [2, .5]]);
      point(view, P, at(t, 7), t > 17 ? 'P – på bakken' : 'P', { dy: 34 });
      point(view, Q, at(t, 8), t > 17 ? 'Q – ute i rommet' : 'Q', { dy: -26 });
      if (t > 24) {
        const s = view.project(Q);
        cross(s[0], s[1], 34, COL.red, at(t, 24.5));
        const p = view.project(P);
        stroke([[p[0] - 56, p[1] + 2], [p[0] - 40, p[1] + 22], [p[0] - 14, p[1] - 20]], { c: COL.C, w: 7, p: at(t, 26) });
      }
    }
  });

  /* clock error in 3D: every radius off by the same b */
  const bias3 = t => t < 17 ? .55 * at(t, 9, 3) : t < 21 ? lerp(.55, -.4, at(t, 17, 3.5)) : lerp(-.4, 0, at(t, 22, 4));
  SCENES.push({
    title: 'Fire kuler: klokken blir riktig', dur: 36,
    cues: [
      [0.3, 'Kule nummer fire', 'Med riktig klokke går den fjerde kulen nøyaktig gjennom punktet P.'],
      [9, 'Med klokkefeil', 'Er bilklokka feil, er alle fire radiene like feil. Da finnes det ikke noe felles punkt – bare et lite område med nesten-treff.', 'ρᵢ = |P − Sᵢ| + b,   i = 1…4'],
      [17, 'Puste inn og ut', 'Mottakeren lar alle kulene vokse og krympe likt, til de møtes.'],
      [28, 'Fire ukjente, fire målinger', 'x, y, z og tid. Derfor trenger GPS minst fire satellitter. Flere gir et bedre og tryggere svar.', 'ukjente:  x  y  z  b\nsatellitter:  1  2  3  4']
    ],
    draw(t) {
      const near = at(t, 8, 3) - at(t, 30, 4);
      const b = bias3(t);
      const view = orbit(t, { yaw: .2 + Math.sin(t * .12) * .4, pitch: .32, dist: lerp(18, 10.5, near), target: [0, lerp(.6, -.6, near), lerp(-.2, .2, near)] });
      const s = [0, 1, 2, 3].map(i => ball(i, t, i < 3 ? -9 : .5, { r: R[i] + b, a: lerp(.13, .09, near) }));
      V.draw(view, s);
      icons(view, t, [[0, -9], [1, -9], [2, -9], [3, .5]]);
      if (Math.abs(b) < .02) point(view, P, at(t, t < 9 ? 5 : 26), 'alle fire!', { dy: 40 });
      else {
        const w = view.project(P);
        circle(w[0], w[1], 40 + Math.abs(b) * 190, { w: 3, c: COL.red });
        text('ingen felles punkt', w[0] + 46 + Math.abs(b) * 140, w[1] - 40, { c: COL.red });
      }
      const a = at(t, 9);
      if (a) {
        const x = 700 + b * 400, y = 925;
        line([420, y], [980, y], { w: 3, a }); line([700, y - 12], [700, y + 12], { w: 3, a });
        dot(x, y, 13, COL.red, a);
        text('b', x, y - 34, { align: 'center', a, c: COL.red });
      }
    }
  });

  /* zoomed in: the spheres are so large that they look like gentle curves over the ground */
  const G = [0, 0, 0];
  const far = [[-.75, .62, .25], [.8, .55, .2], [.1, .6, -.8], [.15, .9, .42]].map(d => V.mul(V.norm(d), 90));
  const RF = far.map(s => V.len(V.sub(G, s)));
  SCENES.push({
    title: 'Zoom inn: kulene møter bakken', dur: 32,
    cues: [
      [0.3, 'Nærmere jorden', 'Kulene er enorme – over 20 000 km i radius. De dekker ikke hele kloden likt; vi zoomer inn på det stykket der de møtes.'],
      [9, 'Streker på bakken', 'Der hver kuleflate skjærer jorden, får vi en bue. Så stor kule ser nesten rett ut på nært hold.'],
      [18, 'Ett kryss', 'Alle buene krysser i samme punkt. Der står bilen.', 'bredde, lengde og høyde\n+ nøyaktig tid'],
      [26, 'Presisjon', 'En vanlig mottaker treffer innen noen få meter. Med korreksjoner fra bakken: centimeter.']
    ],
    draw(t) {
      const z = at(t, 2, 12);
      const R_E = 40;
      const view = V.camera({ yaw: .25 + Math.sin(t * .09) * .25, pitch: lerp(.55, .95, z), dist: lerp(135, 15, z), target: [0, lerp(-R_E * .7, 0, z), 0], focal: 1500 });
      V.draw(view, [0, 1, 2, 3].map(i => ({ c: far[i], r: RF[i], color: C[i], a: .055 * at(t, 1 + i * 1.6, 2) })),
        { earth: { c: [0, -R_E, 0], r: R_E, a: 1 } });
      const c = view.project(G);
      const k = at(t, 12, 2);
      if (k) {
        car(c[0], c[1] + 20, { a: k, s: .9 });
        circle(c[0], c[1], lerp(150, 62, at(t, 18, 2)), { w: 4, a: at(t, 17) });
        text('her er bilen', c[0] + 85, c[1] - 74, { p: at(t, 19), size: 32 });
      }
      [0, 1, 2, 3].forEach(i => {
        const u = view.project(V.mul(V.norm(far[i]), 5.5)), a = at(t, 10 + i * .8);
        const dx = u[0] - c[0], dy = u[1] - c[1], l = Math.hypot(dx, dy) || 1;
        const q = [c[0] + dx / l * 330, c[1] + dy / l * 300];
        arrow([c[0] + dx / l * 240, c[1] + dy / l * 220], q, { c: C[i], p: a, w: 4 });
        text('mot satellitt ' + (i + 1), q[0], q[1] - 24, { c: C[i], a, align: 'center', size: 22 });
      });
    }
  });
})();
