/* ──────────────────────────────────────────────────────────────
   player.js – avspiller, kapittelvelger og den rolige tidslinjen
   ────────────────────────────────────────────────────────────── */
(function () {
  "use strict";
  const G = window.GPS;
  const W = 1920;
  const H = 1080;
  const XFADE = 0.95;
  const CUE_IN = 0.85;
  const CUE_OUT = 0.7;

  const $ = (id) => document.getElementById(id);

  const canvas = $("canvas");
  const frame = $("frame");
  const ui = $("ui");
  const ctx = canvas.getContext("2d");
  const off = document.createElement("canvas");
  const offCtx = off.getContext("2d");

  const playBtn = $("playBtn");
  const prevBtn = $("prevBtn");
  const nextBtn = $("nextBtn");
  const chapterBtn = $("chapterBtn");
  const chapterMenu = $("chapterMenu");
  const chapterNo = $("chapterNo");
  const chapterName = $("chapterName");
  const timeLabel = $("timeLabel");
  const seek = $("seek");
  const scrub = $("scrub");
  const scrubFill = $("scrubFill");
  const scrubThumb = $("scrubThumb");
  const scrubTip = $("scrubTip");
  const scrubTicks = $("scrubTicks");
  const fullBtn = $("fullBtn");
  const story = $("story");

  const chapters = G.chapters;
  const total = chapters.reduce((sum, ch) => sum + ch.duration, 0);
  let starts = [];
  {
    let acc = 0;
    for (const ch of chapters) {
      starts.push(acc);
      acc += ch.duration;
    }
  }

  const state = {
    time: 0,
    playing: false,
    started: false,
    ended: false,
    chapter: 0,
    needsRender: true,
    dragging: false,
    lastTs: 0,
    renderScale: 1,
  };

  /* ── DOM: fortellingskort ─────────────────────────────────── */
  const cueEntries = [];
  story.innerHTML = "";
  chapters.forEach((ch, ci) => {
    ch.cues.forEach((cue, qi) => {
      const el = document.createElement("article");
      el.className = "cue";
      el.dataset.chapter = String(ci);
      const kicker = cue.kicker || `${String(ch.no).padStart(2, "0")} · ${ch.title}`;
      el.innerHTML =
        `<p class="cue-kicker">${kicker}</p>` +
        `<h2>${cue.title}</h2>` +
        `<p>${cue.body}</p>`;
      el.style.visibility = "hidden";
      el.setAttribute("aria-hidden", "true");
      story.appendChild(el);
      cueEntries.push({
        el,
        start: starts[ci] + cue.start,
        end: starts[ci] + cue.end,
        visible: false,
      });
    });
  });

  function updateStory(T) {
    for (const c of cueEntries) {
      let a = 0;
      let inP = 0;
      let outP = 1;
      if (T > c.start && T < c.end) {
        inP = G.easeInOutSine(G.clamp((T - c.start) / CUE_IN));
        outP = G.easeInOutSine(G.clamp((c.end - T) / CUE_OUT));
        a = Math.min(inP, outP);
      }
      if (a <= 0.003) {
        if (c.visible) {
          c.el.style.opacity = "0";
          c.el.style.visibility = "hidden";
          c.el.setAttribute("aria-hidden", "true");
          c.visible = false;
        }
        continue;
      }
      const x = (1 - inP) * 42 - (1 - outP) * 26;
      const y = (1 - inP) * 12;
      c.el.style.visibility = "visible";
      c.el.style.opacity = a.toFixed(3);
      c.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (!c.visible) {
        c.el.setAttribute("aria-hidden", "false");
        c.visible = true;
      }
    }
  }

  /* ── DOM: kapittelmeny og tidslinje ───────────────────────── */
  chapterMenu.innerHTML = "";
  chapters.forEach((ch, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chapter-item";
    b.setAttribute("role", "option");
    b.dataset.index = String(i);
    b.style.setProperty("--dot", ch.accent || "#ffd166");
    b.innerHTML =
      `<span class="chapter-dot" aria-hidden="true"></span>` +
      `<span class="chapter-item-no">${String(ch.no).padStart(2, "0")}</span>` +
      `<span class="chapter-item-body">` +
        `<span class="chapter-item-title">${ch.menuTitle}</span>` +
        `<span class="chapter-item-sub">${ch.subtitle || ch.kicker || ""}</span>` +
      `</span>` +
      `<span class="chapter-item-time">${G.fmtTime(ch.duration)}</span>`;
    b.addEventListener("click", () => {
      closeMenu();
      seekTo(starts[i]);
      play();
    });
    chapterMenu.appendChild(b);
  });
  const menuItems = Array.from(chapterMenu.querySelectorAll(".chapter-item"));

  scrubTicks.innerHTML = "";
  chapters.forEach((ch, i) => {
    if (i === 0) return;
    const tick = document.createElement("span");
    tick.className = "scrub-tick" + (i % 2 === 0 ? " is-major" : "");
    tick.style.left = `${(starts[i] / total) * 100}%`;
    scrubTicks.appendChild(tick);
  });

  seek.max = String(total);
  seek.step = "0.01";

  function chapterAt(T) {
    for (let i = chapters.length - 1; i >= 0; i--) {
      if (T >= starts[i] - 1e-6) return i;
    }
    return 0;
  }
  function localTime(T, idx) {
    return G.clamp(T - starts[idx], 0, chapters[idx].duration);
  }

  /* ── tilstand og klasser ──────────────────────────────────── */
  function syncClass() {
    const root = document.documentElement;
    root.classList.toggle("is-playing", state.playing);
    root.classList.toggle("is-ended", state.ended);
    playBtn.setAttribute("aria-label", state.playing ? "Pause" : state.ended ? "Spill av igjen" : "Spill av");
    playBtn.title = state.playing ? "Pause (mellomrom)" : state.ended ? "Spill av igjen" : "Spill av (mellomrom)";
    document.documentElement.classList.toggle("is-idle", !state.started && !state.playing && !state.ended);
    // CSS-klassene for ikonene ligger på <html>, men reglene gjelder også knappen.
    playBtn.classList.toggle("is-playing", state.playing);
    playBtn.classList.toggle("is-ended", state.ended);
  }

  function updateControls() {
    const T = state.time;
    const idx = chapterAt(T);
    const ch = chapters[idx];
    const pct = total > 0 ? (T / total) * 100 : 0;
    seek.value = String(T);
    scrubFill.style.width = `${pct}%`;
    scrubThumb.style.left = `${pct}%`;
    timeLabel.innerHTML = `${G.fmtTime(T)} <span class="time-sep">/</span> ${G.fmtTime(total)}`;
    chapterNo.textContent = String(ch.no).padStart(2, "0");
    chapterName.textContent = ch.title;
    ui.style.setProperty("--accent", ch.accent || "#ffd166");
    menuItems.forEach((item, i) => {
      item.classList.toggle("is-current", i === idx);
      item.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
    if (state.chapter !== idx) {
      state.chapter = idx;
      // Et nytt kapittel får alltid en frisk kameravinkel.
      if (G.camManual) {
        G.camManual.yaw = 0;
        G.camManual.pitch = 0;
      }
      canvas.style.cursor = ch.id === "space" ? "grab" : "default";
    }
    prevBtn.disabled = false;
    nextBtn.disabled = idx >= chapters.length - 1;
    nextBtn.style.opacity = nextBtn.disabled ? "0.32" : "";
    prevBtn.title = localTime(T, idx) > 1.2 ? "Start kapitlet på nytt" : "Forrige kapittel";
    prevBtn.setAttribute("aria-label", prevBtn.title);
  }

  function seekTo(T, opts = {}) {
    const t = G.clamp(T, 0, total);
    state.time = t;
    state.ended = false;
    if (t > 0.02) state.started = true;
    if (t <= 0.0005 && !opts.keepStart) {
      // Ved starten vises hintet igjen bare hvis vi ikke allerede er i gang.
    }
    if (t >= total - 0.001) {
      state.ended = true;
      state.playing = false;
    }
    syncClass();
    // updateControls oppdager selv om kapitlet har byttet.
    updateControls();
    updateStory(t);
    state.needsRender = true;
  }

  function play() {
    if (state.ended || state.time >= total - 0.001) {
      state.ended = false;
      state.time = 0;
    }
    state.started = true;
    state.playing = true;
    state.ended = false;
    state.lastTs = 0;
    closeMenu();
    syncClass();
    updateControls();
    state.needsRender = true;
  }

  function pause() {
    state.playing = false;
    syncClass();
  }

  function toggle() {
    if (state.playing) pause();
    else play();
  }

  /* ── kapittelmeny ─────────────────────────────────────────── */
  function openMenu() {
    chapterMenu.classList.add("is-open");
    chapterBtn.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    chapterMenu.classList.remove("is-open");
    chapterBtn.setAttribute("aria-expanded", "false");
  }
  function toggleMenu() {
    if (chapterMenu.classList.contains("is-open")) closeMenu();
    else openMenu();
  }

  playBtn.addEventListener("click", toggle);
  prevBtn.addEventListener("click", () => {
    const idx = chapterAt(state.time);
    const lt = localTime(state.time, idx);
    if (lt > 1.2) seekTo(starts[idx]);
    else seekTo(starts[Math.max(0, idx - 1)]);
  });
  nextBtn.addEventListener("click", () => {
    const idx = chapterAt(state.time);
    if (idx < chapters.length - 1) seekTo(starts[idx + 1]);
  });
  chapterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMenu();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!chapterMenu.classList.contains("is-open")) return;
    if (!chapterMenu.contains(e.target) && !chapterBtn.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMenu();
      return;
    }
    const tag = (e.target && e.target.tagName) || "";
    const interactive = tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON" || tag === "SELECT";
    if (e.key === " " || e.code === "Space") {
      if (interactive) return;
      e.preventDefault();
      toggle();
    } else if (e.key === "ArrowRight" && !interactive) {
      e.preventDefault();
      seekTo(state.time + 5);
    } else if (e.key === "ArrowLeft" && !interactive) {
      e.preventDefault();
      seekTo(state.time - 5);
    } else if (e.key.toLowerCase() === "f" && !interactive) {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  /* ── skrubber ─────────────────────────────────────────────── */
  function previewAt(clientX) {
    const rect = scrub.getBoundingClientRect();
    const u = G.clamp((clientX - rect.left) / Math.max(1, rect.width));
    return { time: u * total, u };
  }
  scrub.addEventListener("pointermove", (e) => {
    const p = previewAt(e.clientX);
    scrubTip.textContent = G.fmtTime(p.time);
    scrubTip.style.left = `${p.u * 100}%`;
  });
  scrub.addEventListener("pointerdown", () => {
    state.dragging = true;
    scrub.classList.add("is-dragging");
  });
  const stopDrag = () => {
    state.dragging = false;
    scrub.classList.remove("is-dragging");
  };
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  scrub.addEventListener("pointerleave", () => {
    if (!state.dragging) scrubTip.style.opacity = "";
  });
  seek.addEventListener("input", () => {
    const T = parseFloat(seek.value) || 0;
    state.started = true;
    state.ended = false;
    state.time = T;
    syncClass();
    updateControls();
    updateStory(T);
    state.needsRender = true;
  });
  seek.addEventListener("change", () => {
    const T = parseFloat(seek.value) || 0;
    if (state.playing && T >= total - 0.01) pause();
    if (T >= total - 0.001) {
      state.ended = true;
      pause();
    }
  });

  /* ── fullskjerm ───────────────────────────────────────────── */
  function toggleFullscreen() {
    const el = frame;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }
  fullBtn.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    const isFs = !!document.fullscreenElement;
    document.documentElement.classList.toggle("is-fullscreen", isFs);
    fullBtn.setAttribute("aria-label", isFs ? "Avslutt fullskjerm" : "Fullskjerm");
    fullBtn.title = isFs ? "Avslutt fullskjerm (F)" : "Fullskjerm (F)";
    resize();
  });

  /* ── lerret og skalering ──────────────────────────────────── */
  let resizeQueued = false;
  function resize() {
    resizeQueued = false;
    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const uiScale = rect.width / W;
    frame.style.setProperty("--ui-scale", String(uiScale));
    const dpr = window.devicePixelRatio || 1;
    const needed = (rect.width * dpr) / W;
    const scale = G.clamp(needed, 1, 2);
    state.renderScale = scale;
    const bw = Math.max(1, Math.round(W * scale));
    const bh = Math.max(1, Math.round(H * scale));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
      off.width = bw;
      off.height = bh;
    }
    state.needsRender = true;
  }
  function queueResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(resize);
  }
  window.addEventListener("resize", queueResize);
  if (window.ResizeObserver) {
    new ResizeObserver(queueResize).observe(frame);
  }

  function setupCtx(c, scale) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.lineJoin = "round";
    c.lineCap = "round";
  }

  /* ── selve tegningen ──────────────────────────────────────── */
  function renderAt(T) {
    const scale = state.renderScale;
    const w = canvas.width / scale;
    const h = canvas.height / scale;

    setupCtx(ctx, scale);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    ctx.scale(w / W, h / H);
    ctx.restore();

    // Hver kapitteltegning forutsetter at lerretet er i 1920 × 1080-rommet.
    const drawChapter = (c, idx, local) => {
      c.save();
      const ch = chapters[idx];
      c.globalAlpha = 1;
      ch.render(c, local);
      c.restore();
      c.setTransform(scale, 0, 0, scale, 0, 0);
    };

    const idx = chapterAt(T);
    let local = localTime(T, idx);
    const ch = chapters[idx];

    // Overgangen: det forrige kapittels siste bilde tone inn over det nye,
    // med et bittelite dytt inn mot midten. Det gjør kapitlene til én film.
    let prevLocal = -1;
    if (idx > 0 && local < XFADE) {
      prevLocal = local;
    }

    // Tegn gjeldende kapittel på hovedlerretet. Ved overgang tegnes det
    // forrige kapitlets sluttbilde på et eget lerret og legges oppå.
    if (prevLocal < 0) {
      drawChapter(ctx, idx, local);
    } else {
      drawChapter(ctx, idx, local);
      const p = G.easeInOutSine(Math.min(1, local / XFADE));
      setupCtx(offCtx, scale);
      drawChapter(offCtx, idx - 1, chapters[idx - 1].duration);
      const zoom = 1 + 0.055 * p;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalAlpha = 1 - p;
      ctx.translate(W / 2, H / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(off, 0, 0, canvas.width, canvas.height, 0, 0, W, H);
      ctx.restore();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }

    updateStory(T);
    updateControls();
    if (G.onFrameDrawn) G.onFrameDrawn(T);
  }

  /* ── tidslinjen ───────────────────────────────────────────── */
  function step(ts) {
    if (!state.lastTs) state.lastTs = ts;
    let dt = (ts - state.lastTs) / 1000;
    state.lastTs = ts;
    if (dt > 0.12) dt = 0.12;
    if (dt < 0) dt = 0;
    if (state.playing) {
      state.time += dt;
      if (state.time >= total) {
        state.time = total;
        state.playing = false;
        state.ended = true;
        syncClass();
      }
      state.needsRender = true;
    }
    if (state.needsRender) {
      state.needsRender = false;
      renderAt(state.time);
    }
    requestAnimationFrame(step);
  }

  /* ── mus: vri på rommet i 3D-kapitlet ─────────────────────── */
  G.camManual = G.camManual || { yaw: 0, pitch: 0 };
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    const idx = chapterAt(state.time);
    if (chapters[idx].id !== "space") return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: G.camManual.yaw,
      pitch: G.camManual.pitch,
    };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    G.camManual.yaw = G.clamp(drag.yaw + dx * 0.0045, -0.95, 0.95);
    G.camManual.pitch = G.clamp(drag.pitch + dy * 0.0032, -0.24, 0.34);
    state.needsRender = true;
  });
  const endDrag = (e) => {
    if (!drag) return;
    if (e && e.pointerId !== undefined && e.pointerId !== drag.id) return;
    drag = null;
    const idx = chapterAt(state.time);
    canvas.style.cursor = chapters[idx].id === "space" ? "grab" : "default";
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("dblclick", () => {
    const idx = chapterAt(state.time);
    if (chapters[idx].id !== "space") return;
    G.camManual.yaw = 0;
    G.camManual.pitch = 0;
    state.needsRender = true;
  });

  // Valgfrie parametere for å åpne filmen på et bestemt sted:
  //   ?t=73       – start på 73 sekunder, pause der
  //   ?kapittel=ekko – start ved et kapittel
  //   ?autoplay=1 – spill av automatisk
  const params = new URLSearchParams(window.location.search);
  if (params.has("kapittel")) {
    const id = params.get("kapittel");
    const i = chapters.findIndex((c) => c.id === id);
    if (i >= 0) {
      state.time = starts[i];
      state.started = true;
    }
  }
  if (params.has("t")) {
    const t = parseFloat(params.get("t"));
    if (Number.isFinite(t)) {
      state.time = G.clamp(t, 0, total);
      state.started = state.time > 0.02;
    }
  }

  resize();
  state.chapter = chapterAt(state.time);
  updateControls();
  updateStory(state.time);
  syncClass();
  setupCtx(ctx, state.renderScale);
  canvas.style.cursor = chapters[state.chapter].id === "space" ? "grab" : "default";
  renderAt(state.time);

  if (params.get("autoplay") === "1") {
    play();
  }
  requestAnimationFrame(step);

  // Et lite, ærlig API for den som vil styre filmen fra konsollen.
  window.gpsPlayer = {
    get state() {
      return { ...state };
    },
    get total() {
      return total;
    },
    chapters,
    starts,
    seek: seekTo,
    play,
    pause,
    toggle,
    next: () => {
      const idx = chapterAt(state.time);
      if (idx < chapters.length - 1) seekTo(starts[idx + 1]);
    },
    prev: () => {
      const idx = chapterAt(state.time);
      seekTo(starts[Math.max(0, idx - 1)]);
    },
  };
  G.player = window.gpsPlayer;
})();
