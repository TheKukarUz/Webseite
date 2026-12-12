// Rezension schreiben: Fenster mit kleinem Formular (Vorname, Ort, Sterne, Text, Einwilligungen).
// Sendet an /api/kontakt (eigener Server -> Formspree) wie das Kontaktformular. Nichts wird automatisch veroeffentlicht:
// Die Rezension kommt per Mail zum Inhaber, wird geprueft und erst dann von Hand auf die Seite gesetzt.
(function(){
  const knopf = document.getElementById('rv-open');
  if(!knopf) return;
  const ENDPUNKT = '/api/kontakt';
  const LOKAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';   // am eigenen Rechner wird nichts verschickt
  const T = {
    de: {
      eyebrow: 'Ihre Erfahrung', titel: 'Rezension <em>schreiben</em>',
      sub: 'Teilen Sie Ihre Erfahrung mit PAN Physio. Jede Rezension wird vor Veröffentlichung geprüft.',
      vorname: 'Vorname *', vorname_ph: 'Max', ort: 'Ort', ort_ph: 'Wels', sterne: 'Bewertung *', text: 'Ihre Rezension *',
      text_ph: 'Beschreiben Sie Ihre Erfahrung mit PAN Physio …',
      hinweis: 'Bitte nennen Sie keine Gesundheitsdetails und keine Namen Dritter. Der Text wird öffentlich sichtbar.',
      ds: 'Ich habe die <a href="#" class="rv-dslink">Datenschutzerklärung</a> gelesen und stimme der Verarbeitung meiner Daten zu.',
      pub: 'Ich bin damit einverstanden, dass meine Rezension mit Vorname und Ort (sofern angegeben) auf dieser Webseite veröffentlicht werden darf. Ich kann das jederzeit widerrufen.',
      senden: 'Rezension absenden', sendet: 'Wird gesendet …',
      e_vorname: 'Bitte geben Sie Ihren Vornamen an.', e_sterne: 'Bitte wählen Sie eine Bewertung (1 bis 5 Sterne).',
      e_text: 'Bitte schreiben Sie ein paar Sätze (mindestens 20 Zeichen).', e_ds: 'Bitte stimmen Sie der Datenschutzerklärung zu.',
      e_pub: 'Bitte stimmen Sie der Veröffentlichung zu, sonst können wir die Rezension nicht verwenden.',
      e_senden: 'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut oder schreiben Sie direkt an benedikt@pan-physio.com.',
      dank_t: 'Vielen Dank!', dank_p: 'Ihre Rezension ist bei mir angekommen. Ich lese sie und veröffentliche sie nach Prüfung.', schliessen: 'Schließen',
      st: n => n + (n === 1 ? ' Stern' : ' Sterne'),
    },
    en: {
      eyebrow: 'Your Experience', titel: 'Write a <em>Review</em>',
      sub: 'Share your experience with PAN Physio. Every review is checked before publication.',
      vorname: 'First Name *', vorname_ph: 'Jane', ort: 'Location', ort_ph: 'Vienna', sterne: 'Rating *', text: 'Your Review *',
      text_ph: 'Share your experience with PAN Physio …',
      hinweis: 'Please do not include health details or names of other people. The text will be publicly visible.',
      ds: 'I have read the <a href="#" class="rv-dslink">privacy policy</a> and agree to the processing of my data.',
      pub: 'I agree that my review may be published on this website with my first name and location (if given). I can withdraw this at any time.',
      senden: 'Submit Review', sendet: 'Sending …',
      e_vorname: 'Please enter your first name.', e_sterne: 'Please choose a rating (1 to 5 stars).',
      e_text: 'Please write a few sentences (at least 20 characters).', e_ds: 'Please agree to the privacy policy.',
      e_pub: 'Please agree to publication, otherwise we cannot use the review.',
      e_senden: 'An error occurred. Please try again or write directly to benedikt@pan-physio.com.',
      dank_t: 'Thank you!', dank_p: 'Your review has arrived. I will read it and publish it after checking.', schliessen: 'Close',
      st: n => n + (n === 1 ? ' star' : ' stars'),
    },
  };
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'de');
  const tx = k => T[lang()][k];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  let modal = null, S = null;
  const neuerZustand = () => ({ sterne: 0, t0: Date.now(), sendet: false });

  function bauen(){
    modal = document.createElement('div');
    modal.className = 'imp-modal'; modal.id = 'rv-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'rv-titel');
    modal.innerHTML = '<div class="imp-backdrop"></div><div class="imp-box rv-box"><button type="button" class="imp-close" aria-label="' + tx('schliessen') + '">&#x2715;</button><div id="rv-inhalt"></div></div>';
    document.body.appendChild(modal);
    modal.querySelector('.imp-backdrop').addEventListener('click', zu);
    modal.querySelector('.imp-close').addEventListener('click', zu);
    modal.addEventListener('click', e => {
      const st = e.target.closest('.rv-star');
      if(st){ S.sterne = +st.dataset.n; sterneZeigen(); const er = modal.querySelector('#rv-err'); if(er) er.textContent = ''; return; }
      if(e.target.closest('.rv-dslink')){ e.preventDefault(); zu(); if(typeof openDatenschutz === 'function') openDatenschutz(); }
    });
    modal.addEventListener('submit', e => { e.preventDefault(); absenden(); });
  }

  function formular(){
    const I = modal.querySelector('#rv-inhalt');
    let sterne = '';
    for(let n = 1; n <= 5; n++) sterne += '<button type="button" class="rv-star" role="radio" aria-checked="false" data-n="' + n + '" aria-label="' + esc(tx('st')(n)) + '">&#x2605;</button>';
    I.innerHTML =
      '<div class="eyebrow"><span>' + tx('eyebrow') + '</span></div>' +
      '<h2 class="rv-titel" id="rv-titel">' + tx('titel') + '</h2>' +
      '<p class="rv-sub">' + tx('sub') + '</p>' +
      '<form novalidate autocomplete="off">' +
        '<div class="kf2-gotcha" aria-hidden="true"><input type="text" id="rv-gotcha" tabindex="-1" autocomplete="off"></div>' +
        '<div class="rv-zeile">' +
          '<div class="kf2-f"><label for="rv-vorname">' + tx('vorname') + '</label><input class="kf2-in" id="rv-vorname" maxlength="40" placeholder="' + esc(tx('vorname_ph')) + '" autocomplete="given-name"></div>' +
          '<div class="kf2-f"><label for="rv-ort">' + tx('ort') + '</label><input class="kf2-in" id="rv-ort" maxlength="40" placeholder="' + esc(tx('ort_ph')) + '"></div>' +
        '</div>' +
        '<div class="kf2-f"><label id="rv-sl">' + tx('sterne') + '</label><div class="rv-sterne" role="radiogroup" aria-labelledby="rv-sl">' + sterne + '</div></div>' +
        '<div class="kf2-f"><label for="rv-text">' + tx('text') + '</label><textarea class="kf2-in" id="rv-text" rows="6" maxlength="1500" placeholder="' + esc(tx('text_ph')) + '"></textarea></div>' +
        '<p class="kf2-hinweis">' + tx('hinweis') + '</p>' +
        '<label class="kf2-ds"><input type="checkbox" id="rv-pub"><span>' + tx('pub') + '</span></label>' +
        '<label class="kf2-ds"><input type="checkbox" id="rv-ds"><span>' + tx('ds') + '</span></label>' +
        '<div class="kf2-err" id="rv-err" role="alert"></div>' +
        '<button type="submit" class="kf2-go" id="rv-go"><span>' + tx('senden') + '</span></button>' +
      '</form>';
    sterneZeigen();
  }

  function sterneZeigen(){
    modal.querySelectorAll('.rv-star').forEach(b => {
      const an = +b.dataset.n <= S.sterne;
      b.classList.toggle('an', an); b.setAttribute('aria-checked', String(+b.dataset.n === S.sterne));
    });
  }

  function fehler(k, id){
    const er = modal.querySelector('#rv-err'); er.textContent = tx(k);
    const el = id && modal.querySelector('#' + id); if(el) el.focus();
  }

  async function absenden(){
    if(S.sendet) return;
    const g = id => modal.querySelector('#' + id);
    const vorname = g('rv-vorname').value.trim(), ort = g('rv-ort').value.trim(), text = g('rv-text').value.trim();
    if(!vorname) return fehler('e_vorname', 'rv-vorname');
    if(!S.sterne) return fehler('e_sterne');
    if(text.length < 20) return fehler('e_text', 'rv-text');
    if(!g('rv-pub').checked) return fehler('e_pub', 'rv-pub');
    if(!g('rv-ds').checked) return fehler('e_ds', 'rv-ds');
    modal.querySelector('#rv-err').textContent = '';
    if(g('rv-gotcha').value){ danke(); return; }   // Honigtopf: Roboter bekommt eine scheinbare Erfolgsmeldung
    const d = new Date(), z = n => String(n).padStart(2, '0');
    const daten = {
      _subject: 'Rezension: ' + S.sterne + ' Sterne – ' + vorname,
      Typ: 'Rezension (zur Veröffentlichung nach Prüfung)',
      Vorname: vorname, Ort: ort || '-', Sterne: S.sterne + ' von 5', Rezension: text,
      Veroeffentlichung: 'JA - Einwilligung am ' + z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear() + ' um ' + z(d.getHours()) + ':' + z(d.getMinutes()) + ' Uhr (Haekchen selbst gesetzt)',
      Sprache: lang(), Formular_Dauer_Sekunden: Math.round((Date.now() - S.t0) / 1000),
    };
    S.sendet = true; const go = g('rv-go'); go.disabled = true; go.querySelector('span').textContent = tx('sendet');
    try{
      if(LOKAL){ console.info('[Rezension, nur Test am eigenen Rechner, nichts gesendet]', daten); danke(); return; }
      const res = await fetch(ENDPUNKT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(daten) });
      if(!res.ok) throw new Error('Senden ' + res.status);
      danke();
    }catch(e){
      S.sendet = false; go.disabled = false; go.querySelector('span').textContent = tx('senden');
      modal.querySelector('#rv-err').textContent = tx('e_senden');
    }
  }

  function danke(){
    S.sendet = false;
    modal.querySelector('#rv-inhalt').innerHTML =
      '<div class="rv-dank"><div class="kf2-haken"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h2 class="rv-titel" id="rv-titel">' + tx('dank_t') + '</h2><p>' + tx('dank_p') + '</p>' +
      '<button type="button" class="kf2-go rv-zu"><span>' + tx('schliessen') + '</span></button></div>';
    modal.querySelector('.rv-zu').addEventListener('click', zu);
  }

  function auf(){
    if(!modal) bauen();
    S = neuerZustand(); formular();
    oeffne('rv-modal');
    setTimeout(() => { const v = modal.querySelector('#rv-vorname'); if(v) v.focus(); }, 60);
  }
  function zu(){ if(modal && modal.classList.contains('open')) schliesse('rv-modal'); }

  knopf.addEventListener('click', auf);
  document.addEventListener('keydown', e => { if(e.key === 'Escape') zu(); });
})();
