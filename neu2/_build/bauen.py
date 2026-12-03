"""Baut alle Seiten der Version 2 („Goniometer“) nach neu2/. Die alte Seite und neu/ werden nur gelesen.
Aufruf:  python bauen.py"""
import re, json
from pathlib import Path
B = Path(__file__).parent; N = B.parent; ROOT = N.parent
old = (ROOT / "index.html").read_bytes().decode("utf-8").replace("\r\n", "\n")
de = json.loads((B / "_de_seiten.json").read_text(encoding="utf-8"))
rez = json.loads((B / "_rez.json").read_text(encoding="utf-8"))
LOGO = re.search(r'<a href="#hero" class="nav-logo".*?(<svg.*?</svg>)', old, re.S).group(1).replace(' aria-hidden="true"', '')
LD = re.search(r'<script type="application/ld\+json">.*?</script>', old, re.S).group(0)
def modal(n): return (N / ("modal-%s.html" % n)).read_text(encoding="utf-8")

NAV = [("preise.html", "nav-preise", "Preise"), ("ueber-mich.html", "nav-ueber", "Über mich"), ("musikergesundheit.html", "nav-musiker", "Musikergesundheit"), ("../pan-physio_25/wissen.html", "nav-wissen", "Wissen")]

def kopf(aktiv, start):
    anker = "index.html" if not start else ""
    lis = "".join('<li><a%s href="%s" data-lang="%s">%s</a></li>' % (' class="aktiv"' if h == aktiv else '', h, k, t) for h, k, t in NAV)
    mm = "".join('<a href="%s" data-lang="%s">%s</a>' % (h, k, t) for h, k, t in NAV)
    return f'''<header id="nav">
  <a class="skip" href="#main" data-skip>Zum Inhalt springen</a>
  <div class="nav-in">
    <a href="{'#hero' if start else 'index.html'}" class="brand" aria-label="PAN Physio">
      {LOGO}
      <span class="brand-name nav-brand">PAN <em>Physio</em></span>
    </a>
    <ul class="nav-links">{lis}</ul>
    <div class="lang"><button data-set-lang="de" class="active">DE</button><button data-set-lang="en">EN</button></div>
    <a href="{anker}#kontakt" class="btn btn-klein"><span data-lang="nav-cta">Termin buchen</span></a>
    <button class="nav-burger" id="burger" aria-label="Menü" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</header>
<nav class="mmenu" aria-label="Menü">{mm}<a href="{anker}#kontakt" data-lang="nav-cta">Termin buchen</a>
  <div class="lang"><button data-set-lang="de" class="active">DE</button><button data-set-lang="en">EN</button></div>
</nav>
'''

def fuss(start):
    a = "" if start else "index.html"
    return f'''<footer>
  <div class="wrap">
    <div class="f-top">
      <p class="f-claim" data-lang="hero-title">Du im Mittelpunkt.<br><em>Gemeinsam zu mehr.</em></p>
      <a href="{a}#kontakt" class="btn btn-gold"><span data-lang="nav-cta">Termin buchen</span><span class="pfeil">&rarr;</span></a>
    </div>
    <nav class="f-nav">
      <a href="ueber-mich.html" data-lang="nav-ueber">Über mich</a><a href="{a}#leistungen" data-lang="nav-leistungen">Leistungen</a>
      <a href="preise.html" data-lang="nav-preise">Preise</a><a href="../portfolio_33.html" target="_blank">Benedikt Panić</a>
      <a href="{a}#kontakt" data-lang="nav-kontakt">Kontakt</a>
      <a href="#" onclick="oeffne('impressum-modal');return false;" data-lang="footer-impressum">Impressum &amp; AGB</a><a href="#" onclick="openDatenschutz();return false;" data-lang="footer-datenschutz">Datenschutz</a>
    </nav>
    <div class="f-copy">© <span id="footer-year">2026</span> PAN Physio. Alle Rechte vorbehalten.</div>
  </div>
</footer>
'''

def seite(name, title, desc, aktiv, inhalt, start=False, extra_css="", extra_t="", extra_js="", modals="", ld=False):
    h = f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<!-- VERSION 2 (Entwurf): bewusst nicht für Suchmaschinen -->
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#EEF1F4">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=Hanken+Grotesk:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="kf2.css">
{extra_css}<link rel="stylesheet" href="design.css">
<link rel="stylesheet" href="../weihnachten.css">
{LD if ld else ''}
</head>
<body>
{kopf(aktiv, start)}
<main id="main">
{inhalt}</main>

{fuss(start)}

{modal("impressum")}
{modal("datenschutz")}
{modals}
{(N / "popup.html").read_text(encoding="utf-8") + chr(10) if start else ""}<script src="translations.js"></script>
{extra_t}<script src="site.js"></script>
{extra_js}<script src="../weihnachten.js" defer></script>
<script src="../pan-glitch.js" defer></script>
</body>
</html>
'''
    (N / name).write_text(h, encoding="utf-8"); print(name, len(h) // 1024, "KB")

def cta(key, text, klein=False):
    return ('<section class="cta-band"><div class="wrap">\n  <p%s data-lang="%s">%s</p>\n  <a href="index.html#kontakt" class="btn"><span data-lang="nav-cta">Termin buchen</span><span class="pfeil">&rarr;</span></a>\n</div></section>\n'
            % (' class="klein"' if klein else '', key, text))

BOGEN = ('<svg class="sk-bogen" viewBox="0 0 400 400" aria-hidden="true"><circle cx="400" cy="400" r="380"/><circle cx="400" cy="400" r="300"/><circle cx="400" cy="400" r="220"/>'
         '<line x1="0" y1="400" x2="400" y2="400"/><line x1="400" y1="0" x2="400" y2="400"/><path class="gold" d="M100 400 A300 300 0 0 1 228 154"/></svg>')
def seitenkopf(tk, tt, lk="", lt=""):
    l = '<p class="sk-lead" data-lang="%s">%s</p>' % (lk, lt) if lk else ""
    return '<section class="seitenkopf">%s\n  <div class="wrap">\n    <h1 class="sk-title" data-lang="%s">%s</h1>\n    %s\n  </div>\n</section>\n' % (BOGEN, tk, tt, l)

# ═══ Startseite ═══════════════════════════════════════════════════════
lk = re.findall(r'data-lang="(lk-title-\w+)">(.*?)</h3>.*?data-lang="(lk-desc-\w+)">(.*?)</p>', old[old.index('<section id="leistungen">'):old.index('<section id="praxen">')], re.S)
assert len(lk) == 5
MODAL = {"physio": "Physiotherapie", "haus": "Hausbesuche", "regen": "Mikron&auml;hrstoffe", "mi": "Motivational Interviewing", "bgf": "Betriebliche"}
lz = fotos = ""
for i, (tk, tt, dk, dd) in enumerate(lk, 1):
    k = tk.split("-")[-1]
    lz += (f'      <article class="lz" data-key="{MODAL[k]}"><img class="lz-foto" src="img/leistungen/{k}.jpg" alt="" width="467" height="700" loading="lazy">'
           f'<span class="lz-nr">{i:02d}</span><h3 class="lz-title" data-lang="{tk}">{tt}</h3><p class="lz-desc" data-lang="{dk}">{dd}</p>'
           f'<button type="button" class="btn btn-ghost btn-klein lz-mehr"><span data-lang="lz-mehr">Mehr erfahren</span><span class="pfeil">&rarr;</span></button></article>\n')
    fotos += f'<img src="img/leistungen/{k}.jpg" alt="" width="467" height="700"{"" if i == 1 else " loading=\"lazy\""}>'
pd = {k: v for k, v in re.findall(r'data-lang="(praxis-(?:wels|sbg)-desc)">(.*?)</p>', old, re.S)}

def oz(rows):
    out = ""
    for tagkey, tag, zeit, note in rows:
        if zeit is None: out += f'<span class="tag" data-lang="{tagkey}">{tag}</span><span class="zu" data-lang="praxis-geschlossen">geschlossen</span>\n'
        else:
            n = '<small data-lang="praxis-vereinbarung">nach Vereinbarung</small>' if note == "v" else ('<small data-lang="praxis-sbg-note">jeden zweiten Donnerstag</small>' if note == "sbg" else "")
            out += f'<span class="tag" data-lang="{tagkey}">{tag}</span><div class="zeit">{zeit}{n}</div>\n'
    return out
oz_w = oz([("praxis-mo", "Montag", None, ""), ("praxis-di", "Dienstag", None, ""), ("praxis-mi", "Mittwoch", "8:00 – 15:00 Uhr", ""), ("praxis-do", "Donnerstag", None, ""), ("praxis-fr", "Freitag", "8:00 – 22:00 Uhr", ""), ("praxis-sa", "Samstag", "8:00 – 22:00 Uhr", "v"), ("praxis-so", "Sonntag", "8:00 – 22:00 Uhr", "v")])
oz_s = oz([("praxis-do", "Donnerstag", "9:00 – 13:00 Uhr", "sbg")])
ROUTE = '<a class="textlink praxis-route" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=%s"><span data-lang="praxis-route">Route planen</span> &rarr;</a>'

rz = ""
for i, (txt, autor) in enumerate(rez):
    rz += f'      <figure class="rz{" an" if i == 0 else ""}"{"" if i == 0 else " aria-hidden=\"true\""}><div class="rz-sterne" aria-label="5 von 5 Sternen">&#x2605;&#x2605;&#x2605;&#x2605;&#x2605;</div><blockquote class="rz-text">{txt}</blockquote><figcaption class="rz-autor">{autor}</figcaption></figure>\n'

def zeilen(preise): return "".join('<tr><th scope="row"><span class="dur">%d Minuten</span></th><td>%s,– €</td><td class="haus">%s,– €</td></tr>' % (m, a, b) for m, a, b in preise)
PREISE = ('<table class="ptab"><thead><tr><th scope="col" data-lang="preise-col-dauer">Dauer</th>'
          '<th scope="col"><span data-lang="pb-title-praxis">In der Praxis</span><small data-lang="pb-sub-praxis">Behandlung in einer meiner Praxen</small></th>'
          '<th scope="col" class="haus"><span class="pb-badge" data-lang="pb-empfohlen">Empfohlen</span><br><span data-lang="preis-haus">Hausbesuch</span><small data-lang="pb-sub-haus">Therapie direkt bei Ihnen zuhause</small></th></tr></thead>'
          '<tbody>' + zeilen([(30, 55, 80), (45, 75, 100), (60, 95, 125)]) + '</tbody></table>\n'
          '    <div class="p-bgf"><div><h3 data-lang="pb-title-bgf">Betriebliche Gesundheitsförderung</h3><p data-lang="pb-sub-bgf">Workshop für Unternehmen &amp; Firmen</p></div><span class="price" data-lang="preis-anfrage">Preis auf Anfrage</span></div>\n'
          '    <p class="preis-note" data-lang="preis-disclaimer">Die Verrechnung erfolgt als Wahltherapie. Eine teilweise Rückerstattung durch die gesetzliche Krankenkasse ist je nach Versicherung und Verordnung möglich.</p>')

def sechead(nr, key, titel):
    return '<div class="sec-kopf"><h2 class="h2" data-lang="%s">%s</h2><span class="sec-nr">%s</span></div>' % (key, titel, nr)

start = f'''<section id="hero">
  <div class="wrap hero-grid">
    <div>
      <h1 class="hero-title" data-lang="hero-title">Du im Mittelpunkt.<br><em>Gemeinsam zu mehr.</em></h1>
      <p class="hero-tagline" data-lang="hero-tagline">Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.</p>
      <div class="hero-cta">
        <a href="#kontakt" class="btn"><span data-lang="nav-cta">Termin buchen</span><span class="pfeil">&rarr;</span></a>
        <a href="#leistungen" class="textlink" data-lang="sat-leistungen">Leistungen</a>
      </div>
    </div>
    <div class="gon" aria-hidden="true">
      <svg viewBox="0 0 460 330"></svg>
      <div class="gon-wert"><span class="gon-zahl">000°</span><span class="gon-label" data-lang="gon-label">Bewegungsumfang</span></div>
    </div>
  </div>
  <div class="wrap"><div class="hero-fakten"><span data-lang="fakt-1">Wels &amp; Salzburg</span><span data-lang="fakt-2">Hausbesuche</span><span data-lang="fakt-3">Auch abends &amp; am Wochenende</span></div></div>
</section>

<section id="termin-slogan" class="dunkel">
  <div class="wrap">
    <div class="ts-grid">
      <div>
        <h2 class="ts-title"><span data-lang="ts-title">Termin auf Wunsch zu späten Uhrzeiten, an Wochenenden und <em>ohne Wartezeiten</em></span><span class="ts-info" tabindex="0" role="button" aria-label="Info zur Terminverfügbarkeit"><span class="ts-info-icon">i</span><span class="ts-info-tip" data-lang="ts-info-tip">Um dieses Versprechen einzuhalten, werden wöchentlich innerhalb der regulären Arbeitszeiten gezielt Termine für Notfälle und besonders dringende Fälle freigehalten. Ausgenommen sind Abwesenheitszeiten, etwa durch Urlaub oder Fortbildungen.</span></span></h2>
        <p class="ts-sub" data-lang="ts-sub">Bei anderen noch auf der Warteliste — bei mir schon in der Therapie.</p>
      </div>
      <a href="#kontakt" class="btn btn-gold"><span data-lang="ts-cta">Jetzt Termin buchen</span><span class="pfeil">&rarr;</span></a>
    </div>
  </div>
</section>

<section id="leistungen" class="sec">
  <div class="wrap">
    {sechead("01", "title-leistungen", "Meine <em>Leistungen</em>")}
    <div class="lz-grid">
      <div class="lz-bild" aria-hidden="true"><div class="lz-rahmen">{fotos}</div><div class="lz-zaehler"><span><b>01</b> / 05</span></div></div>
      <div class="lz-liste">
{lz}      </div>
    </div>
    <div class="gift">
      <div class="gift-text">
        <h2 class="h2" data-lang="gutschein-title">Gesundheit schenken</h2>
        <p data-lang="gutschein-p2">Die Gutscheine sind individuell auf einen frei wählbaren Betrag ausstellbar und werden als hochwertige physische Gutscheinkarte erstellt.</p>
        <button class="btn btn-gold" onclick="openGutschein()"><span data-lang="btn-gutschein">Gesundheit schenken</span><span class="pfeil">&rarr;</span></button>
      </div>
      <div class="gift-bild"><img loading="lazy" src="img/gutschein.jpg" alt="PAN Physio Gutschein"></div>
    </div>
  </div>
</section>

<section id="ueber-teaser" class="sec">
  <div class="wrap teaser">
    <div class="teaser-bild"><img loading="lazy" src="img/ueber-teaser.jpg" width="750" height="1125" alt="Benedikt Panić, Physiotherapeut bei PAN Physio"></div>
    <div>
      <p class="teaser-zitat" data-lang="ueber-tagline">{de["ueber-tagline"]}</p>
      <p class="teaser-p" data-lang="ueber-p1">{de["ueber-p1"]}</p>
      <p class="teaser-name">Benedikt Panić, BSc</p>
      <a href="ueber-mich.html" class="btn btn-ghost"><span data-lang="nav-ueber">Über mich</span><span class="pfeil">&rarr;</span></a>
    </div>
  </div>
</section>

<section id="praxen" class="sec">
  <div class="wrap">
    {sechead("02", "title-praxen", "Meine <em>Praxen</em>")}
    <div class="reiter" role="tablist"><button role="tab" aria-selected="true" data-praxis="wels">Wels</button><button role="tab" aria-selected="false" data-praxis="salzburg">Salzburg</button></div>
    <article class="praxis an" id="praxis-wels" role="tabpanel">
      <div class="praxis-bild"><img loading="lazy" src="img/praxis-wels.jpg" alt="Praxis Wels"><div class="praxis-ort"><b>Wels</b><span data-lang="praxis-wels-region">Oberösterreich</span></div></div>
      <div class="praxis-body">
        <p class="praxis-desc" data-lang="praxis-wels-desc">{pd["praxis-wels-desc"]}</p>
        <address class="praxis-adr">Dragonerstraße 42a<br>4600 Wels, Österreich</address>
        <div><p class="oz-title" data-lang="praxis-oz-title">Öffnungszeiten</p><div class="oz">
{oz_w}</div></div>
        {ROUTE % "Dragonerstra%C3%9Fe+42a,+4600+Wels"}
      </div>
    </article>
    <article class="praxis" id="praxis-salzburg" role="tabpanel">
      <div class="praxis-bild"><img loading="lazy" src="img/praxis-salzburg.jpg" alt="Praxis Salzburg"><div class="praxis-ort"><b>Salzburg</b><span data-lang="praxis-sbg-region">Salzburg</span></div></div>
      <div class="praxis-body">
        <p class="praxis-desc" data-lang="praxis-sbg-desc">{pd["praxis-sbg-desc"]}</p>
        <address class="praxis-adr">Alpenstraße 99<br>5020 Salzburg, Österreich</address>
        <div><p class="oz-title" data-lang="praxis-oz-title">Öffnungszeiten</p><div class="oz">
{oz_s}</div></div>
        {ROUTE % "Alpenstra%C3%9Fe+99,+5020+Salzburg"}
      </div>
    </article>
  </div>
</section>

<section id="kontakt" class="sec dunkel">
  <div class="wrap">
    {sechead("03", "title-kontakt", "Termin <em>vereinbaren</em>")}
    <div class="kontakt">
      <div>
        <div class="termine">
          <h3 data-lang="termine-title">Termine</h3>
          <div class="t-rows">
            <div class="t-ort" data-lang="termine-wels">Praxis Wels</div><div class="t-zeit" data-lang="termine-wels-zeit">Mi 8–15 · Fr 8–22 Uhr<br>Sa, So 8–22 Uhr nach Vereinbarung</div>
            <div class="t-ort" data-lang="termine-sbg">Praxis Salzburg</div><div class="t-zeit" data-lang="termine-sbg-zeit">Jeden zweiten Donnerstag, 9–13 Uhr</div>
            <div class="t-ort" data-lang="termine-haus">Hausbesuch</div><div class="t-zeit" data-lang="termine-haus-zeit">Nach Vereinbarung</div>
          </div>
          <p class="t-lead" data-lang="termine-lead">Fragen Sie gerne unverbindlich einen Termin an.</p>
        </div>
        <div class="k-info">
          <div class="ki"><div class="ki-label" data-lang="kontakt-tel">Telefon</div><div class="ki-val"><a class="ki-link" href="tel:+436507711308">+43 (0) 650 7711308</a></div><p class="ki-hint" data-lang="f-whatsapp-hint">Sie können mich auch gerne per WhatsApp erreichen.</p></div>
          <div class="ki"><div class="ki-label" data-lang="kontakt-email">E-Mail</div><div class="ki-val"><a class="ki-link" href="mailto:benedikt@pan-physio.com">benedikt@pan-physio.com</a></div></div>
          <div class="ki"><div class="ki-label" data-lang="kontakt-adresse">Adresse</div><div class="ki-val"><a class="ki-link" href="#praxen" onclick="zeigePraxis('wels',true);return false;">Dragonerstraße 42a, 4600 Wels</a><br><a class="ki-link" href="#praxen" onclick="zeigePraxis('salzburg',true);return false;">Alpenstraße 99, 5020 Salzburg</a></div></div>
        </div>
      </div>
      <div class="k-form">
        <div class="kf kf2" id="kf2" role="region" aria-label="Terminanfrage">
          <noscript><p>Bitte schreiben Sie mir an <a href="mailto:benedikt@pan-physio.com">benedikt@pan-physio.com</a> oder rufen Sie an: +43 (0) 650 7711308.</p></noscript>
        </div>
      </div>
    </div>
  </div>
</section>

<section id="rezensionen" class="sec">
  <span id="testimonials" aria-hidden="true"></span>
  <div class="wrap" role="region" aria-roledescription="carousel" aria-label="Rezensionen">
    {sechead("04", "title-testimonials", "Rezensionen, die <em>zählen</em>")}
    <div class="rz-buehne" aria-live="off">
{rz}    </div>
    <div class="rz-steuer"><span class="rz-zahl">01 / {len(rez):02d}</span>
      <button type="button" class="rz-knopf rz-zurueck" data-lang-aria="rz-prev" aria-label="Vorherige Stimme">&larr;</button>
      <button type="button" class="rz-knopf rz-vor" data-lang-aria="rz-next" aria-label="Nächste Stimme">&rarr;</button></div>
  </div>
</section>

<section id="preise" class="sec">
  <div class="wrap">
    {sechead("05", "title-preise", "Meine <em>Preise</em>")}
    {PREISE}
  </div>
</section>
'''
seite("index.html", "PAN Physio — Physiotherapie in Wels &amp; Salzburg", "Physiotherapie in Wels &amp; Salzburg: Bewegungsanalyse, Hausbesuche und Spezialisierung auf Musikergesundheit. Jetzt Termin bei PAN Physio vereinbaren.",
      "", start, start=True, extra_css='<link rel="stylesheet" href="popup.css">\n', extra_js='<script src="kf2.js"></script>\n<script src="ueber-mich.js"></script>\n', modals=modal("gutschein") + "\n" + modal("leistung"), ld=True)

# ═══ Preise ═══════════════════════════════════════════════════════════
def schritt(nr, t, d, pre):
    return '<li class="schritt"><span class="s-nr">0%d</span><h3 data-lang="%s-t%d">%s</h3><p data-lang="%s-d%d">%s</p></li>' % (nr, pre, nr, t, pre, nr, d)
ablauf = ('<section class="sec ablauf"><div class="wrap">\n  <h2 class="h2" data-lang="pa-title" style="margin-bottom:44px">So kommen Sie zu Ihrem <em>Termin</em></h2>\n  <ol class="schritte">' +
          schritt(1, "Anfrage", "Per Formular, Telefon oder WhatsApp — ganz unverbindlich.", "pa") +
          schritt(2, "Termin nach Wunsch", "In der Praxis oder bei Ihnen zuhause, auf Wunsch auch zu späten Uhrzeiten und an Wochenenden.", "pa") +
          schritt(3, "Honorarnote", "Die Verrechnung erfolgt als Wahltherapie. Eine teilweise Rückerstattung durch die Krankenkasse ist je nach Versicherung und Verordnung möglich.", "pa") +
          '</ol>\n</div></section>\n')
inh = seitenkopf("title-preise", "Meine <em>Preise</em>") + '<section id="preise" class="sec" style="padding-top:56px"><div class="wrap">\n    ' + PREISE + '\n</div></section>\n' + ablauf + cta("hero-tagline", "Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.")
seite("preise.html", "Preise — PAN Physio Wels &amp; Salzburg", "Preise für Physiotherapie in der Praxis und bei Hausbesuchen: transparent und als Wahltherapie. PAN Physio, Wels &amp; Salzburg.", "preise.html", inh)

# ═══ Musikergesundheit ════════════════════════════════════════════════
MC = [("mc1", "Überlastung", "Sehnenreizungen an Hand, Unterarm und Schulter", '<path d="M5 14c2-6 5-8 8-8s5 2 6 5M5 14l-1 5 5-1M19 11l1-4-4 1"/>'),
      ("mc2", "Dysbalancen", "Muskulär im Nacken- und Rückenbereich", '<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/>'),
      ("mc3", "Druckstellen", "Nervenirritationen an Kinn und Schulter, etwa bei Geige oder Bratsche", '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/>'),
      ("mc4", "Koordination", "In selteneren Fällen musikerspezifische Dystonie", '<path d="M3 12h3l2-6 4 12 3-9 2 3h4"/>')]
mcs = '<div class="mcs">' + "".join('<div class="mc"><span class="mc-ico"><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg></span><h3 data-lang="%s-t">%s</h3><p data-lang="%s-d">%s</p></div>' % (ic, k, t, k, d) for k, t, d, ic in MC) + '</div>'
def row(h_key, p_key, lead=False, nr="", extra=""):
    h = ('<div class="mg-h"><span class="mg-nr">%s</span><h2 data-lang="%s">%s</h2></div>' % (nr, h_key, de[h_key])) if h_key else '<div></div>'
    return '  <div class="mg%s">%s<div class="txt"><p data-lang="%s">%s</p>%s</div></div>\n' % (' lead-row' if lead else '', h, p_key, de[p_key], extra)
mab = ('<div class="mab"><h2 data-lang="mab-eyebrow">Ablauf der Therapie</h2><ol class="schritte">' +
       schritt(1, "Untersuchung", "Das gesamte Bewegungsmuster beim Musizieren – wenn möglich am eigenen Instrument.", "mab") +
       schritt(2, "Behandlungsplan", "Individuell abgestimmt, für den Weg zurück zum Instrument.", "mab") +
       schritt(3, "Aufwärmen & Vorbeugen", "Aufwärmen, Regenerieren, Vorbeugen – alltagstauglich.", "mab") + '</ol></div>\n')
mg = seitenkopf("title-musiker", de["title-musiker"], "musiker-hero-sub", de["musiker-hero-sub"])
mg += '<section class="sec" style="padding-top:56px;padding-bottom:0"><div class="wrap">\n'
mg += row("", "musiker-p1", True) + row("musiker-h-beschwerden", "musiker-p2", nr="01", extra=mcs) + row("musiker-h-instrument", "musiker-p3", nr="02")
mg += ('  <div class="mg-zitat"><p class="z-label" data-lang="musiker-eyebrow-personal">%s</p><p class="z-text" data-lang="musiker-p4">%s</p>'
       '<div class="mz-wer"><img src="img/musiker-rund.jpg" width="54" height="54" alt="" loading="lazy"><span>Benedikt Panić, BSc</span></div></div>\n') % (de["musiker-eyebrow-personal"], de["musiker-p4"])
mg += mab + '</div></section>\n'
mg += ('<section class="mg-band"><div class="mg-band-bild"><img src="img/musiker.jpg" width="1500" height="1001" alt="Benedikt Panić – Physiotherapeut und Musiker" loading="lazy"></div>\n'
       '  <div class="mg-band-text">\n    <h2 data-lang="musiker-h-therapie">%s</h2>\n    <p data-lang="musiker-p5">%s</p>\n    <p data-lang="musiker-p6">%s</p>\n  </div>\n</section>\n') % (de["musiker-h-therapie"], de["musiker-p5"], de["musiker-p6"])
mg += cta("musiker-cta", de["musiker-cta"], klein=True)
seite("musikergesundheit.html", "Musikergesundheit — PAN Physio Wels &amp; Salzburg", "Physiotherapie für Musikerinnen und Musiker: Körper, Instrument und musikalischer Alltag gemeinsam gedacht. PAN Physio, Wels &amp; Salzburg.", "musikergesundheit.html", mg, extra_t='<script src="t-musik.js"></script>\n')

# ═══ Über mich ════════════════════════════════════════════════════════
bilder = ["DSC09969", "DSC09985", "DSC09872", "DSC09835", "DSC09802", "DSC09798", "DSC09918", "DSC00100", "DSC09792", "DSC09769", "DSC00168", "DSC00068"]
imgs = "".join('      <img class="portrait-slide%s"%s src="../Bilder/ueber-mich/%s.jpg" alt="Benedikt Panić, Physiotherapeut PAN Physio Wels">\n' % (' active' if i == 0 else '', '' if i == 0 else ' loading="lazy"', b) for i, b in enumerate(bilder))
tags = [("tag-physiotherapie", "Physiotherapie"), ("tag-motivational-interviewing", "Motivational Interviewing"), ("tag-mikronährstoffe", "Mikron&auml;hrstoffe"), ("tag-haus", "Hausbesuche"), ("tag-betriebliche", "Betriebliche")]
tag_html = "".join('<button class="chip" data-lang="%s" onclick="openLeistungInfo(\'%s\')">%s</button>' % (k, arg, de[k]) for k, arg in tags)
u = seitenkopf("title-ueber", de["title-ueber"], "ueber-tagline", de["ueber-tagline"])
u += '<section class="sec" style="padding-top:56px"><div class="wrap ueber">\n  <aside class="portrait">\n    <div class="portrait-box">\n' + imgs
u += ('      <button type="button" class="portrait-pfeil zurueck" data-richtung="-1" aria-label="Vorheriges Bild"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2.5L4.5 8 10 13.5"/></svg></button>\n'
      '      <button type="button" class="portrait-pfeil vor" data-richtung="1" aria-label="Nächstes Bild"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2.5L11.5 8 6 13.5"/></svg></button>\n    </div>\n'
      '    <p class="portrait-name">Benedikt Panić, BSc</p>\n    <div class="tags">' + tag_html + '</div>\n  </aside>\n')
u += '  <div class="u-text">\n'
u += '    <p data-lang="ueber-p1">%s</p>\n' % de["ueber-p1"]
u += '    <p><span data-lang="ueber-p2">%s</span> <a href="#" class="textlink" onclick="openWerdegang();return false;" data-lang="ueber-link">%s</a></p>\n' % (de["ueber-p2"], de["ueber-link"])
u += '    <div class="u-quote"><p data-lang="ueber-quote">%s</p></div>\n' % de["ueber-quote"]
u += '    <p data-lang="ueber-p4">%s</p>\n' % de["ueber-p4"]
u += '    <div class="u-quote"><p data-lang="ueber-p5">%s</p></div>\n' % de["ueber-p5"]
u += '    <p data-lang="ueber-p6">%s</p>\n  </div>\n</div></section>\n' % de["ueber-p6"]
u += cta("hero-tagline", "Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.")
seite("ueber-mich.html", "Über mich — Benedikt Panić, PAN Physio", "Benedikt Panić, Physiotherapeut in Wels &amp; Salzburg: Wer ich bin und wofür ich stehe.", "ueber-mich.html", u,
      modals=modal("werdegang") + "\n" + modal("leistung") + "\n", extra_t='<script src="t-ueber.js"></script>\n', extra_js='<script src="ueber-mich.js"></script>\n')
