// ══ Notenzeile auf der Musikergesundheit-Seite ═══════════════════════════
// Gängige Notation: Violinschlüssel, 4/4-Takt, Taktstriche, Noten und Pausen verschiedener Länge,
// Tempo "Adagio" über der Zeile, Dynamik nur "p" und "f". Beim Darüberfahren hüpfen die Noten kurz.
// Alles ist selbst gezeichnet (SVG), ohne Schriftdatei und ohne Klang. Rein dekorativ (aria-hidden).
(function(){
  const host = document.querySelector('.noten'); if(!host) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LET = {C:0, D:1, E:2, F:3, G:4, A:5, B:6};
  const yOf = p => 40 - ((parseInt(p[1], 10) * 7 + LET[p[0]]) - 30) * 5;            // E4 = untere Linie (y 40), 5 pro Stufe

  // Takte (je 4 Schläge). t: w = ganz, h = halb, h. = halb punktiert, q = Viertel, e = Achtel; r = Pause. b = Schlag (0–4)
  const TAKTE = [
    [{t:'q', p:'G4', b:0}, {t:'q', p:'B4', b:1}, {t:'h', p:'D5', b:2}],
    [{t:'e', p:'C5', b:0, balken:1}, {t:'e', p:'E5', b:.5, balken:1}, {t:'q', p:'D5', b:1}, {r:'q', b:2}, {t:'q', p:'G4', b:3}],
    [{t:'h.', p:'A4', b:0}, {r:'q', b:3}],
    [{t:'h', p:'F5', b:0}, {r:'q', b:2}, {t:'q', p:'E4', b:3}]
  ];
  const DYN = [{m:0, b:0, s:'p'}, {m:2, b:0, s:'f'}];

  function el(n, a, kids){ const e = document.createElementNS(NS, n); for(const k in a) e.setAttribute(k, a[k]); if(kids) e.append(...kids); return e; }
  const grp = (cls, kids) => el('g', {class: cls}, kids);
  function treff(x, y, r){ return el('circle', {cx:x, cy:y, r:r || 17, fill:'transparent'}); }

  function kopf(x, y, offen){
    return el('ellipse', {cx:x, cy:y, rx:6.4, ry:4.7, transform:'rotate(-22 ' + x + ' ' + y + ')', fill: offen ? 'none' : 'currentColor', stroke:'currentColor', 'stroke-width': offen ? 1.7 : 0.6});
  }
  function note(n, x){
    const y = yOf(n.p), hoch = y > 20, offen = n.t === 'h' || n.t === 'h.', mitStiel = n.t !== 'w';
    const sx = hoch ? x + 5.9 : x - 5.9, sy2 = hoch ? y - 33 : y + 33, kids = [treff(x, y), kopf(x, y, offen)];
    if(mitStiel) kids.push(el('line', {x1:sx, y1:y + (hoch ? -1 : 1), x2:sx, y2:sy2, stroke:'currentColor', 'stroke-width':1.4, 'stroke-linecap':'round'}));
    if(n.t === 'e' && !n.balken){
      kids.push(el('path', {d: hoch ? 'M' + sx + ' ' + sy2 + ' c0 9 11 11 10 23' : 'M' + sx + ' ' + sy2 + ' c0 -9 11 -11 10 -23', fill:'none', stroke:'currentColor', 'stroke-width':2.2, 'stroke-linecap':'round'}));
    }
    if(n.t === 'h.'){ kids.push(el('circle', {cx:x + 12, cy:(y % 10 === 0) ? y - 5 : y, r:1.9, fill:'currentColor'})); }
    return grp('nt', kids);
  }
  function balken(a, b, xa, xb){
    const ya = yOf(a.p), yb = yOf(b.p), hoch = (ya + yb) / 2 > 20, sa = hoch ? xa + 5.9 : xa - 5.9, sb = hoch ? xb + 5.9 : xb - 5.9;
    const ta = hoch ? ya - 33 : ya + 33, tb = hoch ? yb - 33 : yb + 33, kids = [treff((xa + xb) / 2, (ya + yb) / 2, 22)];
    [[xa, ya, sa, ta], [xb, yb, sb, tb]].forEach(q => { kids.push(kopf(q[0], q[1], false)); kids.push(el('line', {x1:q[2], y1:q[1] + (hoch ? -1 : 1), x2:q[2], y2:q[3], stroke:'currentColor', 'stroke-width':1.4, 'stroke-linecap':'round'})); });
    kids.push(el('line', {x1:sa, y1:ta, x2:sb, y2:tb, stroke:'currentColor', 'stroke-width':4.4, 'stroke-linecap':'butt'}));
    return grp('nt', kids);
  }
  function pause(n, x){
    const kids = [treff(x, 20, 16)];
    if(n.r === 'q') kids.push(el('path', {d:'M' + (x - 3.2) + ' 7 L' + (x + 3.4) + ' 14.5 L' + (x - 2.8) + ' 22.5 L' + (x + 3) + ' 28.5 C' + (x - 4.8) + ' 27.5 ' + (x - 6.4) + ' 33 ' + (x - 1.2) + ' 35.6', fill:'none', stroke:'currentColor', 'stroke-width':2.6, 'stroke-linejoin':'round', 'stroke-linecap':'round'}));
    if(n.r === 'h') kids.push(el('rect', {x:x - 7.5, y:15, width:15, height:5, fill:'currentColor'}));
    if(n.r === 'w') kids.push(el('rect', {x:x - 7.5, y:10, width:15, height:5, fill:'currentColor'}));
    return grp('nt', kids);
  }
  // Violinschlüssel als gezeichnete Linie (G-Linie = y 30)
  function schluessel(x){
    const d = 'M' + (x - 6) + ' 52 C' + (x - 6) + ' 58 ' + (x + 3) + ' 60 ' + (x + 3) + ' 53 C' + (x + 3) + ' 40 ' + (x + 2) + ' 20 ' + (x + 3) + ' 4 ' +
      'C' + (x + 4) + ' -14 ' + (x + 10) + ' -15 ' + (x + 9) + ' -7 C' + (x + 8) + ' 0 ' + (x + 1) + ' 8 ' + (x - 5) + ' 17 ' +
      'C' + (x - 12) + ' 25 ' + (x - 11) + ' 38 ' + (x - 1) + ' 40 C' + (x + 9) + ' 42 ' + (x + 15) + ' 30 ' + (x + 9) + ' 23 ' +
      'C' + (x + 4) + ' 18 ' + (x - 4) + ' 22 ' + (x - 2) + ' 29 C' + (x - 1) + ' 33 ' + (x + 4) + ' 32 ' + (x + 4) + ' 28';
    return grp('klef', [el('path', {d:d, fill:'none', stroke:'currentColor', 'stroke-width':2.2, 'stroke-linecap':'round', 'stroke-linejoin':'round'})]);
  }
  function text(s, x, y, size, kursiv, gewicht, cls){
    const t = el('text', {x:x, y:y, 'font-size':size, 'text-anchor':'middle', class:cls || ''}); t.textContent = s;
    t.setAttribute('font-family', "'Playfair Display','Source Serif 4',Georgia,serif"); t.setAttribute('font-style', kursiv ? 'italic' : 'normal'); t.setAttribute('font-weight', gewicht || 400); t.setAttribute('fill', 'currentColor');
    return t;
  }

  function bauen(){
    const w = host.clientWidth || 900, anz = w >= 980 ? 4 : w >= 720 ? 3 : 2, X0 = 118, MB = 236, W = X0 + anz * MB + 14;
    host.textContent = '';
    const svg = el('svg', {viewBox:'0 -46 ' + W + ' 134', role:'presentation', focusable:'false'});
    const linien = el('g', {class:'zeile'});
    for(let i = 0; i < 5; i++) linien.append(el('line', {x1:0, x2:W - 14 + 14, y1:i * 10, y2:i * 10}));
    svg.append(linien);
    svg.append(schluessel(34));
    svg.append(grp('takt', [text('4', 80, 19.5, 31, false, 600), text('4', 80, 39.5, 31, false, 600)]));
    const tempo = text('Adagio', X0 + 6, -24, 23, true, 700, 'tempo'); tempo.setAttribute('text-anchor', 'start'); svg.append(tempo);
    const striche = el('g', {class:'taktstrich'});
    for(let m = 0; m < anz; m++){
      const x0 = X0 + m * MB, xb = b => x0 + 26 + b * (MB - 56) / 4;
      const sp = TAKTE[m]; let i = 0;
      while(i < sp.length){
        const n = sp[i];
        if(n.r) svg.append(((p) => { const g = pause(p, xb(p.b)); return g; })(n));
        else if(n.balken && sp[i + 1] && sp[i + 1].balken){ svg.append(balken(n, sp[i + 1], xb(n.b), xb(sp[i + 1].b))); i++; }
        else svg.append(note(n, xb(n.b)));
        i++;
      }
      DYN.filter(d => d.m === m).forEach(d => svg.append(grp('nt dyn', [treff(xb(d.b), 68, 15), text(d.s, xb(d.b), 70, 27, true, 700)])));
      const xe = x0 + MB, letzter = m === anz - 1;
      striche.append(el('line', {x1:xe, x2:xe, y1:0, y2:40, 'stroke-width': letzter ? 1.6 : 1.4}));
      if(letzter) striche.append(el('line', {x1:xe - 5.5, x2:xe - 5.5, y1:0, y2:40, 'stroke-width':1.4}), el('line', {x1:xe + 1.2, x2:xe + 1.2, y1:0, y2:40, 'stroke-width':4.4}));
    }
    svg.append(striche);
    host.append(svg);
    if(!reduce) huepfen(svg);
  }

  function huepfen(svg){
    const gruppen = Array.from(svg.querySelectorAll('.nt'));
    const pos = gruppen.map(g => { const b = g.getBBox(), c = g.querySelector('circle'); return {g:g, x:+c.getAttribute('cx'), y:+c.getAttribute('cy'), r:+c.getAttribute('r')}; });
    gruppen.forEach(g => g.addEventListener('animationend', () => g.classList.remove('hop')));
    function los(e){
      const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse());
      pos.forEach(o => { if(Math.hypot(o.x - q.x, o.y - q.y) < o.r + 4 && !o.g.classList.contains('hop')){ o.g.classList.add('hop'); } });
    }
    svg.addEventListener('pointermove', los); svg.addEventListener('pointerdown', los);
  }

  bauen();
  let rz = 0, breite = host.clientWidth;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if(host.clientWidth !== breite){ breite = host.clientWidth; bauen(); } }, 180); });
})();
