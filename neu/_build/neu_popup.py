"""Holt das Gratis-Physio-Popup aus der alten index.html (nur lesend) und legt es hell eingefärbt in neu/ ab."""
import re
from pathlib import Path
ROOT = Path(r"C:/Users/bened/Desktop/PAN Physio/Physio/Webseite/Webseiten-Dokumente"); N = ROOT / "neu"
old = (ROOT / "neu" / "_build" / "alt" / "index.html").read_bytes().decode("utf-8").replace("\r\n", "\n")

c0 = old.index("/* ── GRATIS-PHYSIO-POPUP: gilt bis")
c1 = old.index("/* ── Ende GRATIS-PHYSIO-POPUP (CSS) ── */") + len("/* ── Ende GRATIS-PHYSIO-POPUP (CSS) ── */")
css = old[c0:c1]
css = css.replace("rgba(201,168,76,", "rgba(30,95,91,").replace("rgba(240,237,232,", "rgba(22,24,29,")
css = css.replace("rgba(3,5,12,0.9)", "rgba(22,24,29,0.62)").replace("rgba(5,8,16,0.72)", "rgba(246,242,234,0.9)").replace("rgba(5,8,16,0.92)", "rgba(246,242,234,1)")
css = css.replace("linear-gradient(135deg,#0A0E1A,#060810)", "var(--paper)").replace("#060810", "var(--paper)")
css = css.replace("color:var(--bg)", "color:#fff").replace("border-radius:0", "border-radius:0")
(N / "popup.css").write_text(css + "\n", encoding="utf-8")

h0 = old.index("<!-- ══ GRATIS-PHYSIO-POPUP ═")
h1 = old.index("<!-- ══ Ende GRATIS-PHYSIO-POPUP") ; h1 = old.index("\n", h1) + 1
html = old[h0:h1].replace('data-src="Bilder/gratis-foto.jpg"', 'data-src="../Bilder/gratis-foto.jpg"')
(N / "popup.html").write_text(html, encoding="utf-8")
print("popup.css", len(css), "popup.html", len(html))
print([l for l in css.split("\n") if "gp-box{" in l][0][:400])
