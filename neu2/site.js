/* PAN Physio — Version 2 „Goniometer“: Sprache, Fenster, Winkelmesser, Leistungen, Praxis-Reiter, Rezensionen.
   Reihenfolge im HTML: translations.js → site.js → kf2.js → ueber-mich.js */

// ══ Überschrift im Startbereich: Wörter einzeln (für die Ladefolge) ═══
function splitTitel(){
  document.querySelectorAll('.hero-title').forEach(el => {
    el.classList.add('split');
    let n = 0;
    (function walk(node){
      Array.from(node.childNodes).forEach(c => {
        if(c.nodeType === 3){
          if(!c.nodeValue.trim()) return;
          const frag = document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(part => {
            if(!part) return;
            if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(' ')); return; }
            const wo = document.createElement('span'); wo.className = 'wo';
            const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', n++); wi.textContent = part;
            wo.appendChild(wi); frag.appendChild(wo);
          });
          node.replaceChild(frag, c);
        } else if(c.nodeType === 1 && !c.classList.contains('wo')) walk(c);
      });
    })(el);
  });
}

// ══ Sprache (DE/EN) ═══════════════════════════════════════════════════
let currentLang = localStorage.getItem('pan-lang') || 'de';
function setLang(lang){
  const t = TRANSLATIONS[lang];
  if(!t){ console.warn('setLang: keine Übersetzung für', lang); return; }
  const wechsel = lang !== currentLang;
  currentLang = lang;
  try{ localStorage.setItem('pan-lang', lang); }catch(e){}
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-set-lang]').forEach(b => b.classList.toggle('active', b.dataset.setLang === lang));
  const plainTags = new Set(['LABEL','OPTION','SPAN','DIV','P','H1','H2','H3','BUTTON','TH']);
  document.querySelectorAll('[data-lang]').forEach(el => {
    const key = el.getAttribute('data-lang');
    if(!t[key]) return;
    if(plainTags.has(el.tagName) && !t[key].includes('<')) el.textContent = t[key];
    else el.innerHTML = t[key];
  });
  document.querySelectorAll('[data-lang-aria]').forEach(el => { const key = el.getAttribute('data-lang-aria'); if(t[key]) el.setAttribute('aria-label', t[key]); });
  document.querySelectorAll('[data-lang-ph]').forEach(el => { const key = el.getAttribute('data-lang-ph'); if(t[key]) el.setAttribute('placeholder', t[key]); });
  document.querySelectorAll('span.dur').forEach(el => { el.textContent = el.textContent.replace(/Minuten|minutes/g, lang === 'en' ? 'minutes' : 'Minuten'); });
  document.querySelectorAll('[data-skip]').forEach(el => { el.textContent = lang === 'en' ? 'Skip to content' : 'Zum Inhalt springen'; });
  if(typeof updateChecklist === 'function' && document.getElementById('f-checklist') && document.getElementById('f-checklist').classList.contains('visible')) updateChecklist();
  if(typeof window.kf2Sprache === 'function') window.kf2Sprache();
  const y = document.getElementById('footer-year'); if(y) y.textContent = new Date().getFullYear();
  splitTitel(); markiereHeute();
  if(wechsel || lang === 'en') document.querySelectorAll('.split .wi').forEach(w => { w.style.animation = 'none'; });
}
document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));
document.addEventListener('DOMContentLoaded', () => { if(currentLang !== 'de') setLang(currentLang); });

// ══ Fenster ═══════════════════════════════════════════════════════════
function oeffne(id){ document.getElementById(id).classList.add('open'); document.body.style.overflow = 'hidden'; }
function schliesse(id){ document.getElementById(id).classList.remove('open'); document.body.style.overflow = ''; }
function openGutschein(){ oeffne('gutschein-modal'); }
function closeGutschein(){ schliesse('gutschein-modal'); }
function openDatenschutz(){ oeffne('datenschutz-modal'); }
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  ['impressum-modal','datenschutz-modal','gutschein-modal','werdegang-modal','leistung-modal'].forEach(id => { const m = document.getElementById(id); if(m && m.classList.contains('open')) schliesse(id); });
  document.body.classList.remove('menu-open');
});
document.querySelectorAll('.imp-modal').forEach(m => {
  m.querySelectorAll('.imp-backdrop,.imp-close').forEach(x => { x.removeAttribute('onclick'); x.addEventListener('click', () => schliesse(m.id)); });
});
(function(){   // Aufruf von der Wissensplattform: #impressum / #datenschutz
  const h = location.hash;
  if(h === '#datenschutz' && document.getElementById('datenschutz-modal')) openDatenschutz();
  else if(h === '#impressum' && document.getElementById('impressum-modal')) oeffne('impressum-modal');
})();

// ══ Terminversprechen-Info ═══════════════════════════════════════════
document.querySelectorAll('.ts-info').forEach(el => el.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); el.classList.toggle('open'); } }));
document.addEventListener('click', e => { if(!e.target.closest('.ts-info')) document.querySelectorAll('.ts-info.open').forEach(el => el.classList.remove('open')); });

// ══ Mobilmenü, Jahreszahl ═════════════════════════════════════════════
(function(){
  const b = document.getElementById('burger');
  if(b) b.addEventListener('click', () => { const an = document.body.classList.toggle('menu-open'); b.setAttribute('aria-expanded', an); });
  document.querySelectorAll('.mmenu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
  const jahr = document.getElementById('footer-year'); if(jahr) jahr.textContent = new Date().getFullYear();
})();

// ══ Praxen: Reiter, heutiger Tag ══════════════════════════════════════
function zeigePraxis(id, scroll){
  const tabs = document.querySelectorAll('.reiter button'); if(!tabs.length) return;
  tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.praxis === id ? 'true' : 'false'));
  document.querySelectorAll('.praxis').forEach(p => p.classList.toggle('an', p.id === 'praxis-' + id));
  if(scroll){ const s = document.getElementById('praxen'); if(s) s.scrollIntoView({behavior:'smooth', block:'start'}); }
}
document.querySelectorAll('.reiter button').forEach(b => b.addEventListener('click', () => zeigePraxis(b.dataset.praxis, false)));
function markiereHeute(){
  const key = ['praxis-so','praxis-mo','praxis-di','praxis-mi','praxis-do','praxis-fr','praxis-sa'][new Date().getDay()];
  document.querySelectorAll('.oz .heute').forEach(e => e.classList.remove('heute'));
  document.querySelectorAll('.oz .tag[data-lang="' + key + '"]').forEach(t => { t.classList.add('heute'); if(t.nextElementSibling) t.nextElementSibling.classList.add('heute'); });
}

// ══ Leistungen: Bild wechselt mit dem Abschnitt, Klick öffnet Beschreibung ══
(function(){
  const items = document.querySelectorAll('.lz[data-key]'); if(!items.length) return;
  const bilder = document.querySelectorAll('.lz-rahmen img'), zaehler = document.querySelector('.lz-zaehler b');
  function aktiv(i){
    items.forEach((x, k) => x.classList.toggle('an', k === i));
    bilder.forEach((b, k) => b.classList.toggle('an', k === i));
    if(zaehler) zaehler.textContent = String(i + 1).padStart(2, '0');
  }
  items.forEach((it, i) => {
    const oeffnen = () => { if(typeof openLeistungInfo === 'function') openLeistungInfo(it.dataset.key); };
    it.addEventListener('click', e => { if(!e.target.closest('button')) oeffnen(); });
    const m = it.querySelector('.lz-mehr'); if(m) m.addEventListener('click', oeffnen);
    it.addEventListener('pointerenter', () => aktiv(i));
    it.addEventListener('focusin', () => aktiv(i));
  });
  aktiv(0);
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es => es.forEach(x => { if(x.isIntersecting) aktiv([...items].indexOf(x.target)); }), {rootMargin:'-42% 0px -42% 0px'});
    items.forEach(i => io.observe(i));
  }
})();

// ══ Rezensionen: eine Stimme nach der anderen ═════════════════════════
(function(){
  const buehne = document.querySelector('.rz-buehne'); if(!buehne) return;
  const folien = [...buehne.querySelectorAll('.rz')], zahl = document.querySelector('.rz-zahl');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, timer = 0, pause = false;
  function zeige(n){
    i = (n + folien.length) % folien.length;
    folien.forEach((f, k) => { f.classList.toggle('an', k === i); f.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    if(zahl) zahl.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(folien.length).padStart(2, '0');
  }
  function start(){ clearInterval(timer); if(reduce) return; timer = setInterval(() => { if(!pause && !document.hidden) zeige(i + 1); }, 9000); }
  document.querySelector('.rz-zurueck').addEventListener('click', () => { zeige(i - 1); start(); });
  document.querySelector('.rz-vor').addEventListener('click', () => { zeige(i + 1); start(); });
  const reg = buehne.closest('section');
  reg.addEventListener('pointerenter', () => { pause = true; }); reg.addEventListener('pointerleave', () => { pause = false; });
  reg.addEventListener('focusin', () => { pause = true; }); reg.addEventListener('focusout', () => { pause = false; });
  reg.addEventListener('keydown', e => { if(e.key === 'ArrowRight'){ zeige(i + 1); start(); } if(e.key === 'ArrowLeft'){ zeige(i - 1); start(); } });
  zeige(0); start();
})();

// ══ Winkelmesser (Erkennungszeichen) ══════════════════════════════════
(function(){
  const svg = document.querySelector('.gon svg'); if(!svg) return;
  const NS = 'http://www.w3.org/2000/svg', PX = 230, PY = 300, R = 196;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pt = (deg, r) => [PX + r * Math.cos(deg * Math.PI / 180), PY - r * Math.sin(deg * Math.PI / 180)];
  const el = (n, a) => { const e = document.createElementNS(NS, n); for(const k in a) e.setAttribute(k, a[k]); return e; };
  // Skala
  const ticks = el('g', {class:'gon-ticks'});
  for(let d = 0; d <= 180; d += 5){
    const gross = d % 30 === 0, [x1, y1] = pt(d, R), [x2, y2] = pt(d, R + (gross ? 16 : d % 10 === 0 ? 10 : 6));
    ticks.appendChild(el('line', {x1, y1, x2, y2, class: gross ? 'gross' : ''}));
    if(gross){ const [tx, ty] = pt(d, R + 32); const t = el('text', {x: tx, y: ty}); t.textContent = d; ticks.appendChild(t); }
  }
  svg.appendChild(el('path', {class:'gon-bahn', d:'M' + pt(0, R).join(' ') + ' A' + R + ' ' + R + ' 0 0 0 ' + pt(180, R).join(' ')}));
  svg.appendChild(ticks);
  const feld = el('path', {class:'gon-feld'}), bogen = el('path', {class:'gon-bogen'});
  svg.appendChild(feld); svg.appendChild(bogen);
  svg.appendChild(el('line', {class:'gon-fest', x1:PX, y1:PY, x2:PX + R + 16, y2:PY}));
  const arm = el('line', {class:'gon-arm', x1:PX, y1:PY, x2:PX + R + 16, y2:PY}); svg.appendChild(arm);
  svg.appendChild(el('circle', {class:'gon-punkt', cx:PX, cy:PY, r:9}));
  const zahl = document.querySelector('.gon-zahl');

  let ist = 0, ziel = 64, bewegt = false, t0 = performance.now(), raf = 0, sichtbar = true;
  function zeichne(){
    const [ex, ey] = pt(ist, R), [bx, by] = pt(ist, R + 16);
    feld.setAttribute('d', 'M' + PX + ' ' + PY + ' L' + pt(0, R).join(' ') + ' A' + R + ' ' + R + ' 0 ' + (ist > 180 ? 1 : 0) + ' 0 ' + ex + ' ' + ey + ' Z');
    bogen.setAttribute('d', 'M' + pt(0, R).join(' ') + ' A' + R + ' ' + R + ' 0 0 0 ' + ex + ' ' + ey);
    arm.setAttribute('x2', bx); arm.setAttribute('y2', by);
    if(zahl) zahl.textContent = String(Math.round(ist)).padStart(3, '0') + '°';
  }
  function frame(now){
    raf = 0; if(!sichtbar || document.hidden) return;
    if(!bewegt){   // ruhiges Schwingen, solange kein Zeiger im Spiel ist
      const s = (now - t0) / 1000;
      ziel = s < 0.9 ? 64 * (1 - Math.pow(1 - s / 0.9, 3)) : 64 + 34 * Math.sin((s - 0.9) * 0.55);
    }
    ist += (ziel - ist) * (bewegt ? 0.14 : 0.1);
    zeichne();
    raf = requestAnimationFrame(frame);
  }
  function an(){ if(!raf && !reduce) raf = requestAnimationFrame(frame); }
  zeichne(); ist = reduce ? 64 : 0; zeichne();
  if(!reduce){ an(); }
  if(window.matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce){
    window.addEventListener('pointermove', e => {
      const r = svg.getBoundingClientRect(), sc = r.width / 460, px = r.left + PX * sc, py = r.top + PY * sc;
      const deg = Math.atan2(py - e.clientY, e.clientX - px) * 180 / Math.PI;
      ziel = Math.max(0, Math.min(180, deg)); bewegt = true; an();
    }, {passive:true});
  }
  if('IntersectionObserver' in window) new IntersectionObserver(es => { sichtbar = es[0].isIntersecting; if(sichtbar) an(); }).observe(svg);
})();

splitTitel(); markiereHeute();
