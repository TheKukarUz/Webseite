# Neue Webseite: Umschalten und Zurückschalten

Stand: 03.12.2026. Die neue Webseite liegt fertig in diesem Ordner (`neu/`). Die alte Webseite ist unverändert.
Die Fassung für die echten Adressen liegt in `neu/live/` (alte Adressen bleiben gültig: `/`, `/pan-physio_25/preise.html`,
`/pan-physio_25/ueber_mich.html`, `/pan-physio_25/musikergesundheit.html`; Stile, Skripte und Bilder liegen dann in `/assets/`).

## Kontaktformular: aktuell direkt an Formspree (alte ID), spaeter ueber den eigenen Server
Stand 07.12.2026: `neu/kf2.js` sendet vorübergehend direkt an Formspree mit der alten ID (wie die alte Seite), damit die Seite ohne Server-Einstellung online gehen kann.
Später umstellen: Caddy-Einstellung + neue Formspree-ID laut `neu/SERVER-Kontaktformular.md` (Nachricht an den Server-Betreiber: `neu/NACHRICHT-an-Server-Freund.md`), dann in `kf2.js` `ENDPUNKT` auf `/api/kontakt` setzen, neu bauen. Im Datenschutz-Abschnitt 4 den Satz „Die Anfrage läuft zunächst über den Server dieser Website …" wieder ergänzen.

## Umschalten (nur mit OK vom Inhaber)
1. Sicherung der alten Seite: `git tag alte-webseite-vor-umbau`
2. Neue Dateien über die alten kopieren (im Projektordner, PowerShell):
   `Copy-Item neu\live\* . -Recurse -Force`
3. Lokal ansehen (Server auf dem Projektordner), dann committen und pushen. Der Server holt die Änderung stündlich.

## Zurückschalten
`git checkout alte-webseite-vor-umbau -- index.html pan-physio_25/preise.html pan-physio_25/ueber_mich.html pan-physio_25/musikergesundheit.html`
(der Ordner `assets/` darf liegen bleiben), dann committen und pushen.

## Neu bauen nach Änderungen
Die Seiten werden aus `neu/_build/` gebaut: `neu_extract.py` (einmalig, zieht Inhalte aus der alten Seite), `neu_bauen.py` (Startseite),
`neu_seiten.py` (Unterseiten), `neu_live.py` (Fassung für die echten Adressen). Vorlage: `neu_vorlage.html`. Reihenfolge: seiten, bauen, live, wissen. `neu_wissen.py` setzt die neue Kopfzeile auf die Wissensplattform (wissen*.html); **direkt vor dem Umschalten noch einmal ausführen**, damit zwischenzeitlich geänderte oder neue Artikel (nur in Git erfasste) übernommen werden.
Formulartexte/Übersetzungen: `translations.js`, `t-ueber.js`, `t-musik.js`. Design: `design.css` (Farben/Schriften ganz oben).

## Noch nicht übernommen / später
- Gratis-Physio-Popup ist drin (bis 17.12.2026). Nach der Aktion löschen: `popup.css`-Link und den Popup-Block in `_build/neu_vorlage.html`, neu bauen.
- Halloween-Modul (Oktober) und Snake/Easter Eggs sind nicht übernommen. Das Weihnachtsmodul (1.–25.12.) und der PAN-Glitch laufen.
- Wissensplattform ist unverändert (hat schon den gleichen Papier/Türkis-Look); ihr Logo und die Fußzeilen-Links führen weiter auf `/`.
