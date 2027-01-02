---
paths:
  - 'site/src/pages/**/set-finder.astro'
  - 'site/src/components/Setfinder*.astro'
  - 'site/src/lib/{setfinder*,finder-fragment,set-hinweise}.ts'
  - 'site/src/data/{set-regeln,rechner}.json'
  - 'tools/messdaten-import.py'
---

# Set-Finder

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

`/set-finder/` und `/en/set-finder/` (`src/pages/set-finder.astro`, `src/pages/en/set-finder.astro`; Komponenten
`Setfinder.astro` und `SetfinderErgebnis.astro`). Drei Dropdowns (Altersgruppe, Standard ab 18; Hand; Anwendungszweck) zeigen das
beste Set, bis zu zwei Alternativen, einen Regel-Satz und einen Hinweis.

- **Rechenregeln des Betreibers** (freigegeben am 14.12.2026, Altersstufen am 18.12.2026, Kanten und Werte für Anfänger am
  25.12.2026, anderer Striker ab 15 am 01.01.2027): stehen vollständig im Kopfkommentar von
  `src/lib/setfinder.ts` (Plätze, Filter, Reihenfolge, Gleichstand, Ausnahmen). Der größte Messwert hat Platz 1, der kleinste Durchschnitt der Plätze gewinnt. Vor jeder Änderung dort lesen, Regeln nur mit
  Freigabe des Betreibers ändern und den Kommentar mitziehen.
- **Scharfe Kanten** (Betreiber, 25.12.2026): Beim Zweck „Für Anfänger“ und bei jeder Altersgruppe unter 18 (bei jedem
  Zweck) zeigt der Set-Finder nur Sets, deren Striker mindestens 2 gemessene scharfe Kanten hat; fehlt der Wert, fällt das
  Set heraus. Die Zahl steht in `src/data/set-regeln.json` (`anfaenger_und_unter_18_min_kanten`), der Linkshänder-Filter
  bleibt daneben. Die Plätze werden weiter unter allen 13 Sets berechnet. Wo dieser Filter gilt und der Linkshänder-Grenzwert
  nicht strenger ist, lesen beide Hände denselben Satz (Entscheidung vom 28.12.2026): „Für Anfänger und alle unter 18 zeige
  ich für beide Hände nur Sets, deren Striker mindestens 2 scharfe Kanten hat.“, bei mindestens einem Treffer dahinter
  „Deshalb kann die Empfehlung gleich bleiben, wenn du die Hand wechselst.“ Ist der Linkshänder-Grenzwert strenger, lesen
  Rechtshänder „Für Anfänger und alle unter 18 zeige ich nur Sets, deren Striker mindestens 2 scharfe Kanten hat.“ und
  Linkshänder nur den Linkshänder-Satz. Linkshänder ab 18 ohne diesen Filter lesen den Linkshänder-Satz. Die Aussage zu
  den Kanten steht immer genau einmal da.
- **Werte für Anfänger** (Betreiber, 25.12.2026): nutzbare Stablänge, nutzbarer Griff des Strikers und Puffer der Schnur.
  Fluchtrucksack, Handschuhe, Camping und die Mindest-Gesamtlängen je Altersstufe rechnen mit ihren bisherigen Werten.
- **Silent Bushcraft XXXL** (Entscheidung vom 01.01.2027): Bis 14 Jahre steht das Set mit dem Sharpal 129N da, ab 15 als „Silent
  Bushcraft XXXL + Wildo-Striker“ und wird mit den gemessenen Werten des Wildo-Strikers gerechnet, als dieselbe eine der 13
  Zeilen. Quelle ist `anderer_striker_ab_15` in `src/data/set-regeln.json`; die Produktdateien bleiben. Name, Messwerte und
  Plätze auf der Vergleichsseite ändern sich nicht, deshalb kann der Platz beim Griff des Strikers ab 15 von dort abweichen. „Ohne
  Schnur, Striker nicht im Lieferumfang.“ bleibt in beiden Fällen.
- **Nur als Alternative** (Entscheidung vom 01.01.2027): Sets ohne Schnur oder ohne mitgelieferten Striker stehen nie vorn. Wo
  so ein Set nach der Reihenfolge vorn stünde (`nurAlternative`, aus der Rechnung), endet der Regel-Satz mit „Sets ohne Schnur oder
  ohne mitgelieferten Striker zeige ich nur als Alternative.“, sonst nicht.
- **Hinweis zum Striker** (Entscheidung vom 01.01.2027): in normaler Schrift unter dem Set, aus `STRIKER_HINWEISE` in
  `src/lib/set-hinweise.ts` (eine Quelle mit den Set-Karten, `vergleichstest.md`): beim Silent Bushcraft bis 14 „Stab eigentlich
  zu weich für diesen Striker, für Kinder und Jugendliche bis 14 Jahre trotzdem empfohlen.“, beim Outdoor Ninja und beim Ödland die
  Empfehlung, den Striker zu ersetzen und die Schnur zu verlängern. Mit dem Wildo-Striker (ab 15) steht beim Silent Bushcraft
  „Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.“ (Entscheidung vom 02.01.2027; `finderAndererStriker`,
  derselbe Satz wie am Ende des Hinweises auf der Karte). Denselben Satz trägt „Ours Furtif XL + Wildo-Striker“, im
  Set-Finder und auf der Karte im Vergleichstest (Entscheidung vom 02.01.2027).
- **Wirkung der Hand:** Mit den heutigen Daten ändert die Wahl der Hand die Sets nur ab 18 Jahren beim Fluchtrucksack und
  bei den Handschuhen.
- **Auswahl im Fragment** (Entscheidung vom 31.12.2026): `#alter=9-11&hand=links&zweck=anfaenger` setzt die Dropdowns, beim
  Laden und bei `hashchange`; übernommen werden nur Werte, die ein Dropdown als Option hat, sonst bleibt es wie ohne Fragment.
  Kein Query-String: Das Fragment geht nicht an den Server (Datenschutzerklärung). Kam eine gültige Auswahl im Fragment, zieht
  `history.replaceState` es bei jeder Änderung nach, sonst bleibt die Adresse, wie sie ist. Dann gilt die letzte Wahl auch
  nach dem Sprunglink „Zum Inhalt“, Neuladen und „Zurück“; nur ein neues gültiges Fragment ersetzt sie. „Nach dem
  Feuerkurs“ verlinkt so mit `alter` und `hand` aus dem Altersrechner (`src/lib/finder-fragment.ts`), der Kauf-Artikel mit
  `zweck` (fest im Text, 02.01.2027). Die Linkshänder-Seite (beide Sprachen) verlinkt fest mit
  `#alter=ab18&hand=links&zweck=anfaenger` (`artikel.md`).
- **Sprachlink** (Entscheidung vom 31.12.2026): Der Link im Kopf zur anderen Sprache trägt die Auswahl aller drei Dropdowns
  als Fragment, in beide Richtungen, sobald eine Auswahl im Fragment mitkam oder der Besucher etwas geändert hat, auch mit
  nach „Zurück“ oder Neuladen wiederhergestellten Werten. Unangetastet und ausgeliefert steht er ohne Fragment. Der Link auf
  die eigene Sprache und andere Seiten bleiben unverändert. Das Skript findet ihn über `.sprachwahl` und `aria-current`, nie
  über den Text. Die Datenschutzerklärung nennt das Fragment.
- **Wie es weitergeht** (Entscheidung vom 02.01.2027): Unter dem Ergebnis, außerhalb des vorgelesenen Bereichs und über dem
  Hinweis-Kasten, steht eine Zeile (`.sf-weiter`, Wortlaut in `weiter` in `setfinder-texte.ts`): „Wie es weitergeht: Schnur
  anpassen und Stab richtig benutzen. Wie ich messe: So teste ich.“ Die Links führen zum Schnur-Rechner
  (`#rechner-schnur`), zu „Feuerstahl richtig benutzen“ und zur Testmethode; ist ein Artikel ein Entwurf, stehen seine Wörter
  ohne Link.
- **Höhe der Startansicht** bei 390 px Breite, ohne das Bild über der Fußzeile (Entscheidung vom 02.01.2027): höchstens
  1620 px Deutsch und 1600 px Englisch, mit DejaVu Sans 1700 px.
- **Aufbau:** Texte in `src/lib/setfinder-texte.ts` (Deutsch und Englisch), Skript in `src/lib/setfinder-client.ts`, Platz-Helfer in
  `src/lib/messdaten.ts`. Alles wird beim Build aus den Produktdaten berechnet, nichts von Hand eingetragen. Die Seite enthält alle
  40 Kombinationen (5 × 2 × 4) als `<template>`. Ohne JavaScript steht statt des Ergebnisses ein Link auf die Set-Karten des
  Vergleichstests (Linktext „Vergleichsübersicht“).
- **Mindestlängen je Altersstufe** stehen nur in `src/data/rechner.json`. Passen die Gruppen dort nicht zu den fünf Stufen, bricht der
  Build ab.
- **Vorteile** sind die Werte des gewählten Zwecks auf Platz 1 bis 3, sonst der beste Platz. Was die Filter garantieren, steht nur
  im Regel-Satz.
- **Zusatz beim Puffer:** „rechnerisch, nicht in der Praxis geprüft“ / „calculated, not yet checked in practice“. Ruht der
  Puffer auf einer angenommenen Striker-Verlängerung (`striker_verlaengerung_annahme`, heute Ours Furtif), steht dort
  stattdessen „berechnet, Annahme“ / „calculated, assumption“ wie auf der Karte im Vergleichstest (Entscheidung vom
  31.12.2026). Ohne das Feld kommt der allgemeine Zusatz von selbst zurück.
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
