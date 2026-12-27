/* PAN Physio – kleine Bewegungs-Details (auf allen Seiten):
   Knopfdruck 96 %, Auf-/Zuklappen 180 ms, Listen mit 30 ms Versatz, Puls nach erfolgreichem Absenden.
   Wer am Gerät "Bewegung reduzieren" eingestellt hat, bekommt nichts davon. */
(function(){
  'use strict';
  const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const RAUS = 'cubic-bezier(.22,.8,.24,1)', BEIDE = 'cubic-bezier(.65,0,.35,1)';
  if(!Element.prototype.animate) return;

  // ── Erfolg: ein Ring nach dem Haken ──
  const stil = document.createElement('style');
  stil.textContent =
    '.kf2-haken,.pan-haken{position:relative;}' +
    '.pan-haken{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;margin-bottom:14px;border-radius:50%;background:rgba(30,95,91,0.15);color:var(--accent);}' +
    '.pan-haken svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}' +
    '@media (prefers-reduced-motion:no-preference){' +
    '.kf2-haken::after,.pan-haken::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid var(--accent);opacity:0;pointer-events:none;animation:pan-puls .9s .5s ease-out 1;}' +
    '@keyframes pan-puls{0%{transform:scale(1);opacity:.6}100%{transform:scale(2);opacity:0}}}';
  document.head.appendChild(stil);

  // ── Knopfdruck: kurz auf 96 % (Eigenschaft "scale", stört den Magnet-Effekt nicht) ──
  const KNOEPFE = 'button,.btn,.chip,.kf2-card,.kf2-go,.gp-btn,.w-btn,.w-back-end,.w-melden,.w-nachoben';
  document.addEventListener('pointerdown', e => {
    const b = e.button === 0 && !ruhig.matches && e.target.closest(KNOEPFE);
    if(!b || b.disabled) return;
    const rein = b.animate({ scale:['1', '0.96'] }, { duration:90, easing:'ease-out', fill:'forwards' });
    const ab = new AbortController();
    const los = () => { ab.abort(); b.animate({ scale:['0.96', '1'] }, { duration:170, easing:RAUS }); rein.cancel(); };
    addEventListener('pointerup', los, { signal:ab.signal });
    addEventListener('pointercancel', los, { signal:ab.signal });
  });

  // ── Auf- und Zuklappen (Fußnoten, Erklärungen) in 180 ms ──
  document.addEventListener('click', e => {
    const s = e.target.closest('summary');
    if(!s || e.defaultPrevented || ruhig.matches || e.target.closest('a') || s.parentElement.tagName !== 'DETAILS') return;
    e.preventDefault();
    const d = s.parentElement;
    const auf = !d.open || d.classList.contains('schliesst');
    const von = d.offsetHeight;
    if(d.panAnim){ d.panAnim.onfinish = null; d.panAnim.cancel(); }
    d.classList.toggle('schliesst', !auf);
    d.open = auf;
    const nach = d.offsetHeight;
    d.open = true;
    d.style.overflow = 'hidden'; d.style.boxSizing = 'border-box';
    d.panAnim = d.animate({ height:[von + 'px', nach + 'px'] }, { duration:180, easing:BEIDE });
    d.panAnim.onfinish = () => { d.open = auf; d.classList.remove('schliesst'); d.style.overflow = d.style.boxSizing = ''; d.panAnim = null; };
  });

  // ── Listen: Zeilen mit 30 ms Abstand einblenden ──
  function staffel(liste){
    if(ruhig.matches) return;
    Array.prototype.forEach.call(liste, (el, i) => {
      el.animate({ opacity:[0, 1], translate:['0 8px', '0 0'] }, { duration:220, delay:Math.min(i, 10) * 30, easing:RAUS, fill:'backwards' });
    });
  }
  // Handy-Menü und Wissens-Übersicht (nach Klick auf Filter, Gruppierung, Sortierung, Ansicht)
  document.addEventListener('click', e => {
    if(e.target.closest('.nav-burger') && document.body.classList.contains('menu-open')) staffel(document.querySelectorAll('.mmenu a'));
    if(e.target.closest('.w-chip,[data-view],[data-group],[data-sort]')) staffel(document.querySelectorAll('#w-list .w-item'));
  });
  // Auswahlkarten im Kontaktformular, sobald eine neue Frage erscheint
  const form = document.getElementById('kf2');
  if(form){
    const frage = () => { const h = form.querySelector('#kf2-h'); return h ? h.textContent : ''; };
    let zuletzt = frage();
    new MutationObserver(() => {
      const jetzt = frage();
      if(jetzt !== zuletzt){ zuletzt = jetzt; staffel(form.querySelectorAll('.kf2-card,.kf2-chip')); }
    }).observe(form, { childList:true });
  }
})();
