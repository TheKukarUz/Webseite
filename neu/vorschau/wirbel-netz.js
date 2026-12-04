// Variante A (überarbeitet): Räumliches Nervennetz.
// Eine unregelmäßige, dreidimensionale Form aus Nervenzellen (Hubs), verzweigten Ästen und Querverbindungen (Synapsen).
// Signale laufen entlang der Verbindungen, verzweigen sich und gehen dabei in die Tiefe. Auslöser: zufällig, Mauszeiger, Klick.
(function(){
  const TAU = Math.PI * 2;
  let nodes = [], edges = [], adj = [], pulses = [], sx = [], sy = [], sc = [], nr = [];
  let cx = 0, cy = 0, R = 300, rotY = 0.4, tiltY = 0, tiltX = 0.12, builtMobile = null, nextAuto = 1, lastHover = 0;
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function gauss(){ return Math.random() + Math.random() + Math.random() - 1.5; }
  function unit(){ let x, y, z, d; do { x = rnd(-1, 1); y = rnd(-1, 1); z = rnd(-1, 1); d = x * x + y * y + z * z; } while(d > 1 || d < 0.05); d = Math.sqrt(d); return [x / d, y / d, z / d]; }

  function build(S){
    nodes = []; edges = []; adj = []; pulses = [];
    const target = S.mobile ? 520 : 1150, seen = new Set(), nh = S.mobile ? 7 : 11;
    function addNode(x, y, z, hub){ nodes.push({x:x, y:y, z:z, hub:hub, e:0, last:-9}); adj.push([]); return nodes.length - 1; }
    function addEdge(a, b){
      if(a === b) return false; const k = a < b ? a * 100000 + b : b * 100000 + a; if(seen.has(k)) return false; seen.add(k);
      const A = nodes[a], B = nodes[b], len = Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z);
      edges.push({a:a, b:b, len:Math.max(0.02, len), glow:0}); adj[a].push(edges.length - 1); adj[b].push(edges.length - 1); return true;
    }
    // Hubs entlang einer geschwungenen, unregelmäßigen Achse
    const queue = [];
    for(let i = 0; i < nh; i++){
      const u = i / (nh - 1), h = addNode((u - 0.5) * 1.8 + gauss() * 0.2, Math.sin(u * 5.2) * 0.30 + gauss() * 0.24, Math.cos(u * 3.4) * 0.55 + gauss() * 0.42, true);
      const arms = S.mobile ? 5 : 7;
      for(let a = 0; a < arms; a++) queue.push({p:h, pos:[nodes[h].x, nodes[h].y, nodes[h].z], dir:unit(), depth:0});
    }
    // Äste wachsen reihum, mit Verzweigungen
    let guard = 0;
    while(nodes.length < target && queue.length && guard++ < 20000){
      const q = queue.shift(), L = 0.056 * rnd(0.8, 1.35), v = unit();
      const d = [q.dir[0] * 0.65 + v[0] * 0.45, q.dir[1] * 0.65 + v[1] * 0.45, q.dir[2] * 0.65 + v[2] * 0.45], m = Math.hypot(d[0], d[1], d[2]) || 1;
      const nd = [d[0] / m, d[1] / m, d[2] / m], np = [q.pos[0] + nd[0] * L, q.pos[1] + nd[1] * L, q.pos[2] + nd[2] * L];
      const id = addNode(np[0], np[1], np[2], false); addEdge(q.p, id);
      if(q.depth < 10) queue.push({p:id, pos:np, dir:nd, depth:q.depth + 1});
      if(q.depth > 0 && q.depth < 7 && Math.random() < 0.42) queue.push({p:id, pos:np, dir:unit(), depth:q.depth + 1});
    }
    // Synapsen: Querverbindungen zwischen benachbarten Ästen
    const maxD = 0.16;
    for(let i = 0; i < nodes.length; i++){
      const A = nodes[i], cand = [];
      for(let j = i + 1; j < nodes.length; j++){
        const B = nodes[j], d = Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z);
        if(d < maxD && adj[i].length < 7 && adj[j].length < 7) cand.push({j:j, d:d});
      }
      cand.sort((p, q) => p.d - q.d);
      for(let c = 0; c < Math.min(3, cand.length); c++) if(Math.random() < 0.7) addEdge(i, cand[c].j);
    }
  }
  function layout(S){
    if(S.mobile){ cx = S.W * 0.60; cy = S.H * 0.60; R = Math.min(S.W * 0.50, S.H * 0.30); }
    else { cx = S.W * 0.66; cy = S.H * 0.52; R = Math.min(S.W * 0.32, S.H * 0.46); }
    if(builtMobile !== S.mobile || !nodes.length){ builtMobile = S.mobile; build(S); }
  }
  function fire(i, en, t, from){
    const n = nodes[i]; if(t - n.last < 0.4) return; n.last = t; n.e = 1; if(en < 0.16) return;
    const list = adj[i].slice().sort(() => Math.random() - 0.5); let c = 0;
    for(let k = 0; k < list.length; k++){
      const ei = list[k]; if(ei === from) continue;
      if((c >= 3 && Math.random() > 0.35) || (Math.random() > 0.82 && en < 1.2) || pulses.length > 700) continue;
      pulses.push({ei:ei, dir:edges[ei].a === i ? 0 : 1, p:0, en:en * 0.87}); c++;
    }
  }
  function nearest(x, y){ let best = -1, bd = 1e12; for(let i = 0; i < nodes.length; i++){ const dx = sx[i] - x, dy = sy[i] - y, d2 = dx * dx + dy * dy - nr[i] * 600; if(d2 < bd){ bd = d2; best = i; } } return best; }

  function draw(ctx, S, t, dt){
    const m = S.m;
    // Ansicht: langsame Drehung, Maus kippt das Netz
    const wantY = m.on ? (m.x / S.W - 0.5) * 1.1 : 0, wantX = m.on ? (m.y / S.H - 0.5) * 0.5 : 0;
    if(dt > 0) rotY += dt * 0.055;
    const k1 = dt > 0 ? 1 - Math.exp(-dt * 2.2) : 1;
    tiltY += (wantY - tiltY) * k1; tiltX += (wantX + 0.12 - tiltX) * k1;
    const aY = rotY + tiltY, aX = tiltX, cY = Math.cos(aY), sY = Math.sin(aY), cX = Math.cos(aX), sX = Math.sin(aX), FOV = 3.0;
    for(let i = 0; i < nodes.length; i++){
      const n = nodes[i], x1 = n.x * cY + n.z * sY, z1 = -n.x * sY + n.z * cY, y1 = n.y * cX - z1 * sX, z2 = n.y * sX + z1 * cX, s = FOV / (FOV + z2);
      sx[i] = cx + x1 * R * s; sy[i] = cy + y1 * R * s; sc[i] = s; nr[i] = Math.max(0, Math.min(1, 0.5 - z2 * 0.62)); n.e *= Math.exp(-dt * 1.7);
    }
    // Signale
    if(!S.reduce && dt > 0){
      if(t > nextAuto){ nextAuto = t + rnd(0.45, 1.3); fire((Math.random() * nodes.length) | 0, 1, t, -1); }
      if(m.on && t - lastHover > 0.35){ const k = nearest(m.x, m.y); if(k >= 0 && Math.hypot(sx[k] - m.x, sy[k] - m.y) < 34){ lastHover = t; fire(k, 0.9, t, -1); } }
      for(let q = pulses.length - 1; q >= 0; q--){
        const p = pulses[q], e = edges[p.ei]; p.p += dt * 0.40 / e.len; e.glow = Math.max(e.glow, Math.min(1, p.en + 0.2));
        if(p.p >= 1){ pulses.splice(q, 1); fire(p.dir === 0 ? e.b : e.a, p.en, t, p.ei); }
      }
    } else if(S.reduce && !nodes[0].static){ nodes[0].static = true; nodes.forEach((n, i) => { if(i % 23 === 0) n.e = 0.9; }); }
    for(let i = 0; i < edges.length; i++) edges[i].glow *= Math.exp(-dt * 2.0);
    // Verbindungen in drei Tiefenstufen
    ctx.lineCap = 'round';
    const lv = [[0.0, 0.40, 'rgba(70,140,128,0.15)', 0.5], [0.40, 0.62, 'rgba(46,115,104,0.26)', 0.75], [0.62, 1.01, 'rgba(24,88,84,0.45)', 1.05]];
    for(let l = 0; l < 3; l++){
      ctx.strokeStyle = lv[l][2]; ctx.lineWidth = lv[l][3]; ctx.beginPath();
      for(let i = 0; i < edges.length; i++){ const e = edges[i], d = (nr[e.a] + nr[e.b]) / 2; if(d >= lv[l][0] && d < lv[l][1]){ ctx.moveTo(sx[e.a], sy[e.a]); ctx.lineTo(sx[e.b], sy[e.b]); } }
      ctx.stroke();
    }
    // leuchtende Verbindungen
    for(let i = 0; i < edges.length; i++){
      const e = edges[i]; if(e.glow < 0.05) continue; const d = (nr[e.a] + nr[e.b]) / 2, g = e.glow;
      ctx.strokeStyle = 'rgba(' + (40 + g * 30 | 0) + ',' + (150 + g * 60 | 0) + ',' + (125 + g * 50 | 0) + ',' + (g * (0.35 + 0.6 * d)).toFixed(3) + ')'; ctx.lineWidth = (0.8 + g * 1.9) * (0.6 + 0.6 * d);
      ctx.beginPath(); ctx.moveTo(sx[e.a], sy[e.a]); ctx.lineTo(sx[e.b], sy[e.b]); ctx.stroke();
    }
    // Knoten in drei Tiefenstufen
    for(let l = 0; l < 3; l++){
      ctx.fillStyle = l === 0 ? 'rgba(70,140,128,0.40)' : l === 1 ? 'rgba(40,110,100,0.62)' : 'rgba(22,84,80,0.88)'; ctx.beginPath();
      for(let i = 0; i < nodes.length; i++){
        const n = nodes[i], d = nr[i]; if((l === 0 && d >= 0.40) || (l === 1 && (d < 0.40 || d >= 0.62)) || (l === 2 && d < 0.62) || n.e > 0.12) continue;
        const r = (n.hub ? 3.6 : 1.5) * sc[i] * (0.65 + 0.6 * d); ctx.moveTo(sx[i] + r, sy[i]); ctx.arc(sx[i], sy[i], r, 0, TAU);
      }
      ctx.fill();
    }
    for(let i = 0; i < nodes.length; i++){
      const n = nodes[i]; if(n.e <= 0.12) continue; const d = nr[i], r = (n.hub ? 3.6 : 1.7) * sc[i] * (0.7 + 0.6 * d);
      ctx.strokeStyle = 'rgba(60,175,145,' + (n.e * 0.4 * (0.4 + d)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx[i], sy[i], r * (2.2 + n.e * 4), 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(' + (30 + n.e * 40 | 0) + ',' + (110 + n.e * 90 | 0) + ',' + (100 + n.e * 70 | 0) + ',' + (0.65 + 0.35 * n.e).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(sx[i], sy[i], r * (1 + n.e * 0.9), 0, TAU); ctx.fill();
    }
    // Signalköpfe mit Schweif, Größe und Helligkeit folgen der Tiefe
    for(let q = 0; q < pulses.length; q++){
      const p = pulses[q], e = edges[p.ei], a = p.dir === 0 ? e.a : e.b, b = p.dir === 0 ? e.b : e.a, u = p.p, u0 = Math.max(0, u - 0.28);
      const x = sx[a] + (sx[b] - sx[a]) * u, y = sy[a] + (sy[b] - sy[a]) * u, x0 = sx[a] + (sx[b] - sx[a]) * u0, y0 = sy[a] + (sy[b] - sy[a]) * u0;
      const d = nr[a] + (nr[b] - nr[a]) * u, s = sc[a] + (sc[b] - sc[a]) * u, al = Math.min(1, p.en + 0.25) * (0.4 + 0.6 * d);
      ctx.strokeStyle = 'rgba(50,185,150,' + (al * 0.55).toFixed(3) + ')'; ctx.lineWidth = 1.4 * s * (0.6 + 0.6 * d); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      const r = 2.3 * s * (0.6 + 0.8 * d);
      ctx.fillStyle = 'rgba(60,200,165,' + (al * 0.3).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(30,160,130,' + al.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }
  function click(S, x, y, t){ const k = nearest(x, y); if(k >= 0){ nodes[k].last = -9; fire(k, 1.8, t, -1); } }
  PANWirbel.init({draw:draw, resize:layout, click:click});
})();
