---
paths:
  - 'site/src/pages/index.astro'
  - 'site/src/pages/en/index.astro'
  - 'site/src/components/{FunkenSet,HeroFunken}.astro'
  - 'site/src/styles/global.css'
---

# Startseite

Pfade wie `src/…` und `tests/…` gelten ab `site/`. Deutsch und Englisch haben denselben Aufbau (Entscheidung des
Betreibers vom 29.12.2026).

- **Kopf (`.hero`), Reihenfolge** (Entscheidung des Betreibers vom 29.12.2026): Auf dem Handy und bis unter 60rem H1,
  Erklärung des Feuerstahls (`.hero-unter`), Karte „Dein Feuerstahl-Set“ (`FunkenSet.astro` mit Überschrift, Satz,
  Animation, Pfeilen und drei Links mit ihren Fragen), Einleitung (`.hero-lead`), Knöpfe. Ab 60rem steht die Karte
  mittig unter den Knöpfen, höchstens 44rem breit. Die Karte wird nicht verkleinert oder gekürzt. Auf dem Handy liegen
  die Knöpfe deshalb bewusst unter dem ersten Bildschirm. Ab 60rem hat der Kopf in Browsern mit CSS-Ankerpositionierung
  oben keinen Innenabstand: Bei 1280 × 850 px liegen dort alle Knöpfe im ersten Bildschirm, mit Inter ist auch die
  Überschrift der Karte lesbar. Ohne sie behält der Kopf den Abstand, und die Knöpfe stehen untereinander. Im
  Dokument steht die Karte nach den Knöpfen, damit Tab ab 60rem dem Bild folgt. Darunter rückt CSS (`order`) sie nach
  oben: Tab und Screenreader kommen dort zuerst zu Einleitung und Knöpfen und dann zur Karte darüber. Alle Links sind
  erreichbar, ihr Sinn hängt nicht von der Reihenfolge ab.
- **Karte „Dein Feuerstahl-Set“** (Entscheidung des Betreibers vom 29.12.2026): Zeichnung und Links stehen in der
  Reihenfolge Striker (links), Schnur, Stab (rechts), in beiden Sprachen. Das mittlere Teil heißt dort „Schnur“,
  englisch „Cord“ (29.12.2026). Die Zeichnung läuft über die volle Breite der Karte. Alle drei Teile geben Funken, die
  weitaus meisten und größten der Stab. Sie sehen wie glühende Funken aus: schlanke Striche, deutlich länger als dick,
  auf jeder Karte nur wenige Pixel stark. Auf breiten Karten fliegen sie mit der Zeichnung höher und weiter. Kein Funke
  verlässt die Karte. Der volle Durchlauf startet, sobald die Zeichnung mit ihren Pfeilen im Bild ist, und erneut, wenn
  die ganze Karte (mit Überschrift und Satz) aus dem Bild war und zurückkommt. Unterbleibt er wegen Tastaturfokus auf
  einem Link oder reduzierter Bewegung, gilt er als gelaufen (29.12.2026). Er dauert je unter 5 Sekunden, ohne
  Endlosschleife (WCAG 2.2.2).
- **Frage unter „Striker“** (Entscheidung des Betreibers vom 30.12.2026): „Warum ist der Schaber so wichtig?“ (englisch
  „Why does the scraper matter so much?“), der Link führt auf den Anfang des Striker-Artikels, ohne Anker.
- **Knöpfe:** „Set finden“ (grün, primär), „Feuerstahl richtig benutzen“, „Gemessene Sets vergleichen“.
- **Funkenregen (`HeroFunken.astro`):** Er läuft an keiner Breite über Karte, Text oder Knöpfe. Bis 40rem startet er am letzten
  Wort der H1, zwischen 40 und 48rem und in Browsern ohne CSS-Ankerpositionierung auch darüber hängt er am unteren Rand
  des Kopfs, sonst sprüht er neben der H1; die Kommentare in `src/styles/global.css`
  erklären sie.
- **„Der Striker ist der Hauptakteur“** (Entscheidung des Betreibers vom 30.12.2026): kurzer Abschnitt
  (`section.hauptakteur`, Info-Kasten `.box.box-info`) direkt unter dem Kopf und vor „Selbst gemessen“, nicht
  eingeklappt, mit H2, einem Satz, drei Punkten und dem Knopf `.knopf-zweit` zum Striker-Artikel (englisch „The
  striker plays the leading role“, Link nur zur veröffentlichten Übersetzung, Linktext ist ihr Titel). Der Text gehört
  dem Betreiber.
- **Übersichtsfoto (`.set-uebersicht`):** steht allein in voller Breite unter „Sicherheit zuerst“.
- **„Was suchst du?“** steht darunter: drei Links (mit dem Kind üben, Linkshänder, Lebensdauer-Rechner
  `#rechner-lebensdauer`), darunter die Zielgruppen mit der Überschrift „Einstieg nach Zielgruppe“ als H3. Kein Satz wie
  „Ich suche nach meiner Zielgruppe“. Solange der Linkshänder-Artikel ein Entwurf ist, führt sein Link zur
  Zielgruppenseite „Linkshänder“, danach von selbst zum Artikel. Den Rechner-Kasten gibt es nicht mehr.
- **Sätze des Betreibers bleiben auf der Startseite:** „Geh raus und sei vorbereitet: mit dem Set, das zu deinem Einsatz
  passt.“ in der Karte sowie „Wie viel Griff hat der Striker (Schaber)? Reicht die Schnur bis zur Stabspitze?“ und der Satz
  nach dem Datenstand in „Selbst gemessen“.
