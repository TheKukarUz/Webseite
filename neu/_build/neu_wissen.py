"""Setzt die Kopfzeile der neuen Webseite auch auf die Wissensplattform (wissen.html und alle veroeffentlichten wissen-*.html).
Die Originale in pan-physio_25/ werden nur GELESEN. Es entstehen:
  - neu/wissen*.html            (Vorschau; Stile/Skripte der Wissensplattform kommen aus ../pan-physio_25/)
  - neu/live/pan-physio_25/...  (Fassung fuer die echten Adressen; nur wenn neu_live.py schon gelaufen ist)
  - neu/nav.css und neu/wissen-nav.js (nur Kopfzeile; kopiert nach neu/live/assets/)
HINWEIS: Seit dem Umschalten (07.12.2026) liegen die Wissensseiten in pan-physio_25/ schon mit der neuen Kopfzeile; das Skript ist nur noch fuer neue, unveraenderte Artikel gedacht.
Reihenfolge: neu_seiten.py, neu_bauen.py, neu_live.py, dann DIESES Skript. Vor dem Umschalten noch einmal ausfuehren,
damit zwischenzeitlich geaenderte Artikel uebernommen werden. Nur Seiten, die in Git erfasst sind (keine Entwuerfe)."""
import re, shutil, subprocess
from pathlib import Path
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente"); N = ROOT / "neu"; L = N / "live"; W = ROOT / "pan-physio_25"

# --- nav.css: nur die Regeln der Kopfzeile aus design.css (bleibt dadurch immer gleich) ---
css = (N / "design.css").read_text(encoding="utf-8").replace("\r\n", "\n")
a = css.index("/* ── Kopfzeile"); b = css.index(".textlink{")
teile = [css[a:b]]
for muster in (r"\.skip\{[^\n]*\n\.skip:focus\{[^\n]*\n", r"#nav\.versteckt\{[^\n]*\n"):
    teile.append(re.search(muster, css).group(0))
nav_css = ("/* Kopfzeile der neuen Webseite fuer die Wissensplattform. Erzeugt von neu/_build/neu_wissen.py aus design.css, nicht von Hand aendern. */\n"
           "#nav,.mmenu{--ease:cubic-bezier(.22,.8,.24,1);--accent-soft:rgba(30,95,91,0.10);--rule2:rgba(22,24,29,0.08);--accent2:#2B7A74;}\n"
           + "\n".join(teile)
           + "\n@media(prefers-reduced-motion:reduce){#nav,#nav.versteckt{transition:none;transform:none;}}\n")
(N / "nav.css").write_text(nav_css, encoding="utf-8")

# --- Kopfzeile aus einer fertigen Unterseite uebernehmen ---
vorlage = (N / "preise.html").read_text(encoding="utf-8")
k0 = vorlage.index('<header id="nav">'); k1 = vorlage.index('<main id="main">')
KOPF = vorlage[k0:k1]
KOPF = KOPF.replace('class="aktiv" href="preise.html"', 'href="preise.html"')
KOPF = re.sub(r'<div class="lang">.*?</div>\s*', '', KOPF, flags=re.S)                      # die Wissensplattform gibt es nur auf Deutsch
KOPF = KOPF.replace('href="index.html#main"', 'href="#inhalt"')
KOPF = KOPF.replace('<a href="wissen.html" data-lang="nav-wissen">', '<a class="aktiv" href="wissen.html" data-lang="nav-wissen">')
KOPF_LIVE = KOPF
for x, y in (("index.html#", "/#"), ('href="index.html"', 'href="/"'), ('href="preise.html"', 'href="/pan-physio_25/preise.html"'),
             ('href="ueber-mich.html"', 'href="/pan-physio_25/ueber_mich.html"'), ('href="musikergesundheit.html"', 'href="/pan-physio_25/musikergesundheit.html"'),
             ('href="wissen.html"', 'href="/pan-physio_25/wissen.html"')):
    KOPF_LIVE = KOPF_LIVE.replace(x, y)

JS_VORSCHAU = '<script src="wissen-nav.js" defer></script>\n'
JS_LIVE = '<script src="/assets/wissen-nav.js" defer></script>\n'

def umbauen(s, vorschau):
    s = s.replace("\r\n", "\n")
    kopf = KOPF if vorschau else KOPF_LIVE
    s, n = re.subn(r'<header class="w-bar">.*?</header>', lambda m: kopf, s, count=1, flags=re.S)
    assert n == 1, "Kopfzeile nicht gefunden"
    s = s.replace("<main>", '<main id="inhalt">', 1)
    css_neu = '<link rel="stylesheet" href="%s">' % ("nav.css" if vorschau else "/assets/nav.css")
    s = s.replace('<link rel="stylesheet" href="wissen.css">', ('<link rel="stylesheet" href="../pan-physio_25/wissen.css">' if vorschau else '<link rel="stylesheet" href="wissen.css">') + "\n" + css_neu, 1)
    s = s.replace("</body>", (JS_VORSCHAU if vorschau else JS_LIVE) + "</body>", 1)
    if vorschau:
        s = s.replace('href="../index.html', 'href="index.html')
        s = s.replace('src="wissen.js"', 'src="../pan-physio_25/wissen.js"').replace('src="wissen-kontakt.js"', 'src="../pan-physio_25/wissen-kontakt.js"')
        s = s.replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex, nofollow">')
    return s

# nur Seiten, die in Git erfasst sind (Entwuerfe anderer Arbeiten bleiben aussen vor)
erfasst = subprocess.run(["git", "ls-files", "pan-physio_25"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout.split()
seiten = sorted(Path(p).name for p in erfasst if re.fullmatch(r"pan-physio_25/wissen(-[^/]+)?\.html", p))
for name in seiten:
    s = (W / name).read_bytes().decode("utf-8")
    if '<header class="w-bar">' not in s:   # seit dem Umschalten (07.12.2026) tragen die Originale die neue Kopfzeile schon
        print("schon umgebaut, uebersprungen:", name); continue
    (N / name).write_text(umbauen(s, True), encoding="utf-8")
    if L.exists():
        (L / "pan-physio_25").mkdir(parents=True, exist_ok=True)
        (L / "pan-physio_25" / name).write_text(umbauen(s, False), encoding="utf-8")
    print(name)
if L.exists():
    for a in ("nav.css", "wissen-nav.js"): shutil.copy2(N / a, L / "assets" / a)
print(len(seiten), "Wissensseiten umgebaut; Vorschau: neu/wissen.html")
