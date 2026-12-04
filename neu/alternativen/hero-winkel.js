// ══ Startbereich-Animation: Winkelfächer (Alternative, nicht eingebunden) ══════════════════════════
// Punkte auf Kreisbögen um einen Drehpunkt wie ein Winkelmesser; ein Zeiger folgt der Maus, Klick = Welle.
// Die frühere Animation (Partikelband) steckt weiter in site.js und wird mit  window.PAN_HERO='band'  wieder aktiv
// (siehe neu/alternativen/LIESMICH-Startbereich.md). Auf Unterseiten läuft weiterhin das Partikelband im Seitenkopf.
if(window.PAN_HERO !== 'band' && document.querySelector('#hero .ribbon')){
// Gemeinsame Grundlage für die Vorschau-Varianten des Startbereich-Effekts.
// Jede Variante liefert draw(ctx, S, t, dt) und optional resize(S) / click(S, x, y).
window.PANWirbel = {
  init: function(opts){
    const cv = document.querySelector('#hero .ribbon'); if(!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d'); if(!ctx) return;
    const host = cv.parentNode, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = {W:1, H:1, dpr:1, mobile:false, reduce:reduce, m:{x:-9999, y:-9999, on:false, vx:0, vy:0}};
    let raf = 0, inView = true, last = performance.now(), t = 0, px = 0, py = 0, pt = 0;
    function size(){
      const r = cv.getBoundingClientRect(); S.dpr = Math.min(window.devicePixelRatio || 1, 2);
      S.W = Math.max(1, r.width | 0); S.H = Math.max(1, r.height | 0); S.mobile = window.innerWidth < 700;
      cv.width = S.W * S.dpr; cv.height = S.H * S.dpr; ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      if(opts.resize) opts.resize(S);
      if(reduce) still();
    }
    function still(){ ctx.clearRect(0, 0, S.W, S.H); opts.draw(ctx, S, 4, 0); }
    function frame(now){
      raf = 0; if(document.hidden || !inView) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      S.m.vx *= Math.exp(-dt * 6); S.m.vy *= Math.exp(-dt * 6);
      ctx.clearRect(0, 0, S.W, S.H); opts.draw(ctx, S, t, dt);
      raf = requestAnimationFrame(frame);
    }
    function start(){ if(reduce || raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
    size(); if(!reduce) start();
    if(window.ResizeObserver) new ResizeObserver(size).observe(host); else window.addEventListener('resize', size);
    if(window.IntersectionObserver) new IntersectionObserver(es => { inView = es[0].isIntersecting; if(inView) start(); }).observe(host);
    document.addEventListener('visibilitychange', () => { if(!document.hidden) start(); });
    host.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
      if(S.m.on && now > pt){ const k = 1000 / Math.max(8, now - pt); S.m.vx = Math.max(-1600, Math.min(1600, (x - px) * k)); S.m.vy = Math.max(-1600, Math.min(1600, (y - py) * k)); }
      px = x; py = y; pt = now; S.m.x = x; S.m.y = y; S.m.on = true;
    }, {passive:true});
    host.addEventListener('pointerleave', () => { S.m.on = false; });
    host.addEventListener('pointerdown', e => {
      if(!opts.click || e.target.closest('a,button,input,select,textarea,label')) return;
      const r = cv.getBoundingClientRect(); opts.click(S, e.clientX - r.left, e.clientY - r.top, t);
    });
  }
};

// Variante C: Winkelfächer. Punkte auf Kreisbögen um einen Drehpunkt; ein Zeiger folgt der Maus, die Punkte schwellen mit.
(function(){
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  let dots = [], G = {px:0, py:0, R:100, r0:30, K:10}, arm = 90 * DEG, ghost = 90 * DEG, ripples = [];
  function build(S){
    if(S.mobile){ G.px = S.W * 0.52; G.py = S.H * 0.97; G.R = Math.min(S.W * 0.40, S.H * 0.40); G.K = 8; }
    else { G.px = S.W * 0.68; G.py = S.H * 0.90; G.R = Math.min(S.W * 0.26, S.H * 0.70); G.K = 15; }
    G.r0 = G.R * 0.30; dots = [];
    const sp = S.mobile ? 10 : 12, a0 = 15 * DEG, a1 = 165 * DEG;
    for(let k = 0; k < G.K; k++){
      const r = G.r0 + k * (G.R - G.r0) / (G.K - 1), n = Math.max(8, Math.floor(r * (a1 - a0) / sp));
      for(let i = 0; i <= n; i++) dots.push({k:k, r:r, a:a0 + i * (a1 - a0) / n});
    }
  }
  function draw(ctx, S, t, dt){
    const m = S.m, a0 = 15 * DEG, a1 = 165 * DEG;
    let target;
    if(S.reduce) target = 64 * DEG;
    else if(m.on) target = Math.max(a0, Math.min(a1, Math.atan2(G.py - m.y, m.x - G.px)));
    else target = (90 + 38 * Math.sin(t * 0.35)) * DEG;
    if(dt > 0){ arm += (target - arm) * (1 - Math.exp(-dt * 6)); ghost += (arm - ghost) * (1 - Math.exp(-dt * 1.6)); } else { arm = ghost = target; }
    ripples = ripples.filter(r => t - r < 1.6);
    for(let i = 0; i < dots.length; i++){
      const d = dots[i], da = d.a - arm, dg = d.a - ghost;
      const g1 = Math.exp(-(da / 0.16) * (da / 0.16)), g2 = Math.exp(-(dg / 0.30) * (dg / 0.30)) * 0.5;
      let w = 0; for(let q = 0; q < ripples.length; q++){ const age = t - ripples[q], rp = age * G.R * 1.2, z = (d.r - rp) / (G.R * 0.07); w += Math.exp(-z * z) * (1 - age / 1.6); }
      const g = Math.min(1, g1 + g2 + w * 0.9);
      const rr = d.r + g1 * G.R * 0.05 * (0.4 + d.k / G.K) + w * 5 + Math.sin(t * 0.8 + d.k * 0.5 + d.a * 3) * 0.8;
      const x = G.px + Math.cos(d.a) * rr, y = G.py - Math.sin(d.a) * rr;
      ctx.fillStyle = 'rgba(' + (24 + g * 40 | 0) + ',' + (88 + g * 85 | 0) + ',' + (84 + g * 55 | 0) + ',' + (0.20 + 0.72 * g).toFixed(3) + ')';
      const s = 1.1 + g * 2.3; ctx.beginPath(); ctx.arc(x, y, s / 2 + 0.3, 0, TAU); ctx.fill();
    }
    // Skala außen: Striche alle 5°, lange alle 15°, Zahlen alle 30°
    ctx.strokeStyle = 'rgba(30,95,91,0.45)'; ctx.fillStyle = 'rgba(30,95,91,0.62)'; ctx.lineWidth = 1;
    ctx.font = '500 11px "DM Sans",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for(let deg = 0; deg <= 180; deg += 5){
      const a = deg * DEG, long = deg % 15 === 0, r1 = G.R * 1.07, r2 = G.R * (long ? 1.13 : 1.10);
      ctx.beginPath(); ctx.moveTo(G.px + Math.cos(a) * r1, G.py - Math.sin(a) * r1); ctx.lineTo(G.px + Math.cos(a) * r2, G.py - Math.sin(a) * r2); ctx.stroke();
      if(deg % 30 === 0 && !S.mobile){ const r3 = G.R * 1.21; ctx.fillText(deg + '°', G.px + Math.cos(a) * r3, G.py - Math.sin(a) * r3); }
    }
    ctx.strokeStyle = 'rgba(24,88,84,0.55)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(G.px, G.py); ctx.lineTo(G.px + Math.cos(arm) * G.R * 1.08, G.py - Math.sin(arm) * G.R * 1.08); ctx.stroke();
    ctx.fillStyle = 'rgba(24,88,84,0.85)'; ctx.beginPath(); ctx.arc(G.px, G.py, 3.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(22,24,29,0.82)'; ctx.font = '500 ' + (S.mobile ? 14 : 19) + 'px "DM Sans",system-ui,sans-serif';
    const deg = Math.round(arm / DEG); ctx.fillText(String(deg).padStart(3, '0') + '°', G.px, G.py - G.r0 * 0.52);
  }
  function click(S, x, y, t){ ripples.push(t); }
  PANWirbel.init({draw:draw, resize:build, click:click});
})();

}
