"""Baut neu/index.html (nur Ausgabe in neu/, die alte index.html wird nur gelesen)."""
import re, json
from pathlib import Path
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente"); N = ROOT/"neu"
old = (ROOT/"neu"/"_build"/"alt"/"index.html").read_bytes().decode("utf-8").replace("\r\n","\n")
logo = re.search(r'<a href="#hero" class="nav-logo".*?(<svg.*?</svg>)', old, re.S).group(1)
logo = logo.replace(' aria-hidden="true"','')
lk = re.findall(r'data-lang="(lk-title-\w+)">(.*?)</h3>.*?data-lang="(lk-desc-\w+)">(.*?)</p>', old[old.index('<section id="leistungen">'):old.index('<section id="praxen">')], re.S)
assert len(lk)==5, len(lk)
ICON = {
 "physio": '<circle cx="12" cy="5" r="2.2"/><path d="M12 8.2v6M6.5 11.4 12 9.8l5.5 1.6M9 21l3-6.8 3 6.8"/>',
 "haus": '<path d="M3 11.5 12 4l9 7.5M5.5 10v10.5h13V10M10 20.5v-6h4v6"/>',
 "regen": '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 "mi": '<path d="M4.5 5h11a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H9.5L5.5 18v-3.5h-1a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM19.5 9.5h.5a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2h-.5V21l-3.5-3H12"/>',
 "bgf": '<path d="M4 21V5l9-2v18M13 8l7 2v11M3 21h18M8 8h2M8 12h2M8 16h2"/>',
}
MODAL = {"physio":"Physiotherapie","haus":"Hausbesuche","regen":"Mikron&auml;hrstoffe","mi":"Motivational Interviewing","bgf":"Betriebliche"}
MEHR = {k: ' <a class="textlink lz-mehr" href="%s" data-lang="x-mehr-%s">%s</a>' % (h, k, t) for k, h, t in
        (("haus", "hausbesuche.html", "Mehr zu Hausbesuchen"), ("bgf", "betriebliche-gesundheit.html", "Mehr für Unternehmen"))}
lz = ""
for i,(tk,tt,dk,dd) in enumerate(lk,1):
    k = tk.split("-")[-1]
    lz += (f'      <article class="lz reveal" style="--d:{0.05*(i-1):.2f}s" data-key="{MODAL[k]}" data-bild="img/leistungen/{k}.webp"><span class="lz-nr">{i:02d}</span>'
           f'<div class="lz-kopf"><span class="lz-ico" aria-hidden="true"><svg viewBox="0 0 24 24">{ICON[k]}</svg></span><h3 class="lz-title" id="lz-t{i}" data-lang="{tk}">{tt}</h3></div>'
           f'<p class="lz-desc"><span data-lang="{dk}">{dd}</span>{MEHR.get(k, "")}</p><button type="button" class="lz-pfeil" aria-labelledby="lz-t{i}"><span aria-hidden="true">&rarr;</span></button></article>' + chr(10))
pd = {k:v for k,v in re.findall(r'data-lang="(praxis-(?:wels|sbg)-desc)">(.*?)</p>', old, re.S)}
rez = json.loads((N/"_build"/"_rez.json").read_text(encoding="utf-8"))
rz = ""
for i,(txt,autor) in enumerate(rez):
    rz += f'''      <figure class="rz spot reveal{" dunkel" if i == 2 else ""}" style="--d:{0.06*(i%3):.2f}s"><div class="rz-sterne" aria-label="5 von 5 Sternen">&#x2605;&#x2605;&#x2605;&#x2605;&#x2605;</div><blockquote class="rz-text">{txt}</blockquote><figcaption class="rz-autor">{autor}</figcaption></figure>\n'''
def modal(n): return (N/f"modal-{n}.html").read_text(encoding="utf-8")
def oz(rows):
    out=""
    for tagkey, tag, zeit, note in rows:
        if zeit is None: out += f'<span class="tag" data-lang="{tagkey}">{tag}</span><span class="zu" data-lang="praxis-geschlossen">geschlossen</span>\n'
        else:
            n = f'<small data-lang="praxis-vereinbarung">nach Vereinbarung</small>' if note=="v" else (f'<small data-lang="praxis-sbg-note">jeden zweiten Donnerstag</small>' if note=="sbg" else "")
            out += f'<span class="tag" data-lang="{tagkey}">{tag}</span><div class="zeit">{zeit}{n}</div>\n'
    return out
oz_w = oz([("praxis-mo","Montag",None,""),("praxis-di","Dienstag",None,""),("praxis-mi","Mittwoch","8:00 – 15:00 Uhr",""),("praxis-do","Donnerstag",None,""),("praxis-fr","Freitag","8:00 – 22:00 Uhr",""),("praxis-sa","Samstag","8:00 – 22:00 Uhr","v"),("praxis-so","Sonntag","8:00 – 22:00 Uhr","v")])
oz_s = oz([("praxis-do","Donnerstag","9:00 – 13:00 Uhr","sbg")])

html = open(Path(__file__).parent/"neu_vorlage.html", encoding="utf-8").read()
for k,v in {"{{LOGO}}":logo,"{{LEISTUNGEN}}":lz,"{{REZENSIONEN}}":rz,"{{WELS_DESC}}":pd["praxis-wels-desc"],"{{SBG_DESC}}":pd["praxis-sbg-desc"],"{{OZ_WELS}}":oz_w,"{{OZ_SBG}}":oz_s,
            "{{EXTRA_CSS}}":'<link rel="stylesheet" href="popup.css">' + chr(10),"{{POPUP}}":(N/"popup.html").read_text(encoding="utf-8") + chr(10),"{{M_IMPRESSUM}}":modal("impressum"),"{{M_DATENSCHUTZ}}":modal("datenschutz"),"{{M_GUTSCHEIN}}":modal("gutschein"),"{{M_LEISTUNG}}":modal("leistung")}.items():
    assert k in html, k
    html = html.replace(k, v)
ld = re.search(r'<script type="application/ld\+json">.*?</script>', old, re.S).group(0)
# Strukturierte Daten ergaenzen: Telefon, Profile, Verband, Leistungen als verknuepfte Eintraege
daten = json.loads(re.search(r">(.*)</script>", ld, re.S).group(1))
B = "https://www.pan-physio.com/"
praxis = daten["@graph"][0]
praxis["telephone"] = "+436507711308"
praxis["sameAs"] = ["https://www.instagram.com/pan.physio/"]
praxis["memberOf"] = {"@type": "Organization", "name": "Physio Austria", "url": "https://www.physioaustria.at"}
LEISTUNGEN = [("Physiotherapie und Bewegungstherapie", "pan-physio_25/preise.html"), ("Physiotherapie als Hausbesuch", "pan-physio_25/hausbesuche.html"),
              ("Musikergesundheit", "pan-physio_25/musikergesundheit.html"), ("Betriebliche Gesundheitsförderung", "pan-physio_25/betriebliche-gesundheitsfoerderung.html")]
praxis["hasOfferCatalog"] = {"@type": "OfferCatalog", "name": "Leistungen", "itemListElement": [
    {"@type": "Offer", "itemOffered": {"@type": "Service", "@id": B + u + "#leistung", "name": n, "url": B + u, "provider": {"@id": B + "#organization"}}} for n, u in LEISTUNGEN]}
ld = '<script type="application/ld+json">%s</script>' % json.dumps(daten, ensure_ascii=False)
html = html.replace("</head>", ld + chr(10) + "</head>", 1)
(N/"index.html").write_text(html, encoding="utf-8"); print("ok", len(html)//1024, "KB")
