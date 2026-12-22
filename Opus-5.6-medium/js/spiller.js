(() => {
  const $ = id => document.getElementById(id), ark = $("ark"), q = new URLSearchParams(location.hash.slice(1));
  g = ark.getContext("2d");
  let T = +(q.get("t") || 0), spiller = false, sist = 0, tempo = 1, k = 1, ox = 0, oy = 0, dpr = 1, rørt = 0, skitten = true;

  const rep = REPLIKKER.map(r => {
    const e = document.createElement("div"); e.className = "replikk";
    e.innerHTML = `<h2>${r.h}</h2>` + r.p.map(s => s[0] === "=" ? `<p class="formel">${s.slice(1)}</p>` : `<p>${s}</p>`).join("");
    $("fortelling").append(e); return e;
  });
  const segs = KAP.map((c, i) => {
    const e = document.createElement("i"); e.style.flex = c.d; e.title = c.navn; $("linje").append(e);
    const b = document.createElement("button"); b.textContent = c.navn; b.onclick = () => { til(c.t0 + .01); meny(false); }; $("meny").append(b);
    return [e, b];
  });
  $("linje").setAttribute("aria-valuemax", VARIGHET);

  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const kap = () => { let i = KAP.length - 1; while (i && T < KAP[i].t0) i--; return i; };
  const til = t => { T = cl(t, 0, VARIGHET); skitten = true; };
  const meny = v => { $("meny").hidden = !v; $("kapittel").setAttribute("aria-expanded", v); };
  function spill(v) {
    if (v && T >= VARIGHET - .05) T = 0;
    spiller = v; sist = performance.now(); skitten = true;
    $("spillikon").setAttribute("d", v ? "M8 5v14M16 5v14" : "M7 4.5 19 12 7 19.5Z"); $("spill").setAttribute("aria-label", v ? "Pause" : "Spill av");
  }

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); ark.width = innerWidth * dpr; ark.height = innerHeight * dpr;
    k = Math.min(innerWidth / 1920, innerHeight / 1080); ox = (innerWidth - 1920 * k) / 2; oy = (innerHeight - 1080 * k) / 2;
    $("scene").style.transform = `translate(${ox}px,${oy}px) scale(${k})`; $("slor").style.setProperty("--k", k + "px"); Kuler.resize(k, ox, oy); skitten = true;
  }
  let sisteKap = -1;
  function bilde() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ark.width, ark.height);
    g.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); g.lineCap = g.lineJoin = "round";
    tegn(T); grain();
    rep.forEach((e, i) => {
      const r = REPLIKKER[i], a = win(T, r.a, r.a + 1.3, r.b - 1, r.b), on = a > 0;
      if (on || e.dataset.on) { e.style.opacity = a; e.style.visibility = on ? "visible" : "hidden"; e.style.transform = `translateX(${(1 - a) * (T < r.a + 1.5 ? 50 : 24)}px)`; on ? e.dataset.on = 1 : delete e.dataset.on; }
    });
    $("slor").style.opacity = ss(S0.en - 1, S0.en + 2, T);
    const ti = $("tittel"), a = win(T, 1, 2.6, 8.6, 10.2); ti.style.opacity = a; ti.style.transform = `translateY(${(1 - ss(1, 3, T)) * 20 - ss(8.6, 10.2, T) * 30}px)`;
    ti.querySelector("path").style.strokeDashoffset = 1 - ss(2.6, 5, T);
    const i = kap();
    segs.forEach(([e], j) => e.style.setProperty("--p", cl((T - KAP[j].t0) / KAP[j].d) * 100 + "%"));
    if (i !== sisteKap) { sisteKap = i; $("kapittel").textContent = KAP[i].navn; segs.forEach(([, b], j) => b.setAttribute("aria-current", j === i)); }
    $("tid").textContent = `${mmss(T)} / ${mmss(VARIGHET)}`; $("linje").setAttribute("aria-valuenow", Math.round(T)); $("linje").setAttribute("aria-valuetext", `${KAP[i].navn}, ${mmss(T)}`);
  }
  function loop(n) {
    if (spiller) { T += Math.min(.1, (n - sist) / 1000) * tempo; if (T >= VARIGHET) { T = VARIGHET; spill(false); } skitten = true; }
    sist = n; $("spiller").classList.toggle("hvile", spiller && n - rørt > 3000 && $("meny").hidden && !$("spiller").matches(":hover,:focus-within:has(:focus-visible)"));
    if (skitten) { skitten = false; bilde(); }
    requestAnimationFrame(loop);
  }

  const hopp = d => { const i = kap(); til(d > 0 ? (KAP[i + 1] || { t0: VARIGHET }).t0 + .01 : (T - KAP[i].t0 > 3 || !i ? KAP[i] : KAP[i - 1]).t0 + .01); };
  $("spill").onclick = () => spill(!spiller); $("forrige").onclick = () => hopp(-1); $("neste").onclick = () => hopp(1);
  $("kapittel").onclick = () => meny($("meny").hidden);
  $("tempo").onclick = () => { tempo = { 1: 1.5, 1.5: 2, 2: .75, .75: 1 }[tempo]; $("tempo").textContent = String(tempo).replace(".", ",") + "×"; };
  $("full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  const L = $("linje"); let drar = false;
  const fra = e => { const x = e.clientX; for (let i = 0; i < segs.length; i++) { const r = segs[i][0].getBoundingClientRect(); if (x <= r.right + 2 || i === segs.length - 1) return til(KAP[i].t0 + cl((x - r.left) / r.width) * KAP[i].d); } };
  L.onpointerdown = e => { drar = true; L.setPointerCapture(e.pointerId); fra(e); }; L.onpointermove = e => drar && fra(e); L.onpointerup = L.onpointercancel = () => drar = false;
  addEventListener("pointermove", () => rørt = performance.now());
  addEventListener("pointerdown", e => { rørt = performance.now(); if (!e.target.closest("#spiller")) { if (!$("meny").hidden) meny(false); else if (e.target === ark) spill(!spiller); } });
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; rørt = performance.now();
    if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); spill(!spiller); }
    else if (e.key === "ArrowRight") til(T + 5); else if (e.key === "ArrowLeft") til(T - 5);
    else if (e.key === "PageDown") hopp(1); else if (e.key === "PageUp") hopp(-1); else if (e.key === "f") $("full").click(); else if (e.key === "Escape") meny(false);
  });
  addEventListener("resize", resize);
  window.film = { til: t => { spill(false); til(t); skitten = false; bilde(); }, spill };

  resize(); document.fonts.load(`600 36px Caveat`).finally(() => {
    skitten = true; requestAnimationFrame(loop);
    if (!q.has("t") && !matchMedia("(prefers-reduced-motion: reduce)").matches) spill(true);
  });
})();
