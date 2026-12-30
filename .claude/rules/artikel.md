---
paths:
  - 'site/src/content/blog/**'
  - 'site/src/content/blog-en/**'
  - 'site/src/content.config.ts'
  - 'site/src/lib/{blog,labels,artikelart,verweise}.ts'
  - 'site/src/pages/blog/**'
  - 'site/src/components/{ArtikelListe,ZielgruppenTags,QuellenKlappe}.astro'
  - 'site/src/pages/en/blog/**'
  - 'site/src/lib/format.ts'
---

# Artikel anlegen

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

Den deutschen Text schreibt immer Andreas (Redaktionsablauf siehe `CLAUDE.md`). Agenten legen Datei und Frontmatter an. Englische
Fassungen übersetzen Agenten nach `englisch.md`.

Vorlage: `src/content/blog/_vorlage.md` kopieren nach
`src/content/blog/<slug>.md` (Kleinbuchstaben, Bindestriche, keine Umlaute). Der
Slug wird Teil der URL: `/blog/<slug>/`, Markdown-Fassung unter `/blog/<slug>.md`.

Pflichtfelder (Schema: `src/content.config.ts`):

| Feld          | Regel                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | höchstens 70 Zeichen                                                                                                                   |
| `description` | 50 bis 160 Zeichen, enthält die Antwort                                                                                                |
| `pubDate`     | Veröffentlichungsdatum, `JJJJ-MM-TT`; Entwurf: `2099-12-31`; ein Datum nach heute (Europe/Berlin) lehnt `check-site` ab (`npm test`)   |
| `stand`       | Datum der letzten Faktenprüfung                                                                                                        |
| `themen`      | mindestens eins aus `feuerstahl`, `striker`, `verbindung`, `sicherheit`, `recht`                                                       |
| `zielgruppen` | mindestens eine aus `einsteiger`, `outdoor`, `bushcraft`, `selbstversorger`, `survival`, `eltern-kinder`, `linkshaender`, `hersteller` |
| `quellen`     | mindestens eine, je `titel`, `url`, `abgerufen`                                                                                        |

Optional in `quellen`: `sprache: en`, wenn der echte Quellentitel englisch ist; die Seite setzt den Titel dann als
`<cite lang="en">`. `hinweis` enthält den eigenen Hinweis der Website zur Quelle (z. B. „Herstellerseite“), ohne
Klammern. Die Seite zeigt ihn in Klammern hinter dem Titel, außerhalb von `<cite>`. `titel` enthält nur den echten
Titel. Details und Beispiel in `englisch.md`, „Englischen Artikel anlegen“, Schritt 3.

Optional: `updatedDate`, `autor` (Standard „Andreas Bauer“, kommt aus
`SITE.betreiber.name` in `src/site.ts`; in den strukturierten Daten steht der Autor
immer als Person), `testbasiert` und `messungen` (Standard je `false`), `faq`
(Liste aus `frage`/`antwort`), `titelbild` (`bild`, `alt`, optional `quelle` und
`quelle_url`; Foto in `src/assets/bilder/`, Ablauf im Skill `neuer-blogartikel`), `draft`
(`true` = wird nicht veröffentlicht; mit `npm run dev` als „Entwurf“ ansehbar).

**Quellenlisten** mit mehr als fünf Einträgen stehen eingeklappt unter der sichtbaren Überschrift, mit der
Anzahl im Aufklapper („Alle 23 Quellen“ / „All 23 sources“), in beiden Sprachen und für jeden Artikel
(Entscheidung des Betreibers vom 22.12.2026; `QuellenKlappe.astro`, Schwelle `QUELLEN_OFFEN_MAX` in
`src/lib/format.ts`). Die Markdown-Fassung enthält alle Quellen, der Druck in Browsern mit
`::details-content` (geprüft in Chromium) auch.

**Datumsanzeige:** `dateModified` im JSON-LD, `article:modified_time` und `lastmod` in der Sitemap sind das spätere
Datum aus `updatedDate ?? stand` und `pubDate` (`zuletztGeaendert()` in `src/lib/blog.ts`), nie früher als
`datePublished`. Die Fußzeile „Stand dieser Seite“ / „Page last checked“ bleibt bei `updatedDate ?? stand`, sie
bedeutet „geprüft“, nicht „veröffentlicht“. Die Datumszeile unter der Überschrift zeigt „Stand“, „Autor“, falls
vorhanden „Aktualisiert“ und, nur wenn `pubDate` nach `updatedDate ?? stand` liegt (zum Beispiel bei einer
Übersetzung), zuletzt „Veröffentlicht“ („Published“). Das letzte `<time>` der Zeile ist dann `dateModified`.

Beginnt ein Artikel mit „Kurz gesagt“, liegt bei 390 × 844 px der erste Punkt ganz im ersten Bildschirm (18.12.2026). Bei
„Feuerstahl richtig benutzen“ endet dort der ganze Abschnitt (23.12.2026). Ausnahme nur auf Deutsch: Er darf bis 860 px
reichen, weil die Tags der vier Zielgruppen über dem Text eine zweite Zeile brauchen (24.12.2026).

„Feuerstahl richtig benutzen“ und seine englische Fassung (28. und 29.12.2026): Erlaubnis, Brandgefahr, Löschmittel und Aufsicht
stehen als Sicherheitscheck im Abschnitt „Worauf musst du bei der Sicherheit achten?“, nicht als eigener Abschnitt weiter
oben; die Vorbereitungsgrafik nennt sie kurz, andere Stellen verlinken den Sicherheitscheck. Fehlersuche,
Vorbereitungsgrafik, beschriftetes Foto und Sprunglinks kommen aus `src/components/feuerstahl/`. Wer dort im Artikel
die H2 des ersten Abschnitts, zum Zunder, zur Sicherheit oder zur Checkliste ändert, zieht die Anker in
`Praxis.astro`, `Funkenhilfe.astro` und `PraxisLinks.astro` mit; unter der H2 zum Zunder muss die fette Etappenzeile
die erste Zeile bleiben. Sprungziele, die nur diese Bausteine haben (Fehlersuche, Vorbereitungsgrafik), verlinkt der
Artikeltext nicht, weil die Markdown-Fassung sie nicht enthält.

**Namen des Stabs:** Feuerstahl, Feuerstab, Mischmetallstab und Ferroceriumstab wechseln in den Texten mit Absicht, für die
Google-Suche; nicht vereinheitlichen. Dass die vier Namen dasselbe meinen, steht in der Bildunterschrift des
beschrifteten Fotos in „Feuerstahl richtig benutzen“ (`PraxisFoto.astro`) und zusätzlich im Diagramm
`feuerstahl-namen.svg` (englisch `feuerstahl-namen-en.svg`) im Kauf-Artikel `feuerstahl-worauf-achten`, sonst nirgends
(Entscheidung des Betreibers vom 29.12.2026). Die englische Fassung zeigt eigene englische Namen, keine Übersetzung der
deutschen. Die Begriffserklärung im Kauf-Artikel bleibt daneben stehen.

**Löschen:** Feuer und Glut löscht man in allen Texten mit Wasser und Erde, nicht mit Sand (Entscheidung des Betreibers vom
29.12.2026; englisch „water and soil“).

Warnhinweise zum Tragen um den Hals stehen nur im Kinderartikel. Einen Hinweis, dass der Stab bei gedehnter Schnur
abrutschen kann, gibt es nicht (Entscheidung vom 27.12.2026).

Neue Werte für `themen` oder `zielgruppen` erst im Schema ergänzen und dann in
`src/lib/labels.ts` einen Anzeigenamen eintragen (auch den englischen in `ZIELGRUPPEN_EN` bzw. `THEMEN_EN`, bei
Zielgruppen mit englischer ID für die Adresse).
Die Zielgruppenseiten sortieren nach Datum (neueste zuerst). Sollen Artikel auf der Seite einer Zielgruppe
vorn stehen, führt `ZIELGRUPPEN` in `src/lib/labels.ts` unter `zuerst` ihre deutschen Slugs in der gewünschten
Reihenfolge, je mit einem Orientierungssatz in beiden Sprachen, den die Karte zwischen Titel und Beschreibung zeigt
(Entscheidung vom 28.12.2026; heute Einsteiger: `feuerstahl-benutzen`, `feuerstahl-worauf-achten`,
`striker-worauf-achten`, `verbindung-shockcord-worauf-achten`). Die englische Seite zeigt die Übersetzungen mit
diesem `original`. Die übrigen Artikel folgen ohne Satz nach Datum; Blogübersicht, Startseite und RSS bleiben unberührt
(`zielgruppenArtikel()` und `zielgruppenSatz()` in `src/lib/blog.ts`). Auf den Zielgruppenseiten lassen die Artikelkarten den Tag der eigenen Zielgruppe der Seite weg (`ohne` in
`ArtikelListe` und `ZielgruppenTags`); Blogübersicht und Artikelseiten zeigen alle Tags.
Kurztexte der Zielgruppen ohne Abkürzungen mit Punkt (z. B. „z. B.“) schreiben, weil die Meta-Description nur ganze Sätze übernimmt und jeder Punkt als Satzende gilt.
