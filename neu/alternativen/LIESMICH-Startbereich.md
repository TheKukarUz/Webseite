# Startbereich-Animation: Zurück zum Partikelband

Aktiv im Startbereich ist seit 04.12.2026 der **Winkelfächer** (`neu/hero-winkel.js`).
Das **Partikelband** (die frühere Animation) ist unverändert in `neu/site.js` (Abschnitt "Partikelband im Startbereich") und wird nur auf dem Startbereich übersprungen.

## Partikelband zurückholen (zwei Wege)
- Schnell: in `neu/_build/neu_vorlage.html` direkt vor `<script src="site.js">` die Zeile `<script>window.PAN_HERO='band'</script>` einfügen, dann neu bauen (`neu_seiten.py`, `neu_bauen.py`, `neu_live.py`).
- Oder die Zeile `<script src="hero-winkel.js"></script>` in der Vorlage löschen und in `site.js` die Zeile mit `window.PAN_HERO !== 'band'` entfernen.

## Weitere Varianten
Tinte und Nervennetz liegen in `neu/vorschau/` (mit `vorschau-wirbel-*.html` zum Ansehen). Sie nutzen dieselbe Grundlage wie der Winkelfächer.
