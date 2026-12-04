// ══ Wortmarke im Fuß: Echo (ALTERNATIVE, nicht eingebunden) ═══════════════
// Austausch: diese Datei als neu/wortmarke.js kopieren (die aktive Blaupause vorher sichern), dann neu bauen.
// Parallele Linien mit weichen Ecken und geschlossenem O; in Ruhe still, am Zeiger golden, Klick = Welle.
(function(){
  'use strict';
  const host = document.querySelector('.f-mark'); if(!host) return;
  const TAU = Math.PI * 2, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function arc(cx, cy, rx, ry, a0, a1, n){ n = n || 20; const p = []; for(let i = 0; i <= n; i++){ const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return p; }
  const glatt = (a, b, k) => a + (b - a) * k;
  
  // Strichschrift (für Echo), Rundungen feiner aufgelöst
  const GL = {
    P:{w:.8, s:[[[0,1],[0,0],[.55,0]].concat(arc(.55,.275,.25,.275,-90,90,24).slice(1)).concat([[0,.55]])]},
    A:{w:.8, s:[[[0,1],[.4,0],[.8,1]], [[.14,.66],[.66,.66]]]},
    N:{w:.75, s:[[[0,1],[0,0],[.75,1],[.75,0]]]},
    H:{w:.7, s:[[[0,0],[0,1]], [[.7,0],[.7,1]], [[0,.5],[.7,.5]]]},
    Y:{w:.8, s:[[[0,0],[.4,.5],[.8,0]], [[.4,.5],[.4,1]]]},
    S:{w:.72, s:[arc(.36,.25,.32,.25,-20,-270,30).concat(arc(.36,.75,.32,.25,-90,160,30).slice(1))]},
    I:{w:0, s:[[[0,0],[0,1]]]},
    O:{w:.8, s:[arc(.4,.5,.4,.5,0,360,72)]}
  };
  // Blockschrift
  const GB = {
    P:{w:.8,  p:[[[0,0],[.66,0],[.8,.14],[.8,.46],[.66,.6],[.28,.6],[.28,1],[0,1]], [[.28,.2],[.52,.2],[.52,.4],[.28,.4]]]},
    A:{w:.9,  p:[[[0,1],[.3,0],[.6,0],[.9,1],[.62,1],[.554,.78],[.346,.78],[.28,1]], [[.406,.58],[.494,.58],[.45,.433]]]},
    N:{w:.85, p:[[[0,0],[.25,0],[.6,.55],[.6,0],[.85,0],[.85,1],[.6,1],[.25,.45],[.25,1],[0,1]]]},
    H:{w:.85, p:[[[0,0],[.26,0],[.26,.38],[.59,.38],[.59,0],[.85,0],[.85,1],[.59,1],[.59,.62],[.26,.62],[.26,1],[0,1]]]},
    Y:{w:.9,  p:[[[0,0],[.28,0],[.45,.34],[.62,0],[.9,0],[.6,.55],[.6,1],[.3,1],[.3,.55]]]},
    S:{w:.8,  p:[[[.14,0],[.8,0],[.8,.22],[.3,.22],[.3,.36],[.66,.36],[.8,.5],[.8,.86],[.66,1],[0,1],[0,.78],[.5,.78],[.5,.64],[.14,.64],[0,.5],[0,.14]]]},
    I:{w:.26, p:[[[0,0],[.26,0],[.26,1],[0,1]]]},
    O:{w:.85, p:[[[.16,0],[.69,0],[.85,.16],[.85,.84],[.69,1],[.16,1],[0,.84],[0,.16]], [[.3,.22],[.55,.22],[.55,.78],[.3,.78]]]}
  };
  function setze(tab, gap, sp, W, H, hoehe){
    let x = 0; const it = [];
    for(const ch of 'PAN PHYSIO'){ if(ch === ' '){ x += sp; continue; } it.push({g:tab[ch], x:x, ch:ch}); x += tab[ch].w + gap; }
    const total = x - gap, s = Math.min(W * .92 / total, H * hoehe);
    return {it:it, total:total, s:s, ox:(W - total * s) / 2, oy:(H - s) / 2};
  }
  function layoutStrich(W, H){ const L = setze(GL, .28, .42, W, H, .6); L.polys = []; L.it.forEach(i => i.g.s.forEach(p => L.polys.push(p.map(q => [L.ox + (i.x + q[0]) * L.s, L.oy + q[1] * L.s])))); return L; }
  function layoutBlock(W, H){
    const L = setze(GB, .2, .5, W, H, .5); L.oy += L.s * .05; L.polys = []; L.worte = [[Infinity, -Infinity], [Infinity, -Infinity]]; L.achsen = [];
    L.it.forEach((i, n) => { const w = n < 3 ? 0 : 1; L.worte[w][0] = Math.min(L.worte[w][0], L.ox + i.x * L.s); L.worte[w][1] = Math.max(L.worte[w][1], L.ox + (i.x + i.g.w) * L.s); L.achsen.push(L.ox + (i.x + i.g.w / 2) * L.s);
      i.g.p.forEach((p, k) => L.polys.push({pts:p.map(q => [L.ox + (i.x + q[0]) * L.s, L.oy + q[1] * L.s]), loch:k > 0})); });
    return L;
  }
  // Ecken abrunden (nur spitze); Bögen bleiben unberührt
  function rund(p, r){
    if(p.length < 3) return p; const out = [p[0]];
    for(let i = 1; i < p.length - 1; i++){
      const a = p[i-1], b = p[i], c = p[i+1], v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]);
      if(!l1 || !l2 || (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2) < -.85){ out.push(b); continue; }
      const rr = Math.min(r, l1 * .45, l2 * .45), p1 = [b[0] + v1[0] / l1 * rr, b[1] + v1[1] / l1 * rr], p2 = [b[0] + v2[0] / l2 * rr, b[1] + v2[1] / l2 * rr];
      for(let k = 0; k <= 6; k++){ const t = k / 6, u = 1 - t; out.push([u * u * p1[0] + 2 * u * t * b[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * b[1] + t * t * p2[1]]); }
    }
    out.push(p[p.length - 1]); return out;
  }
  // Linienzug verdichten, Normalen mit begrenzter Gehrung
  function dicht(poly, step){
    const n = poly.length, sn = [];
    for(let i = 1; i < n; i++){ const dx = poly[i][0] - poly[i-1][0], dy = poly[i][1] - poly[i-1][1], l = Math.hypot(dx, dy) || 1; sn.push([-dy / l, dx / l]); }
    const geschl = Math.hypot(poly[0][0] - poly[n-1][0], poly[0][1] - poly[n-1][1]) < 1e-3;
    const avg = (a, b) => { const mx = a[0] + b[0], my = a[1] + b[1], l = Math.hypot(mx, my) || 1, k = Math.min(1.25, 1 / Math.sqrt(Math.max(.2, (1 + a[0] * b[0] + a[1] * b[1]) / 2))); return [mx / l * k, my / l * k]; };
    const vn = i => i === 0 ? (geschl ? avg(sn[n-2], sn[0]) : sn[0]) : i === n - 1 ? (geschl ? avg(sn[n-2], sn[0]) : sn[n-2]) : avg(sn[i-1], sn[i]);
    const out = []; let u = 0;
    for(let i = 0; i < n - 1; i++){
      const a = poly[i], b = poly[i+1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(len / step)), na = vn(i), nb = vn(i + 1);
      for(let j = 0; j < m; j++){ const t = j / m; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, na[0] + (nb[0] - na[0]) * t, na[1] + (nb[1] - na[1]) * t, u + len * t]); }
      u += len;
    }
    const e = vn(n - 1); out.push([poly[n-1][0], poly[n-1][1], e[0], e[1], u]); out.geschl = geschl; out.laenge = u; return out;
  }
  const BG = '#16181D';
  // ══ D · Echo ══════════════════════════════════════════════
  const IMPL = (() => {
    let L, S = [], act = 0, ph = 0, tt = 0, wellen = [];
    return {
      bau(o){ L = layoutStrich(o.W, o.H); S = L.polys.map(p => dicht(rund(p, L.s * .07), 4)); act = 0; wellen = []; },
      klick(o){ wellen.push({x:o.m.x, y:o.m.y, t0:tt}); o.anim = true; },
      draw(o, dt){
        const c = o.ctx, m = o.m, K = 15, gp = L.s * .0145, ziel = m.on ? 1 : 0;
        act = glatt(act, ziel, 1 - Math.exp(-dt * (m.on ? 9 : 2.4))); if(Math.abs(act - ziel) < .004) act = ziel;
        tt += dt; ph += dt * (.4 + act * 1.1); wellen = wellen.filter(w => tt - w.t0 < 3.6);
        c.clearRect(0, 0, o.W, o.H); c.lineWidth = 1; c.lineJoin = 'round'; c.lineCap = 'round';
        const ruhig = act === 0 && !wellen.length;
        for(let k = 0; k < K; k++){
          const mid = Math.abs(k - (K - 1) / 2) / ((K - 1) / 2), off = (k - (K - 1) / 2) * gp, v = 1 - mid, a = (.28 + .64 * v).toFixed(2);
          const base = 'rgba(' + (115 + v * 110 | 0) + ',' + (182 + v * 48 | 0) + ',' + (168 + v * 56 | 0) + ',' + a + ')';
          if(m.on){ const g = c.createRadialGradient(m.x, m.y, 0, m.x, m.y, 150); g.addColorStop(0, 'rgba(240,214,140,' + (.4 + .55 * v).toFixed(2) + ')'); g.addColorStop(1, base); c.strokeStyle = g; } else c.strokeStyle = base;
          c.beginPath();
          S.forEach(pts => { const cyc = Math.max(1, Math.round(pts.laenge * .05 / TAU)), perio = pts.geschl;
            pts.forEach((q, i) => {
              let w = 0;
              if(!ruhig){
                const phase = (perio ? TAU * cyc * q[4] / pts.laenge : q[4] * .05) + k * .55;
                if(act > 0){ const d = Math.hypot(q[0] - m.x, q[1] - m.y), e = Math.pow(Math.max(0, 1 - d / 150), 2); w += Math.sin(ph * 2 + phase) * 8 * e * act; }
                wellen.forEach(wl => { const age = tt - wl.t0, d = Math.hypot(q[0] - wl.x, q[1] - wl.y), r = age * 230, e = Math.exp(-Math.pow((d - r) / 46, 2)) * Math.exp(-age * .95); w += Math.sin(phase * .6 + d * .09 - age * 5) * 9 * e; });
              }
              const x = q[0] + q[2] * (off + w), y = q[1] + q[3] * (off + w); i ? c.lineTo(x, y) : c.moveTo(x, y);
            });
            if(perio) c.closePath();
          });
          c.stroke();
        }
        return act !== ziel || act > 0 || wellen.length > 0;
      }
    };
  })();

  // ── Einbau in den Fuß ──
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  host.setAttribute('role', 'img'); host.setAttribute('aria-label', 'PAN Physio'); host.removeAttribute('aria-hidden');
  host.appendChild(cv); host.classList.add('hat-cv');
  const o = {cv:cv, ctx:cv.getContext('2d'), m:{x:-999, y:-999, on:false}, vis:false, dirty:true, anim:false, t:0, impl:IMPL};
  let last = performance.now(), raf = 0;
  const weck = () => { if(!raf && o.vis) raf = requestAnimationFrame(lauf); };
  const pos = e => { const r = cv.getBoundingClientRect(); o.m.x = e.clientX - r.left; o.m.y = e.clientY - r.top; o.m.on = true; o.dirty = true; weck(); };
  const aus = () => { o.m.on = false; o.dirty = true; weck(); };
  cv.addEventListener('pointermove', pos);
  cv.addEventListener('pointerdown', e => { pos(e); if(IMPL.klick) IMPL.klick(o); weck(); });
  cv.addEventListener('pointerleave', aus); cv.addEventListener('pointercancel', aus);
  cv.addEventListener('pointerup', e => { if(e.pointerType !== 'mouse') aus(); });
  function groesse(){
    const W = host.clientWidth; if(!W) return;
    const H = Math.max(190, Math.min(320, W * .23 + 84)), dpr = Math.min(window.devicePixelRatio || 1, 2);
    o.W = W; o.H = H; o.dpr = dpr; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
    o.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); IMPL.bau(o); o.dirty = true; weck();
  }
  function lauf(now){
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now;
    if(!o.vis || !o.W) return;
    if(o.dirty || o.anim){ o.dirty = false; o.anim = !!IMPL.draw(o, dt); }
    if(o.dirty || o.anim) raf = requestAnimationFrame(lauf);
  }
  new IntersectionObserver(es => { o.vis = es[0].isIntersecting; if(o.vis){ last = performance.now(); o.dirty = true; if(IMPL.sichtbar) IMPL.sichtbar(o); weck(); } }).observe(cv);
  groesse(); window.addEventListener('resize', () => { clearTimeout(window.__wmRz); window.__wmRz = setTimeout(groesse, 200); });
})();
