# Plan: „Reise durch die Werte“ für die neue Webseite (neu/)

Stand 04.12.2026 · Entwurf zur Freigabe · nichts davon ist gebaut, nichts live.

## 1. Was es auf der alten Seite war

Die alte Seite (index.html) hatte eine versteckte Kette aus vier Stationen. Jede Station stand für einen Wert und endete in einem persönlichen Text von Benedikt:

| Station | Wert | Wo man sie fand | Text (alt, Zeilen in index.html) |
|---|---|---|---|
| 1 | **Aufmerksamkeit** | winziger Partikel im Startbereich anklicken | „Gratuliere.“ (3457–3470) |
| 2 | **Neugier** | 6. goldener Stern im Rezensionsformular → Snake | Intro „Wow, du bist echt ein Adlerauge!“ (3514) |
| 3 | **Gedächtnis & Zusammenhänge** | Snake: Buchstaben sammeln, Codewort merken und eintippen | „Du hast den Code gefunden.“ (4235–4250) |
| 4 | **Präzision & Timing** | Snake komplett durchspielen | „Das war jetzt wirklich unerwartet.“ (4189–4210) |

Dazu gab es DE- und EN-Texte (Übersetzungsblöcke ab Zeile ~4750 und ~5039).

**Mein Verständnis Ihrer Anweisung:** Die Spiele und das Verstecken (Partikel, 6. Stern, Snake, Codebox, Halloween) entfallen. Die vier Werte und ihre Texte bleiben als „Reise“ erhalten. Falls Sie mit „Reise durch die Werte“ etwas anderes meinen, bitte sagen, dann passe ich den Plan an.

## 2. Ziel

Besucherinnen und Besucher erleben in zwei bis drei Minuten, wofür PAN Physio steht, nicht durch eine Werteliste, sondern durch kleine, sinnvolle Interaktionen. Jede Station zeigt den Wert so, wie er in der Therapie gelebt wird. Am Ende steht eine ruhige Einladung zum Termin.

Passt zu Ihrem Stil: persönlich, hochwertig, ohne Spielerei um ihrer selbst willen.

## 3. Drei Varianten

**A – Sichtbare Reise (empfohlen).** Ein eigener Abschnitt („Wofür ich stehe“) auf der Seite „Über mich“, oder alternativ eine eigene Seite `werte.html`. Vier Kapitel untereinander, verbunden durch eine durchgehende Linie, die beim Scrollen wächst. Jedes Kapitel hat eine kleine Interaktion. Nichts ist versteckt, alles ist auch am Handy bedienbar.

**B – Entdeckerpfad wie früher.** Die vier Stationen bleiben versteckt (kleine Hinweise im Layout), der Fortschritt wird gemerkt, am Ende gibt es den Schlussbrief. Mehr Überraschung, aber viele Besucher finden es nie, und für Barrierefreiheit und Handy ist es aufwändiger.

**C – Mischform.** Variante A sichtbar, dazu ein kleiner Fortschrittsanzeiger („2 von 4 erlebt“). Wer alle vier erlebt hat, schaltet den Schlussbrief frei. Spielerischer Reiz ohne Suchen.

**Empfehlung:** A mit dem Fortschrittsanzeiger aus C. Begründung: Der Inhalt ist Karrierekapital (persönlicher Ton, Haltung), deshalb soll er gefunden werden und nicht verborgen bleiben.

## 4. Aufbau der Reise (Variante A/C)

Reihenfolge der Kapitel wie in der alten Kette, aber logisch ergänzt:

1. **Aufmerksamkeit** – Interaktion „Fokus“: Ein verschwommenes Bild/Punktefeld wird unter dem Zeiger (oder Fingerdruck) scharf. Dahinter ein winziges Detail, das man nur findet, wenn man genau hinsieht. Text: gekürzte Fassung von „Gratuliere.“
2. **Neugier** – Interaktion „Fragen“: Drei Fragen, wie sie in der Therapie gestellt werden (z. B. „Wann ist es das erste Mal aufgetreten?“), antippen = Antwort/Haltung klappt auf. Text neu, kurz.
3. **Gedächtnis & Zusammenhänge** – Interaktion „Zusammenhänge“: Verstreute Punkte (Bewegung, Schlaf, Stress, Beruf, Hobby), die man verbinden kann; die Linien zeigen, wie Beschwerden zusammenhängen. Nutzt das Linien-/Punkte-Design der Startseite. Text aus „Du hast den Code gefunden.“ gekürzt.
4. **Präzision & Timing** – Interaktion „Winkel einstellen“: Ein Winkelmesser (vom Winkelfächer-Effekt abgeleitet) mit Zielbereich; wer den Zeiger ruhig in den Zielwinkel führt, erlebt „Treffer“. Text aus „Das war jetzt wirklich unerwartet.“ gekürzt, ohne Snake-Bezug.
5. **Schluss** – ruhiger Brief „Bis bald, Benedikt“ mit Knopf „Termin buchen“.

Jede Interaktion ist freiwillig und hat eine Text-Alternative: Der Text eines Kapitels steht immer da, die Interaktion ergänzt ihn nur.

## 5. Gestaltung

- Version 1 der neuen Seite: Papier, Tinte, Türkis, Schriften wie bestehend. Gold der alten Seite entfällt.
- Eine durchgehende Tinten-Linie verbindet die Kapitel und wächst beim Scrollen; Kapitelzahl `01–04` in Messing/Türkis-Zierde wie bei Preise.
- Bewegung sparsam, `prefers-reduced-motion` respektieren (statische Fassung).
- Handy: Kapitel untereinander, Interaktionen per Berührung, keine Hover-Pflicht.

## 6. Technische Umsetzung

- Neue Dateien: `neu/werte.js`, `neu/werte.css`, Texte DE/EN in `neu/t-werte.js` (gleiches Muster wie `t-ueber.js`, per `Object.assign` an `TRANSLATIONS` gehängt).
- Einbau über `neu/_build/neu_seiten.py`: entweder neuer Abschnitt in der Seite „Über mich“ oder neue Seite `werte.html` mit Eintrag im Menü und Fuß. Danach `neu_bauen.py` und `neu_live.py` (Mapping für `/pan-physio_25/werte.html` oder als Abschnitt von `ueber_mich.html`).
- Gemeinsame Hilfen nutzen: `PANWirbel.init` (Canvas, Pause bei Unsichtbarkeit), Wort-Animation der Überschriften, Reveal-System.
- Fortschritt: ein Eintrag in `localStorage` (`pan-werte`), rein funktional, keine Weitergabe. Ist wie die Spracheinstellung zu behandeln.
- Sprachumschalter: alle Kapiteltexte und Beschriftungen kommen aus `TRANSLATIONS`.
- Keine externen Bibliotheken, keine Kosten, kein neuer Dienst. Datenschutz-Text muss nicht erweitert werden (kein Tracking).

## 7. Schritte und Aufwand

| Etappe | Inhalt | Ergebnis |
|---|---|---|
| 1 | Texte festlegen (DE/EN), Reihenfolge, Länge, Anrede klären | Textblatt zur Freigabe |
| 2 | Gerüst: Abschnitt/Seite, Linie beim Scrollen, vier Kapitel mit Text, Schluss | Seite ohne Interaktionen |
| 3 | Interaktion Fokus + Fragen | zwei Stationen fertig |
| 4 | Interaktion Zusammenhänge + Winkel einstellen | alle vier fertig |
| 5 | Fortschrittsanzeiger, Schlussbrief, Mobile, Tastatur, reduzierte Bewegung | rundes Erlebnis |
| 6 | Prüfung: Link-Check, Übersetzung, Konsole, 390 px, Lesbarkeit | Bericht |

Jede Etappe wird einzeln getestet und lokal committet, ohne Push.

## 8. Risiken

- **Zu verspielt für eine Physio-Praxis:** Gegenmittel sind kurze, ruhige Interaktionen und dass der Text immer allein lesbar ist.
- **Handy-Bedienung:** Winkel-Station und Zusammenhänge-Station müssen mit dem Finger gut gehen; wir testen bei 390 px.
- **Textlänge:** Die alten Texte sind lang. Gekürzt auf je 60–90 Wörter, die Langfassung optional per „Mehr lesen“.
- **Sie/Du:** Die alten Texte sprechen mit „du“. Auf der neuen Seite wird sonst gesiezt.

## 9. Entscheidungen, die ich von Ihnen brauche

1. **Variante:** A (sichtbar), B (versteckt) oder C (sichtbar + Fortschritt, meine Empfehlung)?
2. **Ort:** Abschnitt auf „Über mich“ (meine Empfehlung) oder eigene Seite `werte.html` mit Menüpunkt?
3. **Anrede:** Durchgehend „Sie“ wie auf der restlichen Seite, oder bewusst „Du“ wie in den alten Texten und im Markenfilm?
4. **Texte:** Alte Texte gekürzt übernehmen, oder sollen die Texte neu geschrieben werden? Ich würde Entwürfe vorlegen, nichts ohne Ihr Okay veröffentlichen.
5. **Werte:** Bleibt es bei den vier (Aufmerksamkeit, Neugier, Gedächtnis & Zusammenhänge, Präzision & Timing), oder soll ein Wert dazu (z. B. Ehrlichkeit/Begleitung aus „Mein Weg“) oder wegfallen?
6. **Schluss:** Brief mit Termin-Knopf, oder lieber nur ein Zitat?
