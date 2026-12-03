"""Baut neu/index.html (nur Ausgabe in neu/, die alte index.html wird nur gelesen)."""
import re, json
from pathlib import Path
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente"); N = ROOT/"neu"
old = (ROOT/"index.html").read_bytes().decode("utf-8").replace("\r\n","\n")
logo = re.search(r'<a href="#hero" class="nav-logo".*?(<svg.*?</svg>)', old, re.S).group(1)
logo = logo.replace(' aria-hidden="true"','')
lk = re.findall(r'data-lang="(lk-title-\w+)">(.*?)</h3>.*?data-lang="(lk-desc-\w+)">(.*?)</p>', old[old.index('<section id="leistungen">'):old.index('<section id="praxen">')], re.S)
assert len(lk)==5, len(lk)
lz = ""
for i,(tk,tt,dk,dd) in enumerate(lk,1):
    lz += f'''      <article class="lz reveal" style="--d:{0.05*(i-1):.2f}s"><span class="lz-nr">{i:02d}</span><h3 class="lz-title" data-lang="{tk}">{tt}</h3><p class="lz-desc" data-lang="{dk}">{dd}</p><span class="lz-pfeil" aria-hidden="true">&rarr;</span></article>\n'''
pd = {k:v for k,v in re.findall(r'data-lang="(praxis-(?:wels|sbg)-desc)">(.*?)</p>', old, re.S)}
rez = json.loads((N/"_build"/"_rez.json").read_text(encoding="utf-8"))
rz = ""
for i,(txt,autor) in enumerate(rez):
    rz += f'''      <figure class="rz spot reveal" style="--d:{0.06*(i%3):.2f}s"><div class="rz-sterne" aria-label="5 von 5 Sternen">&#x2605;&#x2605;&#x2605;&#x2605;&#x2605;</div><blockquote class="rz-text">{txt}</blockquote><figcaption class="rz-autor">{autor}</figcaption></figure>\n'''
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
            "{{EXTRA_CSS}}":'<link rel="stylesheet" href="popup.css">' + chr(10),"{{POPUP}}":(N/"popup.html").read_text(encoding="utf-8") + chr(10),"{{M_IMPRESSUM}}":modal("impressum"),"{{M_DATENSCHUTZ}}":modal("datenschutz"),"{{M_GUTSCHEIN}}":modal("gutschein")}.items():
    assert k in html, k
    html = html.replace(k, v)
ld = re.search(r'<script type="application/ld\+json">.*?</script>', old, re.S).group(0)
html = html.replace("</head>", ld + chr(10) + "</head>", 1)
(N/"index.html").write_text(html, encoding="utf-8"); print("ok", len(html)//1024, "KB")
