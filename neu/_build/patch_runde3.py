"""Runde 3: Preise + Musikergesundheit hochwertiger (einmaliges Patch-Skript, ändert Vorlage/Seitenbau/Übersetzungen)."""
from pathlib import Path
B = Path(__file__).parent; N = B.parent

def edit(path, a, b, count=1):
    s = path.read_text(encoding="utf-8")
    assert a in s, (path.name, a[:60])
    path.write_text(s.replace(a, b, count), encoding="utf-8")

# ── 1) Preise-Block in der Vorlage ─────────────────────────────────────
V = B / "neu_vorlage.html"
s = V.read_text(encoding="utf-8")
a = s.index('<div class="preise">'); b = s.index('</p>', s.index('class="preis-note')) + 4
PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>'
HAUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 10v10.5h13V10M10 20.5v-6h4v6"/></svg>'
BGF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5l9-2v18M13 8l7 2v11M3 21h18M8 8h2M8 12h2M8 16h2"/></svg>'
def zeilen(preise):
    return "".join('<li><span class="uhr" style="--m:%d"></span><span class="dur">%d Minuten</span><span class="price">%s,– €</span></li>' % (m, m, p) for m, p in preise)
neu = ('<div class="preise">\n'
 '      <div class="pb spot reveal">\n'
 '        <div class="pb-kopf"><span class="pb-ico">' + PIN + '</span><div><h3 class="pb-title" data-lang="pb-title-praxis">In der Praxis</h3><p class="pb-sub" data-lang="pb-sub-praxis">Behandlung in einer meiner Praxen</p></div></div>\n'
 '        <ul>' + zeilen([(30, 55), (45, 75), (60, 95)]) + '</ul>\n'
 '      </div>\n'
 '      <div class="pb featured spot reveal" style="--d:.1s">\n'
 '        <span class="pb-badge" data-lang="pb-empfohlen">Empfohlen</span>\n'
 '        <div class="pb-kopf"><span class="pb-ico">' + HAUS + '</span><div><h3 class="pb-title" data-lang="preis-haus">Hausbesuch</h3><p class="pb-sub" data-lang="pb-sub-haus">Therapie direkt bei Ihnen zuhause</p></div></div>\n'
 '        <ul>' + zeilen([(30, 80), (45, 100), (60, 125)]) + '</ul>\n'
 '      </div>\n'
 '      <div class="pb breit spot reveal">\n'
 '        <div class="pb-kopf"><span class="pb-ico">' + BGF + '</span><div><h3 class="pb-title" data-lang="pb-title-bgf">Betriebliche Gesundheitsförderung</h3><p class="pb-sub" data-lang="pb-sub-bgf">Workshop für Unternehmen &amp; Firmen</p></div></div>\n'
 '        <span class="price" data-lang="preis-anfrage">Preis auf Anfrage</span>\n'
 '      </div>\n'
 '    </div>\n'
 '    <p class="preis-note reveal" data-lang="preis-disclaimer">Die Verrechnung erfolgt als Wahltherapie. Eine teilweise Rückerstattung durch die gesetzliche Krankenkasse ist je nach Versicherung und Verordnung möglich.</p>')
V.write_text(s[:a] + neu + s[b:], encoding="utf-8")

# ── 2) Seitenbau: Ablauf (Preise), Musik-Erweiterungen ─────────────────
S = B / "neu_seiten.py"
edit(S, "def kopfbereich(eyebrow_key, eyebrow, title_key, title_html, lead_key=\"\", lead=\"\"):",
        "def kopfbereich(eyebrow_key, eyebrow, title_key, title_html, lead_key=\"\", lead=\"\", klasse=\"\"):")
edit(S, "return ('<section class=\"page-head\">\\n", "return ('<section class=\"page-head' + (' ' + klasse if klasse else '') + '\">\\n")

# Preise: Ablauf zwischen Preisen und Abschlussband
edit(S, "    + cta(\"hero-tagline\", \"Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.\")\npage(\"preise.html\"",
        "    + ABLAUF_PREISE \\\n    + cta(\"hero-tagline\", \"Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.\")\npage(\"preise.html\"")
edit(S, "# ═══ Preise ═══",
'''# ═══ Preise ═══
def schritt(nr, k, t, d):
    return '<li class="schritt reveal" style="--d:%.2fs"><span class="s-nr">%s</span><h3 data-lang="pa-t%s">%s</h3><p data-lang="pa-d%s">%s</p></li>' % (0.08 * (nr - 1), "0%d" % nr, nr, t, nr, d)
ABLAUF_PREISE = ('<section class="sec ablauf"><div class="wrap">\\n'
    '  <div class="sec-head reveal"><div><div class="eyebrow"><span data-lang="pa-eyebrow">Ablauf</span></div><h2 class="h2" data-lang="pa-title">So kommen Sie zu Ihrem <em>Termin</em></h2></div></div>\\n'
    '  <ol class="schritte">' +
    schritt(1, "", "Anfrage", "Per Formular, Telefon oder WhatsApp — ganz unverbindlich.") +
    schritt(2, "", "Termin nach Wunsch", "In der Praxis oder bei Ihnen zuhause, auf Wunsch auch zu späten Uhrzeiten und an Wochenenden.") +
    schritt(3, "", "Honorarnote", "Die Verrechnung erfolgt als Wahltherapie. Eine teilweise Rückerstattung durch die Krankenkasse ist je nach Versicherung und Verordnung möglich.") +
    '</ol>\\n</div></section>\\n')''')

# Musik: Kopf mit Notenlinien, nummerierte Zeilen, Beschwerdebilder, Zitat mit Foto, Ablauf
edit(S, "def row(h_key, p_key, lead=False):\n    h = ('<h2 data-lang=\"%s\">%s</h2>' % (h_key, de[h_key])) if h_key else '<div></div>'\n    return '  <div class=\"mg%s reveal\">%s<div class=\"txt\"><p data-lang=\"%s\">%s</p></div></div>\\n' % (' lead-row' if lead else '', h, p_key, de[p_key])",
'''def row(h_key, p_key, lead=False, nr="", extra=""):
    h = ('<div class="mg-h"><span class="mg-nr">%s</span><h2 data-lang="%s">%s</h2></div>' % (nr, h_key, de[h_key])) if h_key else '<div></div>'
    return '  <div class="mg%s reveal">%s<div class="txt"><p data-lang="%s">%s</p>%s</div></div>\\n' % (' lead-row' if lead else '', h, p_key, de[p_key], extra)
MC = [("mc1", "Überlastung", "Sehnenreizungen an Hand, Unterarm und Schulter", '<path d="M5 14c2-6 5-8 8-8s5 2 6 5M5 14l-1 5 5-1M19 11l1-4-4 1"/>'),
      ("mc2", "Dysbalancen", "Muskulär im Nacken- und Rückenbereich", '<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/>'),
      ("mc3", "Druckstellen", "Nervenirritationen an Kinn und Schulter, etwa bei Geige oder Bratsche", '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/>'),
      ("mc4", "Koordination", "In selteneren Fällen musikerspezifische Dystonie", '<path d="M3 12h3l2-6 4 12 3-9 2 3h4"/>')]
def mcards():
    return '<div class="mcs">' + "".join('<div class="mc spot"><span class="mc-ico"><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg></span><h3 data-lang="%s-t">%s</h3><p data-lang="%s-d">%s</p></div>' % (ic, k, t, k, d) for k, t, d, ic in MC) + '</div>'
def mab():
    st = [("1", "Untersuchung", "Nicht nur die schmerzende Stelle, sondern das gesamte Bewegungsmuster beim Musizieren – wenn möglich direkt mit Ihrem Instrument."),
          ("2", "Behandlungsplan", "Individuell abgestimmt – mit dem Ziel eines nachhaltigen, beschwerdefreien Wegs zurück zum Instrument."),
          ("3", "Aufwärmen & Vorbeugen", "Strategien zum Aufwärmen, Regenerieren und Vorbeugen, die sich realistisch in Ihren musikalischen Alltag integrieren lassen.")]
    return ('<div class="mab reveal"><div class="eyebrow"><span data-lang="mab-eyebrow">Ablauf der Therapie</span></div><ol class="schritte">' +
            "".join('<li class="schritt"><span class="s-nr">0%s</span><h3 data-lang="mab-t%s">%s</h3><p data-lang="mab-d%s">%s</p></li>' % (n, n, t, n, d) for n, t, d in st) + '</ol></div>\\n')''')
edit(S, 'mg = kopfbereich("eyebrow-musiker", de["eyebrow-musiker"], "title-musiker", de["title-musiker"], "musiker-hero-sub", de["musiker-hero-sub"])',
        'mg = kopfbereich("eyebrow-musiker", de["eyebrow-musiker"], "title-musiker", de["title-musiker"], "musiker-hero-sub", de["musiker-hero-sub"], klasse="musik")')
edit(S, 'mg += row("", "musiker-p1", True) + row("musiker-h-beschwerden", "musiker-p2") + row("musiker-h-instrument", "musiker-p3")',
        'mg += row("", "musiker-p1", True) + row("musiker-h-beschwerden", "musiker-p2", nr="01", extra=mcards()) + row("musiker-h-instrument", "musiker-p3", nr="02")')
edit(S, '''  <div class="mg-zitat reveal"><div class="eyebrow"><span data-lang="musiker-eyebrow-personal">%s</span></div><p data-lang="musiker-p4">%s</p></div>\\n' % (de["musiker-eyebrow-personal"], de["musiker-p4"])''',
        '''  <div class="mg-zitat reveal"><div class="eyebrow"><span data-lang="musiker-eyebrow-personal">%s</span></div><p data-lang="musiker-p4">%s</p><div class="mz-wer"><img src="img/musiker-rund.jpg" width="56" height="56" alt="" loading="lazy"><span>Benedikt Panić, BSc</span></div></div>\\n' % (de["musiker-eyebrow-personal"], de["musiker-p4"])
mg += mab()''')
