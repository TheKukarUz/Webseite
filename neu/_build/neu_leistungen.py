"""Seiten Hausbesuche, Betriebliche Gesundheitsfoerderung und "Auf einen Blick" (mit Sitemap).
Wird am Ende von neu_seiten.py ausgefuehrt (nutzt dessen page(), kopfbereich(), cta()).
Alle Angaben stammen von der bestehenden Webseite; nichts dazuerfinden."""

DE, EN = {}, {}
def T(key, de_text, en_text, tag="span", attr=""):
    DE[key], EN[key] = de_text, en_text
    return '<%s%s data-lang="%s">%s</%s>' % (tag, attr, key, de_text, tag)

# Schluessel fuer Fusszeile, Startseiten-Karten und Preise-Seite
for k, d, e in (("x-f-haus", "Hausbesuche", "Home visits"), ("x-f-bgf", "Für Unternehmen", "For companies"),
                ("x-f-blick", "Auf einen Blick", "At a glance"), ("x-f-sitemap", "Sitemap", "Sitemap"),
                ("x-mehr-haus", "Mehr zu Hausbesuchen", "More about home visits"),
                ("x-mehr-bgf", "Mehr für Unternehmen", "More for companies")):
    DE[k], EN[k] = d, e

def zeile(nr, h_key, h_de, h_en, inhalt, ident=""):
    return ('  <div class="mg reveal"%s><div class="mg-h"><span class="mg-nr">%s</span>%s</div><div class="txt">%s</div></div>\n'
            % (' id="%s"' % ident if ident else '', nr, T(h_key, h_de, h_en, "h2"), inhalt))
def absatz(key, d, e):
    return T(key, d, e, "p")
def liste(prefix, paare):
    return '<ul class="x-liste">' + "".join(T("%s%d" % (prefix, i), d, e, "li") for i, (d, e) in enumerate(paare, 1)) + '</ul>'
def mit_anliegen(html_cta, anliegen):
    return html_cta.replace('href="index.html#kontakt"', 'href="index.html?anliegen=%s#kontakt"' % anliegen)

WA = "../pan-physio_25/"

# ═══ Hausbesuche ═══
karte = V[V.index('<div class="pb featured'):V.index('<a class="pb breit')]
karte = re.sub(r'<span class="pb-badge"[^>]*>.*?</span>', '', karte, flags=re.S).replace('pb featured spot reveal" style="--d:.1s"', 'pb spot reveal"')
titel = T("x-h-titel", "Physiotherapie als <em>Hausbesuch</em>", "Physiotherapy as a <em>home visit</em>", "span")
inhalt = kopfbereich("x-h-eyebrow", "Wels &amp; Salzburg", "x-h-h1", "Physiotherapie als <em>Hausbesuch</em>", "x-h-lead",
    "Therapeutische Betreuung im gewohnten Umfeld. Besonders sinnvoll bei eingeschränkter Mobilität, nach Operationen oder wenn der Weg in die Praxis zusätzlichen Stress verursacht.")
DE.update({"x-h-eyebrow": "Wels & Salzburg", "x-h-h1": "Physiotherapie als <em>Hausbesuch</em>",
           "x-h-lead": "Therapeutische Betreuung im gewohnten Umfeld. Besonders sinnvoll bei eingeschränkter Mobilität, nach Operationen oder wenn der Weg in die Praxis zusätzlichen Stress verursacht."})
EN.update({"x-h-eyebrow": "Wels & Salzburg", "x-h-h1": "Physiotherapy as a <em>home visit</em>",
           "x-h-lead": "Therapeutic care in your familiar surroundings. Especially useful with limited mobility, after surgery, or when getting to the practice causes additional stress."})
inhalt += '<section class="sec" style="padding-top:36px"><div class="wrap">\n'
inhalt += zeile("01", "x-h-wann", "Wann ein Hausbesuch sinnvoll ist", "When a home visit makes sense",
    '<p class="praxis-status">' + T("x-h-zurzeit", "Bis Mitte April 2027 bin ich in persönlicher Weiterbildung. Hausbesuche sind in dieser Zeit nur auf Anfrage möglich.",
                                   "I am away for personal further training until mid-April 2027. During this time home visits are possible on request only.", "span") + '</p>'
    + absatz("x-h-p1", "Manche Situationen machen den Weg in eine Praxis schwierig oder unnötig stressig. Deshalb können Behandlungen auch direkt bei Ihnen zuhause stattfinden.",
           "Some situations make travelling to a clinic difficult or unnecessarily stressful. For this reason, treatment can also take place directly in your own home.")
    + absatz("x-h-p2", "Hausbesuche ermöglichen eine besonders persönliche Betreuung in gewohnter Umgebung und schaffen gleichzeitig mehr Flexibilität und Komfort im Alltag.",
             "Home visits provide highly personalised care in a familiar environment while offering greater flexibility, convenience and comfort in everyday life."))
inhalt += zeile("02", "x-h-kosten", "Kosten und Rückerstattung", "Costs and reimbursement",
    '<div class="x-preis">' + karte + '</div>'
    + absatz("x-h-p3", "Die Verrechnung erfolgt als Wahltherapie: Sie erhalten eine Honorarnote. Eine teilweise Rückerstattung durch die Krankenkasse ist je nach Versicherung und Verordnung möglich.",
             "Treatment is billed as private-pay therapy: you receive an invoice. Partial reimbursement by your health insurer is possible, depending on your insurance and referral."))
inhalt += zeile("03", "x-h-vorbereiten", "Was Sie bereitlegen können", "What you can have ready",
    liste("x-h-b", [("Verordnung, sofern vorhanden", "Referral, if available"), ("Relevante Befunde oder Arztbriefe", "Relevant medical reports or doctor’s letters"),
                    ("Vorhandene Bildgebung (MRT, Röntgen)", "Any imaging (MRI, X-ray)"), ("Liste wichtiger Medikamente", "List of important medications")]))
inhalt += zeile("04", "x-h-lesen", "Weiterlesen", "Further reading",
    '<ul class="x-liste"><li><a class="textlink" href="' + WA + 'wissen-muskelaufbau-im-alter.html">Muskelaufbau im Alter: Ist es je zu spät?</a></li>'
    '<li><a class="textlink" href="' + WA + 'wissen-arthrose.html">Arthrose: Was im Gelenk passiert und was wirklich hilft</a></li></ul>')
inhalt += '</div></section>\n' + ABLAUF_PREISE
DE["x-h-cta"], EN["x-h-cta"] = "Sie möchten zuhause behandelt werden? Schreiben Sie mir.", "Would you like to be treated at home? Write to me."
inhalt += mit_anliegen(cta("x-h-cta", DE["x-h-cta"], klein=True), "hausbesuch")
page("hausbesuche.html", "Physiotherapie als Hausbesuch — PAN Physio", "Physiotherapie bei Ihnen zuhause in Wels und Salzburg: wann ein Hausbesuch sinnvoll ist, was er kostet und wie er abläuft.", "hausbesuche.html", inhalt)

# ═══ Betriebliche Gesundheitsfoerderung ═══
DE.update({"x-b-eyebrow": "Für Unternehmen", "x-b-h1": "Betriebliche Gesund&shy;heits&shy;för&shy;derung",
           "x-b-lead": "Gesundheitsfördernde Workshops und Maßnahmen für Unternehmen und Firmen — praxisnah, nachhaltig und auf den Arbeitsalltag abgestimmt."})
EN.update({"x-b-eyebrow": "For companies", "x-b-h1": "Workplace health <em>promotion</em>",
           "x-b-lead": "Health-promoting workshops and measures for companies — practical, sustainable and tailored to everyday working life."})
inhalt = kopfbereich("x-b-eyebrow", DE["x-b-eyebrow"], "x-b-h1", DE["x-b-h1"], "x-b-lead", DE["x-b-lead"])
inhalt += '<section class="sec" style="padding-top:36px"><div class="wrap">\n'
inhalt += zeile("01", "x-b-worum", "Worum es geht", "What it is about",
    absatz("x-b-p1", "Im Rahmen der betrieblichen Gesundheitsförderung beschäftigen wir uns mit den körperlichen und gesundheitlichen Herausforderungen des Arbeitsalltags.",
           "Workplace health promotion focuses on the physical and health-related challenges that arise in daily working life.")
    + absatz("x-b-p2", "Gemeinsam analysieren wir Belastungen, Bewegungsmuster und mögliche Risikofaktoren im Unternehmen. Durch Workshops, aktive Bewegungseinheiten, ergonomische Inputs und praktische Strategien entstehen Lösungen, die einfach umsetzbar sind.",
             "Together, we analyse workplace demands, movement patterns and potential risk factors within the organisation. Through workshops, active movement sessions, ergonomic guidance and practical strategies, solutions are developed that are realistic and easy to implement."))
inhalt += zeile("02", "x-b-themen", "Themen in den Workshops", "Workshop topics",
    liste("x-b-t", [("Ergonomisches Arbeiten", "Ergonomic working"), ("Gesundheitsfördernde Bewegung im Berufsalltag", "Health-promoting movement during the working day"),
                    ("Belastungsmanagement", "Load management")]))
inhalt += zeile("03", "x-b-wirkung", "Was es bringen kann", "What it can offer",
    absatz("x-b-p3", "Langfristig können diese Maßnahmen zu mehr Gesundheit, Leistungsfähigkeit und Wohlbefinden im Berufsalltag beitragen.",
           "Over time, these measures can contribute to improved health, performance and wellbeing in the workplace."))
inhalt += zeile("04", "x-b-kosten", "Preis und Anfrage", "Price and enquiry",
    absatz("x-b-p4", "Der Preis wird auf Anfrage genannt. Im Kontaktformular beschreiben Sie in wenigen Schritten, worum es geht.",
           "Price on request. In the contact form you can describe what you need in just a few steps."))
inhalt += '</div></section>\n'
DE["x-b-cta"], EN["x-b-cta"] = "Gesundheit in Ihrem Betrieb? Fragen Sie unverbindlich an.", "Health at your workplace? Send a non-binding enquiry."
inhalt += mit_anliegen(cta("x-b-cta", DE["x-b-cta"], klein=True), "betrieb")
page("betriebliche-gesundheit.html", "Betriebliche Gesundheitsförderung — PAN Physio", "Workshops zur betrieblichen Gesundheitsförderung: ergonomisches Arbeiten, Bewegung im Berufsalltag und Belastungsmanagement. Für Unternehmen in Wels und Salzburg.", "betriebliche-gesundheit.html", inhalt)

# ═══ Auf einen Blick + Sitemap ═══
def fakt(key, d, e, wert):
    return '<div class="x-fakt">' + T(key, d, e, "dt") + '<dd>' + wert + '</dd></div>'
def w(key, d, e):
    return T(key, d, e)
fakten = [
    fakt("x-k-name", "Praxis", "Practice", w("x-v-name", "PAN Physio — Physiotherapie in Wels und Salzburg", "PAN Physio — physiotherapy in Wels and Salzburg")),
    fakt("x-k-wer", "Therapeut", "Therapist", w("x-v-wer", "Benedikt Panić, BSc, Physiotherapeut (Wahltherapeut)", "Benedikt Panić, BSc, physiotherapist (private-pay)")),
    fakt("x-k-ausb", "Ausbildung", "Education", w("x-v-ausb", "Studium der Physiotherapie an der FH Salzburg, abgeschlossen 2025; Zusatzausbildung Mikronährstoffe", "Physiotherapy degree, FH Salzburg, completed 2025; additional training in micronutrients")),
    fakt("x-k-verband", "Berufsverband", "Professional body", w("x-v-verband", "Mitglied bei Physio Austria", "Member of Physio Austria")),
    fakt("x-k-wels", "Praxis Wels", "Practice Wels", 'Dragonerstraße 42a, 4600 Wels<br>' + w("x-v-wels", "Ab 1. Jänner 2027 vorübergehend geschlossen", "Temporarily closed from 1 January 2027")),
    fakt("x-k-sbg", "Praxis Salzburg", "Practice Salzburg", 'Alpenstraße 99, 5020 Salzburg<br>' + w("x-v-sbg", "Jeden zweiten Donnerstag, 9–13 Uhr. Termine derzeit relativ rasch möglich.", "Every other Thursday, 9–13. Appointments currently available fairly quickly.")),
    fakt("x-k-haus", "Hausbesuche", "Home visits", '<a class="textlink" href="hausbesuche.html">' + w("x-v-haus", "Bis Mitte April 2027 nur auf Anfrage", "Until mid-April 2027 on request only") + '</a>'),
    fakt("x-k-leist", "Leistungen", "Services", w("x-v-leist", "Physiotherapie und Bewegungstherapie, Hausbesuche, Regeneration und Gesundheitsfaktoren, Motivational Interviewing, betriebliche Gesundheitsförderung", "Physiotherapy and exercise therapy, home visits, recovery and health factors, motivational interviewing, workplace health promotion")),
    fakt("x-k-schwer", "Schwerpunkt", "Focus", '<a class="textlink" href="musikergesundheit.html">' + w("x-v-schwer", "Musikergesundheit", "Musicians’ health") + '</a>'),
    fakt("x-k-preise", "Preise", "Prices", w("x-v-preise", "Praxis 55 / 75 / 95 €, Hausbesuch 80 / 100 / 125 € (30 / 45 / 60 Minuten); Unternehmen auf Anfrage", "Practice €55 / 75 / 95, home visit €80 / 100 / 125 (30 / 45 / 60 minutes); companies on request")),
    fakt("x-k-abr", "Verrechnung", "Billing", w("x-v-abr", "Wahltherapie; teilweise Rückerstattung durch die Krankenkasse je nach Versicherung und Verordnung möglich", "Private-pay therapy; partial reimbursement possible depending on insurance and referral")),
    fakt("x-k-sprache", "Sprachen", "Languages", w("x-v-sprache", "Deutsch, Englisch", "German, English")),
    fakt("x-k-kontakt", "Kontakt", "Contact", '<a class="textlink" href="tel:+436507711308">+43 650 7711308</a> (Telefon, WhatsApp)<br><a class="textlink" href="mailto:benedikt@pan-physio.com">benedikt@pan-physio.com</a>'),
]
artikel = re.findall(r'<a class="w-item" href="(wissen-[^"]+)".*?<h2>(.*?)</h2>', (ROOT / "pan-physio_25" / "wissen.html").read_text(encoding="utf-8"), re.S)
seiten = [("index.html", "x-s-start", "Startseite", "Home"), ("ueber-mich.html", "nav-ueber", "Über mich", "About me"), ("preise.html", "nav-preise", "Preise", "Prices"),
          ("hausbesuche.html", "x-f-haus", "Hausbesuche", "Home visits"), ("betriebliche-gesundheit.html", "x-s-bgf", "Betriebliche Gesundheitsförderung", "Workplace health promotion"),
          ("musikergesundheit.html", "nav-musiker", "Musikergesundheit", "Musicians’ health"), ("wissen.html", "nav-wissen", "Wissen", "Knowledge")]
karte_s = '<ul class="x-liste">' + "".join('<li><a class="textlink" href="%s">%s</a></li>' % (h, T(k, d, e) if k.startswith("x-") else '<span data-lang="%s">%s</span>' % (k, d)) for h, k, d, e in seiten) + '</ul>'
karte_a = '<ul class="x-liste">' + "".join('<li><a class="textlink" href="%s%s">%s</a></li>' % (WA, h, t) for h, t in artikel) + '</ul>'
DE.update({"x-a-eyebrow": "PAN Physio", "x-a-h1": "Auf einen <em>Blick</em>", "x-a-lead": "Die wichtigsten Fakten zur Praxis und alle Seiten dieser Webseite."})
EN.update({"x-a-eyebrow": "PAN Physio", "x-a-h1": "At a <em>glance</em>", "x-a-lead": "The key facts about the practice and all pages of this website."})
inhalt = kopfbereich("x-a-eyebrow", DE["x-a-eyebrow"], "x-a-h1", DE["x-a-h1"], "x-a-lead", DE["x-a-lead"])
inhalt += '<section class="sec" style="padding-top:36px"><div class="wrap">\n  <dl class="x-fakten">' + "".join(fakten) + '</dl>\n'
inhalt += '  <div class="mg reveal" id="seiten"><div class="mg-h">' + T("x-a-seiten", "Alle Seiten", "All pages", "h2") + '</div><div class="txt">' + karte_s + '</div></div>\n'
inhalt += '  <div class="mg reveal"><div class="mg-h">' + T("x-a-artikel", "Alle Artikel", "All articles", "h2") + '</div><div class="txt">' + karte_a + '</div></div>\n'
inhalt += '</div></section>\n' + cta("hero-tagline", "Individuelle Therapie nach Maß — in der Praxis oder direkt bei Ihnen zuhause.")
page("fakten.html", "PAN Physio auf einen Blick — Fakten &amp; Sitemap", "Die wichtigsten Fakten zu PAN Physio: Standorte, Zeiten, Leistungen, Preise und Kontakt. Mit Übersicht aller Seiten.", "fakten.html", inhalt)

(N / "t-leistung.js").write_text("/* Uebersetzungen der Seiten Hausbesuche, Unternehmen, Auf einen Blick (erzeugt von neu_leistungen.py) */\n"
    "Object.assign(TRANSLATIONS.de, %s);\nObject.assign(TRANSLATIONS.en, %s);\n" % (json.dumps(DE, ensure_ascii=False, indent=1), json.dumps(EN, ensure_ascii=False, indent=1)), encoding="utf-8")
