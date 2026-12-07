"""Zieht aus der alten index.html (nur lesend!) Übersetzungen, Formular-Skript, Modale und Bilder in neu/ heraus."""
import re, base64
from pathlib import Path
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente")
N = ROOT / "neu"
raw = (ROOT / "neu" / "_build" / "alt" / "index.html").read_bytes().decode("utf-8").replace("\r\n", "\n")
L = raw.split("\n")
def block(a, b): return "\n".join(L[a-1:b-1]) + "\n"   # Zeilen a .. b-1 (1-basiert)

# 1) Übersetzungen
i0 = next(i for i,l in enumerate(L) if l.startswith("const TRANSLATIONS = {"))
i1 = next(i for i in range(i0, len(L)) if L[i].startswith("function setLang"))
tr = "\n".join(L[i0:i1]).rstrip() + "\n"
(N/"translations.js").write_text(tr, encoding="utf-8")

# 2) Formular-Skript (Checkliste + kf2)
a = next(i for i,l in enumerate(L) if l.startswith("// ── BESCHWERDEN CHIPS & CHECKLISTE"))
b = next(i for i,l in enumerate(L) if l.startswith("// ── FULLSCREEN PARTICLE CLOUD"))
(N/"kf2.js").write_text("\n".join(L[a:b]).rstrip()+"\n", encoding="utf-8")

# 3) kf2-CSS
c0 = next(i for i,l in enumerate(L) if l.startswith("/* ── KONTAKTFORMULAR IN SCHRITTEN (kf2)"))
c1 = next(i for i,l in enumerate(L) if l.startswith("/* ── Ende KONTAKTFORMULAR IN SCHRITTEN (CSS)"))
(N/"kf2.alt.css").write_text("\n".join(L[c0:c1+1])+"\n", encoding="utf-8")

# 4) Modale
def modal(start_marker):
    s = next(i for i,l in enumerate(L) if start_marker in l)
    depth = 0; e = s
    for i in range(s, len(L)):
        depth += len(re.findall(r"<div\b", L[i])) - len(re.findall(r"</div>", L[i]))
        if depth <= 0 and i > s: e = i; break
    return "\n".join(L[s:e+1])+"\n"
for name, mk in (("impressum",'id="impressum-modal"'),("datenschutz",'id="datenschutz-modal"'),("gutschein",'id="gutschein-modal"')):
    m = modal(mk)
    (N/f"modal-{name}.html").write_text(m, encoding="utf-8")
    print(name, len(m.split("\n")), "Zeilen")

# 5) Bilder aus data-URIs
txt = "\n".join(L)
for n, marker in (("praxis-wels",'id="praxis-wels"'),("praxis-salzburg",'id="praxis-salzburg"')):
    s = txt.index(marker); m = re.search(r"url\('data:image/jpeg;base64,([^']+)'\)", txt[s:s+400000])
    (N/"img"/f"{n}.jpg").write_bytes(base64.b64decode(m.group(1))); print(n, len(m.group(1))*3//4//1024, "KB")
s = txt.index('id="gutschein-modal"'); m = re.search(r'src="data:image/jpeg;base64,([^"]+)"', txt[s:s+800000])
(N/"img"/"gutschein.jpg").write_bytes(base64.b64decode(m.group(1))); print("gutschein", len(m.group(1))*3//4//1024, "KB")

# 6) Rezensionen
s = txt.index('id="rv-list"'); seg = txt[s:s+20000]
cards = re.findall(r'<div class="rev-card-text">(.*?)</div>\s*<div class="rev-card-author">(.*?)</div>', seg, re.S)
import json; (N/"_build"/"_rez.json").write_text(json.dumps(cards, ensure_ascii=False, indent=1), encoding="utf-8"); print(len(cards), "Rezensionen")
