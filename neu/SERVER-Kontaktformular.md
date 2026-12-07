# Kontaktformular: Schlüssel verstecken und Spam abwehren

Stand: 07.12.2026. **Aktuell sendet die neue Seite vorübergehend direkt an Formspree mit der alten ID** (damit sie auch ohne diese Server-Einstellung online gehen kann). Diese Anleitung beschreibt die spätere, sicherere Variante. Danach in `kf2.js` `ENDPUNKT` auf `/api/kontakt` setzen und den Satz im Datenschutz (Abschnitt 4) wieder ergänzen.

## Was die neue Seite jetzt tut
- Das Formular sendet an `/api/kontakt` (eigene Adresse), nicht mehr direkt an Formspree. Die Formspree-ID steht nicht mehr im Quelltext der neuen Seite.
- Am eigenen Rechner (localhost) wird nichts verschickt; das Formular zeigt nur „Gesendet" und schreibt die Daten in die Browser-Konsole.
- Spam-Fallen im Formular: verstecktes Feld (Honigtopf) und eine Zeitfalle (unter 6 Sekunden gilt als Roboter). Die Dauer wird mit der Anfrage mitgeschickt.
- Newsletter-Häkchen: nie vorangekreuzt, getrennt von der Datenschutz-Zustimmung. Ohne bekannte E-Mail-Adresse erscheint beim Anhaken ein Feld dafür. In der E-Mail, die bei Ihnen ankommt, stehen `Newsletter: JA - Einwilligung am …`, `Newsletter_Email` und der Wortlaut als Nachweis. Der Betreff bekommt `[+ Newsletter]`.

## WICHTIG: neue Formspree-ID anlegen
Die bisherige ID `xlgvjelb` steht im öffentlichen GitHub-Repository (Verlauf) und in der alten Live-Seite. Sie lässt sich nicht mehr geheim machen.
1. Bei Formspree ein **neues Formular** anlegen (kostenlos bei Formspree ist begrenzt, Stand Recherche etwa 50 Einsendungen pro Monat; die aktuellen Grenzen und Preise vor dem Anlegen auf formspree.io prüfen).
2. Im neuen Formular die Spam-Filter einschalten und, falls Ihr Tarif es erlaubt, nur die Domain `www.pan-physio.com` zulassen.
3. Das alte Formular danach deaktivieren oder löschen.
4. Die neue ID nur in der Server-Einstellung unten verwenden, **nicht** in Dateien dieses Ordners.

## Server-Einstellung (Caddy)
In den Block der Domain `www.pan-physio.com` in der Caddyfile einfügen. `NEUE_ID` durch die neue Formspree-ID ersetzen.
Diese Einstellung ist hier nicht getestet (kein Zugriff auf den Server): nach dem Einfügen einmal mit einer echten Testanfrage prüfen.

```
handle /api/kontakt {
    # nur POST von der eigenen Seite, nur kleine Anfragen
    @keinPost not method POST
    respond @keinPost 405
    @fremd {
        not header Origin https://www.pan-physio.com
        not header Origin https://pan-physio.com
    }
    respond @fremd 403
    request_body {
        max_size 20KB
    }
    rewrite * /f/NEUE_ID
    reverse_proxy https://formspree.io {
        header_up Host {upstream_hostport}
        header_up -Cookie
    }
}
```
Dann `caddy reload` (oder wie der Server sonst neu geladen wird).

Zusätzlich möglich (nicht eingebaut): Begrenzung der Anfragen pro Minute und IP. Das braucht ein Zusatzmodul für Caddy (`caddy-ratelimit`). Roboter-Prüfungen wie Turnstile oder reCAPTCHA sind kostenlos nutzbar, brauchen aber ein Konto, laden Fremdinhalte nach und müssten in der Datenschutzerklärung stehen; nur nötig, wenn trotz der obigen Maßnahmen Spam ankommt.

## Noch nicht angepasst (laufen weiter mit der alten ID)
- `index.html` im Hauptordner (alte Seite, wird beim Umschalten ersetzt)
- `pan-physio_25/wissen-kontakt.js` (Kontaktformular der Wissensplattform, nicht Teil der neuen Seite). Wenn die neue Adresse `/api/kontakt` läuft, kann dort ebenfalls `/api/kontakt` eingetragen werden.
- `neu2/` (verworfene Entwurfsvariante)

## Newsletter später verschicken
Das Häkchen sammelt nur die Einwilligungen (E-Mail-Adresse samt Nachweis). Verschickt wird nichts von selbst.
- Rechtlich nötig (§ 174 TKG 2021): vorherige Einwilligung, getrennt von anderen Erklärungen, nie vorangekreuzt, in jeder Nachricht eine Abmeldemöglichkeit. Ein Bestätigungs-Link (Double-Opt-In) ist nicht vorgeschrieben, gilt aber als sinnvoll.
- Für den Versand braucht es später ein Programm oder einen Dienst (Kosten und Datenschutz vorher prüfen; der Dienst gehört dann in die Datenschutzerklärung, Abschnitt 5). Bis dahin die Adressen mit Nachweis sicher aufbewahren (z. B. eine Tabelle).
