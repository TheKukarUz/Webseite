"""Baut die Unterseiten in neu/ (preise, ueber-mich, musikergesundheit) und gleicht die Startseite-Links an.
Gemeinsame Kopfzeile/Fußzeile kommen aus neu_vorlage.html. Die alte Seite wird nur gelesen."""
import re, json
from pathlib import Path
SC = Path(__file__).parent
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente"); N = ROOT/"neu"
V = (SC/"neu_vorlage.html").read_text(encoding="utf-8")
de = json.loads((N/"_build"/"_de_seiten.json").read_text(encoding="utf-8"))

# --- Links der Vorlage auf die neuen Unterseiten umbiegen (gilt auch für die Startseite) ---
for a, b in (("../pan-physio_25/preise.html","preise.html"),("../pan-physio_25/ueber_mich.html","ueber-mich.html"),("../pan-physio_25/musikergesundheit.html","musikergesundheit.html")):
    V = V.replace(a, b)
(SC/"neu_vorlage.html").write_text(V, encoding="utf-8")

head_end = V.index('<div id="progress"></div>')
HEAD = V[:head_end].replace('{{EXTRA_CSS}}', '').replace('<link rel="stylesheet" href="kf2.css">' + chr(10), '')
i0 = V.index('<header id="nav">'); i1 = V.index('<main id="main">')
old = (ROOT/"neu"/"_build"/"alt"/"index.html").read_bytes().decode("utf-8").replace(chr(13)+chr(10), chr(10))
LOGO = re.search(r'<a href="#hero" class="nav-logo".*?(<svg.*?</svg>)', old, re.S).group(1).replace(' aria-hidden="true"','')
KOPF = V[i0:i1].replace("{{LOGO}}", LOGO)
f0 = V.index('<footer>'); f1 = V.index('</footer>') + len('</footer>')
FUSS = V[f0:f1]
LOGO_SCRIPTS = '<script src="translations.js"></script>\n<script src="t-leistung.js"></script>\n{{EXTRA_T}}<script src="site.js"></script>\n{{EXTRA_JS}}<script src="mikro.js"></script>\n<script src="bewegung.js"></script>\n<script src="wortmarke.js"></script>\n<script src="../weihnachten.js" defer></script>\n<script src="../pan-glitch.js" defer></script>\n</body>\n</html>\n'

def sub_links(s):   # Anker der Startseite -> index.html#...
    return re.sub(r'href="#(\w+)"', lambda m: 'href="index.html#' + m.group(1) + '"', s)
def page(name, title, desc, kopf_aktiv, inhalt, modals="", extra_t="", extra_js=""):
    kopf = sub_links(KOPF).replace('href="index.html#hero"', 'href="index.html"'); fuss = sub_links(FUSS)
    kopf = kopf.replace('href="%s"' % kopf_aktiv, 'class="aktiv" href="%s"' % kopf_aktiv)
    h = HEAD.replace("<title>PAN Physio — Physiotherapie in Wels &amp; Salzburg</title>", "<title>%s</title>" % title)
    h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % desc, h)
    h += '<div id="progress"></div>\n\n' + kopf + '<main id="main">\n' + inhalt + '</main>\n\n' + fuss + '\n\n'
    h = h.replace("</head>", '<link rel="stylesheet" href="popup.css">\n</head>', 1) + (N/"popup.html").read_text(encoding="utf-8") + "\n"
    h += (N/"modal-impressum.html").read_text(encoding="utf-8") + "\n" + (N/"modal-datenschutz.html").read_text(encoding="utf-8") + "\n" + modals
    h += LOGO_SCRIPTS.replace("{{EXTRA_T}}", extra_t).replace("{{EXTRA_JS}}", extra_js)
    (N/name).write_text(h, encoding="utf-8"); print(name, len(h)//1024, "KB")

def kopfbereich(eyebrow_key, eyebrow, title_key, title_html, lead_key="", lead="", klasse=""):
    l = '<p class="lead reveal" style="--d:.1s" data-lang="%s">%s</p>' % (lead_key, lead) if lead_key else ""
    return ('<section class="page-head' + (' ' + klasse if klasse else '') + '">\n  <canvas class="ribbon" aria-hidden="true"></canvas>\n  <div class="wrap">\n'
            '    <div class="eyebrow"><span data-lang="%s">%s</span></div>\n    <h1 class="ph-title reveal" data-lang="%s">%s</h1>\n    %s\n  </div>\n</section>\n' % (eyebrow_key, eyebrow, title_key, title_html, l))
def cta(text_key, text, klein=False):
    c = ' klein' if klein else ''
    return ('<section class="cta-band"><div class="wrap">\n  <p class="reveal%s" data-lang="%s">%s</p>\n  <a href="index.html#kontakt" class="btn btn-hell reveal" data-magnet><span data-lang="nav-cta">Termin buchen</span><span class="pfeil">&rarr;</span></a>\n</div></section>\n' % (c, text_key, text))

# ═══ Preise ═══
def schritt(nr, k, t, d):
    return '<li class="schritt reveal" style="--d:%.2fs"><span class="s-nr">%s</span><h3 data-lang="pa-t%s">%s</h3><p data-lang="pa-d%s">%s</p></li>' % (0.03 * (nr - 1), "0%d" % nr, nr, t, nr, d)
ABLAUF_PREISE = ('<section class="sec ablauf"><div class="wrap">\n'
    '  <div class="sec-head reveal"><div><div class="eyebrow"><span data-lang="pa-eyebrow">Ablauf</span></div><h2 class="h2" data-lang="pa-title">So kommen Sie zu Ihrem <em>Termin</em></h2></div></div>\n'
    '  <ol class="schritte">' +
    schritt(1, "", "Anfrage", "Per Formular, Telefon oder WhatsApp — ganz unverbindlich.") +
    schritt(2, "", "Termin nach Wunsch", "In der Praxis oder bei Ihnen zuhause, auf Wunsch auch zu späten Uhrzeiten und an Wochenenden.") +
    schritt(3, "", "Honorarnote", "Die Verrechnung erfolgt als Wahltherapie. Eine teilweise Rückerstattung durch die Krankenkasse ist je nach Versicherung und Verordnung möglich.") +
    '</ol>\n</div></section>\n')
pa = V.index('<div class="preise">'); pb = V.index('</p>', V.index('class="preis-note')) + 4
preise_block = V[pa:pb] + ('\n<p class="x-mehr reveal"><a class="textlink" href="hausbesuche.html" data-lang="x-mehr-haus">Mehr zu Hausbesuchen</a>'
                          '<a class="textlink" href="betriebliche-gesundheit.html" data-lang="x-mehr-bgf">Mehr für Unternehmen</a></p>')
inhalt = kopfbereich("eyebrow-preise", "Transparente Kosten", "title-preise", "Meine <em>Preise</em>") \
    + '<section class="sec" style="padding-top:36px"><div class="wrap">\n' + preise_block + '\n</div></section>\n' \
    + ABLAUF_PREISE \
    + cta("hero-tagline", "Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.")
page("preise.html", "Preise — PAN Physio Wels &amp; Salzburg", "Preise für Physiotherapie in der Praxis und bei Hausbesuchen: transparent und als Wahltherapie. PAN Physio, Wels &amp; Salzburg.", "preise.html", inhalt)

# ═══ Musikergesundheit ═══
def row(h_key, p_key, lead=False, nr="", extra=""):
    h = ('<div class="mg-h"><span class="mg-nr">%s</span><h2 data-lang="%s">%s</h2></div>' % (nr, h_key, de[h_key])) if h_key else '<div></div>'
    return '  <div class="mg%s reveal">%s<div class="txt"><p data-lang="%s">%s</p>%s</div></div>\n' % (' lead-row' if lead else '', h, p_key, de[p_key], extra)
MC = [("mc1", "Überlastung", "Sehnenreizungen an Hand, Unterarm und Schulter", '<path d="M4.9 18.5a9 9 0 1 1 14.2 0"/><path d="M12 13l5.3 3.4"/><circle cx="12" cy="13" r="1.3"/><path d="M12 5.2v1.6M6.2 8.2l1.1 1.1M17.8 8.2l-1.1 1.1"/>'),
      ("mc2", "Dysbalancen", "Muskulär im Nacken- und Rückenbereich", '<path d="M12 6.4V20M8 20h8M4.5 8.6L19.5 6"/><path d="M4.5 8.6L2.4 14M4.5 8.6L6.6 14M2 14h5a2.5 2.5 0 0 1-5 0zM19.5 6l-2.1 5.4M19.5 6l2.1 5.4M17 11.4h5a2.5 2.5 0 0 1-5 0z"/>'),
      ("mc3", "Druckstellen", "Nervenirritationen an Kinn und Schulter, etwa bei Geige oder Bratsche", '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/>'),
      ("mc4", "Atmung", "Verspannungen von Zwerchfell und Brustkorb, die Atemführung und Ausdauer beeinträchtigen, vor allem bei Blasinstrumenten und Gesang", '<path d="M12 3v7.5M12 10.5c-1.2 0-2 .6-2.5 1.3M12 10.5c1.2 0 2 .6 2.5 1.3"/><path d="M9.5 11.5C7 12 4.6 15.4 4.1 18.6c-.2 1.5.9 2.4 2.2 2.4 2 0 3.2-1.2 3.2-3.3z"/><path d="M14.5 11.5C17 12 19.4 15.4 19.9 18.6c.2 1.5-.9 2.4-2.2 2.4-2 0-3.2-1.2-3.2-3.3z"/>')]
def mcards():
    return '<div class="mcs">' + "".join('<div class="mc spot"><span class="mc-ico"><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg></span><h3 data-lang="%s-t">%s</h3><p data-lang="%s-d">%s</p></div>' % (ic, k, t, k, d) for k, t, d, ic in MC) + '</div>'
def mab():
    st = [("1", "Untersuchung", "Das gesamte Bewegungsmuster beim Musizieren – wenn möglich am eigenen Instrument."),
          ("2", "Behandlungsplan", "Individuell abgestimmt, für den Weg zurück zum Instrument."),
          ("3", "Therapieren, Adjustieren & Vorbeugen", "Behandlung, Anpassungen am Instrument und Vorbeugung – alltagstauglich.")]
    return ('<div class="mab reveal"><div class="eyebrow"><span data-lang="mab-eyebrow">Ablauf der Therapie</span></div><ol class="schritte">' +
            "".join('<li class="schritt"><span class="s-nr">0%s</span><h3 data-lang="mab-t%s">%s</h3><p data-lang="mab-d%s">%s</p></li>' % (n, n, t, n, d) for n, t, d in st) + '</ol></div>\n')
mg = kopfbereich("eyebrow-musiker", de["eyebrow-musiker"], "title-musiker", de["title-musiker"], "musiker-hero-sub", de["musiker-hero-sub"], klasse="musik")
mg = mg.replace("</section>", '<div class="wrap noten-wrap"><div class="noten" aria-hidden="true"></div></div>\n</section>', 1)
mg += '<section class="sec" style="padding-top:36px;padding-bottom:0"><div class="wrap">\n'
mg += row("", "musiker-p1", True) + row("musiker-h-beschwerden", "musiker-p2", nr="01", extra=mcards()) + row("musiker-h-instrument", "musiker-p3", nr="02")
mg += '  <div class="mg-zitat reveal"><div class="eyebrow"><span data-lang="musiker-eyebrow-personal">%s</span></div><p data-lang="musiker-p4">%s</p><div class="mz-wer"><img src="img/musiker-rund.webp" width="56" height="56" alt="" loading="lazy"><span>Benedikt Panić, BSc</span></div></div>\n' % (de["musiker-eyebrow-personal"], de["musiker-p4"])
mg += mab()
mg += ('  <p class="x-mehr reveal"><a class="textlink" href="../pan-physio_25/wissen-prp-plaettchenreiches-plasma-und-der-zusammenhang-mit-ellbogentendinopathie.html">'
       'Zum Weiterlesen: PRP beim Tennisellenbogen</a></p>\n')
mg += '</div></section>\n'
mg += ('<section class="mg-band"><div class="mg-band-bild"><img src="img/musiker.webp" width="1500" height="1001" alt="Benedikt Panić – Physiotherapeut und Musiker" loading="lazy"></div>\n'
       '  <div class="mg-band-text reveal">\n'
       '    <h2 data-lang="musiker-h-therapie">%s</h2>\n    <p data-lang="musiker-p5">%s</p>\n    <p data-lang="musiker-p6">%s</p>\n'
       '  </div>\n</section>\n') % (de["musiker-h-therapie"], de["musiker-p5"], de["musiker-p6"])
mg += cta("musiker-cta", de["musiker-cta"], klein=True)
page("musikergesundheit.html", "Musikergesundheit — PAN Physio Wels &amp; Salzburg", "Physiotherapie für Musikerinnen und Musiker: Körper, Instrument und musikalischer Alltag gemeinsam gedacht. PAN Physio, Wels &amp; Salzburg.", "musikergesundheit.html", mg, extra_t='<script src="t-musik.js"></script>\n', extra_js='<script src="noten.js"></script>\n')

# ═══ Über mich ═══
bilder = ["DSC09969","DSC09985","DSC09872","DSC09835","DSC09802","DSC09798","DSC09918","DSC00100","DSC09792","DSC09769","DSC00168","DSC00068"]
imgs = "".join('      <img class="portrait-slide%s"%s src="../Bilder/ueber-mich/%s.jpg" alt="%s">\n' % (' active' if i == 0 else '', '' if i == 0 else ' loading="lazy"', b, 'Benedikt Panić, Physiotherapeut bei PAN Physio in Wels und Salzburg' if i == 0 else '') for i, b in enumerate(bilder))
tags = [("tag-physiotherapie","Physiotherapie","Physiotherapie"),("tag-motivational-interviewing","Motivational Interviewing","Motivational Interviewing"),("tag-mikronährstoffe","Mikronährstoffe","Mikron&auml;hrstoffe"),("tag-haus","Hausbesuche","Hausbesuche"),("tag-betriebliche","Betriebliche Gesundheitsprävention","Betriebliche")]
tag_html = "".join('<button class="chip" data-lang="%s" onclick="openLeistungInfo(\'%s\')">%s</button>' % (k, arg, de[k]) for k, _, arg in tags)
u = kopfbereich("eyebrow-ueber", de["eyebrow-ueber"], "title-ueber", de["title-ueber"], "ueber-tagline", de["ueber-tagline"])
u += '<section class="sec" style="padding-top:30px"><div class="wrap ueber">\n  <aside class="portrait reveal">\n    <div class="portrait-box">\n' + imgs
u += ('      <button type="button" class="portrait-pfeil zurueck" data-richtung="-1" aria-label="Vorheriges Bild"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2.5L4.5 8 10 13.5"/></svg></button>\n'
      '      <button type="button" class="portrait-pfeil vor" data-richtung="1" aria-label="Nächstes Bild"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2.5L11.5 8 6 13.5"/></svg></button>\n    </div>\n'
      '    <p class="portrait-name">Benedikt Panić, BSc</p>\n    <div class="tags">' + tag_html + '</div>\n  </aside>\n')
u += '  <div class="u-text reveal" style="--d:.1s">\n'
u += '    <p data-lang="ueber-p1">%s</p>\n' % de["ueber-p1"]
u += '    <p><span data-lang="ueber-p2">%s</span> <a href="#" class="textlink" onclick="openWerdegang();return false;" data-lang="ueber-link">%s</a></p>\n' % (de["ueber-p2"], de["ueber-link"])
u += '    <div class="u-quote"><p data-lang="ueber-quote">%s</p></div>\n' % de["ueber-quote"]
u += '    <p data-lang="ueber-p4">%s</p>\n' % de["ueber-p4"]
u += '    <div class="u-quote"><p data-lang="ueber-p5">%s</p></div>\n' % de["ueber-p5"]
u += '    <p data-lang="ueber-p6">%s</p>\n  </div>\n</div></section>\n' % de["ueber-p6"]
u += cta("hero-tagline", "Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.")
page("ueber-mich.html", "Über mich — Benedikt Panić, PAN Physio", "Benedikt Panić, Physiotherapeut in Wels &amp; Salzburg: Wer ich bin und wofür ich stehe.", "ueber-mich.html", u,
     modals=(N/"modal-werdegang.html").read_text(encoding="utf-8") + "\n" + (N/"modal-leistung.html").read_text(encoding="utf-8") + "\n",
     extra_t='<script src="t-ueber.js"></script>\n', extra_js='<script src="ueber-mich.js"></script>\n')

exec((SC / "neu_leistungen.py").read_text(encoding="utf-8"))
