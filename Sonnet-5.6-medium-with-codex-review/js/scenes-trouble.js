'use strict';
/* Part four: echoes, signal conditions, jamming and spoofing, and a summary. */

(() => {
  const ROAD = 782;

  /* ---------- multipath ---------- */
  const S = [[725, 335], [760, 160], [450, 170]];          // the third one is hidden and reflected
  const C = [COL.A, COL.B, COL.C];
  const WALL = 770;
  const BLOCK = { x0: 540, x1: 620, top: 470 };
  const IMG = [2 * WALL - S[2][0], S[2][1]];                // mirror image of satellite 3

  const blocked = p => {
    for (let k = 0; k <= 1; k += .004) {
      const x = lerp(p[0], S[2][0], k), y = lerp(p[1], S[2][1], k);
      if (x > BLOCK.x0 && x < BLOCK.x1 && y > BLOCK.top) return true;
    }
    return false;
  };
  /* The receiver clock is taken as solved here. If satellite 3 is hidden we get its echo off the glass,
     and once the car is past the glass there is no echo either: the satellite is simply lost. */
  const measure = p => {
    const hidden = blocked(p), b = hidden && p[0] < WALL - 15, lost = hidden && !b;
    const r = [dist(p, S[0]), dist(p, S[1]), dist(p, b ? IMG : S[2])];
    return { b, lost, r, est: b ? solvePos(S, r, p) : p };
  };
  const STOP = [[17, 34]];
  const cx = t => 340 + driveTime(t, STOP, 1.5) * 21;

  function glass(a) {
    const p = rect(WALL, 270, 210, ROAD - 270);
    fillShape(p, COL.sky, .35 * a);
    for (let y = 270; y < ROAD - 30; y += 64) for (let x = WALL; x < WALL + 200; x += 70) {
      stroke(rect(x + 8, y + 10, 54, 44), { c: COL.B, w: 2, a: .7 * a, seed: x + y });
      line([x + 18, y + 44], [x + 40, y + 18], { c: '#ffffff', w: 4, a });
    }
    stroke(p, { w: 4, a, seed: 8 });
    text('glassfasade', WALL + 105, 242, { align: 'center', a });
  }
  function block(a) {
    const p = rect(BLOCK.x0, BLOCK.top, BLOCK.x1 - BLOCK.x0, ROAD - BLOCK.top);
    fillShape(p, '#a5714a', .55 * a);
    hatch(p, '#8a5a38', .35 * a, 22);
    for (let y = BLOCK.top + 30; y < ROAD - 60; y += 70) for (let x = BLOCK.x0 + 22; x < BLOCK.x1 - 40; x += 58)
      stroke(rect(x, y, 30, 38), { w: 2.4, a, seed: x * 3 + y });
    stroke(p, { w: 4, a, seed: 9 });
  }

  SCENES.push({
    title: 'Ekko: speilbilder og spøkelsesposisjoner', dur: 46,
    cues: [
      [0.3, 'Inn i byen', 'Bilen kjører mot et område med et teglbygg og en stor glassfasade. Her kan signalet lure oss.'],
      [9, 'Skjult satellitt', 'Teglbygget skygger for satellitt 3. Men signalet finner en annen vei: det spretter i glasset. Mottakeren vet ikke det.'],
      [17.5, 'Speilet', 'Vinkel inn er lik vinkel ut. Den reflekterte veien er like lang som en rett linje fra speilbildet av satellitten.', 'θ_inn = θ_ut\nmålt = |S₃′ − P| > |S₃ − P|\nomvei Δ = målt − sann'],
      [26, 'Feiltrekanten', 'Sirkel 3 blir for stor (her regner vi klokken som kjent). De tre sirklene møtes ikke – mottakeren velger et kompromiss: en spøkelsesbil et helt annet sted.'],
      [36, 'Og så hopper den', 'Når bilen kommer fri, spretter posisjonen tilbake. Du har kanskje sett prikken hoppe mellom husene?'],
      [41, 'Mottiltak', 'Gode mottakere vraker satellitter som ikke passer, sjekker signalformen, og støtter seg på hjulsensorer og kart.']
    ],
    draw(t) {
      road(ROAD);
      const x = cx(t), p = [x, ROAD - 40], m = measure(p);
      const stop = at(t, 17, 1) - at(t, 34, 1);
      block(at(t, .2, 1.2)); glass(at(t, .8, 1.2));
      S.forEach((s, i) => satellite(s[0], s[1], C[i], 'satellitt ' + (i + 1), { a: at(t, .3 * i) }));
      /* signal paths */
      line(S[0], p, { c: C[0], w: 3, a: .7, p: at(t, 2, 1.5) });
      line(S[1], p, { c: C[1], w: 3, a: .7, p: at(t, 2.4, 1.5) });
      if (m.b) {
        const k = (WALL - p[0]) / (IMG[0] - p[0]), w = [WALL, lerp(p[1], IMG[1], k)];
        stroke([S[2], w, p], { c: C[2], w: 5.5 });
        /* the blocked direct path */
        let q = p;
        for (let f = 0; f <= 1; f += .01) {
          const tx = lerp(p[0], S[2][0], f), ty = lerp(p[1], S[2][1], f);
          if (tx > BLOCK.x0 && tx < BLOCK.x1 && ty > BLOCK.top) { q = [tx, ty]; break; }
        }
        line(S[2], q, { c: C[2], w: 2, a: .45 });
        cross(q[0], q[1], 14, COL.red);
        if (stop > 0) {
          ctx.save(); ctx.globalAlpha = stop;
          const a = at(t, 18.5, 2);
          line([WALL - 130, w[1]], [WALL + 40, w[1]], { w: 2.4, p: a });
          const inA = Math.atan2(S[2][1] - w[1], S[2][0] - w[0]), outA = Math.atan2(p[1] - w[1], p[0] - w[0]);
          stroke(arcPts(w[0], w[1], 70, Math.PI, inA < 0 ? inA + 6.283 : inA), { c: C[2], w: 3, p: a });
          stroke(arcPts(w[0], w[1], 84, Math.PI, outA), { c: C[2], w: 3, p: a });
          text('θ', w[0] - 100, w[1] - 26, { c: C[2], a }); text('θ', w[0] - 112, w[1] + 24, { c: C[2], a });
          /* virtual path to the mirror image, drawn beyond the glass */
          line(w, IMG, { c: C[2], w: 3, a: .65, p: at(t, 20, 1.5) });
          circle(IMG[0], IMG[1], 24, { c: C[2], w: 3, p: at(t, 21) });
          satellite(IMG[0], IMG[1], C[2], '', { a: .45 * at(t, 21) * stop, s: .8 });
          text('speilbildet S₃′', IMG[0], IMG[1] + 54, { c: C[2], a: at(t, 21) * stop, align: 'center' });
          ctx.restore();
        }
      } else if (!m.lost) line(S[2], p, { c: C[2], w: 3, a: .7, p: at(t, 2.8, 1.5) });

      car(x, ROAD, { roll: x / 14 });
      /* range circles and the error triangle */
      const show = m.b ? at(t, 25.5, 2) : 0;
      if (show && t < 35) {
        S.forEach((s, i) => circle(s[0], s[1], m.r[i], { c: C[i], w: 4, p: show, from: Math.atan2(p[1] - s[1], p[0] - s[0]) - .7 }));
        const tri = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => nearest(circleHits(S[i], m.r[i], S[j], m.r[j]), m.est)).filter(Boolean);
        if (tri.length === 3) {
          const a = at(t, 28);
          fillShape(tri, COL.red, .3 * a); hatch(tri, COL.red, .75 * a, 10); stroke([...tri, tri[0]], { w: 4.5, a });
          /* magnified view */
          const mid = [0, 1].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
          const lens = [1220, 560], z = 1.15, map = q => [lens[0] + (q[0] - mid[0]) * z, lens[1] + (q[1] - mid[1]) * z];
          line(mid, [lens[0] - 90, lens[1] + 105], { w: 2.2, a: a * .7 });
          fillShape(arcPts(lens[0], lens[1], 140), '#fffaf0', a);
          ctx.save(); ctx.beginPath(); ctx.arc(lens[0], lens[1], 138, 0, 7); ctx.clip();
          S.forEach((s, i) => { const c = map(s); circle(c[0], c[1], m.r[i] * z, { c: C[i], w: 5, a, from: Math.atan2(mid[1] - s[1], mid[0] - s[0]) - Math.PI }); });
          const big = tri.map(map);
          hatch(big, COL.red, .8 * a, 11); stroke([...big, big[0]], { w: 4, a });
          ctx.restore();
          circle(lens[0], lens[1], 140, { w: 4, a });
          text('feiltrekanten', lens[0], lens[1] - 168, { c: COL.red, a, align: 'center', size: 30 });
        }
      }
      /* the trail of computed positions */
      for (let q = 3; q < t; q += 1.1) {
        const qx = cx(q), e = measure([qx, ROAD - 40]);
        if (Math.abs(q - t) > .3) dot(e.est[0], e.est[1], 5.5, e.b ? COL.red : COL.ink, .75);
      }
      if (m.b) {
        car(m.est[0], m.est[1] + 40, { c: '#b9b2c9', a: .5 });
        circle(m.est[0], m.est[1], 26, { c: COL.red, w: 5 });
        text('mottakeren tror: her', m.est[0] + 30, m.est[1] + 100, { c: COL.red, align: 'center' });
      } else circle(p[0], p[1], 26, { w: 4, a: at(t, 3) });
    }
  });

  SCENES.push({
    title: 'Signalforhold: vinkler, luft og tak', dur: 36,
    cues: [
      [0.3, 'Geometrien betyr mye', 'Hver avstand har litt usikkerhet, så tegn den som et bånd i stedet for en strek.'],
      [6, 'God spredning', 'Satellitter i ulike retninger: båndene krysser nesten vinkelrett. Overlappet er lite.'],
      [13, 'Klumpet sammen', 'Står de i nesten samme retning, blir overlappet langt og smalt. Samme målefeil gir mye større posisjonsfeil.', 'posisjonsfeil ≈ DOP · avstandsfeil\nlav DOP er bra'],
      [21, 'Gjennom atmosfæren', 'Ionosfæren og vanndamp bremser signalet litt, så det ser lengre ut. To frekvenser og bakkestasjoner kan rette det meste.'],
      [29, 'Tak og tuneller', 'Trær og fjell demper signalet. I en tunnel forsvinner det helt, og bilen må gjette ut fra hjulene.']
    ],
    draw(t) {
      const top = 1 - at(t, 20.5, 1);
      if (top > 0) {
        ctx.save(); ctx.globalAlpha = top;
        const panel = (mx, angs, label, k, col) => {
          if (!k) return;
          const my = 560, far = 900, w = 24;
          ctx.save(); ctx.beginPath(); ctx.rect(mx - 310, 210, 620, 640); ctx.clip();
          angs.forEach((a, i) => {
            const s = [mx + Math.cos(a) * far, my + Math.sin(a) * far], c = [COL.A, COL.B][i];
            const outer = arcPts(s[0], s[1], far + w, a + Math.PI - .42, a + Math.PI + .42);
            const inner = arcPts(s[0], s[1], far - w, a + Math.PI - .42, a + Math.PI + .42).reverse();
            fillShape([...outer, ...inner], c, .34 * k * top);
            stroke(outer, { c, w: 3.4, p: k }); stroke(inner, { c, w: 3.4, p: k });
          });
          ctx.restore();
          angs.forEach((a, i) => satellite(mx + Math.cos(a) * 290, my + Math.sin(a) * 290, [COL.A, COL.B][i], '', { a: k * top, s: .8 }));
          const half = w / Math.sin(Math.abs(angs[0] - angs[1]) / 2), short = w / Math.cos(Math.abs(angs[0] - angs[1]) / 2);
          const mid = (angs[0] + angs[1]) / 2, u = [Math.cos(mid), Math.sin(mid)], n = [-u[1], u[0]];
          const dia = [[n[0] * half, n[1] * half], [u[0] * short, u[1] * short], [-n[0] * half, -n[1] * half], [-u[0] * short, -u[1] * short]]
            .map(([x, y]) => [mx + x, my + y]);
          hatch(dia, COL.ink, .8 * at(t, k > .99 ? 8 : 9) * top, 8);
          stroke([...dia, dia[0]], { w: 4.5, p: at(t, mx < 600 ? 8 : 15, 1.5) });
          text(label, mx, 880, { align: 'center', c: col, a: k * top, size: 30 });
        };
        panel(370, [-Math.PI * .78, -Math.PI * .26], 'spredt: lite usikkerhet', at(t, 1, 2.5), COL.C);
        panel(1040, [-Math.PI * .57, -Math.PI * .45], 'klumpet: stor usikkerhet', at(t, 13, 2.5), COL.red);
        ctx.restore();
      }
      const a = at(t, 21, 1.2);
      if (a) {
        const o = [720, 2250], R = 1500;
        const band = (r0, r1, col, label) => {
          const pts = [...arcPts(o[0], o[1], r1, -2.02, -1.12), ...arcPts(o[0], o[1], r0, -2.02, -1.12).reverse()];
          fillShape(pts, col, .3 * a); stroke(arcPts(o[0], o[1], r1, -2.02, -1.12), { c: col, w: 2.4, a });
          text(label, 100, o[1] - Math.sqrt((r1 + r0) ** 2 / 4 - 620 * 620), { c: col, a });
        };
        band(R, R + 90, '#4f8fc0', 'troposfære');
        band(R + 250, R + 350, '#8e5bb5', 'ionosfære');
        road(ROAD, { p: a });
        satellite(1200, 200, COL.A, 'satellitt', { a });
        stroke([[1180, 230], [960, 370], [885, 440], [690, 620], [640, 680], [520, ROAD - 40]], { c: COL.A, w: 4.5, p: at(t, 22, 3) });
        line([1180, 230], [520, ROAD - 40], { c: COL.soft, w: 2, a: .7 * a });
        const tunnel = at(t, 28.5, 1);
        if (tunnel) {
          const hill = [[760, ROAD], [850, 640], [980, 590], [1140, 600], [1280, 660], [1380, ROAD]];
          fillShape(hill, '#6f8a45', .7 * tunnel); hatch(hill, '#53703a', .5 * tunnel, 18);
          stroke(hill, { w: 4, a: tunnel });
          const mouth = [...arcPts(880, ROAD, 55, Math.PI, 2 * Math.PI, 90)];
          fillShape(mouth, COL.ink, .85 * tunnel); stroke(mouth, { w: 4, a: tunnel });
        }
        const x = t < 29 ? 520 : 520 + (t - 29) * 62;
        if (x < 860) car(x, ROAD, { roll: x / 14, a });
        else {
          const g = (x - 860) * .34;
          disc(x, ROAD - 40, 30 + g, COL.D, .25); circle(x, ROAD - 40, 30 + g, { c: COL.D, w: 4 });
          text('gjetter …', x, ROAD - 100 - g, { c: COL.D, align: 'center', size: 30 });
        }
      }
    }
  });

  SCENES.push({
    title: 'Jamming og narresignaler', dur: 44,
    cues: [
      [0.3, 'Et ørlite signal', 'Når GPS-signalet når bakken, er det utrolig svakt – svakere enn bakgrunnsstøyen. Mottakeren må lete det fram.', 'ca. 0,000 000 000 000 000 1 W\n(10⁻¹⁶ W)'],
      [8, 'Jamming', 'En liten sender som bråker på samme frekvens, drukner satellittene. Det er som å hviske på en rockekonsert.'],
      [19, 'Blind bil', 'Innenfor støysonen mister bilen alle satellittene. Posisjonen blir bare en voksende gjetning.'],
      [26, 'Spoofing', 'Verre er falske signaler. En sender etterligner satellittene, litt sterkere, og drar posisjonen dit den vil – uten at noe ser galt ut.'],
      [36, 'Forsvar', 'Flere systemer (Galileo, GLONASS, BeiDou), flere frekvenser, retningsantenner og signerte signaler. Å bruke jammer er forbudt i Norge.']
    ],
    draw(t) {
      road(ROAD);
      const sats = [[170, 210, COL.A], [620, 170, COL.B], [1120, 230, COL.C]];
      const spoof = t > 25.5;
      const jam = at(t, 8, 3) - at(t, 24, 1.5);
      const J = [860, ROAD - 60], rad = 370 * jam;
      const x = 160 + Math.min(t, 25) * 31 + clamp(t - 25, 0, 16) * 8;
      const p = [x, ROAD - 40];
      const lost = jam > .3 && dist(p, J) < rad;
      sats.forEach(([sx, sy, c], i) => {
        satellite(sx, sy, c, 'satellitt ' + (i + 1), { a: at(t, i * .4) });
        const weak = spoof ? .25 : 1;
        if (!lost) line([sx, sy + 30], p, { c, w: 3, a: .65 * weak * at(t, 1 + i * .3), p: at(t, 1 + i * .3, 2) });
        else { line([sx, sy + 30], [lerp(sx, p[0], .45), lerp(sy, p[1], .45)], { c, w: 2, a: .4 }); cross(lerp(sx, p[0], .5), lerp(sy, p[1], .5), 14, COL.red); }
      });
      if (jam > .02) {
        disc(J[0], J[1], rad, COL.red, .18);
        circle(J[0], J[1], rad, { c: COL.red, w: 4 });
        for (let i = 0; i < 46; i++) {
          const a = hash(i) * 6.283, r = Math.sqrt(hash(i + 99)) * rad * .92;
          const q = [J[0] + Math.cos(a) * r, J[1] + Math.sin(a) * r];
          if (q[1] > ROAD - 10) continue;
          const s = Math.floor(t * 4);
          stroke([0, 1, 2, 3, 4].map(k => [q[0] + k * 9, q[1] + noise1(k * 2.3 + s * 7, i) * 14]), { c: COL.red, w: 2, a: .7 * jam });
        }
        const b = rect(J[0] - 24, J[1] - 16, 48, 40);
        fillShape(b, COL.ink, .8); stroke(b, { w: 3 });
        line([J[0], J[1] - 16], [J[0] + 10, J[1] - 70], { w: 4 });
        line([J[0], J[1] + 24], [J[0], ROAD], { w: 4 });
        text('jammer', J[0], J[1] - 94, { align: 'center', c: COL.red, size: 30 });
      }
      if (lost) {
        const g = 40 + (x - (J[0] - 370)) * .2;
        disc(p[0], p[1], g, COL.D, .2); circle(p[0], p[1], g, { c: COL.D, w: 3.4 });
        text('ingen posisjon', p[0], p[1] - 215, { align: 'center', c: COL.red, size: 30 });
      }
      car(x, ROAD, { roll: x / 14 });
      if (spoof) {
        const F = [1240, 640], a = at(t, 26, 1.5);
        line([F[0], ROAD], F, { w: 5, a });
        stroke(arcPts(F[0] - 14, F[1], 40, -1.2, 1.2), { w: 5, a, c: COL.ink });
        text('falsk sender', F[0], F[1] - 66, { align: 'center', c: COL.D, a, size: 28 });
        sats.forEach(([, , c], i) => {
          const s = [F[0] - 20, F[1] - 12 + i * 12];
          line(s, [p[0] + 40, p[1] - 14 + i * 9], { c, w: 6, p: at(t, 27 + i * .4, 2), a: .85 });
        });
        const drift = at(t, 29, 8);
        const fake = [p[0] + 40 * drift, p[1] - 260 * drift];
        if (drift > 0) {
          const trail = [];
          for (let k = 0; k <= drift; k += .02) trail.push([p[0] + 40 * k - (drift - k) * 190, p[1] - 260 * k]);
          if (trail.length > 1) stroke(trail, { c: COL.D, w: 3 });
          car(fake[0], fake[1] + 40, { c: '#b9b2c9', a: .55 });
          circle(fake[0], fake[1], 26, { c: COL.D, w: 5 });
          text('skjermen viser: ute på jordet', fake[0], fake[1] - 80, { align: 'center', c: COL.D });
        }
      }
    }
  });

  SCENES.push({
    title: 'Hele løypa', dur: 24,
    cues: [
      [0.3, 'Oppsummert', 'Satellittene forteller hvor de er og når de sendte. Bilen gjør tid om til avstand, og avstander om til et sted.'],
      [9, 'Fire kuler og en pil', 'Fire satellitter gir posisjon og tid. Doppler gir fart og retning. Bakken holder satellittene ærlige.'],
      [16, 'Takk for turen', 'Neste gang den blå prikken finner deg, vet du at det ligger kuler, klokker og litt Einstein bak.']
    ],
    draw(t) {
      const steps = [['tid', 'd = c·Δt', COL.A], ['avstand', 'en kule', COL.B], ['fire kuler', 'x, y, z, t', COL.C], ['doppler', 'fart', COL.D]];
      steps.forEach(([h, s, c], i) => {
        const x = 230 + i * 330, y = 380, a = at(t, .5 + i * 1.8, 1.2);
        disc(x, y, 110, c, .2 * a);
        circle(x, y, 110, { c, w: 5, p: a });
        text(h, x, y - 16, { align: 'center', size: 34, a });
        text(s, x, y + 32, { align: 'center', size: 26, c, a });
        if (i < 3) arrow([x + 125, y], [x + 205, y], { p: at(t, 1.6 + i * 1.8), w: 5 });
      });
      road(ROAD);
      const x = 180 + driveTime(t, []) * 46;
      car(x, ROAD, { roll: x / 14 });
      circle(x, ROAD - 40, 70, { c: COL.B, w: 4, p: at(t, 9) });
      text('du er her', x, ROAD - 140, { align: 'center', c: COL.B, size: 32, a: at(t, 10) });
    }
  });
})();
