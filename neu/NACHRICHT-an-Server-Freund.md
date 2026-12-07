# Nachricht an den Freund, der den Server hostet (Entwurf zum Kopieren)

Hallo [Name],

ich habe meine Webseite komplett neu gemacht und würde sie bald online stellen. Kannst du mir bei einer Kleinigkeit am Server helfen? Das Kontaktformular soll später nicht mehr direkt an den Formular-Dienst (Formspree) senden, sondern über unseren Server laufen. Dadurch steht der geheime Schlüssel nicht mehr im Quelltext der Seite, und man kann Spam leichter abwehren.

Dafür müsste in der Caddyfile im Block für www.pan-physio.com dieser Abschnitt ergänzt werden (`NEUE_ID` setze ich selbst ein, sobald ich bei Formspree ein neues Formular angelegt habe, oder ich schicke sie dir privat):

```
handle /api/kontakt {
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

Danach `caddy reload`. Ich habe das nicht getestet, weil ich keinen Zugriff auf den Server habe. Ob das so läuft, probieren wir am besten gemeinsam mit einer Testanfrage aus.

Zwei Fragen dazu:
1. Passt der Abschnitt so zu deiner Caddy-Einrichtung, oder musst du etwas anpassen (z. B. wegen anderer `handle`-Blöcke oder der Reihenfolge)?
2. Kann man bei Caddy zusätzlich eine Begrenzung der Anfragen pro Minute und IP einrichten (Modul `caddy-ratelimit`)? Wenn das aufwendig ist, lassen wir es weg.

Außerdem: Die neue Seite liegt dann wie bisher im GitHub-Ordner und wird von deinem Server stündlich geholt, oder habe ich da etwas falsch im Kopf? Falls sich dabei etwas ändert (neuer Ordner `assets/` mit Stilen, Skripten und Bildern), sag bitte Bescheid.

Danke dir!
Benedikt

---
Hinweis für Sie (nicht mitschicken): Bis der Server so eingerichtet ist, sendet die neue Seite vorübergehend direkt an Formspree mit der alten ID (wie die alte Seite). Das ist in `neu/kf2.js` Zeile ~124 mit `ENDPUNKT` vermerkt.
