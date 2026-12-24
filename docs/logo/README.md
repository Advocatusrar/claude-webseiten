# Logo „F&S“: Quelle und abgeleitete Dateien

Stand: 03.12.2026. Das Logo ist ein eigener Entwurf des Betreibers. Diese Dateien werden nicht
ausgeliefert, sie sind die Quelle für alles, was die Website zeigt.

| Datei               | Inhalt                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `logo-original.svg` | Vektororiginal des Betreibers (viewBox 329,524 × 295,657). Schrift in Pfaden, keine Bilder, Skripte oder externen Verweise. Farben als Klassen `.cls-1` bis `.cls-11`, zwei Verläufe. |
| `logo-original.png` | Frühere Pixelfassung des Betreibers, 1373 × 1232 px, nur noch zum Vergleich.                                                                                                          |

## Was die Website daraus verwendet

| Zweck                             | Datei                                                                 | Herkunft                                              |
| --------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------- |
| Seitenkopf hell und Druck         | `site/src/assets/logo-hell.svg`                                       | Original, ohne `<title>` und Editor-Reste, mit svgo   |
| Seitenkopf dunkel                 | `site/src/assets/logo-dunkel.svg`                                     | wie die helle Fassung, nur Farbwerte geändert (unten) |
| Vorschaubild, strukturierte Daten | `site/public/og-bild.png` (1200 × 630), `site/public/logo.png` (512²) | aus `logo-hell.svg` gerendert                         |
| Vorschaubild der Startseiten      | `site/public/og-start.jpg`, `site/public/og-start-en.jpg`             | Foto des Betreibers, Band darunter mit `logo-hell.svg` |
| Favicon                           | `site/public/favicon.ico` (16, 32, 48 px), `site/public/icon-192.png` | das F mit Funken aus dem Logo, auf hellem Träger      |
| iOS-Startbildschirm               | `site/public/apple-touch-icon.png` (180 × 180, deckend)               | das F mit Funken auf hellem Träger                    |

Der Seitenkopf schaltet ohne JavaScript über `prefers-color-scheme` zwischen den beiden SVG-Dateien um
(`site/src/components/Marke.astro`). Eine einzelne SVG-Datei, die selbst über eine Media-Query umschaltet,
ist nicht vorgesehen, weil Safari das in `<img>` nicht verlässlich auswertet. Beim Drucken zeigt ein
zweites, nur helles Bild immer die helle Fassung, auch wenn das Gerät auf dunkel steht (Chromium wählt
die Quelle beim Druck sonst zu spät neu).

Die helle SVG-Datei entsteht so: `<title>Artboard 1</title>`, `data-name` und die Gruppen-ID entfernen,
dann `svgo` (`preset-default`, Gleitkommagenauigkeit 4, mehrere Durchläufe), 19,7 KB statt 28,8 KB. Gerendert
in Chromium weicht sie vom Original praktisch nicht ab (Mittel 0,02 von 255 je Bildpunkt, nur Kantenpunkte).

## Dunkle Fassung: was geändert ist

Auf dem dunklen Kopf (#19211b) lagen im Original 69 % der Logofläche unter einem Kontrast von 3:1
(Petrol 1,95:1, Grautöne des S ab 1,3:1). Die dunkle Fassung hellt nur so weit auf, dass Petrol Petrol und
Karminrot weinrot bleibt. Form und Transparenz sind unverändert, Orange (#f5a63b, #fabb55) und Weiß ebenfalls.

| Bereich                                          | Original            | Dunkle Fassung      | Kontrast gegen #19211b |
| ------------------------------------------------ | ------------------- | ------------------- | ---------------------- |
| F (Petrol, `.cls-4`)                             | #005751             | #007970             | 3,1:1                  |
| Funken und Linie am S (`.cls-3`)                 | #a30842             | #d0113d             | 3,0:1                  |
| S, flache Teile (`.cls-1`, erstes)               | #333333             | #6f6f6f             | 3,3:1                  |
| S, Verläufe (`#linear-gradient-1`, `-2`)         | #303030 bis #a6a6a6 | #6c6c6c bis #e0e0e0 | 3,1:1 bis 12,5:1       |
| Schatten des & und Naht am S (`.cls-1`, zweites) | #333333             | #464c47             | 1,9:1                  |
| Kontur des & (`.cls-6`)                          | #1a1a1a             | #0d120e             | bleibt dunkel          |
| Schrauben (`.cls-10`, `.cls-11`)                 | #000000, #222023    | unverändert         | bleiben dunkel         |

Die Grautöne der Verläufe sind linear von 0x30..0xa6 auf 0x6c..0xe0 abgebildet, die Reihenfolge der
Stops und damit der Metallglanz bleibt. Der Schatten des & liegt bewusst zwischen S (#6f6f6f) und Kontur
(#0d120e), damit er klein nicht mit dem S verschmilzt. Gemessen mit `kontrast.py` an einer Rendering mit
600 px Breite: Median 3,28:1; unter 3:1 liegen nur die dunkle Kontur und Schrauben (gewollt) und der Schatten.

## Offen

- Die Buchstaben sind so verändert, dass keine aktuell lizenzierte Schrift wiedererkennbar ist (Angabe des Betreibers, 03.12.2026).
