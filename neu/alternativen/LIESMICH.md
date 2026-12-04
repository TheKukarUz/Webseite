# Alternative Wortmarke im Fuß: Echo (D)

Aktiv ist die **Blaupause (C)** in `neu/wortmarke.js`. Die Alternative **Echo (D)** liegt hier: `wortmarke-echo.js`
(parallele goldene Linien mit weichen Ecken und geschlossenem O, in Ruhe still, am Zeiger schwingend, Klick = Welle).

## Austauschen
1. Aktive Datei sichern: `Copy-Item neu\wortmarke.js neu\alternativen\wortmarke-blaupause.js`
2. Echo einsetzen: `Copy-Item neu\alternativen\wortmarke-echo.js neu\wortmarke.js`
3. Neu bauen (in `neu/_build`): `neu_seiten.py`, `neu_bauen.py`, `neu_live.py`.

Beide Dateien sind eigenständig und haben dieselbe Einbindung (Canvas im `.f-mark`, Textersatz ohne JavaScript, Screenreader-Beschriftung "PAN Physio").
Das Tempo des Echo steht in `draw()`: `ph += dt * (.4 + act * 1.1)` und die Wellen (`age * 230`, `age * 5`).
Vorschau mit beiden nebeneinander: `neu/vorschau-wortmarke-final.html`.
