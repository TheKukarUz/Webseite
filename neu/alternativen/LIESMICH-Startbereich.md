# Startbereich-Animation: Austausch und zurück

Aktiv im Startbereich ist seit 04.12.2026 die **Tinte** (`neu/hero-tinte.js`).
Alternativen:
- **Winkelfächer**: `neu/alternativen/hero-winkel.js` (Punkte auf Kreisbögen, Zeiger mit Gradzahl, Klick = Welle).
- **Partikelband** (die ursprüngliche Animation): unverändert in `neu/site.js` (Abschnitt "Partikelband im Startbereich"), im Startbereich übersprungen, auf den Unterseiten im Seitenkopf aktiv.
- Nervennetz und Vorschauen aller Varianten: `neu/vorschau/` und `neu/vorschau-wirbel-*.html`.

## Winkelfächer einsetzen
1. `Copy-Item neu/alternativen/hero-winkel.js neu/hero-winkel.js`
2. In `neu/_build/neu_vorlage.html` die Zeile `<script src="hero-tinte.js"></script>` durch `<script src="hero-winkel.js"></script>` ersetzen, in `neu/_build/neu_live.py` in der Liste ASSETS `"hero-tinte.js"` durch `"hero-winkel.js"`.
3. Neu bauen (`neu_seiten.py`, `neu_bauen.py`, `neu_live.py`).

## Partikelband zurückholen
In `neu/_build/neu_vorlage.html` direkt vor `<script src="site.js">` die Zeile `<script>window.PAN_HERO='band'</script>` einfügen, neu bauen. (Die Skripte der Tinte/des Fächers beenden sich dann selbst.)
