'use strict';
/* The "video" player: one timeline over all scenes, narration, page-turn transitions. */

(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), canvas = $('view'), main = canvas.getContext('2d');
  const prev = document.createElement('canvas');
  const paper = document.createElement('canvas');
  const edges = document.createElement('canvas'); // paper that fades the drawing out at its borders
  const TURN = 1.3;

  let total = 0;
  SCENES.forEach(s => { s.start = total; total += s.dur; });

  let now = 0, playing = true, speed = 1, last = null, scale = 1;
  let prevKey = '', cueKey = '', card = null, dirty = true;

  function makePaper() {
    paper.width = canvas.width; paper.height = canvas.height;
    const g = paper.getContext('2d');
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.fillStyle = COL.paper; g.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = hash(i + 5) > .5 ? 'rgba(120,100,70,.09)' : 'rgba(255,255,255,.35)';
      g.fillRect(hash(i) * 1920, hash(i + .5) * 1080, 1 + hash(i + 2) * 2, 1 + hash(i + 3));
    }
    for (let i = 0; i < 500; i++) {
      const x = hash(i + 70) * 1920, y = hash(i + 71) * 1080;
      g.strokeStyle = 'rgba(130,110,80,.08)';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + hash(i + 72) * 18 - 9, y + hash(i + 73) * 8 - 4); g.stroke();
    }
  }

  function makeEdges() {
    edges.width = paper.width; edges.height = paper.height;
    const g = edges.getContext('2d');
    const fade = (x0, y0, x1, y1) => {
      const f = g.createLinearGradient(x0 * scale, y0 * scale, x1 * scale, y1 * scale);
      f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000');
      g.fillStyle = f; g.fillRect(0, 0, edges.width, edges.height);
    };
    fade(1330, 0, 1430, 0);
    fade(0, 935, 0, 990);
    const corner = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    corner.addColorStop(0, '#000'); corner.addColorStop(.7, 'rgba(0,0,0,.85)'); corner.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.scale(620 * scale, 150 * scale); g.fillStyle = corner; g.fillRect(0, 0, 1, 1); g.restore();
    g.globalCompositeOperation = 'source-in';
    g.drawImage(paper, 0, 0);
  }

  function resize() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `scale(${k}) translate(-50%,-50%)`;
    scale = Math.min(2, Math.max(.5, k * (window.devicePixelRatio || 1)));
    canvas.width = prev.width = Math.round(1920 * scale);
    canvas.height = prev.height = Math.round(1080 * scale);
    makePaper();
    makeEdges();
    prevKey = ''; dirty = true;
  }

  const sceneAt = t => {
    let i = SCENES.length - 1;
    while (i > 0 && SCENES[i].start > t) i--;
    return i;
  };

  function paint(target, i, t) {
    ctx = target;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(paper, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, 1430, 990); ctx.clip();
    SCENES[i].draw(t);
    ctx.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(edges, 0, 0); ctx.restore();
  }

  /* The old sheet of paper is lifted off and slides away to the left. */
  function turnPage(i, t) {
    const key = i + ':' + canvas.width;
    if (prevKey !== key) {
      paint(prev.getContext('2d'), i - 1, SCENES[i - 1].dur);
      prevKey = key;
    }
    ctx = main;
    const k = smooth(t / TURN);
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.beginPath(); ctx.rect(0, 0, 1430, 990); ctx.clip();
    ctx.translate(-1600 * k * k, 965 - 40 * Math.sin(k * Math.PI));
    ctx.rotate(-.12 * k);
    ctx.translate(0, -990);
    ctx.shadowColor = 'rgba(60,45,25,.35)'; ctx.shadowBlur = 40 * scale; ctx.shadowOffsetX = 14 * scale;
    ctx.drawImage(prev, 0, 0, prev.width * 1430 / 1920, prev.height * 990 / 1080, 0, 0, 1430, 990);
    ctx.restore();
  }

  function narrate(i, t) {
    const cues = SCENES[i].cues;
    let c = -1;
    while (c + 1 < cues.length && cues[c + 1][0] <= t) c++;
    const key = i + '.' + c;
    if (key === cueKey) return;
    cueKey = key;
    if (card) {
      const old = card;
      old.classList.replace('in', 'out');
      setTimeout(() => old.remove(), 700);
      card = null;
    }
    if (c < 0) return;
    const [, head, body, math] = cues[c];
    card = document.createElement('div');
    card.className = 'card';
    [['h2', head], ['p', body], ['div', math]].forEach(([tag, value]) => {
      if (!value) return;
      const el = document.createElement(tag);
      if (tag === 'div') el.className = 'math';
      el.textContent = value;
      card.appendChild(el);
    });
    $('story').appendChild(card);
    card.getBoundingClientRect(); // start the transition from the hidden state
    card.classList.add('in');
  }

  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  function frame() {
    const i = sceneAt(now), t = now - SCENES[i].start;
    paint(main, i, t);
    if (i > 0 && t < TURN) turnPage(i, t);
    narrate(i, t);
    segs.forEach((seg, k) => seg.firstChild.style.width = 100 * clamp((now - SCENES[k].start) / SCENES[k].dur) + '%');
    $('now').textContent = `${i + 1}/${SCENES.length}  ${SCENES[i].title}`;
    $('now').title = SCENES[i].title;
    $('clock').textContent = mmss(now) + ' / ' + mmss(total);
    [...$('chapterList').children].forEach((b, k) => b.classList.toggle('cur', k === i));
  }

  function loop(stamp) {
    const dt = last === null ? 0 : Math.min(.1, (stamp - last) / 1000);
    last = stamp;
    if (playing) {
      now = Math.min(total, now + dt * speed);
      if (now >= total) setPlaying(false);
      dirty = true;
    }
    if (dirty) { dirty = false; frame(); }
    requestAnimationFrame(loop);
  }

  function setPlaying(v) { playing = v; $('playBtn').textContent = v ? '❚❚' : '▶'; }
  function seek(t) { if (Number.isFinite(t)) { now = clamp(t, 0, total); dirty = true; } }
  /* Playing: start at the page turn. Paused: go past it, to the first cue. */
  function goto(i) {
    if (!Number.isInteger(i)) return;
    seek(SCENES[clamp(i, 0, SCENES.length - 1)].start + (playing ? .001 : TURN + .1));
  }
  function toggle() { if (!playing && now >= total) seek(0); setPlaying(!playing); }
  function back() { const i = sceneAt(now); goto(now - SCENES[i].start > 2 ? i : i - 1); }
  function full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }

  const segs = SCENES.map((s, i) => {
    const seg = document.createElement('div');
    seg.className = 'seg'; seg.style.flex = s.dur; seg.title = `${i + 1}. ${s.title}`;
    seg.appendChild(document.createElement('i'));
    seg.addEventListener('click', e => {
      const r = seg.getBoundingClientRect();
      seek(s.start + s.dur * clamp((e.clientX - r.left) / r.width));
    });
    $('bar').appendChild(seg);
    const b = document.createElement('button');
    b.textContent = `${i + 1}. ${s.title}`;
    b.addEventListener('click', () => { setPlaying(true); goto(i); $('chapterList').hidden = true; });
    $('chapterList').appendChild(b);
    return seg;
  });

  $('player').addEventListener('mousedown', e => e.preventDefault());
  $('playBtn').onclick = toggle;
  $('prevBtn').onclick = back;
  $('nextBtn').onclick = () => goto(sceneAt(now) + 1);
  $('listBtn').onclick = () => $('chapterList').hidden = !$('chapterList').hidden;
  $('speedBtn').onclick = () => {
    speed = speed === 1 ? 1.5 : speed === 1.5 ? .75 : 1;
    $('speedBtn').textContent = String(speed).replace('.', ',') + '×';
  };
  $('fullBtn').onclick = full;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.code === 'Space') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; // let Space press it
      e.preventDefault(); toggle();
    }
    else if (e.code === 'ArrowRight') goto(sceneAt(now) + 1);
    else if (e.code === 'ArrowLeft') back();
    else if (e.code === 'KeyF') full();
    else if (e.code === 'Escape') $('chapterList').hidden = true;
  });
  addEventListener('resize', resize);

  /* ?t=seconds (or ?scene=3&at=10) opens at a given moment, paused: handy for review */
  const q = new URLSearchParams(location.search);
  const num = k => q.has(k) && Number.isFinite(+q.get(k)) ? +q.get(k) : null;
  if (num('t') !== null) { setPlaying(false); seek(num('t')); }
  const sc = num('scene');
  if (Number.isInteger(sc)) {
    setPlaying(false);
    const s = SCENES[clamp(sc - 1, 0, SCENES.length - 1)];
    seek(s.start + (num('at') === null ? TURN + .1 : num('at')));
  }
  window.gps = { seek, goto, scenes: SCENES, pause: () => setPlaying(false), frame };

  resize();
  requestAnimationFrame(loop);
})();
