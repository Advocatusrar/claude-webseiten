# Material: Verbindung und Shockcord

## Zweck

Vier Diagramme aus eigenen Messungen des Auftraggebers (Stand 22.11.2026), geliefert am
4.12.2026 als Material für den Artikel `verbindung-shockcord-worauf-achten`.
Die vier PNG werden auf der Website nicht verwendet. Der Artikel (veröffentlicht am 27.12.2026) hat eigene
SVG-Diagramme `site/src/assets/bilder/schnur-*.svg` mit je einer Tabelle (Züge ohne Schnur, Datenstand 23.11.2026).

Entscheidung des Auftraggebers vom 25.12.2026: Die berechnete Mindestschnur entfällt, weil sich
der Schnurbedarf nach dem Zurückziehen des Stabs richtet. `schnurlaenge-reicht.png` wurde
deshalb neu gezeichnet, ohne Mindestschnur, mit den Werten `schnur_cm` und `puffer_cm` aus
`site/src/content/produkte/set-*.json` (Stand 22.11.2026).
Negative Puffer stehen dort schwarz statt rot. Der Zusatz „Cultro in Silva“ entfällt in allen vier
Diagrammen, sonst sind die drei anderen unverändert.
Schnurlänge und Puffer aller 12 Sets stimmen mit der alten Fassung überein.

## Dateien

| Datei | Diagrammtitel |
| --- | --- |
| `lochdurchmesser.png` | Welche Schnur passt durch die Löcher? |
| `striker-kanten.png` | Striker: Wie viele scharfe Kanten, wie lang? |
| `stablaenge-nutzbar.png` | Wie viel vom Feuerstahl ist zum Schaben nutzbar? |
| `schnurlaenge-reicht.png` | Reicht die Schnur bis zur Stabspitze? |

## Offene Punkte

- Fotos zum Artikel liefert der Betreiber nach.
- Die englische Fassung (`site/src/content/blog-en/paracord-or-shock-cord.md`, Feld `original`, angelegt am 28.12.2026)
  hat eigene Diagramme `schnur-*-en.svg` und denselben Schnur-Rechner auf Englisch.

## Geprüft am 4.12.2026

- Die Prozentwerte in `stablaenge-nutzbar.png` sind korrekt.
- Die Bushmen-Zuschläge in `schnurlaenge-reicht.png` (+0,5 cm und −9,0 cm) sind korrekt.
- Die übrigen Zuschläge ließen sich damals ohne Rohwerte nicht prüfen. Am 25.12.2026 aus den Werten in
  `site/src/content/produkte/` nachgerechnet: Alle 12 Puffer sind korrekt.
