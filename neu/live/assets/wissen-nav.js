// Kopfzeile der neuen Webseite auf den Seiten der Wissensplattform: gleiches Verhalten wie auf den anderen Unterseiten
// (Rahmenlinie beim Scrollen, Ausblenden beim Runterscrollen, Mobilmenü, gleitende Markierung hinter den Links).
(function(){
  const nav = document.getElementById('nav'); if(!nav) return;
  let lastY = window.scrollY;
  function onScroll(){
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 20);
    if(!document.body.classList.contains('menu-open') && !nav.contains(document.activeElement)){
      if(y > 420 && y > lastY + 6) nav.classList.add('versteckt'); else if(y < lastY - 6 || y < 200) nav.classList.remove('versteckt');
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  const burger = document.getElementById('burger');
  if(burger) burger.addEventListener('click', () => document.body.classList.toggle('menu-open'));
  document.querySelectorAll('.mmenu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
  const ul = document.querySelector('.nav-links'), ind = document.querySelector('.nav-ind');
  if(ul && ind){
    ul.querySelectorAll('a').forEach(a => a.addEventListener('pointerenter', () => {
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + a.parentNode.offsetLeft + 'px)';
      ind.style.opacity = '1';
    }));
    ul.addEventListener('pointerleave', () => { ind.style.opacity = '0'; });
  }
})();
