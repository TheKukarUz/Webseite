"""Setzt unter jeden Wissensartikel den Block "Passend dazu" (interne Verlinkung) und ergaenzt die Fusszeile.
Darf beliebig oft laufen (Block wird ersetzt). Nach dem Ausgeben eines Artikels aus Pan-E erneut ausfuehren.
Der Block steht AUSSERHALB von <article>, der Artikeltext selbst bleibt unveraendert."""
import re
from pathlib import Path
P = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente/pan-physio_25")

PRP = "wissen-prp-plaettchenreiches-plasma-und-der-zusammenhang-mit-ellbogentendinopathie.html"
ZIEL = {
    "muskel": ("wissen-muskelaufbau-im-alter.html", "Muskelaufbau im Alter: Ist es je zu spät?"),
    "arthrose": ("wissen-arthrose.html", "Arthrose: Was im Gelenk passiert und was wirklich hilft"),
    "prp": (PRP, "PRP beim Tennisellenbogen"),
    "achtsam": ("wissen-achtsamkeit.html", "Achtsamkeit: Leben wir bewusst oder funktionieren wir nur?"),
    "essay": ("wissen-wenn-jeder-alles-kann.html", "Wenn jeder alles kann"),
    "haus": ("hausbesuche.html", "Physiotherapie als Hausbesuch"),
    "preise": ("preise.html", "Preise und Ablauf"),
    "musik": ("musikergesundheit.html", "Musikergesundheit"),
    "ueber": ("ueber_mich.html", "Über mich"),
}
PASSEND = {
    "wissen-arthrose.html": ["muskel", "haus", "preise"],
    "wissen-muskelaufbau-im-alter.html": ["arthrose", "haus", "preise"],
    PRP: ["musik", "arthrose", "preise"],
    "wissen-achtsamkeit.html": ["essay", "ueber"],
    "wissen-wenn-jeder-alles-kann.html": ["achtsam", "ueber"],
}

def bearbeite(datei, liste):
    p = P / datei
    s = p.read_bytes().decode("utf-8"); nl = "\r\n" if "\r\n" in s else "\n"; s = s.replace("\r\n", "\n")
    if liste:
        block = ('<!-- PASSEND-START -->\n<aside class="w-mehr" aria-label="Passend dazu">\n  <p class="w-mehr-t">Passend dazu</p>\n  <ul>\n'
                 + "".join('    <li><a href="%s">%s <span aria-hidden="true">&rarr;</span></a></li>\n' % ZIEL[k] for k in liste)
                 + '  </ul>\n</aside>\n<!-- PASSEND-ENDE -->\n')
        s = re.sub(r"<!-- PASSEND-START -->.*?<!-- PASSEND-ENDE -->\n", "", s, flags=re.S)
        assert s.count("</article>") == 1, datei
        s = s.replace("</article>\n", "</article>\n" + block, 1)
    if 'href="hausbesuche.html">Hausbesuche</a>' not in s:
        s = s.replace('<a href="wissen.html">Alle Artikel</a>\n      <a href="wissen-kontakt.html">',
                      '<a href="wissen.html">Alle Artikel</a>\n      <a href="hausbesuche.html">Hausbesuche</a>\n      <a href="fakten.html">Auf einen Blick</a>\n      <a href="wissen-kontakt.html">')
    p.write_bytes(s.replace("\n", nl).encode("utf-8"))
    return 'href="hausbesuche.html">Hausbesuche</a>' in s

def version():   # Versionsnummer an wissen.css, damit neue Stile sofort bei allen ankommen
    import hashlib
    v = hashlib.md5((P / "wissen.css").read_bytes()).hexdigest()[:8]
    for f in P.glob("wissen*.html"):
        if f.name == "wissen-schluckauf.html": continue
        t = f.read_bytes(); n = re.sub(rb'href="wissen\.css(\?v=\w+)?"', ('href="wissen.css?v=%s"' % v).encode(), t)
        if n != t: f.write_bytes(n)

for f in sorted(P.glob("wissen*.html")):
    if f.name == "wissen-schluckauf.html": continue   # noch nicht veroeffentlicht
    fuss = bearbeite(f.name, PASSEND.get(f.name, []))
    print(f.name[:60], "| Passend:", len(PASSEND.get(f.name, [])), "| Fusszeile:", fuss)

css = (P / "wissen.css").read_text(encoding="utf-8")
if ".w-mehr" not in css:
    (P / "wissen.css").write_text(css.rstrip("\n") + """

/* Passend dazu (interne Verlinkung, neu_verlinken.py) */
.w-mehr{max-width:760px;margin:0 auto 70px;padding:0 24px;font-family:var(--ui);}
.w-mehr-t{font-size:12px;font-weight:500;letter-spacing:0.22em;text-transform:uppercase;color:var(--accent);margin-bottom:8px;}
.w-mehr ul{list-style:none;margin:0;padding:0;}
.w-mehr li{border-top:1px solid var(--rule);}
.w-mehr a{display:flex;justify-content:space-between;gap:16px;padding:14px 0;color:var(--ink);text-decoration:none;font-size:16px;line-height:1.45;}
.w-mehr a:hover{color:var(--accent);}
""", encoding="utf-8")
version()

def bewegung():   # gemeinsames Skript fuer Knopfdruck, Aufklappen, Versatz, Erfolgs-Puls
    import hashlib
    v = hashlib.md5((P.parent / "neu" / "bewegung.js").read_bytes()).hexdigest()[:8]
    tag = '<script src="/assets/bewegung.js?v=%s" defer></script>' % v
    for f in P.glob("wissen*.html"):
        if f.name == "wissen-schluckauf.html": continue
        t = f.read_bytes().decode("utf-8")
        n = re.sub(r'<script src="/assets/bewegung\.js[^"]*" defer></script>', tag, t)
        if "/assets/bewegung.js" not in n: n = n.replace("</body>", tag + ("\r\n" if "\r\n" in n else "\n") + "</body>", 1)
        if n != t: f.write_bytes(n.encode("utf-8"))
bewegung()
