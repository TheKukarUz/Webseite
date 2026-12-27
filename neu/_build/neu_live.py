"""Erzeugt aus den fertigen Seiten in neu/ die Fassung für die ECHTEN Adressen (neu/live/).
Alte Adressen bleiben gültig: / , /pan-physio_25/preise.html , /pan-physio_25/ueber_mich.html , /pan-physio_25/musikergesundheit.html
Die Dateien (Stile, Skripte, Bilder) kommen nach /assets/. Nichts wird an der Live-Seite verändert, solange nicht umgeschaltet wird
(Umschalten = Inhalt von neu/live/ in den Projektordner kopieren, siehe neu/UMSCHALTEN.md)."""
import re, shutil
from pathlib import Path
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente"); N = ROOT / "neu"; L = N / "live"
L.mkdir(exist_ok=True)
for _x in list(L.iterdir()):   # Inhalt leeren, den Ordner selbst behalten (kann von einem Programm gerade geoeffnet sein)
    shutil.rmtree(_x) if _x.is_dir() else _x.unlink()
(L / "assets" / "img").mkdir(parents=True); (L / "pan-physio_25").mkdir()

ASSETS = ["design.css", "kf2.css", "popup.css", "site.js", "kf2.js", "rv.js", "translations.js", "t-ueber.js", "t-musik.js", "t-leistung.js", "ueber-mich.js", "mikro.css", "mikro.js", "wortmarke.js", "hero-tinte.js", "noten.js", "bewegung.js"]
for a in ASSETS: shutil.copy2(N / a, L / "assets" / a)
import hashlib
VERSION = {a: hashlib.md5((N / a).read_bytes()).hexdigest()[:8] for a in ASSETS}
shutil.copytree(N / "img", L / "assets" / "img", dirs_exist_ok=True)

old = (ROOT / "neu" / "_build" / "alt" / "index.html").read_bytes().decode("utf-8").replace("\r\n", "\n")
og_old = re.search(r'<link rel="canonical".*?(?=<link href="https://fonts)', old, re.S).group(0)   # Kopf der alten Startseite (kanonische Adresse, OG, Twitter, Favicon)
OG_NEU = "https://www.pan-physio.com/assets/img/og-bild.jpg"   # neues Vorschaubild (1200x630, ca. 90 KB, im neuen Stil)
og_old = re.sub(r'https://www\.pan-physio\.com/Bilder/Og-Image\.png', OG_NEU, og_old)
og_old = og_old.replace('<meta property="og:image:type" content="image/png">', '<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">')
BILDTEXT = "PAN Physio: Physiotherapie in Wels und Salzburg"
# Strukturierte Daten der alten Unterseiten (Leistung/Preise) uebernehmen, Preise stimmen mit den neuen Seiten ueberein
def ld_alt(datei):
    t = (ROOT / "neu" / "_build" / "alt" / "pan-physio_25" / datei).read_bytes().decode("utf-8").replace("\r\n", "\n")
    return "".join('<script type="application/ld+json">%s</script>\n' % m for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S))
LD_ALT = {"preise": ld_alt("preise.html"), "ueber-mich": ld_alt("ueber_mich.html"), "musikergesundheit": ld_alt("musikergesundheit.html")}
SEITENNAME = {"preise": "Preise", "ueber-mich": "Über mich", "musikergesundheit": "Musikergesundheit"}
def ld_leistung(url, name, beschreibung):
    import json
    d = {"@context": "https://schema.org", "@type": "Service", "@id": url + "#leistung", "name": name, "description": beschreibung, "url": url,
         "provider": {"@type": "PhysicalTherapist", "@id": "https://www.pan-physio.com/#organization", "name": "PAN Physio", "url": "https://www.pan-physio.com/"},
         "areaServed": [{"@type": "City", "name": "Wels"}, {"@type": "City", "name": "Salzburg"}]}
    return '<script type="application/ld+json">%s</script>\n' % json.dumps(d, ensure_ascii=False)
LD_ALT["hausbesuche"] = ld_leistung("https://www.pan-physio.com/pan-physio_25/hausbesuche.html", "Physiotherapie als Hausbesuch", "Physiotherapie bei Ihnen zuhause in Wels und Salzburg.")
LD_ALT["betriebliche-gesundheit"] = ld_leistung("https://www.pan-physio.com/pan-physio_25/betriebliche-gesundheitsfoerderung.html", "Betriebliche Gesundheitsförderung", "Workshops zu ergonomischem Arbeiten, Bewegung im Berufsalltag und Belastungsmanagement.")
LD_ALT["fakten"] = ""
SEITENNAME.update({"hausbesuche": "Hausbesuche", "betriebliche-gesundheit": "Betriebliche Gesundheitsförderung", "fakten": "Auf einen Blick"})

def brotkrumen(name, url):
    import json
    d = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "PAN Physio", "item": "https://www.pan-physio.com/"},
        {"@type": "ListItem", "position": 2, "name": SEITENNAME[name], "item": url}]}
    return '<script type="application/ld+json">%s</script>\n' % json.dumps(d, ensure_ascii=False)

TARGET = {"index": "/", "preise": "/pan-physio_25/preise.html", "ueber-mich": "/pan-physio_25/ueber_mich.html", "musikergesundheit": "/pan-physio_25/musikergesundheit.html",
          "hausbesuche": "/pan-physio_25/hausbesuche.html", "betriebliche-gesundheit": "/pan-physio_25/betriebliche-gesundheitsfoerderung.html", "fakten": "/pan-physio_25/fakten.html"}
LINKS = [("index.html?anliegen=", "/?anliegen="), ("index.html#", "/#"), ('href="index.html"', 'href="/"'), ('href="preise.html"', 'href="/pan-physio_25/preise.html"'),
         ('href="ueber-mich.html"', 'href="/pan-physio_25/ueber_mich.html"'), ('href="musikergesundheit.html"', 'href="/pan-physio_25/musikergesundheit.html"'),
         ('href="wissen.html"', 'href="/pan-physio_25/wissen.html"'), ('href="hausbesuche.html"', 'href="/pan-physio_25/hausbesuche.html"'),
         ('href="betriebliche-gesundheit.html"', 'href="/pan-physio_25/betriebliche-gesundheitsfoerderung.html"'),
         ('href="fakten.html"', 'href="/pan-physio_25/fakten.html"'), ('href="fakten.html#seiten"', 'href="/pan-physio_25/fakten.html#seiten"')]

def umbauen(name):
    s = (N / (name + ".html")).read_text(encoding="utf-8")
    s = s.replace('<meta name="robots" content="noindex, nofollow">', '<meta name="robots" content="index, follow">')
    # Dateien nach /assets/
    for a in ASSETS: s = s.replace('"%s"' % a, '"/assets/%s?v=%s"' % (a, VERSION[a]))   # Versionsnummer: geaenderte Dateien kommen sofort bei allen an (kein alter Browser-Zwischenspeicher)
    s = s.replace('"img/', '"/assets/img/')
    for a, b in (("../weihnachten.", "/weihnachten."), ("../pan-glitch.js", "/pan-glitch.js"), ("../Bilder/", "/Bilder/"), ("../pan-physio_25/", "/pan-physio_25/")):
        s = s.replace(a, b)
    for a, b in LINKS: s = s.replace(a, b)
    s = s.replace("https://www.pan-physio.com/Bilder/Og-Image.png", OG_NEU)   # auch im JSON-LD der Startseite
    url = "https://www.pan-physio.com" + TARGET[name]
    title = re.search(r"<title>(.*?)</title>", s).group(1)
    desc = re.search(r'<meta name="description" content="([^"]*)"', s).group(1)
    if name == "index":
        kopf = og_old
    else:
        kopf = ('<link rel="canonical" href="%s">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="PAN Physio">\n'
                '<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n'
                '<meta property="og:image" content="' + OG_NEU + '">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
                '<meta property="og:image:alt" content="' + BILDTEXT + '">\n<meta property="og:locale" content="de_AT">\n'
                '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="' + OG_NEU + '">\n') % (url, title, desc, url)
        kopf += LD_ALT[name] + brotkrumen(name, url)
    s = s.replace('<link rel="icon" type="image/x-icon"', kopf + '<link rel="icon" type="image/x-icon"', 1)
    out = L / ("index.html" if name == "index" else "pan-physio_25/" + TARGET[name].split("/")[-1])
    out.write_text(s, encoding="utf-8"); return out

for n in TARGET: print(umbauen(n).relative_to(L))
# Kontrolle: nichts Relatives oder Altes mehr übrig
for f in L.rglob("*.html"):
    t = f.read_text(encoding="utf-8")
    rest = re.findall(r'(?:href|src)="(?!https?:|/|#|mailto:|tel:|data:|javascript:)[^"]*"', t)
    print(f.relative_to(L), "relative Reste:", rest[:5])

# Aufräumen: nur Bilder mitnehmen, die wirklich verwendet werden (Originale/Entwürfe bleiben in neu/img)
verwendet = "".join(f.read_text(encoding="utf-8", errors="ignore") for f in list(L.rglob("*.html")) + list(L.rglob("*.css")) + list(L.rglob("*.js")))
entfernt = 0
for f in list((L / "assets" / "img").rglob("*")):
    if f.is_file() and ("img/" + f.relative_to(L / "assets" / "img").as_posix()) not in verwendet:
        f.unlink(); entfernt += 1
print("Nicht verwendete Bilder nicht mitgenommen:", entfernt)
