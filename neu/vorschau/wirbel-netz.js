// Variante A: Nervennetz. Knoten mit feinen Verbindungen, Impulse laufen von Knoten zu Knoten.
// Der Mauszeiger wirkt wie ein weiterer Knoten: er zieht Verbindungen und löst Impulse aus.
(function(){
  let N = [], ev = [], D = 150, nextAuto = 1.2, T = 0;
  const px = [], py = [];
  function build(S){
    const n = S.mobile ? 44 : 96; N = []; ev = [];
    D = Math.max(90, Math.min(185, S.W * 0.13)); if(S.mobile) D = Math.min(S.W * 0.34, 130);
    for(let i = 0; i < n; i++){
      N.push({bx:S.W * (0.30 + 0.70 * Math.sqrt(Math.random())), by:S.H * (0.10 + 0.80 * Math.random()),
        ax:8 + Math.random() * 20, ay:8 + Math.random() * 20, sp:0.12 + Math.random() * 0.2, ph:Math.random() * 6.28,
        r:1.5 + Math.random() * 1.6, e:0, last:-9, sched:-9, ox:0, oy:0});
    }
  }
  function fire(i, e, t){
    const a = N[i]; a.e = Math.max(a.e, Math.min(1, e)); a.last = t;
    if(e * 0.78 < 0.2) return;
    for(let j = 0; j < N.length; j++){
      if(j === i) continue; const dx = px[j] - px[i], dy = py[j] - py[i], d = Math.sqrt(dx * dx + dy * dy);
      if(d < D && t - N[j].sched > 1.5){ N[j].sched = t + d / 360; ev.push({j:j, at:t + d / 360, e:e * 0.78}); }
    }
  }
  function nearest(x, y, max){
    let best = -1, bd = max * max;
    for(let i = 0; i < N.length; i++){ const dx = px[i] - x, dy = py[i] - y, d2 = dx * dx + dy * dy; if(d2 < bd){ bd = d2; best = i; } }
    return best;
  }
  function draw(ctx, S, t, dt){
    T = t; const m = S.m, PR = 170;
    for(let i = 0; i < N.length; i++){
      const n = N[i]; let x = n.bx + n.ax * Math.sin(t * n.sp + n.ph), y = n.by + n.ay * Math.cos(t * n.sp * 1.13 + n.ph * 1.7);
      let tx = 0, ty = 0;
      if(m.on){ const dx = m.x - x, dy = m.y - y, d = Math.sqrt(dx * dx + dy * dy); if(d < PR){ const f = (1 - d / PR); tx = dx * f * 0.22; ty = dy * f * 0.22; } }
      n.ox += (tx - n.ox) * Math.min(1, dt * 5); n.oy += (ty - n.oy) * Math.min(1, dt * 5);
      px[i] = x + n.ox; py[i] = y + n.oy; n.e *= Math.exp(-dt * 1.5);
    }
    if(!S.reduce){
      if(m.on){ const k = nearest(m.x, m.y, 60); if(k >= 0 && t - N[k].last > 0.9) fire(k, 1, t); }
      if(t > nextAuto){ nextAuto = t + 2.2 + Math.random() * 2.2; fire((Math.random() * N.length) | 0, 1, t); }
      for(let q = ev.length - 1; q >= 0; q--){ if(ev[q].at <= t){ const o = ev[q]; ev.splice(q, 1); fire(o.j, o.e, t); } }
    } else if(dt === 0){ fire(((N.length * 0.4) | 0), 1.2, 0); for(let q = 0; q < 40; q++){ ev.forEach(o => { if(o.at <= 1.5){ fire(o.j, o.e, o.at); } }); ev = ev.filter(o => o.at > 1.5); } }
    ctx.lineCap = 'round';
    for(let i = 0; i < N.length; i++){
      for(let j = i + 1; j < N.length; j++){
        const dx = px[j] - px[i], dy = py[j] - py[i], d = Math.sqrt(dx * dx + dy * dy); if(d > D) continue;
        const q = 1 - d / D, b = Math.max(N[i].e, N[j].e) * Math.sqrt(q);
        ctx.strokeStyle = 'rgba(' + (30 + b * 40 | 0) + ',' + (100 + b * 85 | 0) + ',' + (92 + b * 58 | 0) + ',' + (q * 0.30 + b * 0.62).toFixed(3) + ')';
        ctx.lineWidth = 0.7 + b * 1.5; ctx.beginPath(); ctx.moveTo(px[i], py[i]); ctx.lineTo(px[j], py[j]); ctx.stroke();
      }
    }
    if(m.on){
      const cand = [];
      for(let i = 0; i < N.length; i++){ const dx = px[i] - m.x, dy = py[i] - m.y, d = Math.sqrt(dx * dx + dy * dy); if(d < PR) cand.push({i:i, d:d}); }
      cand.sort((a, b) => a.d - b.d);
      for(let c = 0; c < Math.min(5, cand.length); c++){
        const o = cand[c], q = 1 - o.d / PR; ctx.strokeStyle = 'rgba(40,130,112,' + (0.18 + q * 0.5).toFixed(3) + ')'; ctx.lineWidth = 0.8 + q * 0.9;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(px[o.i], py[o.i]); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(30,95,91,0.55)'; ctx.beginPath(); ctx.arc(m.x, m.y, 2.6, 0, 6.2832); ctx.fill();
    }
    for(let i = 0; i < N.length; i++){
      const n = N[i], e = n.e;
      if(e > 0.25){ ctx.strokeStyle = 'rgba(60,170,140,' + (e * 0.35).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px[i], py[i], n.r * (2 + e * 5), 0, 6.2832); ctx.stroke(); }
      ctx.fillStyle = 'rgba(' + (24 + e * 40 | 0) + ',' + (88 + e * 90 | 0) + ',' + (84 + e * 60 | 0) + ',' + (0.55 + e * 0.4).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(px[i], py[i], n.r * (1 + e * 1.1), 0, 6.2832); ctx.fill();
    }
  }
  function click(S, x, y, t){ const k = nearest(x, y, 9999); if(k >= 0) fire(k, 1.45, t); }
  PANWirbel.init({draw:draw, resize:build, click:click});
})();
