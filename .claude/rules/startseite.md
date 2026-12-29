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

- **Kopf (`.hero`), Reihenfolge:** H1, Erklärung des Feuerstahls (`.hero-unter`), Karte „Dein Feuerstahl-Set“
  (`FunkenSet.astro` mit Überschrift, Satz, Animation, Pfeilen und drei Links mit ihren Fragen), Einleitung (`.hero-lead`),
  Knöpfe. Die Karte wird nicht verkleinert oder gekürzt. Auf dem Handy liegen die Knöpfe deshalb bewusst unter dem ersten
  Bildschirm. Ab 60rem steht die Karte rechts neben Einleitung und Knöpfen, damit die Knöpfe bei 1280 × 850 px im ersten
  Bildschirm liegen (nicht auf Deutsch mit DejaVu Sans, der breiten Schrift der CI: dort endet der letzte bei 930 px); die Reihenfolge im Dokument bleibt gleich.
- **Knöpfe:** „Set finden“ (grün, primär), „Feuerstahl richtig benutzen“, „Gemessene Sets vergleichen“.
- **Funkenregen (`HeroFunken.astro`):** Er läuft an keiner Breite über Karte, Text oder Knöpfe. Bis 40rem startet er am letzten
  Wort der H1, zwischen 40 und 48rem und in Browsern ohne CSS-Ankerpositionierung auch darüber hängt er am unteren Rand
  des Kopfs, sonst sprüht er neben der H1; die Kommentare in `src/styles/global.css`
  erklären sie.
- **Übersichtsfoto (`.set-uebersicht`):** steht allein in voller Breite unter „Sicherheit zuerst“.
- **„Was suchst du?“** steht darunter: drei Links (mit dem Kind üben, Linkshänder, Lebensdauer-Rechner
  `#rechner-lebensdauer`), darunter die Zielgruppen mit der Überschrift „Einstieg nach Zielgruppe“ als H3. Kein Satz wie
  „Ich suche nach meiner Zielgruppe“. Solange der Linkshänder-Artikel ein Entwurf ist, führt sein Link zur
  Zielgruppenseite „Linkshänder“, danach von selbst zum Artikel. Den Rechner-Kasten gibt es nicht mehr.
- **Sätze des Betreibers bleiben auf der Startseite:** „Geh raus und sei vorbereitet: mit dem Set, das zu deinem Einsatz
  passt.“ in der Karte sowie „Wie viel Griff hat der Striker (Schaber)? Reicht die Schnur bis zur Stabspitze?“ und der Satz
  nach dem Datenstand in „Selbst gemessen“.
