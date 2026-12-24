---
paths:
  - 'site/src/pages/**/set-finder.astro'
  - 'site/src/components/Setfinder*.astro'
  - 'site/src/lib/setfinder*.ts'
  - 'site/src/data/{set-regeln,rechner}.json'
  - 'tools/messdaten-import.py'
---

# Set-Finder

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

`/set-finder/` und `/en/set-finder/` (`src/pages/set-finder.astro`, `src/pages/en/set-finder.astro`; Komponenten
`Setfinder.astro` und `SetfinderErgebnis.astro`). Drei Dropdowns (Altersgruppe, Standard ab 18; Hand; Anwendungszweck) zeigen das
beste Set, bis zu zwei Alternativen, einen Regel-Satz und einen Hinweis.

- **Rechenregeln des Betreibers** (freigegeben am 14.12.2026, Altersstufen am 18.12.2026): stehen vollständig im Kopfkommentar von
  `src/lib/setfinder.ts` (Plätze, Filter, Reihenfolge, Gleichstand, Ausnahmen). Der größte Messwert hat Platz 1, der kleinste Durchschnitt der Plätze gewinnt. Vor jeder Änderung dort lesen, Regeln nur mit
  Freigabe des Betreibers ändern und den Kommentar mitziehen.
- **Aufbau:** Texte in `src/lib/setfinder-texte.ts` (Deutsch und Englisch), Skript in `src/lib/setfinder-client.ts`, Platz-Helfer in
  `src/lib/messdaten.ts`. Alles wird beim Build aus den Produktdaten berechnet, nichts von Hand eingetragen. Die Seite enthält alle
  40 Kombinationen (5 × 2 × 4) als `<template>`. Ohne JavaScript steht statt des Ergebnisses ein Link auf die Set-Karten des
  Vergleichstests (Linktext „Vergleichsübersicht“).
- **Mindestlängen je Altersstufe** stehen nur in `src/data/rechner.json`. Passen die Gruppen dort nicht zu den fünf Stufen, bricht der
  Build ab.
- **Vorteile** sind die Werte des gewählten Zwecks auf Platz 1 bis 3, sonst der beste Platz. Was die Filter garantieren, steht nur
  im Regel-Satz.
- **Härte ist eine Einschätzung, keine Messung** (Betreiber, 14.12.2026). Die Liste der harten Sets steht in `harte_feuerstaehle` in
  `src/data/set-regeln.json`. `tools/messdaten-import.py` liest sie und schreibt `harter_feuerstahl: ja` in die Produktdateien; dort
  nicht von Hand eintragen, der nächste Import löscht es. Die Seite sagt „nach meiner Einschätzung“, nie „gemessen“. Siehe auch
  `docs/spec-daten.md`.
- **Gaskocher beim Camping:** Die Boxen zeigen keine Plätze, sondern „Harter Feuerstahl (meine Einschätzung)“ / „Hard ferro rod (my
  assessment)“. Der Regel-Satz nennt zusätzlich „Die Reihenfolge folgt der Gesamtplatzierung.“ Für 5 bis 14 Jahre kommt „Kein
  gemessenes Set erfüllt diese Kriterien“ heraus, weil die harten Sets zu kurz sind (Betreiber am 18.12.2026: so lassen). Zu Funken
  steht auf der Seite nichts; der Betreiber prüft später, welches Set viele Funken macht.
- **Hinweis unter dem Ergebnis** (für alle Zwecke gleich): „Grundlage sind meine Messungen, meine Regeln und beim Gaskocher meine
  Einschätzung der Härte. Das Ergebnis ist berechnet und keine Bewertung der Qualität.“, am Ende „Datenstand <Datum>.“ / „Data as of
  <date>.“. Das Datum kommt aus `nachweis()` in `src/lib/messdaten.ts`, nicht von Hand. Kein Satz zu den Zündtests (siehe
  `site/CLAUDE.md`, „Wahrheit vor Vollständigkeit“).
- **Aufsichtssatz unter 18** (Entscheidung des Betreibers vom 24.12.2026): Bei allen Altersgruppen unter 18 steht im Regel-Satz direkt
  hinter der Mindestlänge „Nur mit einem Erwachsenen direkt daneben.“ / „Only with an adult right beside them.“ Der Satz ist
  der Link auf den Abschnitt zur Aufsicht im Kinder-Artikel (Anker in `setfinder-texte.ts`; wer dort die Überschrift ändert, zieht den
  Anker mit), solange der Artikel ein Entwurf ist, steht er ohne Link. Bei „ab 18“ steht er nicht. Der gemeinsame Hinweis unter dem
  Ergebnis bleibt.
- **Link je Set:** die Produktseite, wenn sie freigegeben ist (`freigegebeneProduktseitenAdressen()`, `noindex: false`), sonst die Karte
  des Sets im Vergleichstest (`vergleichstest/#<Produkt-id>`).
