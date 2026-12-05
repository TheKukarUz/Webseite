"""Erzeugt aus den fertigen Seiten in neu/ die Fassung für die ECHTEN Adressen (neu/live/).
Alte Adressen bleiben gültig: / , /pan-physio_25/preise.html , /pan-physio_25/ueber_mich.html , /pan-physio_25/musikergesundheit.html
Die Dateien (Stile, Skripte, Bilder) kommen nach /assets/. Nichts wird an der Live-Seite verändert, solange nicht umgeschaltet wird
(Umschalten = Inhalt von neu/live/ in den Projektordner kopieren, siehe neu/UMSCHALTEN.md)."""
import re, shutil
from pathlib import Path
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente"); N = ROOT / "neu"; L = N / "live"
if L.exists(): shutil.rmtree(L)
(L / "assets" / "img").mkdir(parents=True); (L / "pan-physio_25").mkdir()

ASSETS = ["design.css", "kf2.css", "popup.css", "site.js", "kf2.js", "translations.js", "t-ueber.js", "t-musik.js", "ueber-mich.js", "mikro.css", "mikro.js", "wortmarke.js", "hero-tinte.js", "noten.js"]
for a in ASSETS: shutil.copy2(N / a, L / "assets" / a)
shutil.copytree(N / "img", L / "assets" / "img", dirs_exist_ok=True)

old = (ROOT / "index.html").read_bytes().decode("utf-8").replace("\r\n", "\n")
og_old = re.search(r'<link rel="canonical".*?(?=<link href="https://fonts)', old, re.S).group(0)   # Kopf der alten Startseite (kanonische Adresse, OG, Twitter, Favicon)

TARGET = {"index": "/", "preise": "/pan-physio_25/preise.html", "ueber-mich": "/pan-physio_25/ueber_mich.html", "musikergesundheit": "/pan-physio_25/musikergesundheit.html"}
LINKS = [("index.html#", "/#"), ('href="index.html"', 'href="/"'), ('href="preise.html"', 'href="/pan-physio_25/preise.html"'),
         ('href="ueber-mich.html"', 'href="/pan-physio_25/ueber_mich.html"'), ('href="musikergesundheit.html"', 'href="/pan-physio_25/musikergesundheit.html"')]

def umbauen(name):
    s = (N / (name + ".html")).read_text(encoding="utf-8")
    s = s.replace('<meta name="robots" content="noindex, nofollow">', '<meta name="robots" content="index, follow">')
    # Dateien nach /assets/
    for a in ASSETS: s = s.replace('"%s"' % a, '"/assets/%s"' % a)
    s = s.replace('"img/', '"/assets/img/')
    for a, b in (("../weihnachten.", "/weihnachten."), ("../pan-glitch.js", "/pan-glitch.js"), ("../Bilder/", "/Bilder/"), ("../pan-physio_25/", "/pan-physio_25/")):
        s = s.replace(a, b)
    for a, b in LINKS: s = s.replace(a, b)
    url = "https://www.pan-physio.com" + TARGET[name]
    title = re.search(r"<title>(.*?)</title>", s).group(1)
    desc = re.search(r'<meta name="description" content="([^"]*)"', s).group(1)
    if name == "index":
        kopf = og_old
    else:
        kopf = ('<link rel="canonical" href="%s">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="PAN Physio">\n'
                '<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n'
                '<meta property="og:image" content="https://www.pan-physio.com/Bilder/Og-Image.png">\n<meta property="og:locale" content="de_AT">\n'
                '<meta name="twitter:card" content="summary_large_image">\n') % (url, title, desc, url)
    s = s.replace('<link rel="icon" type="image/x-icon"', kopf + '<link rel="icon" type="image/x-icon"', 1)
    out = L / ("index.html" if name == "index" else "pan-physio_25/" + TARGET[name].split("/")[-1])
    out.write_text(s, encoding="utf-8"); return out

for n in TARGET: print(umbauen(n).relative_to(L))
# Kontrolle: nichts Relatives oder Altes mehr übrig
for f in L.rglob("*.html"):
    t = f.read_text(encoding="utf-8")
    rest = re.findall(r'(?:href|src)="(?!https?:|/|#|mailto:|tel:|data:|javascript:)[^"]*"', t)
    print(f.relative_to(L), "relative Reste:", rest[:5])
