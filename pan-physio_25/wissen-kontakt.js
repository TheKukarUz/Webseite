/* Nachrichtenformular der Wissensplattform (wissen-kontakt.html).
   Adresse kann den Bezug vorbelegen:
     ?anliegen=fehler|frage|anregung|sonstiges  &artikel=Titel  &von=wissen-xyz.html
   Gesendet wird an denselben Formspree-Endpunkt wie das Kontaktformular der Praxis,
   mit Betreff "Wissensplattform: …", damit die Nachrichten dort klar zu unterscheiden sind. */
(function(){
  var form = document.getElementById('w-form');
  if(!form) return;

  var ENDPUNKT = '/api/kontakt';   // der eigene Server leitet an Formspree weiter
  var ANLIEGEN = {
    frage: 'Frage zu einem Artikel',
    fehler: 'Fehler melden',
    anregung: 'Themenwunsch oder Anregung',
    sonstiges: 'Sonstiges'
  };

  // Bezug aus der Adresse; falls ein Server die Abfrage verwirft, auch aus dem Teil nach # lesen
  var params = new URLSearchParams(location.search || location.hash.replace(/^#/, ''));
  var artikelFeld = document.getElementById('f-artikel');
  var fehlerBox = document.getElementById('w-f-fehler');
  var senden = document.getElementById('w-f-senden');
  var danke = document.getElementById('w-f-danke');

  // Vorbelegung aus der Adresse
  var wunsch = ANLIEGEN[params.get('anliegen')];
  if(wunsch){
    [].forEach.call(form.querySelectorAll('input[name="anliegen"]'), function(r){ r.checked = (r.value === wunsch); });
  }

  // Das Feld heißt je nach Anliegen "Zu welchem Artikel?" oder "Welches Thema interessiert Sie?"
  // und merkt sich beide Eingaben getrennt.
  var THEMA = ANLIEGEN.anregung;
  var feldLabel = document.querySelector('label[for="f-artikel"]');
  var modus = 'artikel';
  var werte = {artikel: (params.get('artikel') || '').slice(0, 200), thema: (params.get('thema') || '').slice(0, 200)};
  var TEXTE = {
    artikel: {label: 'Zu welchem Artikel? ', platz: 'Titel des Artikels'},
    thema: {label: 'Welches Thema interessiert Sie? ', platz: 'z. B. Ernährung bei Arthrose'}
  };
  function setzeModus(neu){
    werte[modus] = artikelFeld.value;
    modus = neu;
    artikelFeld.value = werte[neu];
    feldLabel.firstChild.nodeValue = TEXTE[neu].label;
    artikelFeld.placeholder = TEXTE[neu].platz;
  }
  artikelFeld.value = werte.artikel;
  if(wunsch === THEMA) setzeModus('thema');
  form.addEventListener('change', function(e){
    if(e.target && e.target.name === 'anliegen') setzeModus(e.target.value === THEMA ? 'thema' : 'artikel');
  });

  // Rücksprung zum Artikel (nur Seiten dieses Bereichs zulassen)
  var von = params.get('von');
  if(von && /^wissen[-a-z0-9]*\.html$/.test(von)){
    var zur = document.getElementById('w-k-zurueck');
    var weiter = document.getElementById('w-f-weiter');
    var ziel = von === 'wissen.html' ? '&larr; Alle Artikel' : '&larr; Zurück zum Artikel';
    zur.setAttribute('href', von);
    zur.innerHTML = ziel;
    weiter.setAttribute('href', von);
    weiter.innerHTML = ziel;
  }

  // ── Markierte Stellen aus dem Artikel (siehe wissen.js, "Fehler melden") ──
  var markiert = null;
  try{
    var gesamt = JSON.parse(sessionStorage.getItem('w-fehler') || '{}') || {};
    if(von && gesamt[von] && gesamt[von].items && gesamt[von].items.length) markiert = gesamt[von];
  }catch(e){}
  var anleitung = document.getElementById('w-f-anleitung');
  var markiertHinweis = document.getElementById('w-f-markiert');

  if(markiert){
    // Anliegen und Artikel setzen, Standardtext in die Nachricht schreiben
    [].forEach.call(form.querySelectorAll('input[name="anliegen"]'), function(r){ r.checked = (r.value === ANLIEGEN.fehler); });
    if(modus !== 'artikel') setzeModus('artikel');
    if(markiert.titel) artikelFeld.value = markiert.titel.slice(0, 200);
    var teile = ['Im Artikel „' + (markiert.titel || 'Artikel') + '“ habe ich ' + (markiert.items.length === 1 ? 'folgende Stelle' : 'folgende Stellen') + ' markiert:', ''];
    markiert.items.forEach(function(it, i){
      teile.push((i + 1) + '.' + (it.abschnitt ? ' Abschnitt: ' + it.abschnitt : ''));
      teile.push('„' + it.text + '“');
      teile.push('');
    });
    teile.push('Mein Hinweis:', '');
    var nachrichtFeld = form.elements.nachricht;
    if(!nachrichtFeld.value.trim()) nachrichtFeld.value = teile.join('\n');
    markiertHinweis.innerHTML = '';
    markiertHinweis.append(document.createTextNode('Die markierten Stellen stehen oben in Ihrer Nachricht. Schreiben Sie unter „Mein Hinweis“, was nicht stimmt. '));
    var mehr = document.createElement('a');
    mehr.href = von;
    mehr.textContent = 'Weitere Stellen markieren';
    markiertHinweis.append(mehr);
    markiertHinweis.hidden = false;
    // Cursor ans Ende, damit man gleich weiterschreiben kann
    setTimeout(function(){ nachrichtFeld.focus({preventScroll: true}); nachrichtFeld.setSelectionRange(nachrichtFeld.value.length, nachrichtFeld.value.length); }, 0);
  }

  // Anleitung: bei "Fehler melden" ohne markierte Stellen
  function zeigeAnleitung(){
    var gewaehlt = form.querySelector('input[name="anliegen"]:checked');
    anleitung.hidden = !(gewaehlt && gewaehlt.value === ANLIEGEN.fehler && !markiert);
  }
  var anlLink = document.getElementById('w-f-anl-link');
  if(von && /^wissen-[-a-z0-9]+\.html$/.test(von) && von !== 'wissen-kontakt.html' && von !== 'wissen-rechtliches.html'){
    anlLink.setAttribute('href', von);
    anlLink.textContent = 'Zurück zum Artikel und Stellen markieren';
  }
  form.addEventListener('change', function(e){ if(e.target && e.target.name === 'anliegen') zeigeAnleitung(); });
  zeigeAnleitung();

  function zeigeFehler(text, feld){
    fehlerBox.textContent = text;
    fehlerBox.hidden = false;
    if(feld) feld.focus();
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    fehlerBox.hidden = true;

    var text = form.elements.nachricht.value.trim();
    var email = form.elements.email.value.trim();
    if(document.getElementById('f-gotcha').value) return;   // Spam-Falle: stillschweigend ignorieren
    if(text.length < 5) return zeigeFehler('Bitte schreiben Sie kurz, worum es geht.', form.elements.nachricht);
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return zeigeFehler('Bitte prüfen Sie die E-Mail-Adresse.', form.elements.email);
    if(!document.getElementById('f-ds').checked) return zeigeFehler('Bitte stimmen Sie der Datenschutzerklärung zu.', document.getElementById('f-ds'));

    var anliegen = form.querySelector('input[name="anliegen"]:checked').value;
    var bezug = artikelFeld.value.trim();
    var name = form.elements.name.value.trim();

    var daten = {
      _subject: 'Wissensplattform: ' + anliegen + (bezug ? ' – ' + bezug : ''),
      Quelle: 'Wissensplattform',
      Anliegen: anliegen
    };
    daten[modus === 'thema' ? 'Thema' : 'Artikel'] = bezug || '—';
    daten.Nachricht = text;
    if(markiert) daten['Links zu den Stellen'] = markiert.items.map(function(it, i){ return (i + 1) + ': ' + it.link; }).join('\n');
    if(name) daten.Name = name;
    if(email) daten.email = email;

    var label = senden.textContent;
    senden.textContent = 'Wird gesendet…';
    senden.disabled = true;

    fetch(ENDPUNKT, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify(daten)
    }).then(function(res){
      if(!res.ok) throw new Error('Formspree ' + res.status);
      form.hidden = true;
      if(markiert){
        try{
          var alle = JSON.parse(sessionStorage.getItem('w-fehler') || '{}') || {};
          delete alle[von];
          sessionStorage.setItem('w-fehler', JSON.stringify(alle));
        }catch(e){}
      }
      var termin = document.querySelector('.w-f-termin');
      if(termin) termin.hidden = true;
      danke.hidden = false;
      window.scrollTo({top: 0, behavior: 'instant'});
    }).catch(function(){
      senden.textContent = label;
      senden.disabled = false;
      zeigeFehler('Das Senden hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an benedikt@pan-physio.com.');
    });
  });
})();
