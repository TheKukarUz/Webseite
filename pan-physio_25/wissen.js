/* Eigenes, zügiges Scrollen für Sprünge (Inhaltsverzeichnis, "Zurück nach oben"):
   Dauer wächst mit der Strecke, ist aber nach oben begrenzt – auch bei sehr langen Artikeln
   dauert ein Sprung höchstens knapp eine Dreiviertelsekunde. Wischen oder Mausrad bricht ab. */
(function(){
  var lauf = 0;
  window.wScroll = function(ziel){
    var von = window.scrollY, weg = ziel - von, dist = Math.abs(weg);
    var id = ++lauf;
    var reduziert = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(reduziert || dist < 2){ window.scrollTo({top: ziel, behavior: 'instant'}); return; }
    var dauer = Math.min(750, 260 + dist * 0.03);
    var t0 = Date.now();
    function ab(){ lauf++; }
    window.addEventListener('wheel', ab, {once:true, passive:true});
    window.addEventListener('touchstart', ab, {once:true, passive:true});
    (function schritt(){
      if(id !== lauf) return;
      var p = Math.min(1, (Date.now() - t0) / dauer);
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo({top: von + weg * e, behavior: 'instant'});
      if(p < 1) setTimeout(schritt, 16);
    })();
  };
})();

/* Wissen-Bereich: Lesefortschritt (Artikel) sowie Ansicht, Gruppierung und
   Themenfilter (Übersicht). Jede Funktion tut nur etwas, wenn die passenden
   Elemente auf der Seite sind. */
(function(){

  // ── Lesefortschritt als dünner Balken oben ──
  var bar = document.getElementById('w-progress');
  var art = document.querySelector('.w-art');
  if(bar && art){
    var update = function(){
      var top = art.offsetTop;
      var total = art.offsetHeight - window.innerHeight * 0.5;
      var done = (window.scrollY - top + window.innerHeight * 0.3) / Math.max(total, 1);
      bar.style.width = Math.max(0, Math.min(1, done)) * 100 + '%';
    };
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    update();
  }

  // ── Übersicht: Liste / Kacheln, Gruppierung, Themenfilter ──
  var list = document.getElementById('w-list');
  if(!list) return;

  var TILE_COLORS = ['#E3EDE8', '#F0E6D2', '#E1E9F0', '#F1E1DE', '#E8E4F0'];
  var els = [].slice.call(list.querySelectorAll('.w-item'));
  var items = els.map(function(el, i){
    return {
      el: el,
      order: i,
      tag: el.getAttribute('data-tag') || 'Sonstiges',
      title: (el.querySelector('h2') || {}).textContent || '',
      min: parseInt(el.getAttribute('data-minuten') || ((el.textContent.match(/(\d+)\s*Min/) || [])[1]) || '0', 10),
      href: el.getAttribute('href'),
      full: '',
      hay: ''
    };
  });

  // feste Kachelfarbe pro Thema (alphabetisch sortierte Themenliste -> stabil)
  var tags = [];
  items.forEach(function(it){ if(tags.indexOf(it.tag) === -1) tags.push(it.tag); });
  tags.sort(function(a, b){ return a.localeCompare(b, 'de'); });
  items.forEach(function(it){
    it.el.style.setProperty('--tile', TILE_COLORS[tags.indexOf(it.tag) % TILE_COLORS.length]);
  });

  // Die Übersicht startet bei jedem Besuch gleich: Liste, nach Thema gruppiert, ohne Lesezeit-Sortierung.
  // Umschalten gilt nur für den aktuellen Besuch (nichts wird gespeichert).
  var state = {
    view: 'list',
    group: 'topic',
    sort: '',
    filter: 'Alle',
    query: ''
  };

  // ── Suche: Titel, Anreißer, Thema und (nach dem ersten Klick ins Feld) der Volltext ──
  function norm(s){
    s = (s || '').toLowerCase();
    if(s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/\u00df/g, 'ss');
  }
  items.forEach(function(it){
    it.hay = norm(it.el.textContent + ' ' + (it.el.getAttribute('data-keywords') || ''));
  });
  function matches(it){
    if(!state.query) return true;
    var words = norm(state.query).split(/\s+/).filter(Boolean);
    var text = it.hay + ' ' + it.full;
    return words.every(function(w){ return text.indexOf(w) !== -1; });
  }
  var indexed = false;
  function buildIndex(){
    if(indexed) return;
    indexed = true;
    items.forEach(function(it){
      if(!it.href || !window.fetch) return;
      fetch(it.href).then(function(r){ return r.ok ? r.text() : ''; }).then(function(html){
        var m = html.match(/<article[^>]*class="w-art"[^>]*>([\s\S]*?)<\/article>/);
        if(!m) return;
        var tmp = document.createElement('div');
        tmp.innerHTML = m[1].replace(/<script[\s\S]*?<\/script>/g, '');
        [].forEach.call(tmp.querySelectorAll('.w-hinweis, .w-cta, .w-back-end'), function(n){ n.parentNode.removeChild(n); });
        it.full = norm(tmp.textContent);
        if(state.query) render();
      }).catch(function(){});
    });
  }
  var searchBox = document.getElementById('w-search');
  if(searchBox){
    searchBox.addEventListener('focus', buildIndex);
    searchBox.addEventListener('input', function(){
      state.query = searchBox.value.trim();
      buildIndex();
      render();
    });
  }

  var autoAlle = false;   // "Alle" wurde beim Wechsel auf Kacheln automatisch gewählt
  var groupSeg = document.getElementById('w-group-seg');
  var box = document.getElementById('w-filter');

  function byTitle(a, b){ return a.title.localeCompare(b.title, 'de'); }

  function letterOf(title){
    var c = title.trim().charAt(0).toUpperCase();
    c = c.normalize ? c.normalize('NFD').replace(/[̀-ͯ]/g, '') : c;
    return /[A-Z]/.test(c) ? c : '#';
  }

  function makeGroup(label, group, cls, sorter){
    var sec = document.createElement('div');
    sec.className = 'w-group';
    var h = document.createElement('h3');
    h.className = 'w-group-title';
    h.appendChild(document.createTextNode(label));
    var n = document.createElement('span');
    n.textContent = group.length + ' Artikel';
    h.appendChild(n);
    var grid = document.createElement('div');
    grid.className = cls;
    group.sort(sorter).forEach(function(it){ grid.appendChild(it.el); });
    sec.appendChild(h);
    sec.appendChild(grid);
    return sec;
  }

  // ── weicher Wechsel (FLIP): Karten gleiten von ihrer alten an die neue Position ──
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var flipTimer = 0;
  function snapshot(){
    items.forEach(function(it){
      it.rect = it.el.parentNode ? it.el.getBoundingClientRect() : null;
      it.op = it.rect ? parseFloat(getComputedStyle(it.el).opacity) : 1;   // mitten in einer Animation (schnelles Umschalten) dort weitermachen
    });
  }
  var firstPaint = true;
  function play(){
    if(firstPaint){ firstPaint = false; return; }
    if(reduceMotion) return;
    var live = items.filter(function(it){ return it.el.parentNode; });
    // Ändert sich nur das Layout (Liste <-> Kacheln), gleiten die Karten an ihren neuen Platz. Ändert sich die Reihenfolge
    // (z. B. "Alle Artikel" statt nach Thema), würden sie kreuz und quer fliegen: dann blenden sie nur weich ein.
    var alt = live.filter(function(it){ return it.rect; });
    var vorher = alt.slice().sort(function(a, b){ return (a.rect.top - b.rect.top) || (a.rect.left - b.rect.left); });
    var nachher = alt.slice().sort(function(a, b){ return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; });
    var gleiteBleibt = vorher.every(function(it, i){ return it === nachher[i]; });
    live.forEach(function(it){
      var el = it.el;
      el.style.transition = 'none';
      if(it.rect && gleiteBleibt){
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + (it.rect.left - r.left) + 'px,' + (it.rect.top - r.top) + 'px)';
        el.style.opacity = String(Math.min(it.op, 0.4));
      }else{
        el.style.transform = 'translateY(14px)';
        // schon sichtbare Karten sinken nur auf halbe Deckkraft (und nie unter den Stand der laufenden Animation); nur neu erscheinende starten bei 0
        el.style.opacity = it.rect ? String(Math.min(it.op, 0.5)) : '0';
      }
    });
    void list.offsetWidth; // Startzustand festschreiben
    list.classList.add('is-animating');   // bewegte Karten fangen keine Klicks ab (sonst öffnet ein Klick auf einen Knopf versehentlich einen Artikel)
    requestAnimationFrame(function(){
      live.forEach(function(it){
        it.el.style.transition = 'transform .55s cubic-bezier(.22,.8,.2,1), opacity .45s ease';
        it.el.style.transform = '';
        it.el.style.opacity = '';
      });
      clearTimeout(flipTimer);
      flipTimer = setTimeout(function(){
        live.forEach(function(it){ it.el.style.transition = ''; });
        list.classList.remove('is-animating');
      }, 650);
    });
  }

  function render(){
    snapshot();
    var vis = items.filter(function(it){ return (state.filter === 'Alle' || it.tag === state.filter) && matches(it); });
    while(list.firstChild) list.removeChild(list.firstChild);
    list.classList.toggle('is-grid', state.view === 'grid');
    list.classList.toggle('is-grouped', vis.length > 0 && !state.sort && state.group !== 'all');
    if(groupSeg) groupSeg.hidden = false;

    if(!vis.length){
      var none = document.createElement('p');
      none.className = 'w-empty';
      none.textContent = state.query ? 'Keine Artikel zu „' + state.query + '“ gefunden.' : 'Keine Artikel in diesem Thema.';
      // Themenwunsch anbieten; der gesuchte Begriff wird ins Formular übernommen
      var wunsch = document.createElement('a');
      wunsch.href = 'wissen-kontakt.html?anliegen=anregung&von=wissen.html' + (state.query ? '&thema=' + encodeURIComponent(state.query) : '');
      wunsch.textContent = state.query ? 'Als Themenwunsch abgeben' : 'Themenwunsch abgeben';
      none.appendChild(wunsch);
      list.appendChild(none);
      list.classList.remove('is-grid');
    }else if(state.sort || state.group === 'all'){
      // Lesezeit-Reiter bzw. "Alle": eine Reihe ohne Gruppen (nach Minuten sortiert bzw. neueste zuerst)
      var dir = state.sort === 'desc' ? -1 : 1;
      var flat = document.createElement('div');
      flat.className = state.view === 'list' ? 'w-rows' : 'w-grid';
      vis.sort(state.sort
        ? function(a, b){ return dir * (a.min - b.min) || byTitle(a, b); }
        : function(a, b){ return a.order - b.order; }
      ).forEach(function(it){ flat.appendChild(it.el); });
      list.appendChild(flat);
    }else{
      var groups = {};
      vis.forEach(function(it){
        var key = state.group === 'az' ? letterOf(it.title) : it.tag;
        (groups[key] = groups[key] || []).push(it);
      });
      Object.keys(groups).sort(function(a, b){
        if(a === '#') return 1;
        if(b === '#') return -1;
        return a.localeCompare(b, 'de');
      }).forEach(function(key){
        var isList = state.view === 'list';
        // Liste: neueste zuerst (Thema) bzw. alphabetisch (A-Z); Kacheln: immer alphabetisch
        var sorter = (isList && state.group === 'topic') ? function(a, b){ return a.order - b.order; } : byTitle;
        list.appendChild(makeGroup(key, groups[key], isList ? 'w-rows' : 'w-grid', sorter));
      });
    }

    play();

    [].forEach.call(document.querySelectorAll('[data-view]'), function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-view') === state.view ? 'true' : 'false');
    });
    [].forEach.call(document.querySelectorAll('[data-group]'), function(b){
      b.setAttribute('aria-pressed', !state.sort && b.getAttribute('data-group') === state.group ? 'true' : 'false');
    });
    [].forEach.call(document.querySelectorAll('[data-sort]'), function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-sort') === state.sort ? 'true' : 'false');
    });
  }

  [].forEach.call(document.querySelectorAll('[data-view]'), function(b){
    b.addEventListener('click', function(){
      var neu = b.getAttribute('data-view');
      // Kacheln zeigen standardmäßig alle Artikel ohne Themen-Überschriften; zurück zur Liste wieder nach Thema
      if(neu !== state.view){
        if(neu === 'grid' && state.group === 'topic'){ state.group = 'all'; autoAlle = true; }
        else if(neu === 'list' && state.group === 'all' && autoAlle){ state.group = 'topic'; }
        if(neu === 'list') autoAlle = false;
      }
      state.view = neu;
      render();
    });
  });
  [].forEach.call(document.querySelectorAll('[data-group]'), function(b){
    b.addEventListener('click', function(){
      state.group = b.getAttribute('data-group');
      autoAlle = false;
      state.sort = '';
      render();
    });
  });
  // Lesezeit-Reiter: erneut anklicken schaltet ihn wieder aus
  [].forEach.call(document.querySelectorAll('[data-sort]'), function(b){
    b.addEventListener('click', function(){
      var v = b.getAttribute('data-sort');
      state.sort = state.sort === v ? '' : v;
      render();
    });
  });

  // Themenfilter: erscheint automatisch, sobald es mindestens zwei Themen gibt
  if(box && tags.length >= 2){
    box.hidden = false;
    // Themen, die keinen eigenen Filterknopf bekommen sollen (die Artikel bleiben in der Liste sichtbar)
    var OHNE_FILTERKNOPF = ['Künstliche Intelligenz'];
    ['Alle'].concat(tags.filter(function(t){ return OHNE_FILTERKNOPF.indexOf(t) === -1; })).forEach(function(label, i){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'w-chip' + (i === 0 ? ' active' : '');
      b.textContent = label;
      b.addEventListener('click', function(){
        [].forEach.call(box.querySelectorAll('.w-chip'), function(x){ x.classList.toggle('active', x === b); });
        state.filter = label;
        render();
      });
      box.appendChild(b);
    });
  }

  render();

})();


/* Partikelband im Kopfbereich der Übersicht: feine grüne Punkte, die sich wie
   ein langsam drehendes Band horizontal durchs Bild ziehen. Pausiert, wenn der
   Tab oder der Bereich nicht sichtbar ist; bei "Bewegung reduzieren" nur ein
   ruhiges Standbild. */
(function(){
  var cv = document.querySelector('.w-ribbon');
  if(!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  if(!ctx) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;

  // Drei Bänder: ein kräftiges dunkelgrünes, ein feineres hellgrünes und ein schnelleres, engeres
  var RIBBONS = [
    { cy: 0.58, amp: 0.12, k: 1.15, s: 0.045, tw: 2.0, ts: 0.060, R: 0.27, n: 11000, rgb: '24,88,84' },
    { cy: 0.62, amp: 0.08, k: 1.70, s: -0.060, tw: 2.9, ts: -0.050, R: 0.17, n: 6500, rgb: '60,150,126' },
    { cy: 0.60, amp: 0.09, k: 2.30, s: 0.050, tw: 3.6, ts: 0.070, R: 0.14, n: 7500, rgb: '40,120,104' }
  ];

  var W = 0, H = 0, dpr = 1;
  var parts = [];
  var raf = 0, inView = true, t0 = performance.now();

  function rnd(){ return Math.random(); }

  RIBBONS.forEach(function(r, ri){
    var count = Math.round(r.n * (window.innerWidth < 700 ? 0.5 : 1));
    for(var i = 0; i < count; i++){
      parts.push({
        r: ri,
        u: rnd(),
        th: rnd() * TAU,
        jx: (rnd() + rnd() + rnd() - 1.5) * 0.012,
        jy: (rnd() + rnd() + rnd() - 1.5) * 0.030,
        sz: 0.55 + rnd() * 1.0,
        fl: rnd() * TAU
      });
    }
  });

  function size(){
    var rect = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(t){
    ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < parts.length; i++){
      var p = parts[i], r = RIBBONS[p.r];
      var u = p.u;
      // Mittellinie: zwei überlagerte, wandernde Wellen
      var c = H * r.cy + H * r.amp * (
        Math.sin(TAU * (r.k * u - r.s * t)) +
        0.5 * Math.sin(TAU * (r.k * 2.3 * u - r.s * 1.7 * t) + 1.3)
      );
      // Drehung des Bandes entlang der Länge
      var a = p.th + TAU * (r.tw * u - r.ts * t);
      // Dicke schwankt leicht, an den Enden läuft das Band aus
      var env = Math.min(1, 5 * u * (1 - u) * 1.6);
      var rad = H * r.R * (0.7 + 0.3 * Math.sin(TAU * (0.9 * u - r.s * t) + p.r)) * env;
      var x = (u + p.jx) * W;
      var y = c + rad * Math.cos(a) + p.jy * H * 0.5;
      var z = 0.5 + 0.5 * Math.sin(a);               // 0 = hinten, 1 = vorn
      var tw = 0.85 + 0.15 * Math.sin(p.fl + t * 1.4); // minimales Funkeln
      ctx.globalAlpha = Math.min(1, (0.22 + 0.85 * z) * tw * (0.35 + 0.65 * env));
      ctx.fillStyle = 'rgb(' + r.rgb + ')';
      var s = p.sz * (0.7 + 0.6 * z);
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now){
    raf = 0;
    if(document.hidden || !inView) return;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(frame);
  }
  function start(){
    if(reduce || raf) return;
    raf = requestAnimationFrame(frame);
  }

  size();
  if(reduce){
    draw(4);
  }else{
    start();
  }

  if(window.ResizeObserver){
    new ResizeObserver(function(){ size(); if(reduce) draw(4); }).observe(cv.parentNode);
  }else{
    window.addEventListener('resize', function(){ size(); if(reduce) draw(4); });
  }
  if(window.IntersectionObserver){
    new IntersectionObserver(function(es){
      inView = es[0].isIntersecting;
      if(inView) start();
    }).observe(cv.parentNode);
  }
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) start(); });
})();


/* Fußnoten im Artikel: Klick auf die Zahl öffnet den Block und scrollt weich zur
   Fußnote, der Pfeil dahinter springt zurück zur Textstelle. */
(function(){
  var box = document.getElementById('fussnoten');
  if(!box && !document.querySelector('.w-fn-ref')) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastRef = {};   // Fußnotennummer -> zuletzt angeklickte Textstelle

  function scrollTo(el, instant){
    var r = el.getBoundingClientRect();
    var y = r.top + window.scrollY - Math.max(96, (window.innerHeight - r.height) / 2);
    if(reduce || instant) window.scrollTo({top: y, behavior: 'instant'});
    else window.wScroll(y);
  }
  function openBox(){ if(box && !box.open) box.open = true; }
  function flash(li){
    li.classList.remove('w-fn-hit');
    void li.offsetWidth;
    li.classList.add('w-fn-hit');
    clearTimeout(li._hit);
    li._hit = setTimeout(function(){ li.classList.remove('w-fn-hit'); }, 2400);
  }
  function goFootnote(id, instant){
    var li = document.getElementById(id);
    if(!li) return;
    openBox();
    setTimeout(function(){
      scrollTo(li, instant);
      flash(li);
      if(!li.hasAttribute('tabindex')) li.setAttribute('tabindex', '-1');
      try{ li.focus({preventScroll: true}); }catch(e){}
    }, 0);
  }

  document.addEventListener('click', function(e){
    var a = e.target.closest ? e.target.closest('a') : null;
    if(!a) return;
    var href = a.getAttribute('href') || '';
    if(a.closest('.w-fn-ref') && href.indexOf('#fn-') === 0){
      e.preventDefault();
      lastRef[href.slice(4)] = a;
      goFootnote(href.slice(1));
    }else if(a.classList.contains('w-fn-back') && href.indexOf('#fnref-') === 0){
      e.preventDefault();
      var target = lastRef[href.slice(7)] || document.getElementById(href.slice(1));
      if(target){
        scrollTo(target);
        try{ target.focus({preventScroll: true}); }catch(err){}
      }
    }
  });

  // Studienangabe: der Teil vor dem ersten " · " (z. B. "Karjalainen et al., 2021") wird etwas kräftiger
  [].forEach.call(document.querySelectorAll('.w-fn-quelle'), function(q){
    if(q.children.length) return;
    var t = q.textContent, i = t.indexOf(' · ');
    if(i < 1) return;
    var strong = document.createElement('strong');
    strong.textContent = t.slice(0, i);
    q.textContent = '';
    q.appendChild(strong);
    q.appendChild(document.createTextNode(t.slice(i)));
  });

  // "ausklappen" <-> "einklappen" in der Überschrift des Blocks
  if(box){
    var sum = box.querySelector('summary');
    box.addEventListener('toggle', function(){
      if(!sum) return;
      sum.textContent = box.open
        ? sum.textContent.replace('ausklappen', 'einklappen')
        : sum.textContent.replace('einklappen', 'ausklappen');
    });
  }

  // Aufruf mit Adresse #fn-N oder #fussnoten: Block öffnen und hinscrollen
  function fromHash(instant){
    var h = location.hash;
    if(!/^#(fn-\d+|fussnoten)$/.test(h)) return;
    var el = document.getElementById(h.slice(1));
    if(!el) return;
    openBox();
    setTimeout(function(){
      scrollTo(el, instant);
      if(el.tagName === 'LI') flash(el);
    }, 60);
  }
  fromHash(true);
  window.addEventListener('hashchange', function(){ fromHash(false); });
})();

/* Inhaltsverzeichnis für lange Artikel (mit Zwischenüberschriften): am Rand
   mitlaufend, Sprung per Klick, das aktuelle Kapitel wird hervorgehoben und
   mit seinen Unterpunkten geöffnet. Auf schmalen Bildschirmen ein
   einklappbarer Block über dem Text. */
(function(){
  var art = document.querySelector('.w-art');
  if(!art) return;
  var h2s = [].slice.call(art.querySelectorAll('.artikel-h2'));
  // Verzeichnis, sobald es genug zu gliedern gibt: Unterkapitel oder mindestens vier Kapitel
  if(!(art.querySelectorAll('.artikel-h3').length >= 3 && h2s.length >= 2) && h2s.length < 4) return;

  var sums = art.querySelector('.artikel-summary');
  var quellen = art.querySelector('.artikel-quellen');
  var n = 0;
  function id(el, prefix){
    if(!el.id) el.id = prefix + (++n);
    return el.id;
  }

  var kapitel = [];
  h2s.forEach(function(h){
    var sec = h.closest('.artikel-section') || h.parentNode;
    var subs = [].slice.call(sec.querySelectorAll('.artikel-h3')).map(function(s){
      return {el: s, id: id(s, 'z-'), text: s.textContent.trim()};
    });
    kapitel.push({el: h, id: id(h, 'k-'), text: h.textContent.trim(), subs: subs});
  });

  var nav = document.createElement('details');
  nav.className = 'w-toc';
  nav.setAttribute('aria-label', 'Inhaltsverzeichnis');
  var html = '<summary>Inhalt</summary><ol class="w-toc-liste">';
  function esc(t){ var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  // "Kapitel 3: Titel" -> kleine Zeile "Kapitel 3" über dem Titel
  function kopf(t){
    var m = t.match(/^(Einleitung|Kapitel\s+\d+):\s*(.+)$/);
    return m ? '<small>' + esc(m[1]) + '</small><span>' + esc(m[2]) + '</span>' : '<span>' + esc(t) + '</span>';
  }
  if(sums){ html += '<li class="w-toc-k"><a href="#' + id(sums, 'kurz-') + '"><span>Das Wichtigste in Kürze</span></a></li>'; }
  kapitel.forEach(function(k){
    html += '<li class="w-toc-k" data-k="' + k.id + '"><a href="#' + k.id + '">' + kopf(k.text) + '</a><div class="w-toc-sub"><ol>';
    k.subs.forEach(function(s){ html += '<li><a href="#' + s.id + '">' + esc(s.text) + '</a></li>'; });
    html += '</ol></div></li>';
  });
  if(quellen){
    var qkopf = quellen.querySelector('.section-eyebrow');
    html += '<li class="w-toc-k"><a href="#' + id(quellen, 'quellen-') + '"><span>' + esc(qkopf ? qkopf.textContent.trim() : 'Quellen') + '</span></a></li>';
  }
  html += '</ol>';
  nav.innerHTML = html;
  art.insertBefore(nav, art.firstChild);

  // breit: immer offen am Rand; schmal: eingeklappt über dem Text
  var breit = window.matchMedia('(min-width:1280px)');
  function layout(){ nav.open = breit.matches; }
  layout();
  if(breit.addEventListener) breit.addEventListener('change', layout);
  nav.querySelector('summary').addEventListener('click', function(e){ if(breit.matches) e.preventDefault(); });
  // Klick: (schmal erst einklappen, sonst verrutscht das Ziel) und dann zügig hinscrollen
  nav.addEventListener('click', function(e){
    var a = e.target.closest('a');
    if(!a) return;
    var ziel = document.getElementById(a.getAttribute('href').slice(1));
    if(!ziel) return;
    e.preventDefault();
    if(!breit.matches) nav.open = false;
    if(history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
    window.wScroll(ziel.getBoundingClientRect().top + window.scrollY - 84);
  });

  // Hervorhebung des aktuellen Kapitels und Unterpunkts beim Lesen
  var links = {};
  [].forEach.call(nav.querySelectorAll('a'), function(a){ links[a.getAttribute('href').slice(1)] = a; });
  var punkte = [];
  kapitel.forEach(function(k){
    punkte.push({id: k.id, k: k.id, el: k.el});
    k.subs.forEach(function(s){ punkte.push({id: s.id, k: k.id, el: s.el}); });
  });
  var aktuellK = null, aktuellP = null;
  function markiere(){
    // am Rand nur zeigen, solange der Text im Bild ist (nicht über Kopf und Fuß der Seite)
    var ar = art.getBoundingClientRect();
    nav.classList.toggle('versteckt', ar.top > 120 || ar.bottom < window.innerHeight * 0.6);
    var y = window.scrollY + window.innerHeight * 0.3;
    var cur = null;
    for(var i = 0; i < punkte.length; i++){
      if(punkte[i].el.getBoundingClientRect().top + window.scrollY <= y) cur = punkte[i]; else break;
    }
    if(quellen && quellen.getBoundingClientRect().top + window.scrollY <= y) cur = null;
    var kid = cur ? cur.k : null, pid = cur ? cur.id : null;
    if(kid === aktuellK && pid === aktuellP) return;
    if(aktuellP && links[aktuellP]) links[aktuellP].classList.remove('aktiv');
    if(aktuellK){ var alt = nav.querySelector('[data-k="' + aktuellK + '"]'); if(alt) alt.classList.remove('offen'); }
    aktuellK = kid; aktuellP = pid;
    if(pid && links[pid]) links[pid].classList.add('aktiv');
    if(kid){
      var neu = nav.querySelector('[data-k="' + kid + '"]');
      if(neu) neu.classList.add('offen');
      var a = links[pid];
      if(a && breit.matches){ // aktiven Punkt im Seitenverzeichnis sichtbar halten
        var r = a.getBoundingClientRect(), b = nav.getBoundingClientRect();
        if(r.top < b.top + 40 || r.bottom > b.bottom - 20) nav.scrollTop += r.top - b.top - nav.clientHeight / 2;
      }
    }
  }
  window.addEventListener('scroll', markiere, {passive:true});
  window.addEventListener('resize', markiere);
  markiere();
})();

/* "Zurück nach oben" in jedem Artikel: erscheint, sobald man ein Stück gelesen hat,
   und bleibt dann an der Ecke stehen, egal wo im Text man ist. */
(function(){
  var art = document.querySelector('.w-art');
  if(!art) return;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'w-nachoben';
  btn.setAttribute('aria-label', 'Zurück nach oben');
  btn.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Zurück nach oben</span>';
  document.body.appendChild(btn);

  function zeige(){ btn.classList.toggle('sichtbar', window.scrollY > 320); }
  window.addEventListener('scroll', zeige, {passive:true});
  window.addEventListener('resize', zeige);
  zeige();

  btn.addEventListener('click', function(){
    window.wScroll(0);
    if(history.replaceState && location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
})();

/* Nachrichten und Fehlermeldungen laufen über das Formular der Wissensplattform.
   Artikel, die noch mit dem alten Link zur Praxis-Kontaktseite erzeugt wurden, werden
   hier umgestellt (mit Artikel-Bezug); der Termin-Knopf bleibt bei der Praxis. */
(function(){
  var art = document.querySelector('.w-art');
  var datei = location.pathname.split('/').pop() || '';
  if(datei && !/\.html$/.test(datei)) datei += '.html';   // manche Server blenden ".html" aus
  if(!art || !/^wissen-.+\.html$/.test(datei) || datei === 'wissen-kontakt.html') return;
  var h1 = document.querySelector('h1');
  var titel = h1 ? h1.textContent.trim() : '';
  function ziel(anliegen){
    var q = 'wissen-kontakt.html?anliegen=' + anliegen;
    if(datei !== 'wissen-rechtliches.html' && titel) q += '&artikel=' + encodeURIComponent(titel);
    return q + '&von=' + encodeURIComponent(datei);
  }
  [].forEach.call(document.querySelectorAll('a[href$="index.html#kontakt"]'), function(a){
    var t = a.textContent.trim();
    if(t === 'Fehler melden') a.setAttribute('href', ziel('fehler'));
    else if(t === 'Nachricht schreiben') a.setAttribute('href', ziel('frage'));
  });
  var kopf = document.querySelector('.w-bar-links');
  if(kopf && !kopf.querySelector('a[href^="wissen-kontakt"]')){
    var k = document.createElement('a');
    k.href = 'wissen-kontakt.html';
    k.textContent = 'Kontakt';
    var praxis = kopf.querySelector('a');
    if(praxis && praxis.nextSibling) kopf.insertBefore(k, praxis.nextSibling); else kopf.appendChild(k);
  }
  // Zeile unter dem "Alle Artikel"-Knopf: Themenwunsch anbieten (nicht auf der Seite der rechtlichen Hinweise)
  var zurueck = document.querySelector('.w-back-end');
  if(zurueck && datei !== 'wissen-rechtliches.html' && !document.querySelector('.w-themenzeile')){
    var zeile = document.createElement('p');
    zeile.className = 'w-themenzeile';
    zeile.innerHTML = 'Fehlt Ihnen ein Thema? <a href="wissen-kontakt.html?anliegen=anregung&von=' + encodeURIComponent(datei) + '">Themenwunsch abgeben</a>';
    zurueck.parentNode.insertBefore(zeile, zurueck.nextSibling);
  }
  var fuss = document.querySelector('.w-foot-links');
  if(fuss && !fuss.querySelector('a[href^="wissen-kontakt"]')){
    var l = document.createElement('a');
    l.href = 'wissen-kontakt.html';
    l.textContent = 'Nachricht schreiben';
    var alle = fuss.querySelector('a[href="wissen.html"]');
    if(alle && alle.nextSibling) fuss.insertBefore(l, alle.nextSibling); else fuss.appendChild(l);
  }
})();

/* "Fehler melden" per Markierung: Der Stift-Knopf schaltet den Markier-Modus ein. Markierte Stellen
   werden gelb hinterlegt und gemerkt (nur in dieser Sitzung des Browsers); "Fehler melden →" führt ins
   Formular, wo die Stellen schon in der Nachricht stehen. */
(function(){
  var art = document.querySelector('.w-art');
  var datei = location.pathname.split('/').pop() || '';
  if(datei && !/\.html$/.test(datei)) datei += '.html';
  if(!art || !/^wissen-.+\.html$/.test(datei) || datei === 'wissen-kontakt.html') return;

  var h1 = document.querySelector('h1');
  var titel = h1 ? h1.textContent.trim() : '';
  var KEY = 'w-fehler', MAX = 5, MAXLEN = 400;
  var kannHervorheben = !!(window.CSS && CSS.highlights && window.Highlight);
  var items = [];   // {raw, text, abschnitt, link}
  var ranges = [];  // passend zu items
  var modus = false;
  var meldung = '';

  // ── Speicher (nur für diese Browser-Sitzung) ──
  function leseAlle(){
    try{ return JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; }catch(e){ return {}; }
  }
  function speichere(){
    try{
      var m = leseAlle();
      if(items.length) m[datei] = {titel: titel, items: items}; else delete m[datei];
      sessionStorage.setItem(KEY, JSON.stringify(m));
    }catch(e){}
  }

  // ── Text einer Markierung wiederfinden (nach Neuladen) ──
  function finde(raw){
    var w = document.createTreeWalker(art, NodeFilter.SHOW_TEXT, {acceptNode: function(n){
      return n.parentNode.closest('.w-toc,.w-melden-leiste,script,style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }});
    var knoten = [], text = '', n;
    while((n = w.nextNode())){ knoten.push({n: n, start: text.length}); text += n.data; }
    var i = text.indexOf(raw);
    if(i < 0 || !raw) return null;
    function pos(off){
      for(var k = knoten.length - 1; k >= 0; k--) if(knoten[k].start <= off) return [knoten[k].n, off - knoten[k].start];
      return null;
    }
    var a = pos(i), b = pos(i + raw.length - 1);
    if(!a || !b) return null;
    var r = document.createRange();
    r.setStart(a[0], a[1]);
    r.setEnd(b[0], b[1] + 1);
    return r;
  }

  function abschnittVon(r){
    var koepfe = [].slice.call(art.querySelectorAll('.artikel-h2,.artikel-h3,.artikel-summary .section-eyebrow,.artikel-quellen .section-eyebrow'));
    var h2 = null, h3 = null;
    koepfe.forEach(function(h){
      if(h.contains(r.startContainer) || (h.compareDocumentPosition(r.startContainer) & Node.DOCUMENT_POSITION_FOLLOWING)){
        if(h.classList.contains('artikel-h3')) h3 = h; else { h2 = h; h3 = null; }
      }
    });
    return [h2, h3].filter(Boolean).map(function(h){ return h.textContent.replace(/\s+/g, ' ').trim(); }).join(' › ');
  }

  // Link, der den Artikel öffnet und die Stelle hervorhebt ("Textfragment"-Link)
  function fragmentLink(text){
    function enc(s){ return encodeURIComponent(s).replace(/-/g, '%2D'); }
    var w = text.split(' ');
    var t = w.length < 7 ? enc(text) : enc(w.slice(0, 3).join(' ')) + ',' + enc(w.slice(-3).join(' '));
    return 'https://www.pan-physio.com/pan-physio_25/' + datei + '#:~:text=' + t;
  }

  // ── Oberfläche ──
  var knopf = document.createElement('button');
  knopf.type = 'button';
  knopf.className = 'w-melden';
  knopf.setAttribute('aria-pressed', 'false');
  knopf.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 13.5l.7-3L11 2.7a1.3 1.3 0 0 1 1.8 0l.5.5a1.3 1.3 0 0 1 0 1.8L5.5 12.8l-3 .7z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.8 3.9l2.3 2.3" stroke="currentColor" stroke-width="1.4"/></svg><span>Fehler melden</span><span class="w-melden-n"></span>';
  var leiste = document.createElement('div');
  leiste.className = 'w-melden-leiste';
  leiste.setAttribute('role', 'region');
  leiste.setAttribute('aria-label', 'Markierte Stellen');
  leiste.hidden = true;
  document.body.appendChild(leiste);
  document.body.appendChild(knopf);

  function esc(t){ var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  function kurz(t, n){ return t.length > n ? t.slice(0, n - 1) + '…' : t; }

  function zeichne(){
    if(!kannHervorheben) return;
    if(!ranges.length){ CSS.highlights.delete('w-melden'); return; }
    var hl = new Highlight();
    ranges.forEach(function(r){ if(r) hl.add(r); });
    CSS.highlights.set('w-melden', hl);
  }

  function render(){
    document.body.classList.toggle('w-melden-modus', modus);
    knopf.classList.toggle('aktiv', modus);
    knopf.setAttribute('aria-pressed', modus ? 'true' : 'false');
    knopf.querySelector('.w-melden-n').textContent = items.length ? '(' + items.length + ')' : '';
    leiste.hidden = !(modus || items.length);
    if(leiste.hidden) return;

    var h = '';
    if(!items.length){
      h += '<p class="w-melden-text">Markieren Sie die Stelle mit dem Fehler. Beim Weiterlesen können Sie weitere Stellen markieren.</p>';
    }else{
      h += '<p class="w-melden-text"><strong>' + items.length + (items.length === 1 ? ' Stelle' : ' Stellen') + ' markiert</strong>' +
           (modus ? ' – Sie können weiterlesen und weitere markieren.' : '') + '</p><ol class="w-melden-liste">';
      items.forEach(function(it, i){
        h += '<li><span>' + esc(kurz(it.text, 70)) + '</span><button type="button" data-weg="' + i + '" aria-label="Markierung entfernen">&times;</button></li>';
      });
      h += '</ol>';
    }
    if(meldung) h += '<p class="w-melden-info">' + esc(meldung) + '</p>';
    h += '<div class="w-melden-aktionen">';
    if(items.length){
      var q = 'anliegen=fehler&artikel=' + encodeURIComponent(titel) + '&von=' + encodeURIComponent(datei);
      // zusätzlich nach dem #, falls ein Server beim Umleiten die Abfrage verwirft
      h += '<a class="w-melden-los" href="wissen-kontakt.html?' + q + '#' + q + '">Fehler melden &rarr;</a>';
      h += '<button type="button" class="w-melden-leer" data-leer="1">Alle entfernen</button>';
    }
    h += '<button type="button" class="w-melden-ende" data-ende="1">' + (modus ? 'Markieren beenden' : 'Markieren fortsetzen') + '</button></div>';
    leiste.innerHTML = h;
  }

  function hinweis(t){
    meldung = t;
    render();
    setTimeout(function(){ meldung = ''; render(); }, 4500);
  }

  // ── Markieren ──
  function erfasse(){
    if(!modus) return;
    var sel = window.getSelection();
    if(!sel || sel.isCollapsed || !sel.rangeCount) return;
    var r = sel.getRangeAt(0);
    var anc = r.commonAncestorContainer;
    var el = anc.nodeType === 1 ? anc : anc.parentNode;
    if(!el || !art.contains(el) || el.closest('.w-toc,.w-melden-leiste')) return;

    // Auswahl auf ganze Wörter erweitern (Anfang und Ende dürfen nicht mitten im Wort liegen)
    r = r.cloneRange();
    if(r.startContainer.nodeType === 3){
      var so = r.startOffset, sd = r.startContainer.data;
      while(so > 0 && !/\s/.test(sd.charAt(so - 1))) so--;
      r.setStart(r.startContainer, so);
    }
    if(r.endContainer.nodeType === 3){
      var eo = r.endOffset, ed = r.endContainer.data;
      while(eo < ed.length && !/\s/.test(ed.charAt(eo))) eo++;
      r.setEnd(r.endContainer, eo);
    }
    var raw = r.toString();
    if(raw.replace(/\s+/g, ' ').trim().length < 3) return;
    if(raw.length > MAXLEN) raw = raw.slice(0, MAXLEN);
    var text = raw.replace(/\s+/g, ' ').trim();

    if(items.some(function(x){ return x.raw === raw; })){ sel.removeAllRanges(); return; }
    if(items.length >= MAX){
      sel.removeAllRanges();
      hinweis('Es sind höchstens ' + MAX + ' Stellen möglich. Bitte entfernen Sie zuerst eine.');
      return;
    }
    items.push({raw: raw, text: text, abschnitt: abschnittVon(r), link: fragmentLink(text)});
    ranges.push(finde(raw) || r.cloneRange());
    sel.removeAllRanges();
    speichere();
    zeichne();
    render();
  }

  var warte = null;
  document.addEventListener('mouseup', function(e){
    if(!modus || (e.target.closest && e.target.closest('.w-melden-leiste,.w-melden'))) return;
    setTimeout(erfasse, 0);
  });
  document.addEventListener('selectionchange', function(){   // Handy und Tastatur: kurz warten, bis die Auswahl fertig ist
    if(!modus) return;
    clearTimeout(warte);
    warte = setTimeout(erfasse, 900);
  });

  function entferne(i){
    items.splice(i, 1);
    ranges.splice(i, 1);
    speichere();
    zeichne();
    render();
  }

  knopf.addEventListener('click', function(){
    modus = !modus;
    render();
  });
  leiste.addEventListener('click', function(e){
    var b = e.target.closest('button');
    if(!b) return;
    if(b.hasAttribute('data-weg')) entferne(parseInt(b.getAttribute('data-weg'), 10));
    else if(b.hasAttribute('data-leer')){ items = []; ranges = []; speichere(); zeichne(); render(); }
    else if(b.hasAttribute('data-ende')){ modus = !modus; render(); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modus){ modus = false; render(); }
  });

  // Gemerkte Stellen dieses Artikels wiederherstellen (Neuladen, Rückkehr aus dem Formular)
  var alt = (leseAlle()[datei] || {}).items || [];
  alt.forEach(function(it){
    if(!it || !it.raw) return;
    items.push(it);
    ranges.push(finde(it.raw));
  });
  zeichne();
  render();
})();
