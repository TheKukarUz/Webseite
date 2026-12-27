# Artikel 'Schluckauf' wieder sichtbar machen

Entfernt am 27.12.2026, weil die Artikeldatei nie veröffentlicht wurde (Klick ergab 404).
Beim Veröffentlichen: `pan-physio_25/wissen-schluckauf.html` mit neuer Kopfzeile versehen (`neu/_build/neu_wissen.py`, Datei vorher in Git aufnehmen), dann

## In `pan-physio_25/wissen.html` direkt nach dem Kommentar NEUER ARTIKEL

```html
      <a class="w-item" href="wissen-schluckauf.html" data-tag="Atmung">
        <div class="w-item-side"><span class="w-item-tag">Atmung</span><span class="w-item-meta">15.11.2026 &middot; ca. 7 Min. Lesezeit</span></div>
        <div>
          <h2>Schluckauf: Was im Körper passiert, was hilft und wann Sie ihn abklären lassen sollten</h2>
          <p>Fast jeder kennt Schluckauf, und meist ist er nach kurzer Zeit vorbei. Dieser Artikel erklärt, was dabei im Körper passiert, was die Forschung über Hausmittel und Behandlungen weiß und ab wann Schluckauf ein Fall für die Ärztin oder den Arzt ist.</p>
        </div>
        <span class="w-item-arrow" aria-hidden="true">&rarr;</span>
      </a>
```

## In `sitemap.xml`

```xml
  <url>
    <loc>https://www.pan-physio.com/pan-physio_25/wissen-schluckauf.html</loc>
    <lastmod>2026-11-15</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
```
