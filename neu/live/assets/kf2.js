// ── BESCHWERDEN CHIPS & CHECKLISTE ───────────────────────────
const CHECKLIST_ITEMS = {
  allgemein: {
    de: ['Verordnung, sofern vorhanden','Relevante Befunde oder Arztbriefe','Vorhandene Bildgebung (MRT, Röntgen)','Liste wichtiger Medikamente'],
    en: ['Prescription / referral if available','Relevant medical reports or doctor\'s letters','Any imaging (MRI, X-ray)','List of important medications']
  },
  // Kleidungs-Atome — Priorität: kurze-hose > bequeme-kleidung
  ruecken:  { de:['bequeme-kleidung'],              en:['comfortable-clothing'] },
  sonstiges:{ de:['bequeme-kleidung'],              en:['comfortable-clothing'] },
  knie:     { de:['kurze-hose'],                    en:['shorts'] },
  huefte:   { de:['kurze-hose'],                    en:['shorts'] },
  fuss:     { de:['kurze-hose','schuhe'],            en:['shorts','shoes'] },
  nacken:   { de:['oberteil'],                      en:['top'] },
  schulter: { de:['oberteil'],                      en:['top'] },
  // Neuro: nur was allgemein NICHT bereits abdeckt
  neuro:    { de:['hilfsmittel'],                   en:['aids'] },
  postop:   { de:['operationsbericht','entlassungsbrief','nachbehandlungsschema'],
              en:['surgery-report','discharge-letter','post-op-plan'] },
};

// Atom → lesbarer Text
const ATOM_LABELS = {
  de: {
    'bequeme-kleidung':       'Bequeme Kleidung',
    'kurze-hose':             'Kurze Hose',
    'schuhe':                 'Häufig getragene Schuhe mitbringen',
    'oberteil':               'Oberteil das den Nacken- und Schulterbereich freigibt',
    'hilfsmittel':            'Vorhandene Hilfsmittel (z.B. Schienen, Rollator)',
    'operationsbericht':      'Operationsbericht',
    'entlassungsbrief':       'Entlassungsbrief',
    'nachbehandlungsschema':  'Nachbehandlungsschema',
  },
  en: {
    'comfortable-clothing':   'Comfortable clothing',
    'shorts':                 'Shorts',
    'shoes':                  'Bring your most commonly worn shoes',
    'top':                    'Top that allows access to the neck and shoulder area',
    'aids':                   'Any aids (e.g. splints, walker)',
    'surgery-report':         'Surgery report',
    'discharge-letter':       'Discharge letter',
    'post-op-plan':           'Post-operative treatment plan',
  }
};

// Priorität: wenn höherwertiges Kleidungsatom vorhanden, fällt das niedrigere weg
const CLOTHING_PRIORITY_DE = ['kurze-hose', 'bequeme-kleidung']; // höher zuerst
const CLOTHING_PRIORITY_EN = ['shorts', 'comfortable-clothing'];

function updateChecklist(){
  const lang = (typeof currentLang !== 'undefined') ? currentLang : 'de';
  const active = (typeof window.kf2Chips === 'function') ? window.kf2Chips() : [];
  const listEl = document.getElementById('checklist-items');
  const box    = document.getElementById('f-checklist');

  if(active.length === 0){ box.classList.remove('visible'); return; }

  // Collect all atoms from active chips
  const atomSet = new Set();
  active.forEach(key => {
    (CHECKLIST_ITEMS[key]?.[lang] || CHECKLIST_ITEMS[key]?.de || []).forEach(a => atomSet.add(a));
  });

  // Apply clothing priority — if higher-priority atom present, remove lower ones
  const clothingPriority = lang === 'en' ? CLOTHING_PRIORITY_EN : CLOTHING_PRIORITY_DE;
  let highestClothing = null;
  for(const c of clothingPriority){
    if(atomSet.has(c)){ highestClothing = c; break; }
  }
  if(highestClothing){
    clothingPriority.forEach(c => { if(c !== highestClothing) atomSet.delete(c); });
  }

  // Build readable items from atoms
  const labels = ATOM_LABELS[lang] || ATOM_LABELS.de;
  const items = [];
  // Clothing first
  clothingPriority.forEach(c => { if(atomSet.has(c)) items.push(labels[c]); });
  // Oberteil
  const topAtom = lang === 'en' ? 'top' : 'oberteil';
  if(atomSet.has(topAtom)) items.push(labels[topAtom]);
  // Schuhe
  const schuheAtom = lang === 'en' ? 'shoes' : 'schuhe';
  if(atomSet.has(schuheAtom)) items.push(labels[schuheAtom]);
  // Postop docs
  ['operationsbericht','entlassungsbrief','nachbehandlungsschema',
   'surgery-report','discharge-letter','post-op-plan'].forEach(a => {
    if(atomSet.has(a)) items.push(labels[a]);
  });
  // Neuro hilfsmittel
  const hilfAtom = lang === 'en' ? 'aids' : 'hilfsmittel';
  if(atomSet.has(hilfAtom)) items.push(labels[hilfAtom]);

  // Always append general items (already cover Befunde, Medikamente etc.)
  const seen = new Set(items);
  (CHECKLIST_ITEMS.allgemein[lang] || CHECKLIST_ITEMS.allgemein.de).forEach(item => {
    if(!seen.has(item)){ seen.add(item); items.push(item); }
  });

  listEl.innerHTML = items.map(i => `<li>${i}</li>`).join('');
  box.classList.add('visible');
}

const PRAXIS_INFO = {
  de: {
    'praxis-wels':     '<strong style="color:var(--gold);font-weight:400;">Praxis Wels</strong><br>Dragonerstraße 42a, 4600 Wels<br><span style="font-size:12px;color:rgba(240,237,232,0.45);">Mo, Di, Do geschlossen &nbsp;·&nbsp; Mi 8–15 Uhr &nbsp;·&nbsp; Fr 8–22 Uhr &nbsp;·&nbsp; Sa, So nach Vereinbarung (ca. 8–22 Uhr)</span>',
    'praxis-salzburg': '<strong style="color:var(--gold);font-weight:400;">Praxis Salzburg</strong><br>Alpenstraße 99, 5020 Salzburg<br><span style="font-size:12px;color:rgba(240,237,232,0.45);">Jeden zweiten Donnerstag 9–13 Uhr</span>',
  },
  en: {
    'praxis-wels':     '<strong style="color:var(--gold);font-weight:400;">Practice Wels</strong><br>Dragonerstraße 42a, 4600 Wels<br><span style="font-size:12px;color:rgba(240,237,232,0.45);">Mon, Tue, Thu closed &nbsp;·&nbsp; Wed 8:00–15:00 &nbsp;·&nbsp; Fri 8:00–22:00 &nbsp;·&nbsp; Sat, Sun by appt. (approx. 8:00–22:00)</span>',
    'praxis-salzburg': '<strong style="color:var(--gold);font-weight:400;">Practice Salzburg</strong><br>Alpenstraße 99, 5020 Salzburg<br><span style="font-size:12px;color:rgba(240,237,232,0.45);">Every second Thursday 9:00–13:00</span>',
  }
};

// ══ KONTAKTFORMULAR IN SCHRITTEN ═══════════════════════════════════════════════
// Ablauf: Anliegen -> Wann (Praxis/Hausbesuch) bzw. Betrag (Gutschein) -> Beschwerden (freiwillig) -> Kontakt -> Adresse.
// Alle Texte stehen in T (Deutsch/Englisch); die Seite schaltet über kf2Sprache() um. Gesendet wird wie bisher an Formspree.
(function(){
  const root = document.getElementById('kf2');
  if(!root) return;

  // Die Formspree-Adresse steht NICHT im Quelltext: Der eigene Server (Caddy) leitet /api/kontakt weiter (siehe neu/SERVER-Kontaktformular.md).
  const ENDPUNKT = '/api/kontakt';
  const LOKAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';   // beim Ausprobieren am eigenen Rechner wird nichts verschickt
  const BETRAEGE = [55, 75, 95];   // Gutschein-Vorschläge in Euro (= Praxispreise für 30/45/60 Minuten)
  const BESCHWERDEN = ['ruecken','nacken','schulter','knie','huefte','fuss','neuro','postop','sonstiges'];

  const ICON = {
    pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    gift:'<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    chat:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    firma:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>'
  };

  const T = {
    de: {
      region:'Terminanfrage', fortschritt:'Fortschritt', frage:'Frage {n} von {m}', gesendet:'Gesendet', zurueck:'Zurück',
      weiter:'Weiter', ueberspringen:'Überspringen', senden:'Anfrage senden →', sendet:'Wird gesendet…',
      q1:'Womit kann ich Ihnen helfen?', q1s:'Tippen Sie auf eine Möglichkeit.',
      o_wels:'Physiotherapie in Wels', o_wels_s:'Schließt am 31. Dezember',
      o_salz:'Physiotherapie in Salzburg', o_salz_s:'Jeden 2. Donnerstag · rasch Termine',
      o_haus:'Hausbesuch', o_haus_s:'Bis 2. Jänner 2027 auf Anfrage',
      o_gut:'Gutschein', o_gut_s:'Gesundheit schenken',
      o_bgf:'Für Unternehmen', o_bgf_s:'Betriebliche Gesundheitsförderung',
      q2w:'Wann soll es losgehen?', q2ws:'Ein Wunsch genügt, den Rest klären wir.',
      w_asap:'So bald wie möglich', w_woche:'Diese Woche', w_datum:'Wunschdatum', w_flex:'Flexibel',
      datum_l:'Datum', zeit_l:'Uhrzeit oder Tageszeit (freiwillig)', zeit_ph:'z. B. abends oder nach 17 Uhr', absage:'Infos zur Terminabsage',
      q2b:'Im Wert von …', q2bs:'Ihre Gutscheine sind frei wählbar. Wählen Sie einen Vorschlag oder geben Sie einen Betrag ein.',
      b_30:'Entspricht 30 Minuten in der Praxis', b_45:'Entspricht 45 Minuten in der Praxis', b_60:'Entspricht 60 Minuten in der Praxis',
      b_frei:'Anderer Betrag', betrag_l:'Betrag in Euro', betrag_ph:'z. B. 120',
      q3:'Was führt Sie zu mir?', q3g:'Soll der Gutschein bei Beschwerden helfen?', q3s:'Freiwillig. Tippen Sie an, was passt, oder schreiben Sie es auf.',
      text_l:'Möchten Sie etwas dazu sagen? (freiwillig)', text_ph:'Seit wann, wo genau, was hilft oder stört?', text_phg:'Wobei soll der Gutschein helfen?',
      fuer_l:'Name der beschenkten Person (freiwillig)', fuer_ph:'Er steht auf dem Gutschein',
      q4:'Wie erreiche ich Sie?', q4s:'Ich melde mich auf diesem Weg.',
      k_anruf:'Anruf', k_wa:'WhatsApp', k_mail:'E-Mail',
      name_l:'Voller Name', name_ph:'Vor- und Nachname', tel_l:'Telefonnummer', tel_ph:'+43 650 000 000', mail_l:'E-Mail-Adresse', mail_ph:'name@beispiel.at',
      mail_g:'Die Rechnung für den Gutschein schicke ich per E-Mail.',
      q5:'Ihre Adresse', q5h:'Wo soll der Besuch stattfinden?', q5g:'Rechnungsadresse', q5s:'Straße und Ort genügen.',
      strasse_l:'Straße und Hausnummer', strasse_ph:'Straße, Hausnummer', plz_l:'PLZ und Ort', plz_ph:'PLZ, Ort',
      ds:'Ich habe die <a href="#" data-a="datenschutz">Datenschutzerklärung</a> gelesen und stimme der Verarbeitung meiner Daten zu.',
      dank:'Vielen Dank, {name}.', dank_t:'Ich melde mich in Kürze bei Ihnen.', dank_g:'Ich melde mich in Kürze. Die Rechnung folgt per E-Mail.', neu:'Neue Anfrage',
      e_leistung:'Bitte wählen Sie eine Möglichkeit.', e_datum:'Bitte wählen Sie ein Datum ab heute.', e_betrag:'Bitte wählen Sie einen Betrag oder geben Sie ihn an.',
      e_name:'Bitte geben Sie Ihren Namen an.', e_kanal:'Bitte wählen Sie, wie ich Sie erreichen soll.', e_tel:'Bitte prüfen Sie die Telefonnummer.', e_mail:'Bitte prüfen Sie die E-Mail-Adresse.',
      e_adr:'Bitte geben Sie Straße und Ort an.', e_ds:'Bitte stimmen Sie der Datenschutzerklärung zu.',
      nl:'Ich möchte gelegentlich per E-Mail Neuigkeiten, Tipps und Hinweise zu den Standorten von PAN Physio erhalten (freiwillig). Ich kann das jederzeit widerrufen, einfach per E-Mail an benedikt@pan-physio.com. Mehr dazu in der <a href="#" data-a="datenschutz">Datenschutzerklärung</a>.',
      nl_mail_l:'E-Mail-Adresse für Neuigkeiten', e_nlmail:'Bitte prüfen Sie die E-Mail-Adresse für die Neuigkeiten.',
      q_bgf:'Was wünschen Sie sich für Ihr Team?', q_bgfs:'Tippen Sie an, was passt. Mehrere Antworten sind möglich.',
      th_vortrag:'Vortrag', th_workshop:'Workshop oder Bewegungspause', th_ergo:'Ergonomie am Arbeitsplatz', th_tag:'Gesundheitstag', th_sonst:'Sonstiges',
      ma_l:'Anzahl der Mitarbeitenden (ungefähr)', ma_ph:'z. B. 25', zr_l:'Wunschzeitraum (freiwillig)', zr_ph:'z. B. Frühjahr 2027',
      text_phb:'Worum geht es in Ihrem Unternehmen, was ist Ihnen wichtig?', name_lb:'Ihr Name (Ansprechperson)',
      q_firma:'Ihr Unternehmen', q_firmas:'Name und Standort genügen.', firma_l:'Name des Unternehmens', firma_ph:'Firma', ort_l:'Standort (PLZ und Ort)',
      dank_b:'Ich melde mich in Kürze, um alles Weitere gemeinsam zu besprechen.',
      e_thema:'Bitte wählen Sie ein Thema oder beschreiben Sie Ihr Anliegen.', e_firma:'Bitte geben Sie den Namen Ihres Unternehmens an.',
      e_senden:'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut oder schreiben Sie direkt an benedikt@pan-physio.com.'
    },
    en: {
      region:'Appointment request', fortschritt:'Progress', frage:'Question {n} of {m}', gesendet:'Sent', zurueck:'Back',
      weiter:'Next', ueberspringen:'Skip', senden:'Send request →', sendet:'Sending…',
      q1:'How can I help you?', q1s:'Tap one of the options.',
      o_wels:'Physiotherapy in Wels', o_wels_s:'Closes on 31 December',
      o_salz:'Physiotherapy in Salzburg', o_salz_s:'Every 2nd Thursday · short wait',
      o_haus:'Home visit', o_haus_s:'On request until 2 January 2027',
      o_gut:'Gift voucher', o_gut_s:'Give the gift of health',
      o_bgf:'For companies', o_bgf_s:'Workplace health promotion',
      q2w:'When would you like to start?', q2ws:'One wish is enough, I will take care of the rest.',
      w_asap:'As soon as possible', w_woche:'This week', w_datum:'Preferred date', w_flex:'Flexible',
      datum_l:'Date', zeit_l:'Time or time of day (optional)', zeit_ph:'e.g. evening or after 5 pm', absage:'Cancellation information',
      q2b:'Worth …', q2bs:'Vouchers can be any amount. Choose a suggestion or enter an amount.',
      b_30:'Equals 30 minutes at the practice', b_45:'Equals 45 minutes at the practice', b_60:'Equals 60 minutes at the practice',
      b_frei:'Other amount', betrag_l:'Amount in euros', betrag_ph:'e.g. 120',
      q3:'What brings you to me?', q3g:'Should the voucher help with any complaints?', q3s:'Optional. Tap what applies or write it down.',
      text_l:'Would you like to add something? (optional)', text_ph:'Since when, where exactly, what helps or bothers?', text_phg:'What should the voucher help with?',
      fuer_l:'Name of the person receiving it (optional)', fuer_ph:'It will be written on the voucher',
      q4:'How can I reach you?', q4s:'I will get back to you this way.',
      k_anruf:'Call', k_wa:'WhatsApp', k_mail:'E-mail',
      name_l:'Full name', name_ph:'First and last name', tel_l:'Phone number', tel_ph:'+43 650 000 000', mail_l:'E-mail address', mail_ph:'name@example.com',
      mail_g:'I will send the invoice for the voucher by e-mail.',
      q5:'Your address', q5h:'Where should the visit take place?', q5g:'Billing address', q5s:'Street and town are enough.',
      strasse_l:'Street and house number', strasse_ph:'Street, house number', plz_l:'Postcode and town', plz_ph:'Postcode, town',
      ds:'I have read the <a href="#" data-a="datenschutz">privacy policy</a> and agree to the processing of my data.',
      dank:'Thank you, {name}.', dank_t:'I will get back to you shortly.', dank_g:'I will get back to you shortly. The invoice will follow by e-mail.', neu:'New request',
      e_leistung:'Please choose one of the options.', e_datum:'Please choose a date from today.', e_betrag:'Please choose or enter an amount.',
      e_name:'Please enter your name.', e_kanal:'Please choose how I should reach you.', e_tel:'Please check the phone number.', e_mail:'Please check the e-mail address.',
      e_adr:'Please enter street and town.', e_ds:'Please agree to the privacy policy.',
      nl:'I would like to receive news, tips and information about the locations of PAN Physio by e-mail from time to time (optional). I can withdraw this at any time by e-mail to benedikt@pan-physio.com. More in the <a href="#" data-a="datenschutz">privacy policy</a>.',
      nl_mail_l:'E-mail address for news', e_nlmail:'Please check the e-mail address for the news.',
      q_bgf:'What would you like for your team?', q_bgfs:'Tap what applies. Several answers are possible.',
      th_vortrag:'Talk', th_workshop:'Workshop or movement break', th_ergo:'Ergonomics at the workplace', th_tag:'Health day', th_sonst:'Other',
      ma_l:'Number of employees (approximate)', ma_ph:'e.g. 25', zr_l:'Preferred period (optional)', zr_ph:'e.g. spring 2027',
      text_phb:'What is your company about, and what matters to you?', name_lb:'Your name (contact person)',
      q_firma:'Your company', q_firmas:'Name and location are enough.', firma_l:'Company name', firma_ph:'Company', ort_l:'Location (postcode and town)',
      dank_b:'I will get back to you shortly to discuss everything else together.',
      e_thema:'Please choose a topic or describe what you need.', e_firma:'Please enter the name of your company.',
      e_senden:'An error occurred. Please try again or write directly to benedikt@pan-physio.com.'
    }
  };

  const lang = () => (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'de';
  const tx = k => (T[lang()][k] !== undefined) ? T[lang()][k] : T.de[k];
  const chipText = (k, l) => ((typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[l || lang()] && TRANSLATIONS[l || lang()]['chip-' + k]) || k);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isoHeute = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const datumDE = iso => iso.split('-').reverse().join('.');

  const leer = () => ({ i:0, leistung:'', wann:'', datum:'', zeit:'', betrag:'', frei:'', chips:[], text:'', fuer:'', name:'', kanal:'', tel:'', mail:'', strasse:'', plz:'', themen:[], ma:'', zr:'', firma:'', ds:false, nl:false, nlmail:'', t0:Date.now(), fertig:false, sendet:false, dank:'' });
  const S = leer();
  const istGut = () => S.leistung === 'gutschein';
  const istBgf = () => S.leistung === 'betrieb';
  const THEMEN = [['vortrag','th_vortrag'], ['workshop','th_workshop'], ['ergo','th_ergo'], ['tag','th_tag'], ['sonst','th_sonst']];
  const folge = () => istBgf() ? ['anliegen', 'bgf', 'kontakt', 'firma'] : ['anliegen', istGut() ? 'betrag' : 'wann', 'beschwerden', 'kontakt', 'adresse'];
  const aktuell = () => folge()[S.i];
  let timer = null;

  // ── Bausteine ──
  const h3 = t => '<h3 class="kf2-q" id="kf2-h" tabindex="-1">' + esc(t) + '</h3>';
  const sub = t => t ? '<p class="kf2-sub">' + esc(t) + '</p>' : '';
  const fehlerBox = '<p class="kf2-err" id="kf2-err" role="alert"></p>';
  const go = (label, auto) => '<button type="submit" class="kf2-go' + (auto ? ' kf2-auto' : '') + '" id="kf2-go">' + esc(label) + '</button>';
  const icon = n => n ? '<span class="kf2-ic" aria-hidden="true"><svg viewBox="0 0 24 24">' + ICON[n] + '</svg></span>' : '';
  const card = (name, val, titel, unter, ic, an) =>
    '<label class="kf2-card' + (an ? ' on' : '') + '"><input type="radio" name="' + name + '" value="' + esc(val) + '"' + (an ? ' checked' : '') + '>' +
    icon(ic) + '<span class="kf2-ct">' + esc(titel) + (unter ? '<small>' + esc(unter) + '</small>' : '') + '</span></label>';
  const feld = (id, label, wert, opt) => {
    opt = opt || {};
    return '<div class="kf2-f"' + (opt.hidden ? ' hidden' : '') + (opt.wrapId ? ' id="' + opt.wrapId + '"' : '') + '><label for="' + id + '">' + esc(label) + '</label>' +
      (opt.area ? '<textarea class="kf2-in" id="' + id + '" rows="3" placeholder="' + esc(opt.ph || '') + '">' + esc(wert) + '</textarea>'
                : '<div' + (opt.eur ? ' class="kf2-eur"' : '') + '><input class="kf2-in" id="' + id + '" type="' + (opt.type || 'text') + '" value="' + esc(wert) + '" placeholder="' + esc(opt.ph || '') + '"' +
                  (opt.min ? ' min="' + opt.min + '"' : '') + (opt.mode ? ' inputmode="' + opt.mode + '"' : '') + (opt.auto ? ' autocomplete="' + opt.auto + '"' : '') + '></div>') + '</div>';
  };

  // ── Schritte ──
  const gibtEs = l => !((l === 'praxis-wels' && new Date() >= new Date('2027-01-01T00:00:00+01:00')) || (l === 'hausbesuch' && new Date() >= new Date('2027-01-03T00:00:00+01:00')));
  function schrittAnliegen(){
    const o = [['praxis-wels','o_wels','o_wels_s','pin'], ['praxis-salzburg','o_salz','o_salz_s','pin'], ['hausbesuch','o_haus','o_haus_s','home'], ['gutschein','o_gut','o_gut_s','gift'], ['betrieb','o_bgf','o_bgf_s','firma']].filter(x => gibtEs(x[0]));   // Praxis Wels ab 2027 zu, Hausbesuche ab 3.1.2027 keine mehr
    return h3(tx('q1')) + sub(tx('q1s')) + '<div class="kf2-opts zwei" role="radiogroup" aria-labelledby="kf2-h">' +
      o.map(x => card('leistung', x[0], tx(x[1]), tx(x[2]), x[3], S.leistung === x[0])).join('') + '</div>' + fehlerBox + go(tx('weiter'), true);
  }
  function schrittWann(){
    const o = [['asap','w_asap'], ['woche','w_woche'], ['datum','w_datum'], ['flex','w_flex']];
    const praxis = S.leistung === 'praxis-wels' || S.leistung === 'praxis-salzburg';
    const info = (praxis && typeof PRAXIS_INFO !== 'undefined') ? ((PRAXIS_INFO[lang()] || PRAXIS_INFO.de)[S.leistung] || '') : '';
    return h3(tx('q2w')) + sub(tx('q2ws')) + '<div class="kf2-opts zwei kurz" role="radiogroup" aria-labelledby="kf2-h">' +
      o.map(x => card('wann', x[0], tx(x[1]), '', '', S.wann === x[0])).join('') + '</div>' +
      '<div class="kf2-extra" id="kf2-datumbox"' + (S.wann === 'datum' ? '' : ' hidden') + '>' +
        feld('kf2-datum', tx('datum_l'), S.datum, { type:'date', min:isoHeute() }) + feld('kf2-zeit', tx('zeit_l'), S.zeit, { ph:tx('zeit_ph') }) + '</div>' +
      (info ? '<div class="kf2-info">' + info + '</div>' : '') +
      '<button type="button" class="kf2-link" data-a="absage">' + esc(tx('absage')) + '</button>' + fehlerBox + go(tx('weiter'), S.wann !== 'datum');
  }
  function schrittBetrag(){
    const minuten = ['b_30', 'b_45', 'b_60'];
    return h3(tx('q2b')) + sub(tx('q2bs')) + '<div class="kf2-opts zwei" role="radiogroup" aria-labelledby="kf2-h">' +
      BETRAEGE.map((b, i) => card('betrag', String(b), b + ' €', tx(minuten[i]), '', S.betrag === String(b))).join('') +
      card('betrag', 'frei', tx('b_frei'), '', '', S.betrag === 'frei') + '</div>' +
      '<div class="kf2-extra" id="kf2-freibox"' + (S.betrag === 'frei' ? '' : ' hidden') + '>' + feld('kf2-frei', tx('betrag_l'), S.frei, { type:'text', mode:'numeric', ph:tx('betrag_ph'), eur:true }) + '</div>' +
      fehlerBox + go(tx('weiter'), S.betrag !== 'frei');
  }
  function schrittBeschwerden(){
    const g = istGut();
    return h3(tx(g ? 'q3g' : 'q3')) + sub(tx('q3s')) + '<div class="kf2-chips" role="group" aria-labelledby="kf2-h">' +
      BESCHWERDEN.map(k => '<button type="button" class="kf2-chip' + (S.chips.includes(k) ? ' active' : '') + '" data-a="chip" data-k="' + k + '" aria-pressed="' + S.chips.includes(k) + '">' + esc(chipText(k)) + '</button>').join('') + '</div>' +
      feld('kf2-text', tx('text_l'), S.text, { area:true, ph:tx(g ? 'text_phg' : 'text_ph') }) +
      (g ? feld('kf2-fuer', tx('fuer_l'), S.fuer, { ph:tx('fuer_ph') }) : '') + fehlerBox + go(tx(leerBeschw() ? 'ueberspringen' : 'weiter'), false);
  }
  const leerBeschw = () => !S.chips.length && !S.text.trim() && !S.fuer.trim();
  function schrittKontakt(){
    const k = [['anruf','k_anruf','phone'], ['wa','k_wa','chat'], ['mail','k_mail','mail']];
    return h3(tx('q4')) + sub(tx('q4s')) + '<div class="kf2-opts drei" role="radiogroup" aria-labelledby="kf2-h">' +
      k.map(x => card('kanal', x[0], tx(x[1]), '', x[2], S.kanal === x[0])).join('') + '</div>' +
      '<div class="kf2-extra" id="kf2-kbox"' + (S.kanal ? '' : ' hidden') + '>' +
        feld('kf2-name', tx(istBgf() ? 'name_lb' : 'name_l'), S.name, { ph:tx('name_ph'), auto:'name' }) +
        feld('kf2-tel', tx('tel_l'), S.tel, { type:'tel', ph:tx('tel_ph'), auto:'tel', wrapId:'kf2-telwrap', hidden:!telSichtbar() }) +
        feld('kf2-mail', tx('mail_l'), S.mail, { type:'email', ph:tx('mail_ph'), auto:'email', wrapId:'kf2-mailwrap', hidden:!mailSichtbar() }) +
        '<p class="kf2-hinweis" id="kf2-mailhinweis"' + (istGut() ? '' : ' hidden') + '>' + esc(tx('mail_g')) + '</p></div>' +
      fehlerBox + go(tx('weiter'), false);
  }
  const telSichtbar = () => S.kanal === 'anruf' || S.kanal === 'wa';
  const mailSichtbar = () => S.kanal === 'mail' || (istGut() && !!S.kanal);
  const nlMailNoetig = () => S.nl && !(mailSichtbar() && /^\S+@\S+\.\S+$/.test(S.mail.trim()));
  function newsletterBlock(){
    return '<label class="kf2-ds kf2-nl"><input type="checkbox" id="kf2-nl"' + (S.nl ? ' checked' : '') + '><span>' + tx('nl') + '</span></label>' +
      feld('kf2-nlmail', tx('nl_mail_l'), S.nlmail, { type:'email', ph:tx('mail_ph'), auto:'email', wrapId:'kf2-nlwrap', hidden:!nlMailNoetig() });
  }
  function schrittAdresse(){
    const titel = S.leistung === 'hausbesuch' ? 'q5h' : (istGut() ? 'q5g' : 'q5');
    return h3(tx(titel)) + sub(tx('q5s')) +
      feld('kf2-strasse', tx('strasse_l'), S.strasse, { ph:tx('strasse_ph'), auto:'address-line1' }) + feld('kf2-plz', tx('plz_l'), S.plz, { ph:tx('plz_ph'), auto:'address-level2' }) +
      newsletterBlock() + '<label class="kf2-ds"><input type="checkbox" id="kf2-ds"' + (S.ds ? ' checked' : '') + '><span>' + tx('ds') + '</span></label>' +
      '<div class="kf2-gotcha" aria-hidden="true"><input type="text" id="kf2-gotcha" tabindex="-1" autocomplete="off"></div>' +
      fehlerBox + go(S.sendet ? tx('sendet') : tx('senden'), false);
  }
  function schrittBgf(){
    return h3(tx('q_bgf')) + sub(tx('q_bgfs')) + '<div class="kf2-chips" role="group" aria-labelledby="kf2-h">' +
      THEMEN.map(x => '<button type="button" class="kf2-chip' + (S.themen.includes(x[0]) ? ' active' : '') + '" data-a="thema" data-k="' + x[0] + '" aria-pressed="' + S.themen.includes(x[0]) + '">' + esc(tx(x[1])) + '</button>').join('') + '</div>' +
      feld('kf2-ma', tx('ma_l'), S.ma, { mode:'numeric', ph:tx('ma_ph') }) + feld('kf2-zr', tx('zr_l'), S.zr, { ph:tx('zr_ph') }) +
      feld('kf2-text', tx('text_l'), S.text, { area:true, ph:tx('text_phb') }) + fehlerBox + go(tx('weiter'), false);
  }
  function schrittFirma(){
    return h3(tx('q_firma')) + sub(tx('q_firmas')) +
      feld('kf2-firma', tx('firma_l'), S.firma, { ph:tx('firma_ph'), auto:'organization' }) + feld('kf2-plz', tx('ort_l'), S.plz, { ph:tx('plz_ph'), auto:'address-level2' }) +
      newsletterBlock() + '<label class="kf2-ds"><input type="checkbox" id="kf2-ds"' + (S.ds ? ' checked' : '') + '><span>' + tx('ds') + '</span></label>' +
      '<div class="kf2-gotcha" aria-hidden="true"><input type="text" id="kf2-gotcha" tabindex="-1" autocomplete="off"></div>' +
      fehlerBox + go(S.sendet ? tx('sendet') : tx('senden'), false);
  }
  function schrittFertig(){
    const vor = (S.name.trim().split(/\s+/)[0]) || '';
    return '<div class="kf2-done"><span class="kf2-haken" aria-hidden="true"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></span>' +
      '<h3 class="kf2-q" id="kf2-h" tabindex="-1">' + esc(tx('dank').replace('{name}', vor)) + '</h3><p class="kf2-sub">' + esc(tx(istGutGesendet() ? 'dank_g' : (S.dank === 'betrieb' ? 'dank_b' : 'dank_t'))) + '</p>' +
      '<div id="f-checklist"><div class="checklist-box"><div class="checklist-title">' + esc((typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[lang()]['checklist-title']) || '') + '</div><ul id="checklist-items"></ul></div></div>' +
      '<button type="button" class="kf2-skip" data-a="neu">' + esc(tx('neu')) + '</button></div>';
  }
  const istGutGesendet = () => S.dank === 'gutschein';

  const SCHRITT = { anliegen:schrittAnliegen, wann:schrittWann, betrag:schrittBetrag, beschwerden:schrittBeschwerden, kontakt:schrittKontakt, adresse:schrittAdresse, bgf:schrittBgf, firma:schrittFirma };

  function kopf(){
    const n = folge().length;
    let segs = '';
    const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    for(let x = 0; x < n; x++){
      const fertig = S.fertig || x < S.i, aktiv = !S.fertig && x === S.i;
      segs += '<span class="kf2-st' + (fertig ? ' done' : '') + (aktiv ? ' aktiv' : '') + '"><b class="kf2-dot">' + (fertig ? CHECK : (x + 1)) + '</b>' +
        (x < n - 1 ? '<span class="kf2-seg"><i' + (fertig ? ' class="voll' + (x === S.i - 1 ? ' neu' : '') + '"' : '') + '></i></span>' : '') + '</span>';
    }
    return '<div class="kf2-bar" role="progressbar" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (S.fertig ? n : S.i + 1) + '" aria-label="' + esc(tx('fortschritt')) + '">' + segs + '</div>' +
      '<div class="kf2-top"><span>' + (S.i > 0 && !S.fertig ? '<button type="button" class="kf2-back" data-a="zurueck">← ' + esc(tx('zurueck')) + '</button>' : '') + '</span>' +
      '<span class="kf2-count" aria-live="polite">' + esc(S.fertig ? tx('gesendet') : tx('frage').replace('{n}', S.i + 1).replace('{m}', n)) + '</span></div>';
  }

  function render(fokus){
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', tx('region'));
    root.innerHTML = kopf() + '<form class="kf2-step" id="kf2-form" novalidate>' + (S.fertig ? schrittFertig() : SCHRITT[aktuell()]()) + '</form>';
    if(S.fertig && typeof updateChecklist === 'function') updateChecklist();
    if(fokus){ const h = root.querySelector('#kf2-h'); if(h) h.focus({ preventScroll:true }); }
  }
  function zeige(i){
    S.i = Math.max(0, Math.min(folge().length - 1, i));
    render(true);
    const r = root.getBoundingClientRect();
    if(r.top < 70) window.scrollTo({ top: window.scrollY + r.top - 90, behavior:'smooth' });
  }

  // ── Prüfen ──
  function fehler(k, id){
    const box = root.querySelector('#kf2-err');
    if(box) box.textContent = tx(k);
    const el = id && root.querySelector('#' + id);
    if(el) el.focus();
    return false;
  }
  function pruefe(){
    const st = aktuell();
    if(st === 'anliegen') return S.leistung ? true : fehler('e_leistung');
    if(st === 'wann'){
      if(!S.wann) return fehler('e_leistung');
      if(S.wann === 'datum' && (!S.datum || S.datum < isoHeute())) return fehler('e_datum', 'kf2-datum');
      return true;
    }
    if(st === 'betrag'){
      if(!S.betrag) return fehler('e_betrag');
      if(S.betrag === 'frei'){ const n = parseInt(S.frei.replace(/\D/g, ''), 10); if(!(n >= 1 && n <= 9999)) return fehler('e_betrag', 'kf2-frei'); }
      return true;
    }
    if(st === 'beschwerden') return true;
    if(st === 'kontakt'){
      if(!S.kanal) return fehler('e_kanal');
      if(S.name.trim().length < 2) return fehler('e_name', 'kf2-name');
      if(telSichtbar() && S.tel.replace(/\D/g, '').length < 6) return fehler('e_tel', 'kf2-tel');
      if(mailSichtbar() && !/^\S+@\S+\.\S+$/.test(S.mail.trim())) return fehler('e_mail', 'kf2-mail');
      return true;
    }
    if(st === 'bgf') return (S.themen.length || S.text.trim()) ? true : fehler('e_thema');
    if(st === 'firma'){
      if(S.firma.trim().length < 2) return fehler('e_firma', 'kf2-firma');
      if(S.plz.trim().length < 2) return fehler('e_adr', 'kf2-plz');
      if(nlMailNoetig() && !/^\S+@\S+\.\S+$/.test(S.nlmail.trim())) return fehler('e_nlmail', 'kf2-nlmail');
      if(!S.ds) return fehler('e_ds', 'kf2-ds');
      return true;
    }
    if(st === 'adresse'){
      if(S.strasse.trim().length < 3 || S.plz.trim().length < 2) return fehler('e_adr', S.strasse.trim().length < 3 ? 'kf2-strasse' : 'kf2-plz');
      if(nlMailNoetig() && !/^\S+@\S+\.\S+$/.test(S.nlmail.trim())) return fehler('e_nlmail', 'kf2-nlmail');
      if(!S.ds) return fehler('e_ds', 'kf2-ds');
      return true;
    }
    return true;
  }
  function weiter(){
    if(!pruefe()) return;
    if(S.i >= folge().length - 1){ senden(); return; }
    zeige(S.i + 1);
  }

  // ── Senden ──
  function betragText(){ return S.betrag === 'frei' ? parseInt(S.frei.replace(/\D/g, ''), 10) + ' €' : S.betrag + ' €'; }
  async function senden(){
    const hp = root.querySelector('#kf2-gotcha');
    if(hp && hp.value){ erfolg(); return; }   // Spam-Falle: still ignorieren
    if(Date.now() - S.t0 < 6000){ erfolg(); return; }   // Zeit-Falle: in unter 6 Sekunden fuellt kein Mensch fuenf Schritte aus
    const D = T.de, btn = root.querySelector('#kf2-go');
    const leistungTxt = { 'praxis-wels':'Physiotherapie – Praxis Wels', 'praxis-salzburg':'Physiotherapie – Praxis Salzburg', 'hausbesuch':'Hausbesuch', 'gutschein':'Gutschein', 'betrieb':'Betriebliche Gesundheitsförderung' }[S.leistung];
    let wannTxt = '';
    if(!istGut()){
      wannTxt = { asap:D.w_asap, woche:D.w_woche, flex:D.w_flex }[S.wann] || '';
      if(S.wann === 'datum') wannTxt = D.w_datum + ': ' + datumDE(S.datum) + (S.zeit.trim() ? ', ' + S.zeit.trim() : '');
    }
    const betrag = istGut() ? betragText() : '';
    const tel = S.tel.trim(), mail = S.mail.trim();
    if(istBgf()){
      const th = THEMEN.filter(x => S.themen.includes(x[0])).map(x => T.de[x[1]]).join(', ');
      const tel = S.tel.trim(), mail = S.mail.trim();
      return sendeDaten(Object.assign(
        { _subject: 'Anfrage: Betriebliche Gesundheitsförderung – ' + S.firma.trim(), Leistung: leistungTxt, Unternehmen: S.firma.trim(), Standort: S.plz.trim(), Themen: th || '—' },
        S.ma.trim() ? { Mitarbeitende: S.ma.trim() } : {}, S.zr.trim() ? { Wunschzeitraum: S.zr.trim() } : {}, S.text.trim() ? { Nachricht: S.text.trim() } : {},
        { Ansprechperson: S.name.trim(), Kontaktweg: { anruf:'Anruf', wa:'WhatsApp', mail:'E-Mail' }[S.kanal] },
        telSichtbar() && tel ? { Telefon: tel } : {}, mailSichtbar() && mail ? { email: mail } : {}
      ), btn);
    }
    const daten = Object.assign(
      { _subject: istGut() ? 'Gutschein-Anfrage: ' + betrag : 'Anfrage: ' + leistungTxt + ' – ' + wannTxt, Leistung: leistungTxt },
      istGut() ? Object.assign({ Gutscheinwert: betrag }, S.fuer.trim() ? { Gutschein_fuer: S.fuer.trim() } : {}) : { Terminwunsch: wannTxt },
      { Beschwerdebereich: S.chips.map(k => chipText(k, 'de')).join(', ') || '—' },
      S.text.trim() ? { Nachricht: S.text.trim() } : {},
      { Name: S.name.trim(), Kontaktweg: { anruf:'Anruf', wa:'WhatsApp', mail:'E-Mail' }[S.kanal] },
      telSichtbar() && tel ? { Telefon: tel } : {},
      mailSichtbar() && mail ? { email: mail } : {},
      { [S.leistung === 'hausbesuch' ? 'Hausbesuch_Adresse' : 'Adresse']: S.strasse.trim() + ', ' + S.plz.trim() }
    );
    return sendeDaten(daten, btn);
  }
  // Nachweis der Newsletter-Einwilligung (Datum, Wortlaut, Adresse); erscheint in der E-Mail, die bei Ihnen ankommt
  function nlDaten(){
    if(!S.nl) return {};
    const m = (mailSichtbar() && /^\S+@\S+\.\S+$/.test(S.mail.trim())) ? S.mail.trim() : S.nlmail.trim();
    const d = new Date(), z = n => String(n).padStart(2, '0');
    return { Newsletter: 'JA - Einwilligung am ' + z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear() + ' um ' + z(d.getHours()) + ':' + z(d.getMinutes()) + ' Uhr (Haekchen selbst gesetzt, nicht vorangekreuzt)', Newsletter_Email: m, Newsletter_Wortlaut: T.de.nl.replace(/<[^>]+>/g, '') };
  }
  async function sendeDaten(daten, btn){
    daten = Object.assign(daten, nlDaten(), { Formular_Dauer_Sekunden: Math.round((Date.now() - S.t0) / 1000) });
    if(S.nl) daten._subject = daten._subject + ' [+ Newsletter]';
    S.sendet = true; if(btn){ btn.textContent = tx('sendet'); btn.disabled = true; }
    try{
      if(LOKAL){ console.info('[Formular, nur Test am eigenen Rechner, nichts gesendet]', daten); erfolg(); return; }
      const res = await fetch(ENDPUNKT, { method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json' }, body: JSON.stringify(daten) });
      if(!res.ok) throw new Error('Senden ' + res.status);
      erfolg();
    }catch(e){
      S.sendet = false;
      const b = root.querySelector('#kf2-go'); if(b){ b.textContent = tx('senden'); b.disabled = false; }
      const box = root.querySelector('#kf2-err'); if(box) box.textContent = tx('e_senden');
    }
  }
  function erfolg(){
    S.sendet = false; S.fertig = true; S.dank = S.leistung;
    render(true);
    const r = root.getBoundingClientRect();
    if(r.top < 70) window.scrollTo({ top: window.scrollY + r.top - 90, behavior:'smooth' });
  }

  // ── Ereignisse ──
  root.addEventListener('submit', e => { e.preventDefault(); weiter(); });

  root.addEventListener('change', e => {
    const t = e.target, form = root.querySelector('#kf2-form');
    if(t.id === 'kf2-ds'){ S.ds = t.checked; return; }
    if(t.id === 'kf2-nl'){ S.nl = t.checked; const w = root.querySelector('#kf2-nlwrap'); if(w) w.hidden = !nlMailNoetig(); const er = root.querySelector('#kf2-err'); if(er) er.textContent = ''; return; }
    if(t.type !== 'radio') return;
    const mitMaus = !!(window.__kf2Maus);
    root.querySelectorAll('input[name="' + t.name + '"]').forEach(r => r.closest('.kf2-card').classList.toggle('on', r.checked));
    let auto = false;
    if(t.name === 'leistung'){ S.leistung = t.value; auto = true; }
    if(t.name === 'wann'){
      S.wann = t.value; auto = t.value !== 'datum';
      root.querySelector('#kf2-datumbox').hidden = t.value !== 'datum';
      root.querySelector('#kf2-go').classList.toggle('kf2-auto', auto);
    }
    if(t.name === 'betrag'){
      S.betrag = t.value; auto = t.value !== 'frei';
      root.querySelector('#kf2-freibox').hidden = t.value !== 'frei';
      root.querySelector('#kf2-go').classList.toggle('kf2-auto', auto);
      if(t.value === 'frei') root.querySelector('#kf2-frei').focus();
    }
    if(t.name === 'kanal'){
      S.kanal = t.value;
      root.querySelector('#kf2-kbox').hidden = false;
      root.querySelector('#kf2-telwrap').hidden = !telSichtbar();
      root.querySelector('#kf2-mailwrap').hidden = !mailSichtbar();
    }
    const err = root.querySelector('#kf2-err'); if(err) err.textContent = '';
    if(auto){
      clearTimeout(timer);
      if(mitMaus) timer = setTimeout(() => { if(pruefe()) weiter(); }, 280);   // Antippen/Klick: geht von selbst weiter
      else form.classList.add('kf2-showgo');                                    // Tastatur: Weiter-Knopf zeigen
    }
  });
  // Maus/Touch von Tastatur unterscheiden (Pfeiltasten lösen auch "click" aus, dann aber ohne Zeigerereignis)
  root.addEventListener('pointerdown', () => { window.__kf2Maus = true; });
  root.addEventListener('keydown', () => { window.__kf2Maus = false; });

  root.addEventListener('input', e => {
    const id = e.target.id, v = e.target.value;
    const karte = { 'kf2-datum':'datum', 'kf2-zeit':'zeit', 'kf2-frei':'frei', 'kf2-text':'text', 'kf2-fuer':'fuer', 'kf2-name':'name', 'kf2-tel':'tel', 'kf2-mail':'mail', 'kf2-nlmail':'nlmail', 'kf2-strasse':'strasse', 'kf2-plz':'plz', 'kf2-ma':'ma', 'kf2-zr':'zr', 'kf2-firma':'firma' }[id];
    if(!karte) return;
    S[karte] = v;
    const err = root.querySelector('#kf2-err'); if(err) err.textContent = '';
    if(aktuell() === 'beschwerden'){ const b = root.querySelector('#kf2-go'); if(b) b.textContent = tx(leerBeschw() ? 'ueberspringen' : 'weiter'); }
  });

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if(!b) return;
    const a = b.dataset.a;
    if(a === 'zurueck'){ zeige(S.i - 1); return; }
    if(a === 'absage'){ if(typeof openAGB === 'function') openAGB(); return; }
    if(a === 'datenschutz'){ e.preventDefault(); if(typeof openDatenschutz === 'function') openDatenschutz(); return; }
    if(a === 'neu'){ clearTimeout(timer); Object.assign(S, leer()); render(false); return; }
    if(a === 'thema'){
      const k = b.dataset.k;
      S.themen = S.themen.includes(k) ? S.themen.filter(x => x !== k) : S.themen.concat(k);
      b.classList.toggle('active', S.themen.includes(k));
      b.setAttribute('aria-pressed', S.themen.includes(k));
      const err = root.querySelector('#kf2-err'); if(err) err.textContent = '';
      return;
    }
    if(a === 'chip'){
      const k = b.dataset.k;
      S.chips = S.chips.includes(k) ? S.chips.filter(x => x !== k) : S.chips.concat(k);
      b.classList.toggle('active', S.chips.includes(k));
      b.setAttribute('aria-pressed', S.chips.includes(k));
      const g = root.querySelector('#kf2-go'); if(g) g.textContent = tx(leerBeschw() ? 'ueberspringen' : 'weiter');
    }
  });

  // von der Seite benutzt: Sprachwechsel und Mitbring-Liste
  window.kf2Sprache = () => render(false);
  window.kf2Chips = () => S.chips.slice();
  // von Verweisen auf der Seite benutzt: Anliegen vorwählen (z. B. 'betrieb') und zum Formular springen
  window.kf2Waehle = (l) => { clearTimeout(timer); Object.assign(S, leer()); S.leistung = l; zeige(1); const k = document.getElementById('kontakt'); if(k) k.scrollIntoView({ behavior:'smooth' }); };

  render(false);
  // Aufruf von der Preise-Seite: index.html?anliegen=betrieb#kontakt waehlt gleich "Betriebliche Gesundheitsfoerderung" vor
  try{ const a = new URLSearchParams(location.search).get('anliegen'); if(['betrieb','hausbesuch'].includes(a) && gibtEs(a)) window.addEventListener('load', () => setTimeout(() => window.kf2Waehle(a), 150)); }catch(e){}
})();
