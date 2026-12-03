# Logo „F&S“: Originale und abgeleitete Dateien

Stand: 03.12.2026. Das Logo ist ein eigener Entwurf des Betreibers. Diese Dateien werden nicht
ausgeliefert, sie sind die Quelle für alles, was die Website zeigt.

| Datei               | Inhalt                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------- |
| `logo-original.png` | Original des Betreibers, 1373 × 1232 px, transparenter Grund. Fassung für hellen Grund. |
| `logo-dunkel.png`   | Übergangsfassung für dunklen Grund, 1373 × 1232 px, aus dem Original abgeleitet.        |

## Was die Website daraus verwendet

| Zweck                             | Datei                                                                 | Herkunft                                         |
| --------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------ |
| Seitenkopf hell                   | `site/src/assets/logo-hell.png` (600 × 538)                           | Original, verkleinert                            |
| Seitenkopf dunkel                 | `site/src/assets/logo-dunkel.png` (600 × 538)                         | `logo-dunkel.png`, verkleinert                   |
| Favicon                           | `site/public/favicon.ico` (16, 32, 48 px), `site/public/icon-192.png` | das F mit Funken aus dem Logo, auf hellem Träger |
| iOS-Startbildschirm               | `site/public/apple-touch-icon.png` (180 × 180, deckend)               | das F mit Funken auf hellem Träger               |
| Vorschaubild, strukturierte Daten | `site/public/og-bild.png`, `site/public/logo.png`                     | Original                                         |

Der Seitenkopf schaltet ohne JavaScript über `prefers-color-scheme` zwischen heller und dunkler
Fassung um (`site/src/components/Marke.astro`).

## Dunkle Fassung: was geändert ist

Auf dem dunklen Kopf (#19211b) lagen im Original 69 % der Logofläche unter einem Kontrast von 3:1
(Petrol 2,0:1, Grautöne des S ab 1,1:1). Die dunkle Fassung hellt nur die dunklen Farbbereiche auf.
Form und Transparenz sind unverändert, Orange und Weiß ebenfalls.

| Bereich                           | Original            | Dunkle Fassung      | Kontrast gegen #19211b |
| --------------------------------- | ------------------- | ------------------- | ---------------------- |
| F (Petrol)                        | #005751             | #088d84             | 4,0:1                  |
| Funken und Linie am S (Karminrot) | #a30842             | #ea3069             | 4,0:1                  |
| S (Stahlgrau, Verlauf)            | #333333 bis #999999 | #747474 bis #dcdcdc | 3,5:1 bis 12:1         |
| Schatten des &                    | #333333             | #747474             | 3,5:1                  |
| Kontur des &                      | #1a1a1a             | #0d120e             | bleibt dunkel          |

Bekannte Schwächen der Übergangsfassung, laut Bewertung vom 03.12.2026: Das Karminrot wirkt groß
eher pink, das Petrol eher türkis, und der aufgehellte Schatten des & verschmilzt klein mit dem S.

## Offen

- Der Betreiber liefert die Vektordatei nach. Dann entstehen helle und dunkle Fassung neu, als zwei
  SVG-Dateien. Eine einzelne SVG-Datei, die selbst über eine Media-Query umschaltet, ist nicht
  vorgesehen, weil Safari das in `<img>` nicht verlässlich auswertet.
- Die Buchstaben sind so verändert, dass keine aktuell lizenzierte Schrift wiedererkennbar ist (Angabe des Betreibers, 03.12.2026).
