// ══ Startbereich-Animation: Tinte (aktiv) ═════════════════════════════════
// Tintenpartikel, die der Zeiger verwirbelt; sie verteilen sich danach wieder gleichmäßig.
// Frühere Varianten: Winkelfächer (neu/alternativen/hero-winkel.js) und Partikelband (site.js, Schalter window.PAN_HERO='band').
// Siehe neu/alternativen/LIESMICH-Startbereich.md.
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

// Variante B (überarbeitet): Tinte aus tausenden scharfen Punkten, breit gestreut, vom Zeiger verwirbelt.
(function(){
  const TAU = Math.PI * 2, TINTS = ['24,88,84', '60,150,126', '30,78,100'], ALPHA = [0.42, 0.64, 0.84, 1], COLS = 256;
  let slow = 0, slowN = 0, B = [], bandT = new Float32Array(COLS), sprT = new Float32Array(COLS);
  function gauss(){ return Math.random() + Math.random() + Math.random() - 1.5; }
  function tables(S, t){
    for(let i = 0; i < COLS; i++){
      const u = i / (COLS - 1);
      bandT[i] = S.H * (0.58 + 0.10 * Math.sin(TAU * (1.1 * u - 0.04 * t)) + 0.05 * Math.sin(TAU * (2.3 * u + 0.06 * t) + 1.3));
      sprT[i] = S.H * (0.115 + 0.06 * Math.sin(TAU * (0.9 * u + 0.05 * t) + 0.6) + 0.025 * Math.sin(TAU * (2.7 * u - 0.07 * t)));
    }
  }
  function col(x, S){ const i = (x / S.W * (COLS - 1)) | 0; return i < 0 ? 0 : i > COLS - 1 ? COLS - 1 : i; }
  function place(p, S){ const c = col(p.hx, S); p.x = p.hx; p.y = bandT[c] + p.g * sprT[c]; p.vx = 0; p.vy = 0; }
  function build(S){
    const n = S.mobile ? 12000 : 36000; B = []; tables(S, 0); slow = 0; slowN = 0;
    for(let c = 0; c < 3; c++){ B[c] = []; for(let a = 0; a < 4; a++) B[c][a] = []; }
    for(let i = 0; i < n; i++){
      const r = Math.random(), c = r < 0.46 ? 0 : r < 0.82 ? 1 : 2, ra = Math.random(), a = ra < 0.35 ? 0 : ra < 0.65 ? 1 : ra < 0.88 ? 2 : 3;
      const p = {g:gauss() * (Math.random() < 0.3 ? 2.3 : 1), sz:(0.9 + Math.random() * 1.2) * (S.mobile ? 1.1 : 1), vx:0, vy:0, x:0, y:0, hx:S.W * (-0.04 + 1.10 * Math.random()), sp:10 + Math.random() * 12};
      place(p, S); B[c][a].push(p);
    }
  }
  function draw(ctx, S, t, dt){
    const m = S.m, R = 180, step = Math.min(dt, 0.05); tables(S, t);
    // Schutz für schwächere Geräte: läuft es dauerhaft zu langsam, werden bis zu zweimal 40 % der Punkte entfernt
    if(dt > 0 && slowN < 2){ slow = slow * 0.95 + dt * 0.05; if(t > 3 && slow > 0.022){ for(let c = 0; c < 3; c++) for(let a = 0; a < 4; a++){ const arr = B[c][a]; arr.length = Math.floor(arr.length * 0.6); } slowN++; slow = 0.016; } }
    for(let c = 0; c < 3; c++){
      ctx.fillStyle = 'rgb(' + TINTS[c] + ')';
      for(let a = 0; a < 4; a++){
        ctx.globalAlpha = ALPHA[a]; const arr = B[c][a];
        for(let i = 0; i < arr.length; i++){
          const p = arr[i];
          if(step > 0){
            p.hx += p.sp * step; if(p.hx > S.W * 1.06){ p.hx -= S.W * 1.10; place(p, S); }
            const k = col(p.hx, S), tx = p.hx, ty = bandT[k] + p.g * sprT[k];
            const f = 1.9 * Math.sin(p.x * 0.0021 + t * 0.11 + p.y * 0.0013) + 1.7 * Math.cos(p.y * 0.0027 - t * 0.09 + p.x * 0.0011);
            let ax = (tx - p.x) * 0.2 - p.vx * 0.85 + 5.5 * Math.cos(f), ay = (ty - p.y) * 0.2 - p.vy * 0.85 + 5.5 * Math.sin(f);
            if(m.on){
              const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
              if(d2 < R * R){ const d = Math.sqrt(d2) || 1, q = (1 - d / R) * (1 - d / R); ax += m.vx * q * 1.5 + (-dy / d) * q * 230 + dx / d * q * 80; ay += m.vy * q * 1.5 + (dx / d) * q * 230 + dy / d * q * 80; }
            }
            p.vx += ax * step; p.vy += ay * step; p.x += p.vx * step; p.y += p.vy * step;
          }
          ctx.fillRect(p.x, p.y, p.sz, p.sz);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  function click(S, x, y){
    for(let c = 0; c < 3; c++) for(let a = 0; a < 4; a++){ const arr = B[c][a]; for(let i = 0; i < arr.length; i++){ const p = arr[i], dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; if(d < 300){ const k = 1 - d / 300; p.vx += dx / d * k * 460; p.vy += dy / d * k * 460; } } }
  }
  PANWirbel.init({draw:draw, resize:build, click:click});
})();

}
