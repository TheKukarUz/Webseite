# Erzeugt die Vorschau-Seiten für die Startbereich-Effekte aus der gebauten neu/index.html.
# Aufruf: python vorschau_wirbel.py   (nach neu_bauen.py)
from pathlib import Path
N = Path(__file__).resolve().parent.parent
src = (N / "index.html").read_text(encoding="utf-8")
VAR = [("netz", "Nervennetz"), ("tinte", "Tinte"), ("winkel", "Winkelfächer")]
def leiste(aktiv):
    teile = ['<a href="index.html" style="color:#F6F2EA;opacity:.6;text-decoration:none">Original</a>']
    for k, n in VAR:
        st = "font-weight:600;color:#fff;border-bottom:1px solid #7fd1bd" if k == aktiv else "color:#F6F2EA;opacity:.75"
        teile.append('<a href="vorschau-wirbel-%s.html" style="%s;text-decoration:none;padding-bottom:2px">%s</a>' % (k, st, n))
    return ('<div style="position:fixed;left:50%%;bottom:16px;transform:translateX(-50%%);z-index:9999;display:flex;gap:18px;align-items:center;'
            'background:rgba(22,24,29,.92);padding:10px 20px;border-radius:999px;font:500 13px DM Sans,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)">'
            '<span style="color:#7fd1bd;letter-spacing:.14em;font-size:11px;text-transform:uppercase">Vorschau</span>%s</div>' % "".join(teile))
for k, n in VAR:
    h = src.replace("<head>", "<head><script>window.PAN_NO_RIBBON=1</script>", 1)
    h = h.replace("</body>", '<script src="vorschau/wirbel-basis.js"></script><script src="vorschau/wirbel-%s.js"></script>%s</body>' % (k, leiste(k)), 1)
    (N / ("vorschau-wirbel-%s.html" % k)).write_text(h, encoding="utf-8")
    print("vorschau-wirbel-%s.html" % k)
