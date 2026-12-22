// Scenarier: signalforhold, ekko, jamming og oppsummering.
(() => {
  const GY = 830;

  SCENES.push({
    name: 'Signalforhold og geometri', dur: 52,
    caps: [
      { at: .5, h: 'Veien ned er ikke tom', p: 'I ionosfæren og troposfæren går signalet litt saktere og bøyes. Avstanden ser lengre ut enn den er.' },
      { at: 11, h: 'Lave satellitter har lengst vei', p: 'Skrått gjennom lufta betyr mer forsinkelse. Med to frekvenser kan mottakeren måle ionosfæren og regne den bort.' },
      { at: 22, h: 'Ringene er egentlig brede', p: 'Med usikkerhet blir hver ring et bånd. Skjæringen blir et område, ikke et punkt.' },
      { at: 32, h: 'God geometri', p: 'Satellitter i ulike retninger: båndene krysser nesten vinkelrett, og området blir lite.' },
      { at: 42, h: 'Dårlig geometri', p: 'Satellitter tett sammen: båndene legger seg nesten oppå hverandre. Området strekkes ut. Dette kalles DOP.' }
    ],
    draw(t) {
      if (t < 21.5) {
        const fade = 1 - ramp(t, 20.5, 21.5);
        ground(GY, { alpha: fade });
        [[330, 420, C.purple, 'ionosfæren  (ca. 60–1000 km)'], [640, 740, C.blue, 'troposfæren  (nederste ca. 12 km)']].forEach(([y0, y1, col, lab], i) => {
          const band = [[-20, y0], [1440, y0 - 20], [1440, y1 - 20], [-20, y1]];
          hatch(band, col, { alpha: .25 * fade * ramp(t, 1 + i * 2, 3 + i * 2), gap: 18, p: ramp(t, 1 + i * 2, 4 + i * 2) });
          text(lab, 30, y0 + 26, { align: 'left', color: col, alpha: fade * ramp(t, 3 + i * 2, 4 + i * 2) });
        });
        car(700, GY, { alpha: fade });
        [[[760, 150], [[748, 330], [722, 420], [712, 640], [702, 740]], C.green, 1], [[80, 210], [[330, 355], [455, 462], [560, 640], [630, 730]], C.red, 4]].forEach(([s, mid, col, extra], i) => {
          const k = ramp(t, 4 + i * 7, 8 + i * 7);
          satellite(s, col, { alpha: fade });
          line(s, [700, 781], { color: C.pencil, width: 2, alpha: .6 * fade * k });
          path([s, ...mid, [700, 781]], { color: col, width: 5, p: k, alpha: fade });
          text(i ? 'lang skrå vei: stor forsinkelse' : 'kort vei: liten forsinkelse', i ? 250 : 960, i ? 560 : 200, { color: col, alpha: fade * ramp(t, 8 + i * 7, 9 + i * 7) });
        });
      } else {
        const good = 1 - ramp(t, 41, 45);
        const P = [700, 560];
        const a1 = lerp(-1.9, -2.35, good), a2 = lerp(-1.55, -.75, good);
        const k = ramp(t, 22, 25);
        const S = [a1, a2].map(a => [P[0] + Math.cos(a) * 420, P[1] + Math.sin(a) * 420]);
        const w = 34 * k;
        S.forEach((s, i) => {
          const ang = Math.atan2(P[1] - s[1], P[0] - s[0]);
          const out = circlePts(s, 420 + w, ang - .75, ang + .75), inn = circlePts(s, 420 - w, ang - .75, ang + .75).reverse();
          fill([...out, ...inn], SATC[i], .24);
          path(out, { color: SATC[i], width: 4 }); path(inn, { color: SATC[i], width: 4 });
          path(circlePts(s, 420, ang - .75, ang + .75), { color: SATC[i], width: 2, alpha: .6 });
          satellite(s, SATC[i]);
        });
        // overlappsområdet
        const X = [];
        for (const d1 of [-w, w]) for (const d2 of [-w, w]) {
          const q = circleX(S[0], 420 + d1, S[1], 420 + d2);
          X.push(q ? nearest(q, P) : P);
        }
        const area = [X[0], X[1], X[3], X[2]];
        hatch(area, C.purple, { alpha: .9 * ramp(t, 26, 28), gap: 9 });
        poly(area, { color: C.purple, width: 6, alpha: ramp(t, 26, 28) });
        dot(P, 7, C.yellow);
        text(good > .5 ? 'lite område = presist' : 'avlangt område = upresist', 700, 900, { size: 34, color: good > .5 ? C.green : C.red, alpha: ramp(t, 29, 30) });
      }
    }
  });

  SCENES.push({
    name: 'Ekko: glassbygget og spøkelsesbilen', dur: 64,
    caps: [
      { at: .5, h: 'Inn i byen', p: 'Vi kjører mot et høyt bygg. Satellitt A ligger bak det, satellitt B og C har fri sikt.' },
      { at: 13, h: 'Skygge – men signalet finner en vei', p: 'Den rette veien til A er sperret. Likevel kommer signalet frem: det spretter i glassfasaden på den andre siden av gata.' },
      { at: 22, h: 'Omveien blir regnet som avstand', p: 'Mottakeren vet ikke om speilingen. Lengre tid tolkes som lengre vei.<span class="m">ρ = d<sub>direkte</sub> + ekstra omvei</span>' },
      { at: 33, h: 'Speilsatellitten', p: 'Geometrisk er det som om signalet kom fra et speilbilde av satellitten bak glasset. Sirkelen tegnes rundt feil sentrum.' },
      { at: 44, h: 'Spøkelsesposisjonen', p: 'Ringene møtes ikke lenger ordentlig, og beregnet posisjon hopper bort fra veien. Du har sett det: kartet tror du kjører gjennom et hus.' },
      { at: 55, h: 'Mottakeren slår tilbake', p: 'Den vekter ned signaler som ikke passer med resten, bruker doppler, hjulsensorer og kart – og finner tilbake når himmelen åpner seg.' }
    ],
    draw(t) {
      ground(GY);
      const x = 60 + driveTime(t, [[19, 52]], 1.8) * 52;
      const ant = [x, GY - 49];
      const A = [110, 260], B = [700, 160], Cs = [960, 130];
      const tall = { x0: 330, x1: 450, top: 420 };          // bygget som skygger
      const GX = 1240, GT = 340;                             // glassfasaden
      // bygninger
      const house = (x0, x1, top, col) => {
        const pts = [[x0, GY], [x0, top], [x1, top], [x1, GY]];
        fill(pts, C.paper, 1); hatch(pts, col, { alpha: .3, gap: 16 }); poly(pts, { width: 4, seed: x0 });
        for (let y = top + 30; y < GY - 60; y += 62) for (let wx = x0 + 18; wx < x1 - 30; wx += 46)
          poly([[wx, y], [wx + 24, y], [wx + 24, y + 30], [wx, y + 30]], { width: 2, color: C.pencil, seed: wx + y });
      };
      house(tall.x0, tall.x1, tall.top, C.grey);
      house(GX, GX + 150, GT, C.blue);
      for (let y = GT + 40; y < GY - 80; y += 120) line([GX + 6, y + 60], [GX + 40, y], { color: '#fff', width: 7 });
      text('glassfasade', GX + 75, GT - 24, { color: C.blue });
      satellite(A, C.red, { label: 'A' }); satellite(B, C.blue, { label: 'B' }); satellite(Cs, C.green, { label: 'C' });

      // Er siktlinjen til A blokkert?
      const blocked = q => {
        for (const bx of [tall.x0, tall.x1]) {
          const k = (bx - A[0]) / (q[0] - A[0]);
          if (k > 0 && k < 1 && lerp(A[1], q[1], k) > tall.top) return true;
        }
        return false;
      };
      const M = [2 * GX - A[0], A[1]];                       // speilsatellitten
      const hit = mix(M, ant, (M[0] - GX) / (M[0] - ant[0]));
      const shadow = blocked(ant) && ant[0] > tall.x1;
      const echo = shadow && hit[1] > GT && ant[0] < GX - 60;
      [[B, C.blue], [Cs, C.green]].forEach(([s, col], i) => line(s, ant, { color: col, width: 3.5, seed: i }));
      if (!shadow) line(A, ant, { color: C.red, width: 3.5 });
      else {
        const k = (tall.x0 - A[0]) / (ant[0] - A[0]);
        const stop = mix(A, ant, k);
        line(A, stop, { color: C.red, width: 3.5 }); cross(stop, 16);
        line(stop, ant, { color: C.red, width: 2, alpha: .22 });
      }
      let ghost = null;
      if (echo) {
        path([A, hit, ant], { color: C.red, width: 6 });
        const L = hyp(A, hit) + hyp(hit, ant), flow = (t * .5) % 1, d = flow * L, l1 = hyp(A, hit);
        dot(d < l1 ? mix(A, hit, d / l1) : mix(hit, ant, (d - l1) / (L - l1)), 9, C.red);
        dot(hit, 6, C.yellow);
        const extra = L - hyp(A, ant);
        // spøkelsesposisjon: tre sirkler, A sin er for stor -> minste kvadraters løsning
        let g = [ant[0], ant[1]];
        const S = [A, B, Cs], rho = [hyp(A, ant) + extra * .3, hyp(B, ant), hyp(Cs, ant)];   // omveien nedskalert så tegningen holder seg på arket
        for (let it = 0; it < 12; it++) {
          let a = 0, b = 0, c = 0, u = 0, v = 0;
          S.forEach((s, i) => {
            const r = hyp(g, s), ex = (g[0] - s[0]) / r, ey = (g[1] - s[1]) / r, res = rho[i] - r;
            a += ex * ex; b += ex * ey; c += ey * ey; u += ex * res; v += ey * res;
          });
          const det = a * c - b * b;
          g = [g[0] + clamp((c * u - b * v) / det, -150, 150), g[1] + clamp((a * v - b * u) / det, -150, 150)];
        }
        const trust = ramp(t, 55, 58);
        ghost = mix(g, ant, trust);
        if (t > 23 && t < 54) text(`omvei: +${Math.round(extra * .12)} m`, 800, 920 - 40, { size: 32, color: C.red });
        const mk = ramp(t, 33, 36) * (1 - ramp(t, 53, 55));
        if (mk > 0) {
          satellite(M.map((v, i) => i ? v : Math.min(v, 1370)), C.red, { alpha: .35 * mk });
          line(hit, mix(hit, M, .11 * mk), { color: C.red, width: 3, alpha: .7 * mk });
          text('speilbildet av A  →', 1410, A[1] - 66, { align: 'right', color: C.red, alpha: mk });
        }
        const rk = ramp(t, 40, 44) * (1 - trust);
        if (rk > 0) S.forEach((s, i) => {
          const ang = Math.atan2(ant[1] - s[1], ant[0] - s[0]);
          path(circlePts(s, rho[i], ang - .22, ang + .22), { color: [C.red, C.blue, C.green][i], width: 5, alpha: rk });
        });
      }
      car(x, GY, { roll: x });
      // beregnet posisjon
      const est = ghost || ant, gk = ghost ? ramp(t, 22, 26) : 0;
      if (ghost && gk > 0) {
        const q = mix(ant, est, gk);
        car(q[0], q[1] + 49, { alpha: .45, color: C.purple, roll: x });
        arrow(ant, q, { color: C.purple, width: 4, alpha: .9 });
        text(t > 57 ? 'rettet opp' : 'spøkelsesbilen', q[0], q[1] - 46, { color: C.purple, alpha: ramp(t, 27, 28) });
      }
      // spor av beregnede punkter
      dot(ghost ? mix(ant, est, gk) : ant, 8, C.purple);
    }
  });

  SCENES.push({
    name: 'Jamming og falske signaler', dur: 56,
    caps: [
      { at: .5, h: 'Signalet er utrolig svakt', p: 'Satellitten sender med omtrent samme effekt som en lyspære, fra 20 000 km unna. Nede hos oss ligger det <em>under</em> bakgrunnsstøyen.' },
      { at: 10, h: 'Jamming: å overdøve', p: 'En liten støysender i nærheten er enormt mye sterkere. Det er som å prøve å høre en hvisking på en rockekonsert. Slike sendere er ulovlige.' },
      { at: 22, h: 'Blind, men ikke dum', p: 'Uten signal gjetter bilen videre fra siste fart og retning. Usikkerheten vokser for hvert sekund.' },
      { at: 33, h: 'Spoofing: å lure', p: 'Verre enn støy er falske signaler som ligner de ekte, bare litt sterkere. Mottakeren regner helt riktig – på gale tall.' },
      { at: 44, h: 'Forsvaret', p: 'Flere frekvenser og satellittsystemer (Galileo, GLONASS, BeiDou), retningsfølsomme antenner, signerte meldinger og kontroll mot andre sensorer.' }
    ],
    draw(t) {
      ground(GY);
      const x = 80 + t * 22, ant = [x, GY - 49];
      const S = [[230, 240], [760, 160], [1080, 230]];
      const jam = pulse(t, 11, 33, 2), spoof = ramp(t, 34, 37) * (1 - ramp(t, 45, 48));
      S.forEach((s, i) => {
        satellite(s, SATC[i]);
        for (let j = 0; j < 5; j++) {
          const k = (t * .2 + j / 5 + i * .07) % 1;
          if (lerp(s[1], ant[1], k) > 560 && jam > .5) continue;
          line(mix(s, ant, k), mix(s, ant, k + .03), { color: SATC[i], width: 4, alpha: Math.sin(k * Math.PI) * .8 * (1 - .6 * spoof) });
        }
      });
      const J = [820, GY];
      if (t < 33.5 && t > 9) {
        const a = ramp(t, 10, 11) * (1 - ramp(t, 32, 33.5));
        line(J, [J[0], J[1] - 90], { width: 6, alpha: a });
        poly([[J[0] - 26, J[1]], [J[0] + 26, J[1]], [J[0] + 18, J[1] - 30], [J[0] - 18, J[1] - 30]], { width: 4, alpha: a });
        text('støysender', J[0], J[1] + 34, { color: C.purple, alpha: a });
        // kruseduller = støy
        for (let n = 0; n < 9; n++) {
          const r = ((t * .28 + n / 9) % 1) * 520;
          const pts = [];
          for (let k = 0; k <= 60; k++) {
            const ang = Math.PI + k / 60 * Math.PI, rr = r + (hash(k + n * 71 + Math.floor(t * 7)) - .5) * 34;
            pts.push([J[0] + Math.cos(ang) * rr, J[1] - 80 + Math.sin(ang) * rr * .8]);
          }
          path(pts, { color: C.purple, width: 3, alpha: jam * (1 - r / 520) });
        }
      }
      if (spoof > 0) {
        const F = [1330, 700];
        line([F[0], GY], F, { width: 6, alpha: spoof });
        poly([[F[0], F[1]], [F[0] - 30, F[1] - 26], [F[0] - 30, F[1] + 26]], { width: 4, alpha: spoof });
        text('falsk sender', F[0], GY + 34, { color: C.orange, alpha: spoof });
        for (let j = 0; j < 8; j++) {
          const k = (t * .35 + j / 8) % 1;
          line(mix(F, ant, k), mix(F, ant, k + .05), { color: C.orange, width: 9, alpha: spoof });
        }
      }
      car(x, GY, { roll: x });
      const blind = pulse(t, 14, 35, 2);
      if (blind > 0) {
        const r = 30 + clamp(t - 14, 0, 20) * 9;
        disc(ant, r, C.yellow, .2 * blind);
        circle(ant, r, { color: C.orange, width: 4, alpha: blind });
        text('ingen fiks… jeg er et sted her', ant[0], ant[1] - r - 26, { color: C.orange, alpha: blind });
      }
      if (spoof > 0) {
        const off = 330 * ramp(t, 36, 43) * spoof;
        const g = [x + off, ant[1] - off * .55];
        car(g[0], g[1] + 49, { alpha: .45 * spoof, color: C.orange });
        arrow(ant, g, { color: C.orange, width: 4, alpha: spoof });
        text('«du er her»', g[0], g[1] - 40, { color: C.orange, alpha: spoof });
      }
      if (t > 47) {
        const c = [x, ant[1] - 20];
        path(circlePts(c, 105, Math.PI, TAU), { color: C.green, width: 8, p: ramp(t, 47, 49) });
        check([c[0], c[1] - 145], 28, ramp(t, 49, 50));
      }
    }
  });

  SCENES.push({
    name: 'Hele reisen på ett ark', dur: 30,
    caps: [
      { at: .5, h: 'Så, hva har vi sett?', p: 'Klokker i rommet som forteller hvor de er. En mottaker som bare lytter. Og litt gammel, god geometri.' },
      { at: 12, h: 'Fire kuler og en frekvens', p: 'Avstandene gir posisjonen. Dopplerskiftet gir farten.' },
      { at: 21, h: 'Takk for turen', p: 'Neste gang den blå prikken finner deg på kartet, vet du hva den har holdt på med.' }
    ],
    draw(t) {
      const rows = [
        ['tid → avstand', 'd = c · Δt', C.red],
        ['avstand → kule', '|s − x| = d', C.blue],
        ['fire kuler → sted og tid', 'x, y, z, δ', C.green],
        ['doppler → fart', 'Δf = −(f₀/c)·(V − v)·e', C.orange],
        ['bakken → banene', 'efemerider', C.purple],
        ['relativitet → klokkene', '+38 µs/døgn', C.pencil]
      ];
      rows.forEach(([a, b, col], i) => {
        const y = 190 + i * 92, k = ramp(t, 1 + i * 1.8, 2.8 + i * 1.8);
        check([170, y], 22, k, col);
        text(a, 230, y, { align: 'left', size: 34, p: k });
        text(b, 830, y, { align: 'left', size: 40, math: true, color: col, p: ramp(t, 2 + i * 1.8, 3.6 + i * 1.8) });
      });
      ground(890);
      const x = -60 + t * 52;
      car(x, 890, { roll: x });
    }
  });
})();
