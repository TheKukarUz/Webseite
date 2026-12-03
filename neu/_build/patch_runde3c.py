"""Runde 3c: Ablauf-Texte der Musikerseite kürzen (sonst wiederholen sie den Text direkt darunter)."""
from pathlib import Path
B = Path(__file__).parent; N = B.parent
PAARE = [
 ("Nicht nur die schmerzende Stelle, sondern das gesamte Bewegungsmuster beim Musizieren – wenn möglich direkt mit Ihrem Instrument.", "Das gesamte Bewegungsmuster beim Musizieren – wenn möglich am eigenen Instrument."),
 ("Individuell abgestimmt – mit dem Ziel eines nachhaltigen, beschwerdefreien Wegs zurück zum Instrument.", "Individuell abgestimmt, für den Weg zurück zum Instrument."),
 ("Strategien zum Aufwärmen, Regenerieren und Vorbeugen, die sich realistisch in Ihren musikalischen Alltag integrieren lassen.", "Aufwärmen, Regenerieren, Vorbeugen – alltagstauglich."),
 ("Not just the painful spot, but the whole movement pattern while playing – where possible directly with your own instrument.", "The whole movement pattern while playing – where possible with your own instrument."),
 ("Tailored to you – aiming for a lasting, pain-free way back to your instrument.", "Tailored to you, for the way back to your instrument."),
 ("Strategies for warming up, recovering and preventing issues that fit realistically into your musical everyday life.", "Warming up, recovering, preventing – made for everyday life."),
]
for datei in (N / "t-musik.js", B / "neu_seiten.py"):
    s = datei.read_text(encoding="utf-8")
    for alt, neu in PAARE: s = s.replace(alt, neu)
    datei.write_text(s, encoding="utf-8")
print("ok")
