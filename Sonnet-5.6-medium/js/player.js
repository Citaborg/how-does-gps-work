// «Videoavspilleren»: tidslinje, fortellertekst og myke sideskift.
(() => {
  const $ = id => document.getElementById(id);
  let total = 0;
  SCENES.forEach(s => { s.start = total; total += s.dur; });

  // papir med korn, tegnes én gang
  const pc = $('paper').getContext('2d');
  pc.fillStyle = C.paper; pc.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) {
    pc.fillStyle = hash(i) > .5 ? 'rgba(120,100,60,.07)' : 'rgba(255,255,255,.5)';
    pc.fillRect(hash(i + .1) * W, hash(i + .2) * H, 1 + hash(i + .3) * 2, 1 + hash(i + .4) * 2);
  }

  function fit() {
    const k = Math.min(innerWidth / W, innerHeight / H);
    $('stage').style.transform = `scale(${k}) translate(-50%, -50%)`;
  }
  addEventListener('resize', fit); fit();

  // ---- fortellerteksten ----
  const story = $('story');
  let notes = new Map(), noteScene = -1;
  function updateStory(i, t) {
    if (i !== noteScene) {
      for (const el of notes.values()) { el.classList.add('out'); setTimeout(() => el.remove(), 900); }
      notes = new Map(); noteScene = i;
    }
    const caps = SCENES[i].caps;
    let cur = -1;
    caps.forEach((c, j) => { if (t >= c.at) cur = j; });
    // vis den aktuelle, og den forrige dempet
    const want = [cur - 1, cur].filter(j => j >= 0);
    for (const [j, el] of notes) if (!want.includes(j)) { notes.delete(j); el.remove(); }
    for (const j of want) {
      let el = notes.get(j);
      if (!el) {
        el = document.createElement('div');
        el.className = 'note';
        el.style.position = i !== noteScene ? '' : 'relative';
        el.innerHTML = `<h2>${caps[j].h}</h2><p>${caps[j].p}</p>`;
        const after = [...notes].find(([k]) => k > j);
        story.insertBefore(el, after ? after[1] : null);
        notes.set(j, el);
        void el.offsetWidth;
        el.classList.add('in');
      }
      el.classList.toggle('old', j !== cur);
    }
  }

  // Et revet ark som sveiper over ved kapittelskifte.
  function sheet(edge, dir) {
    const pts = [];
    for (let y = -20; y <= H + 20; y += 36) pts.push([edge + (hash(y) - .5) * 34, y]);
    const far = dir > 0 ? W + 100 : -100;
    const area = [...pts, [far, H + 20], [far, -20]];
    ctx.save(); ctx.shadowColor = 'rgba(80,60,30,.28)'; ctx.shadowBlur = 30;
    fill(area, C.paper, 1); ctx.restore();
    path(pts, { color: C.pencil, width: 3 });
  }

  function render(T) {
    let i = SCENES.findIndex(s => T < s.start + s.dur);
    if (i < 0) i = SCENES.length - 1;
    const s = SCENES[i], t = T - s.start;
    ctx.clearRect(0, 0, W, H);
    if (!s.gl) Spheres.clear();
    // tid siden 3D-delen startet, for jevn kamerabevegelse på tvers av kapitler
    const first3d = SCENES.find(q => q.gl);
    s.draw(t, first3d ? T - first3d.start : t);
    if (s.gl && !Spheres.ok) text('Denne delen krever WebGL 2.', 700, 540, { size: 40, color: C.red });

    const next = SCENES[i + 1];
    const D = 1.1;
    if (next && !next.cont && t > s.dur - D) {
      const k = ramp(t, s.dur - D, s.dur);
      sheet(lerp(W + 60, -60, k), 1);
      text(next.name, 960, 520, { size: 54, alpha: ramp(k, .5, 1) });
    }
    if (i > 0 && !s.cont && t < D) {
      const k = ramp(t, 0, D);
      sheet(lerp(W + 60, -60, k), -1);
      text(s.name, 960, 520, { size: 54, alpha: 1 - ramp(k, 0, .5) });
    }
    // liten kapitteltittel
    if (i > 0) text(s.name, 50, 142, { align: 'left', size: 24, color: C.pencil, alpha: pulse(t, 1, s.dur - .5) });
    updateStory(i, t);

    $('fill').style.width = `${T / total * 100}%`;
    const f = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
    $('clock').textContent = `${f(T)} / ${f(total)}`;
    if ($('chapName').textContent !== s.name) {
      $('chapName').textContent = s.name;
      [...$('chapters').children].forEach((li, j) => li.classList.toggle('cur', j === i));
    }
    $('bar').setAttribute('aria-valuetext', `${s.name}, ${f(T)}`);
    return i;
  }

  // ---- kontroller ----
  const q = new URLSearchParams(location.search);
  let T = clamp(+q.get('t') || 0, 0, total - .01), playing = !q.has('t'), speed = 1, cur = 0, last = null, dirty = true;
  const setPlay = v => { playing = v; $('play').textContent = v ? '❚❚' : '▶'; };
  const seek = v => { T = clamp(v, 0, total - .01); dirty = true; };
  const chapter = i => seek(SCENES[clamp(i, 0, SCENES.length - 1)].start + .001);
  setPlay(playing);

  $('play').onclick = () => { if (T >= total - .05) seek(0); setPlay(!playing); };
  $('prev').onclick = () => chapter(T - SCENES[cur].start > 3 ? cur : cur - 1);
  $('next').onclick = () => chapter(cur + 1);
  $('speed').onclick = () => { speed = { 1: 1.5, 1.5: 2, 2: .7, .7: 1 }[speed]; $('speed').textContent = `${speed}×`; };
  $('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  $('chapBtn').onclick = e => { e.stopPropagation(); $('chapters').hidden = !$('chapters').hidden; };
  addEventListener('click', () => { $('chapters').hidden = true; });
  SCENES.forEach((s, i) => {
    const li = document.createElement('li');
    li.textContent = s.name;
    li.onclick = () => { chapter(i); setPlay(true); };
    $('chapters').appendChild(li);
    if (i) { const tick = document.createElement('i'); tick.style.left = `${s.start / total * 100}%`; $('ticks').appendChild(tick); }
  });

  const bar = $('bar');
  const at = e => { const r = bar.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * total; };
  bar.onpointerdown = e => { bar.setPointerCapture(e.pointerId); seek(at(e)); };
  bar.onpointermove = e => {
    const v = at(e), s = SCENES.findLast(s => s.start <= v);
    $('tip').style.display = 'block'; $('tip').style.left = `${v / total * 100}%`; $('tip').textContent = s.name;
    if (bar.hasPointerCapture(e.pointerId)) seek(v);
  };
  bar.onpointerleave = () => { $('tip').style.display = 'none'; };

  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); $('play').click(); }
    else if (e.code === 'ArrowRight') seek(T + 5);
    else if (e.code === 'ArrowLeft') seek(T - 5);
    else if (e.code === 'PageDown') $('next').click();
    else if (e.code === 'PageUp') $('prev').click();
    else if (e.code === 'KeyF') $('full').click();
  });

  function frame(now) {
    const dt = last === null ? 0 : Math.min(.1, (now - last) / 1000);
    last = now;
    if (playing) {
      T += dt * speed;
      if (T >= total - .01) { T = total - .01; setPlay(false); }
      dirty = true;
    }
    if (dirty) { cur = render(T); dirty = false; }
    requestAnimationFrame(frame);
  }
  cur = render(T);
  requestAnimationFrame(frame);
  window.GPS = { seek, render, scenes: SCENES, total };
})();
