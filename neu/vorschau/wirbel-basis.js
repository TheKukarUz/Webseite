// Gemeinsame Grundlage für die Vorschau-Varianten des Startbereich-Effekts.
// Jede Variante liefert draw(ctx, S, t, dt) und optional resize(S) / click(S, x, y).
window.PANWirbel = {
  init: function(opts){
    const cv = document.querySelector('.ribbon'); if(!cv || !cv.getContext) return;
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
