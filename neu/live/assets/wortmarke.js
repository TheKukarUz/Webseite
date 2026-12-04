// ══ Wortmarke im Fuß: Blaupause (aktiv) ═══════════════════════════════════
// Blockschrift als Konstruktionsplan: zeichnet sich einmal selbst, danach Ruhe; am Zeiger Maße, Winkel, Schraffur.
// Ohne JavaScript bleibt der Text "PAN Physio" im Fuß stehen. Die Alternative (Echo) liegt in neu/alternativen/.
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
  // ══ C · Blaupause ═════════════════════════════════════════
  const IMPL = (() => {
    let L, stat, ecken, kanten, intro = 0, gestartet = false, umfang = [];
    const bahn = c => { c.beginPath(); L.polys.forEach(q => { q.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }); };
    function hatch(c, o, dichte, alpha){ c.strokeStyle = 'rgba(143,195,181,' + alpha + ')'; c.lineWidth = 1; c.beginPath(); for(let x = -o.H; x < o.W + o.H; x += dichte){ c.moveTo(x, o.H); c.lineTo(x + o.H, 0); } c.stroke(); }
    function zeichneAnnotationen(c, o, a){
      c.globalAlpha = a; const gr = 'rgba(143,195,181,'; c.lineWidth = 1; c.font = '500 11px "DM Sans",sans-serif'; c.textBaseline = 'middle';
      // Hilfslinien: Grundlinie und Oberlinie, Mittelachsen
      c.strokeStyle = gr + '.28)'; c.setLineDash([10, 3, 2, 3]); c.beginPath();
      c.moveTo(8, L.oy); c.lineTo(o.W - 8, L.oy); c.moveTo(8, L.oy + L.s); c.lineTo(o.W - 8, L.oy + L.s);
      L.achsen.forEach(x => { c.moveTo(x, L.oy - 9); c.lineTo(x, L.oy + L.s + 9); }); c.stroke(); c.setLineDash([]);
      // Maßlinien über den Wörtern
      c.strokeStyle = gr + '.65)'; c.textAlign = 'center'; const yd = L.oy - L.s * .22 - 6;
      L.worte.forEach((w, i) => { const mid = (w[0] + w[1]) / 2, txt = (i ? 'PHYSIO · ' : 'PAN · ') + Math.round((w[1] - w[0]) / L.s * 100);
        c.beginPath(); c.moveTo(w[0], yd); c.lineTo(w[1], yd); c.moveTo(w[0], yd - 5); c.lineTo(w[0], yd + 5); c.moveTo(w[1], yd - 5); c.lineTo(w[1], yd + 5);
        c.moveTo(w[0], yd + 5); c.lineTo(w[0] + 8, yd - 1); c.moveTo(w[0], yd + 5); c.lineTo(w[0] + 8, yd + 3); c.stroke(); // kleine Pfeile
        c.fillStyle = '#16181D'; c.fillRect(mid - 42, yd - 8, 84, 16); c.fillStyle = gr + '.95)'; c.fillText(txt, mid, yd); });
      const x0 = L.ox - 20; c.beginPath(); c.moveTo(x0, L.oy); c.lineTo(x0, L.oy + L.s); c.moveTo(x0 - 5, L.oy); c.lineTo(x0 + 5, L.oy); c.moveTo(x0 - 5, L.oy + L.s); c.lineTo(x0 + 5, L.oy + L.s); c.stroke();
      c.save(); c.translate(x0 - 9, L.oy + L.s / 2); c.rotate(-Math.PI / 2); c.fillStyle = gr + '.8)'; c.fillText('100', 0, 0); c.restore();
      // Lineal
      const y1 = L.oy + L.s + 20, xa = L.ox, xb = L.ox + L.total * L.s; c.beginPath(); c.moveTo(xa, y1); c.lineTo(xb, y1);
      for(let i = 0, k = Math.floor((xb - xa) / 10); i <= k; i++){ const x = xa + i * 10; c.moveTo(x, y1); c.lineTo(x, y1 + (i % 5 === 0 ? 7 : 3.5)); } c.stroke();
      // Schriftfeld unten rechts
      c.textAlign = 'right'; c.fillStyle = gr + '.7)'; c.font = '500 9.5px "DM Sans",sans-serif'; c.fillText('PAN PHYSIO · M 1:1 · BLATT 01', o.W - 14, o.H - 12);
      // Passmarken in den Ecken
      c.strokeStyle = gr + '.5)'; [[10, 10], [o.W - 10, 10], [10, o.H - 10], [o.W - 10, o.H - 10]].forEach(q => { c.beginPath(); c.moveTo(q[0] - 5, q[1]); c.lineTo(q[0] + 5, q[1]); c.moveTo(q[0], q[1] - 5); c.lineTo(q[0], q[1] + 5); c.stroke(); });
      c.globalAlpha = 1; c.textAlign = 'left';
    }
    function knoten(c, a){ c.globalAlpha = a; ecken.forEach(e => { c.fillStyle = '#16181D'; c.beginPath(); c.arc(e.x, e.y, 2.5, 0, TAU); c.fill(); c.strokeStyle = '#8FC3B5'; c.lineWidth = 1.2; c.stroke(); }); c.globalAlpha = 1; }
    function fertig(o){
      stat = document.createElement('canvas'); stat.width = o.cv.width; stat.height = o.cv.height; const c = stat.getContext('2d'); c.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
      c.save(); bahn(c); c.clip('evenodd'); hatch(c, o, 7, .2); c.restore();
      bahn(c); c.strokeStyle = 'rgba(143,195,181,.96)'; c.lineWidth = 1.8; c.lineJoin = 'miter'; c.stroke();
      zeichneAnnotationen(c, o, 1); knoten(c, 1);
    }
    return {
      bau(o){
        L = layoutBlock(o.W, o.H); ecken = []; kanten = []; umfang = [];
        L.polys.forEach(q => { const n = q.pts.length; let u = 0; for(let i = 0; i < n; i++){ const a = q.pts[(i + n - 1) % n], b = q.pts[i], d = q.pts[(i + 1) % n], v1 = Math.atan2(a[1] - b[1], a[0] - b[0]), v2 = Math.atan2(d[1] - b[1], d[0] - b[0]); let w = Math.abs(v1 - v2); if(w > Math.PI) w = TAU - w; ecken.push({x:b[0], y:b[1], w:w, v1:v1, v2:v2}); kanten.push({a:b, b:d}); u += Math.hypot(d[0] - b[0], d[1] - b[1]); } umfang.push(u); });
        if(RM || gestartet) intro = 1; fertig(o);
      },
      sichtbar(o){ if(!gestartet){ gestartet = true; if(!RM) intro = 0.0001; else intro = 1; } },
      draw(o, dt){
        const c = o.ctx, m = o.m; c.clearRect(0, 0, o.W, o.H);
        let lauf = false;
        if(intro < 1){
          intro = Math.min(1, intro + dt / 1.8); lauf = true; const e = 1 - Math.pow(1 - intro, 3);
          c.save(); bahn(c); c.clip('evenodd'); hatch(c, o, 7, .2 * Math.max(0, (intro - .5) * 2)); c.restore();
          c.strokeStyle = 'rgba(143,195,181,.96)'; c.lineWidth = 1.8; c.lineJoin = 'miter';
          L.polys.forEach((q, i) => { c.beginPath(); q.pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.setLineDash([umfang[i], umfang[i]]); c.lineDashOffset = umfang[i] * (1 - e); c.stroke(); }); c.setLineDash([]);
          zeichneAnnotationen(c, o, Math.max(0, (intro - .35) / .65)); knoten(c, Math.max(0, (intro - .7) / .3));
        } else { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(stat, 0, 0); c.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); }
        if(!m.on) return lauf;
        // Schraffur verdichtet sich im Umkreis des Zeigers
        c.save(); bahn(c); c.clip('evenodd'); c.beginPath(); c.arc(m.x, m.y, 100, 0, TAU); c.clip(); hatch(c, o, 3.5, .38); c.restore();
        // nächste Kante hervorheben und messen
        let bk = null, bd = 1e9;
        kanten.forEach(k => { const dx = k.b[0] - k.a[0], dy = k.b[1] - k.a[1], l2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((m.x - k.a[0]) * dx + (m.y - k.a[1]) * dy) / l2)), d = Math.hypot(k.a[0] + dx * t - m.x, k.a[1] + dy * t - m.y); if(d < bd){ bd = d; bk = k; } });
        c.font = '500 11px "DM Sans",sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#E8C97A';
        if(bk && bd < 38){ c.strokeStyle = '#E8C97A'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(bk.a[0], bk.a[1]); c.lineTo(bk.b[0], bk.b[1]); c.stroke(); c.lineCap = 'butt';
          const mx = (bk.a[0] + bk.b[0]) / 2, my = (bk.a[1] + bk.b[1]) / 2, len = Math.hypot(bk.b[0] - bk.a[0], bk.b[1] - bk.a[1]) / L.s * 100; c.fillStyle = '#16181D'; c.fillRect(mx + 7, my - 18, 38, 15); c.fillStyle = '#E8C97A'; c.fillText(len.toFixed(1), mx + 10, my - 10.5); }
        let ne = null, nd = 1e9; ecken.forEach(e => { const d = Math.hypot(e.x - m.x, e.y - m.y); if(d < nd){ nd = d; ne = e; } });
        if(ne && nd < 46){ c.beginPath(); c.arc(ne.x, ne.y, 4.6, 0, TAU); c.fill(); c.strokeStyle = '#E8C97A'; c.lineWidth = 1.2; c.beginPath(); c.arc(ne.x, ne.y, 16, Math.min(ne.v1, ne.v2), Math.max(ne.v1, ne.v2), Math.abs(ne.v1 - ne.v2) > Math.PI); c.stroke();
          const mid = (ne.v1 + ne.v2) / 2 + (Math.abs(ne.v1 - ne.v2) > Math.PI ? Math.PI : 0); c.fillText(Math.round(ne.w * 180 / Math.PI) + '°', ne.x + Math.cos(mid) * 30 - 10, ne.y + Math.sin(mid) * 26); }
        // Fadenkreuz
        c.strokeStyle = 'rgba(232,201,122,.45)'; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(m.x, 0); c.lineTo(m.x, o.H); c.moveTo(0, m.y); c.lineTo(o.W, m.y); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#E8C97A'; c.fillText('x ' + Math.round(m.x - L.ox) + ' · y ' + Math.round(m.y - L.oy), 14, o.H - 12);
        return lauf;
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
