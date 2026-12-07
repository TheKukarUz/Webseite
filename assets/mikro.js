// ══ Mikrodetails: Kontext-Cursor ══════════════════════════════════════════
// Nur mit Maus (nicht am Handy) und nicht bei "Bewegung reduzieren". Der normale Mauszeiger bleibt sichtbar.
(function(){
  if(!window.matchMedia('(hover:hover) and (pointer:fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ring = document.createElement('div'); ring.className = 'mc-ring'; ring.setAttribute('aria-hidden', 'true');
  const lab = document.createElement('span'); lab.className = 'mc-label'; ring.appendChild(lab); document.body.appendChild(ring);
  const W = { de:{ open:'Öffnen', ext:'Extern' }, en:{ open:'Open', ext:'External' } };
  let x = 0, y = 0, tx = 0, ty = 0, an = false, raf = 0, text = '';

  function tick(){
    x += (tx - x) * 0.22; y += (ty - y) * 0.22;
    ring.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) ? requestAnimationFrame(tick) : 0;
  }
  function zustand(el){
    if(!el || !el.closest) return;
    const l = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'de';
    ring.classList.toggle('text', !!el.closest('input,textarea,select,[contenteditable="true"],.f-mark.hat-cv'));
    const d = el.closest('[data-cursor]');
    const wort = d ? d.getAttribute('data-cursor') : el.closest('.lz') ? W[l].open : el.closest('a[target="_blank"]') ? W[l].ext : '';
    if(wort !== text){ text = wort; lab.textContent = wort; }
    ring.classList.toggle('label', !!wort);
    ring.classList.toggle('link', !wort && !!el.closest('a,button,label,summary,[role="button"],.kf2-card'));
  }
  document.addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY;
    if(!an){ an = true; x = tx; y = ty; ring.classList.add('an'); }
    zustand(e.target);
    if(!raf) raf = requestAnimationFrame(tick);
  }, { passive:true });
  document.addEventListener('pointerdown', () => ring.classList.add('druck'));
  document.addEventListener('pointerup', () => ring.classList.remove('druck'));
  document.documentElement.addEventListener('pointerleave', () => { an = false; ring.classList.remove('an'); });
})();
