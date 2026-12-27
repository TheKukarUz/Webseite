/* PAN Physio — neue Startseite: Sprache, Bewegung, Mausreaktionen.
   Reihenfolge im HTML: translations.js → site.js → kf2.js */

// ══ Überschriften Wort für Wort (Maske) ═══════════════════════════════
function splitTitel(){
  document.querySelectorAll('.hero-title,.ph-title,.sec-head .h2').forEach(el => {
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

// Seitentitel und Beschreibung (Reiter, Suchergebnis) in beiden Sprachen; Schlüssel = deutscher Titel
const SEITE_DE = [document.title, (document.querySelector('meta[name="description"]') || {}).content || ''];
const SEITEN_EN = {
  'PAN Physio — Physiotherapie in Wels & Salzburg': ['PAN Physio — Physiotherapy in Wels & Salzburg', 'Physiotherapy in Wels & Salzburg: movement analysis, home visits and a specialisation in musicians’ health. Book your appointment with PAN Physio.'],
  'Preise — PAN Physio Wels & Salzburg': ['Prices — PAN Physio Wels & Salzburg', 'Prices for physiotherapy in the practice and on home visits: transparent and as private-pay therapy. PAN Physio, Wels & Salzburg.'],
  'Über mich — Benedikt Panić, PAN Physio': ['About me — Benedikt Panić, PAN Physio', 'Benedikt Panić, physiotherapist in Wels & Salzburg: who I am and what I stand for.'],
  'Musikergesundheit — PAN Physio Wels & Salzburg': ['Musicians’ health — PAN Physio Wels & Salzburg', 'Physiotherapy for musicians: body, instrument and everyday musical life considered together. PAN Physio, Wels & Salzburg.'],
  'Physiotherapie als Hausbesuch — PAN Physio': ['Physiotherapy home visits — PAN Physio', 'Physiotherapy at your home in Wels and Salzburg: when a home visit makes sense, what it costs and how it works.'],
  'Betriebliche Gesundheitsförderung — PAN Physio': ['Workplace health promotion — PAN Physio', 'Workshops on ergonomic working, movement during the working day and load management. For companies in Wels and Salzburg.'],
  'PAN Physio auf einen Blick — Fakten & Sitemap': ['PAN Physio at a glance — facts & sitemap', 'Key facts about PAN Physio: locations, hours, services, prices and contact, plus an overview of all pages.']
};

function setLang(lang){
  const t = TRANSLATIONS[lang];
  if(!t){ console.warn('setLang: keine Übersetzung für', lang); return; }
  currentLang = lang;
  try{ localStorage.setItem('pan-lang', lang); }catch(e){}
  document.documentElement.lang = lang;
  const sp = (lang === 'en' && SEITEN_EN[SEITE_DE[0]]) || SEITE_DE, md = document.querySelector('meta[name="description"]');
  document.title = sp[0]; if(md) md.setAttribute('content', sp[1]);
  document.querySelectorAll('[data-set-lang]').forEach(b => b.classList.toggle('active', b.dataset.setLang === lang));

  const plainTags = new Set(['LABEL','OPTION','SPAN','DIV','P','H1','H2','H3','BUTTON']);
  document.querySelectorAll('[data-lang]').forEach(el => {
    const key = el.getAttribute('data-lang');
    if(!t[key]) return;
    if(plainTags.has(el.tagName) && !t[key].includes('<')) el.textContent = t[key];
    else el.innerHTML = t[key];
  });
  document.querySelectorAll('[data-lang-ph]').forEach(el => {
    const key = el.getAttribute('data-lang-ph');
    if(t[key]) el.setAttribute('placeholder', t[key]);
  });
  document.querySelectorAll('span.dur').forEach(el => {
    el.textContent = el.textContent.replace(/Minuten|minutes/g, lang === 'en' ? 'minutes' : 'Minuten');
  });
  document.querySelectorAll('[data-skip]').forEach(el => { el.textContent = lang === 'en' ? 'Skip to content' : 'Zum Inhalt springen'; });
  if(typeof updateChecklist === 'function' && document.getElementById('f-checklist') &&
     document.getElementById('f-checklist').classList.contains('visible')) updateChecklist();
  if(typeof window.kf2Sprache === 'function') window.kf2Sprache();
  const y = document.getElementById('footer-year'); if(y) y.textContent = new Date().getFullYear();
  splitTitel(); markiereHeute();
}
document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));
document.addEventListener('DOMContentLoaded', () => { if(currentLang !== 'de') setLang(currentLang); });
const jahr = document.getElementById('footer-year'); if(jahr) jahr.textContent = new Date().getFullYear();

// ══ Fenster (Impressum, Datenschutz, Gutschein) ═══════════════════════
function oeffne(id){ document.getElementById(id).classList.add('open'); document.body.style.overflow = 'hidden'; }
function schliesse(id){ document.getElementById(id).classList.remove('open'); document.body.style.overflow = ''; }
function openGutschein(){ const h = document.querySelector('#gutschein-modal .gm-how'); if(h) h.open = !window.matchMedia('(max-width:820px)').matches; oeffne('gutschein-modal'); }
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

// Aufruf von der Wissensplattform: index.html#impressum bzw. #datenschutz öffnet das jeweilige Fenster
(function(){
  const h = location.hash;
  if(h === '#datenschutz' && document.getElementById('datenschutz-modal')) openDatenschutz();
  else if(h === '#impressum' && document.getElementById('impressum-modal')) oeffne('impressum-modal');
})();

// ══ Praxis-Karte anzeigen (Adress-Links im Kontaktbereich) ════════════
function zeigePraxis(id){
  const card = document.getElementById('praxis-' + id); if(!card) return;
  card.scrollIntoView({behavior:'smooth', block:'center'});
  card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
}

// ══ Terminversprechen-Info ═══════════════════════════════════════════
document.querySelectorAll('.ts-info').forEach(el => el.addEventListener('keydown', e => {
  if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); el.classList.toggle('open'); }
}));
document.addEventListener('click', e => { if(!e.target.closest('.ts-info')) document.querySelectorAll('.ts-info.open').forEach(el => el.classList.remove('open')); });
// Der Hinweiskasten bleibt immer ganz im Bild (am Handy ragte er sonst rechts über den Rand und machte die Seite breiter)
function tsInfoEinpassen(){
  document.querySelectorAll('.ts-info-tip').forEach(tip => {
    tip.style.setProperty('--dx', '0px');
    const r = tip.getBoundingClientRect(), w = document.documentElement.clientWidth, rand = 12; let dx = 0;
    if(r.right > w - rand) dx = w - rand - r.right; if(r.left + dx < rand) dx = rand - r.left;
    tip.style.setProperty('--dx', Math.round(dx) + 'px');
  });
}
tsInfoEinpassen(); window.addEventListener('resize', tsInfoEinpassen); window.addEventListener('load', tsInfoEinpassen); if(document.fonts && document.fonts.ready) document.fonts.ready.then(tsInfoEinpassen);


// ══ Kopfzeile, Fortschritt, Mobilmenü ═════════════════════════════════
(function(){
  const nav = document.getElementById('nav'), bar = document.getElementById('progress');
  let lastY = window.scrollY;
  function onScroll(){
    nav.classList.toggle('scrolled', window.scrollY > 20);
    const y = window.scrollY;
    if(!document.body.classList.contains('menu-open') && !nav.contains(document.activeElement)){
      if(y > 420 && y > lastY + 6) nav.classList.add('versteckt'); else if(y < lastY - 6 || y < 200) nav.classList.remove('versteckt');
    }
    lastY = y;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  document.getElementById('burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  document.querySelectorAll('.mmenu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  // Gleitende Markierung hinter dem Link unter dem Mauszeiger
  const ul = document.querySelector('.nav-links'), ind = document.querySelector('.nav-ind');
  if(ul && ind){
    ul.querySelectorAll('a').forEach(a => {
      a.addEventListener('pointerenter', () => {
        ind.style.width = a.offsetWidth + 'px';
        ind.style.transform = 'translateX(' + a.parentNode.offsetLeft + 'px)';
        ind.style.opacity = '1';
      });
    });
    ul.addEventListener('pointerleave', () => { ind.style.opacity = '0'; });
  }
})();

// ══ Einblenden beim Scrollen ═════════════════════════════════════════
(function(){
  const els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){ els.forEach(e => e.classList.add('visible')); return; }
  const io = new IntersectionObserver(es => es.forEach(x => { if(x.isIntersecting){ x.target.classList.add('visible'); io.unobserve(x.target); } }), {threshold:0.12, rootMargin:'0px 0px -4% 0px'});
  els.forEach(e => io.observe(e));
})();

// ══ Mausreaktionen: Lichtfleck + magnetische Knöpfe ══════════════════
(function(){
  if(!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  document.querySelectorAll('.praxis').forEach(e => e.classList.add('spot'));   // auch die Praxiskarten bekommen den Lichtfleck
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.spot,.mg-zitat,.lz,.pb,#termin-slogan,#hero,.f-mark');
    if(el){ const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
  }, {passive:true});

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce) return;
  document.querySelectorAll('[data-magnet]').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * 0.22, y = (e.clientY - (r.top + r.height / 2)) * 0.32;
      b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
})();

// ══ Partikelband im Startbereich (reagiert auf den Mauszeiger) ═══════
(function(){
  const cv = document.querySelector('.ribbon'); if(!cv || !cv.getContext || window.PAN_NO_RIBBON) return;
  if(cv.closest('#hero') && window.PAN_HERO !== 'band') return;   // Startbereich: Winkelfächer (hero-winkel.js); mit window.PAN_HERO='band' kommt das Partikelband zurück
  const ctx = cv.getContext('2d'); if(!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const RIBBONS = [
    {cy:0.62, amp:0.10, k:1.15, s:0.045,  tw:2.0, ts:0.060,  R:0.24, n:17500, rgb:'24,88,84'},
    {cy:0.66, amp:0.07, k:1.70, s:-0.060, tw:2.9, ts:-0.050, R:0.15, n:10500, rgb:'60,150,126'},
    {cy:0.64, amp:0.08, k:2.30, s:0.050,  tw:3.6, ts:0.070,  R:0.12, n:12000, rgb:'40,120,104'}
  ];
  const scale = window.innerWidth < 700 ? 0.4 : 1; let parts = [], slow = 0, slowN = 0;
  RIBBONS.forEach((r, ri) => { const c = Math.round(r.n * scale); for(let i = 0; i < c; i++) parts.push({r:ri, u:Math.random(), th:Math.random() * TAU, jx:(Math.random() + Math.random() + Math.random() - 1.5) * 0.012, jy:(Math.random() + Math.random() + Math.random() - 1.5) * 0.03, sz:0.6 + Math.random() * 1.1, fl:Math.random() * TAU, ox:0, oy:0}); });

  let W = 0, H = 0, dpr = 1, raf = 0, inView = true, last = performance.now(), tAcc = 0;
  const m = {x:-9999, y:-9999, on:false};
  function size(){ const r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2); W = Math.max(1, r.width | 0); H = Math.max(1, r.height | 0); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const COLS = 512, tabC = RIBBONS.map(() => new Float32Array(COLS)), tabR = RIBBONS.map(() => new Float32Array(COLS)), tabE = new Float32Array(COLS);
  function tabellen(t){   // Mittellinie und Radius je Spalte einmal pro Bild statt für jeden Punkt
    for(let ri = 0; ri < RIBBONS.length; ri++){
      const r = RIBBONS[ri];
      for(let j = 0; j < COLS; j++){
        const u = j / (COLS - 1), env = Math.min(1, 5 * u * (1 - u) * 1.6);
        if(ri === 0) tabE[j] = env;
        tabC[ri][j] = H * r.cy + H * r.amp * (Math.sin(TAU * (r.k * u - r.s * t)) + 0.5 * Math.sin(TAU * (r.k * 2.3 * u - r.s * 1.7 * t) + 1.3));
        tabR[ri][j] = H * r.R * (0.7 + 0.3 * Math.sin(TAU * (0.9 * u - r.s * t) + ri)) * env;
      }
    }
  }
  function draw(t, dt){
    ctx.clearRect(0, 0, W, H);
    const R2 = 130 * 130; tabellen(t);
    // Schutz für schwächere Geräte: läuft es dauerhaft zu langsam, werden bis zu zweimal 40 % der Punkte entfernt
    if(dt > 0 && slowN < 2){ slow = slow * 0.95 + dt * 0.05; if(t > 3 && slow > 0.022){ parts = parts.filter((p, i) => i % 5 < 3); slowN++; slow = 0.016; } }
    for(let i = 0; i < parts.length; i++){
      const p = parts[i], r = RIBBONS[p.r], u = p.u, j = (u * (COLS - 1)) | 0;
      const c = tabC[p.r][j], env = tabE[j], a = p.th + TAU * (r.tw * u - r.ts * t), rad = tabR[p.r][j];
      let x = (u + p.jx) * W, y = c + rad * Math.cos(a) + p.jy * H * 0.5;
      // Mauszeiger: Punkte weichen sanft aus und kehren zurück
      let tx = 0, ty = 0;
      if(m.on){ const dx = x - m.x, dy = y - m.y, d2 = dx * dx + dy * dy; if(d2 < R2){ const d = Math.sqrt(d2) || 1, f = (1 - d / 130); tx = dx / d * f * 46; ty = dy / d * f * 46; } }
      p.ox += (tx - p.ox) * 0.12; p.oy += (ty - p.oy) * 0.12;
      x += p.ox; y += p.oy;
      const z = 0.5 + 0.5 * Math.sin(a), tw = 0.85 + 0.15 * Math.sin(p.fl + t * 1.4);
      ctx.globalAlpha = Math.min(1, (0.22 + 0.85 * z) * tw * (0.35 + 0.65 * env));
      ctx.fillStyle = 'rgb(' + r.rgb + ')';
      const s = p.sz * (0.7 + 0.6 * z); ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  }
  function frame(now){ raf = 0; if(document.hidden || !inView) return; const dtF = Math.min(0.05, (now - last) / 1000); tAcc += (now - last) / 1000; last = now; draw(tAcc, dtF); raf = requestAnimationFrame(frame); }
  function start(){ if(reduce || raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  size(); if(reduce) draw(4, 0); else start();
  const host = cv.parentNode;
  if(window.ResizeObserver) new ResizeObserver(() => { size(); if(reduce) draw(4, 0); }).observe(host); else window.addEventListener('resize', size);
  if(window.IntersectionObserver) new IntersectionObserver(es => { inView = es[0].isIntersecting; if(inView) start(); }).observe(host);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) start(); });
  host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.on = true; }, {passive:true});
  host.addEventListener('pointerleave', () => { m.on = false; });
})();


// ══ Heutiger Tag in den Öffnungszeiten ═══════════════════════════════
function markiereHeute(){
  const key = ['praxis-so','praxis-mo','praxis-di','praxis-mi','praxis-do','praxis-fr','praxis-sa'][new Date().getDay()];
  document.querySelectorAll('.oz .heute').forEach(e => e.classList.remove('heute'));
  document.querySelectorAll('.oz .tag[data-lang="' + key + '"]').forEach(t => { t.classList.add('heute'); if(t.nextElementSibling) t.nextElementSibling.classList.add('heute'); });
}

// ══ Leistungen: Vorschaubild am Mauszeiger, Klick öffnet Beschreibung ══
(function(){
  const rows = document.querySelectorAll('.lz[data-key]'); if(!rows.length) return;
  const open = r => { if(typeof openLeistungInfo === 'function') openLeistungInfo(r.dataset.key); };
  rows.forEach(r => {
    r.addEventListener('click', e => { if(!e.target.closest('a')) open(r); });   // Links in der Karte fuehren zur Seite
    const b = r.querySelector('.lz-pfeil'); if(b) b.addEventListener('click', e => { e.stopPropagation(); open(r); });
  });
  const box = document.querySelector('.lz-vorschau'); if(!box || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const img = box.querySelector('img'), reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, x = 0, y = 0, rot = 0, raf = 0, an = false;
  function loop(){
    raf = 0;
    const nx = x + (tx - x) * 0.16, ny = y + (ty - y) * 0.16;
    rot += (Math.max(-9, Math.min(9, (tx - x) * 0.07)) - rot) * 0.2; x = nx; y = ny;
    box.style.transform = 'translate3d(' + (x + 28).toFixed(1) + 'px,' + (y - 150).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
    if(an || Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(loop);
  }
  rows.forEach(r => {
    r.addEventListener('pointerenter', e => { img.src = r.dataset.bild; if(!an){ x = tx = e.clientX; y = ty = e.clientY; } an = true; box.classList.add('an'); if(!raf) raf = requestAnimationFrame(loop); });
    r.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if(reduce){ x = tx; y = ty; } if(!raf) raf = requestAnimationFrame(loop); }, {passive:true});
    r.addEventListener('pointerleave', () => { an = false; box.classList.remove('an'); });
  });
})();

// ══ Porträt im Teaser: sanfte Parallaxe ═══════════════════════════════
(function(){
  const bilder = document.querySelectorAll('.teaser-bild img,.mg-band-bild img'); if(!bilder.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let tick = false;
  function upd(){ tick = false; bilder.forEach(bild => { const r = bild.parentNode.getBoundingClientRect(), vh = window.innerHeight; if(r.bottom < 0 || r.top > vh) return; const p = (r.top + r.height / 2 - vh / 2) / vh; bild.style.transform = 'translateY(' + (p * -44).toFixed(1) + 'px)'; }); }
  window.addEventListener('scroll', () => { if(!tick){ tick = true; requestAnimationFrame(upd); } }, {passive:true}); upd();
})();

splitTitel(); markiereHeute();


// ══ Preise: Zähler (Runde 3) ═════════════════════════════════════════
(function(){
  const preise = document.querySelectorAll('.pb .price'); if(!preise.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(x => {
    if(!x.isIntersecting) return; io.unobserve(x.target);
    const el = x.target, m = el.textContent.match(/^(\d+)(,– €)$/); if(!m) return;
    const ziel = +m[1], t0 = performance.now();
    (function tick(now){ const k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(ziel * e) + m[2]; if(k < 1) requestAnimationFrame(tick); })(t0);
  }), {threshold:0.6});
  preise.forEach(e => io.observe(e));
})();

// ══ Zurück nach oben ═════════════════════════════════════════════════
(function(){
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'nach-oben'; b.setAttribute('aria-label', 'Zurück nach oben'); b.setAttribute('title', 'Nach oben');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let an = false;
  function pruefen(){ const x = window.scrollY > Math.max(700, window.innerHeight * 0.9); if(x !== an){ an = x; b.classList.toggle('zeigen', x); } }
  window.addEventListener('scroll', pruefen, {passive:true}); pruefen();
  b.addEventListener('click', () => { window.scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); b.blur(); });
})();
