/* PAN Physio — neue Startseite: Sprache, Bewegung, Mausreaktionen.
   Reihenfolge im HTML: translations.js → site.js → kf2.js */

// ══ Sprache (DE/EN) ═══════════════════════════════════════════════════
let currentLang = localStorage.getItem('pan-lang') || 'de';

function setLang(lang){
  const t = TRANSLATIONS[lang];
  if(!t){ console.warn('setLang: keine Übersetzung für', lang); return; }
  currentLang = lang;
  try{ localStorage.setItem('pan-lang', lang); }catch(e){}
  document.documentElement.lang = lang;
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
}
document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));
document.addEventListener('DOMContentLoaded', () => { if(currentLang !== 'de') setLang(currentLang); });
const jahr = document.getElementById('footer-year'); if(jahr) jahr.textContent = new Date().getFullYear();

// ══ Fenster (Impressum, Datenschutz, Gutschein) ═══════════════════════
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

// ══ Kopfzeile, Fortschritt, Mobilmenü ═════════════════════════════════
(function(){
  const nav = document.getElementById('nav'), bar = document.getElementById('progress');
  function onScroll(){
    nav.classList.toggle('scrolled', window.scrollY > 20);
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
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.spot,.lz,.pb,#termin-slogan');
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
  const cv = document.querySelector('.ribbon'); if(!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d'); if(!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const RIBBONS = [
    {cy:0.62, amp:0.10, k:1.15, s:0.045,  tw:2.0, ts:0.060,  R:0.24, n:7000, rgb:'24,88,84'},
    {cy:0.66, amp:0.07, k:1.70, s:-0.060, tw:2.9, ts:-0.050, R:0.15, n:4200, rgb:'60,150,126'},
    {cy:0.64, amp:0.08, k:2.30, s:0.050,  tw:3.6, ts:0.070,  R:0.12, n:4800, rgb:'40,120,104'}
  ];
  const scale = window.innerWidth < 700 ? 0.45 : 1, parts = [];
  RIBBONS.forEach((r, ri) => { const c = Math.round(r.n * scale); for(let i = 0; i < c; i++) parts.push({r:ri, u:Math.random(), th:Math.random() * TAU, jx:(Math.random() + Math.random() + Math.random() - 1.5) * 0.012, jy:(Math.random() + Math.random() + Math.random() - 1.5) * 0.03, sz:0.6 + Math.random() * 1.1, fl:Math.random() * TAU, ox:0, oy:0}); });

  let W = 0, H = 0, dpr = 1, raf = 0, inView = true, last = performance.now(), tAcc = 0;
  const m = {x:-9999, y:-9999, on:false};
  function size(){ const r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2); W = Math.max(1, r.width | 0); H = Math.max(1, r.height | 0); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function draw(t){
    ctx.clearRect(0, 0, W, H);
    const R2 = 130 * 130;
    for(let i = 0; i < parts.length; i++){
      const p = parts[i], r = RIBBONS[p.r], u = p.u;
      const c = H * r.cy + H * r.amp * (Math.sin(TAU * (r.k * u - r.s * t)) + 0.5 * Math.sin(TAU * (r.k * 2.3 * u - r.s * 1.7 * t) + 1.3));
      const a = p.th + TAU * (r.tw * u - r.ts * t);
      const env = Math.min(1, 5 * u * (1 - u) * 1.6);
      const rad = H * r.R * (0.7 + 0.3 * Math.sin(TAU * (0.9 * u - r.s * t) + p.r)) * env;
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
  function frame(now){ raf = 0; if(document.hidden || !inView) return; tAcc += (now - last) / 1000; last = now; draw(tAcc); raf = requestAnimationFrame(frame); }
  function start(){ if(reduce || raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  size(); if(reduce) draw(4); else start();
  const host = cv.parentNode;
  if(window.ResizeObserver) new ResizeObserver(() => { size(); if(reduce) draw(4); }).observe(host); else window.addEventListener('resize', size);
  if(window.IntersectionObserver) new IntersectionObserver(es => { inView = es[0].isIntersecting; if(inView) start(); }).observe(host);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) start(); });
  host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.on = true; }, {passive:true});
  host.addEventListener('pointerleave', () => { m.on = false; });
})();
