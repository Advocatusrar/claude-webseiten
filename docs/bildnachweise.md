# Bildnachweise

Fotos und Grafiken auf der Website. Auf der Seite selbst steht kein Bildnachweis: Die
Pexels-Lizenz verlangt keine Namensnennung. Diese Liste hält fest, woher jedes Bild kommt und
wo es eingebaut ist. Jedes neue Bild kommt hier dazu (Skill `neuer-blogartikel`, Abschnitt
Titelbild).

Stand: 13. Dezember 2026

## Fotos

Alle Fotos sind vor dem Einbau zugeschnitten, verkleinert und ohne Metadaten (EXIF, IPTC,
Farbprofil) als JPEG in `site/src/assets/bilder/` abgelegt. Die Website liefert sie als AVIF und
WebP in mehreren Breiten aus, gebaut mit `astro:assets`.

Tabelle: Fotos auf der Website

| Datei                                     | Motiv                                                                                                             | Quelle                                              | Einbauort                                                                                                                                                                                                                    |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bilder/funken-ueber-glut.jpg` (IMG_1066) | Funkenregen über Glut und Flammen                                                                                 | Pexels, Pexels-Lizenz; Einzellinks liegen nicht vor | Titelbild Artikel `feuerstahl-benutzen`, dazu dessen Vorschaubild (`og:image`, `BlogPosting.image`)                                                                                                                          |
| `bilder/holz-tipi-rauch.jpg` (IMG_1073)   | Holz-Tipi auf Waldboden mit erstem Rauch                                                                          | Pexels, Pexels-Lizenz; Einzellinks liegen nicht vor | Seite Vergleichstest (`/vergleichstest/`) und `/en/comparison/`, neben Titel und Einleitung (zuvor im Artikel `feuerstahl-benutzen`, dort entfernt, weil das Foto Feuer auf Laub zeigt und der Artikel darunter davor warnt) |
| `bilder/funkenstreifen.jpg` (IMG_1069)    | Funkenstreifen vor dunklem Grund                                                                                  | Pexels, Pexels-Lizenz; Einzellinks liegen nicht vor | Titelbild Artikel `feuerstahl-worauf-achten`, dazu dessen Vorschaubild                                                                                                                                                       |
| `bilder/feuerschale.jpg` (IMG_1071)       | Feuer in einer Feuerschale                                                                                        | Pexels, Pexels-Lizenz; Einzellinks liegen nicht vor | Titelbild Artikel `feuerstahl-mit-kindern`, dazu dessen Vorschaubild                                                                                                                                                         |
| `bilder/lagerfeuer-nacht.jpg` (IMG_1068)  | Lagerfeuer bei Nacht                                                                                              | Pexels, Pexels-Lizenz; Einzellinks liegen nicht vor | Blog-Übersicht `/blog/`                                                                                                                                                                                                      |
| `bilder/feuer-vor-tarp.jpg` (IMG_1070)    | Feuer aus Ästen und Holzscheiten auf Waldboden                                                                    | Pexels, Pexels-Lizenz; Einzellinks liegen nicht vor | Zielgruppenseiten Bushcraft und Survival (`/blog/zielgruppe/bushcraft/`, `/blog/zielgruppe/survival/`)                                                                                                                       |
| `bilder/kaminfeuer.jpg` (IMG_1072)        | Holzscheite brennen auf einem Bett aus Asche                                                                      | Pexels, Pexels-Lizenz; Einzellinks liegen nicht vor | Zielgruppenseite Selbstversorger (`/blog/zielgruppe/selbstversorger/`)                                                                                                                                                       |
| `bilder/modelle-uebersicht.jpg`           | Gut zwanzig Feuerstähle und Striker nebeneinander auf einem verwitterten Holzbrett, darunter Brennholz und Laub   | eigenes Foto, Andreas Bauer, Dezember 2026          | Startseite (`/`) und `/en/`, jeweils direkt unter dem Hinweis „Sicherheit zuerst“ („Safety first“); Seite Vergleichstest (`/vergleichstest/`) und `/en/comparison/`, oben im Abschnitt „Produkte im Vergleich“ („Products compared“)    |
| `bilder/striker-favoriten.jpg`            | Drei Striker auf einer Baumscheibe (The Bear Essentials, wildo, schwarzer Griff mit orangefarbener Kappe daneben) | eigenes Foto, Andreas Bauer, Dezember 2026          | Artikel `striker-worauf-achten`, nach der Einleitung, mit der Bildunterschrift „Drei meiner Striker: Wildo, Sharpal 129N und der Tungsten Striker von The Bear Essentials“; englische Fassung im Artikel `buying-a-striker` (Bildunterschrift „Three of my strikers: Wildo, Sharpal 129N and the Tungsten Striker from The Bear Essentials“)                                                       |
| `bilder/beast-8-set.jpg` | Forest Fundamentals Beast 8 mit Original-Striker und schwarzem Paracord auf einer Baumscheibe im Wald | eigenes Foto, Andreas Bauer, Dezember 2026 („Funken & Stahl“) | Produktseite des Sets (`/vergleichstest/forest-fundamentals-beast-8-zoll/` und `/en/comparison/forest-fundamentals-beast-8/`), unter Titel und Gesamteinschätzung, dazu deren Vorschaubild (`og:image`); außerdem als kleines Vorschaubild (80 px breit) auf der Karte des Sets im Vergleichstest (`/vergleichstest/#set-forest-fundamentals-beast-8-zoll`, `/en/comparison/#set-forest-fundamentals-beast-8-zoll`, aus `src/lib/set-fotos.ts`); nur dort |

Zuschnitte (Ausschnitt aus dem Original in Pixeln, links/oben/Breite/Höhe, dann Zielgröße):

- `funken-ueber-glut.jpg`: 37/0/2498/1665 aus 2576 × 1665, 3:2, 1600 × 1067
- `funkenstreifen.jpg`: 0/620/1717/1145 aus 1717 × 2576, 3:2, 1600 × 1067
- `feuerschale.jpg`: 0/980/1717/1145 aus 1717 × 2576, 3:2, 1600 × 1067
- `lagerfeuer-nacht.jpg`: 0/380/2576/1288 aus 2576 × 1717, 2:1, 1600 × 800
- `feuer-vor-tarp.jpg`: 0/230/1449/1811 aus 1449 × 2576, 4:5, 1000 × 1250
- `kaminfeuer.jpg`: 0/125/1500/1875 aus 1500 × 2000, 4:5, 1000 × 1250
- `holz-tipi-rauch.jpg`: 0/200/1632/2040 aus 1632 × 2464, 4:5, 1000 × 1250
- `modelle-uebersicht.jpg`: 0/590/2016/864 aus 2016 × 1512 (nach Drehung um 180° laut EXIF-Ausrichtung), 7:3, 2000 × 857
- `striker-favoriten.jpg`: ganzes Bild aus 2016 × 1512 (nach Drehung um 180° laut EXIF-Ausrichtung), 4:3, 2000 × 1500
- `beast-8-set.jpg`: ganzes Bild aus 2000 × 1500 (Foto des Betreibers, ohne EXIF), 4:3, 2000 × 1500, als JPEG (Qualität 80) neu gespeichert, ohne Farbprofil (das Original trug nur das Standardprofil sRGB)

Auf schmalen Bildschirmen zeigen die Zielgruppenseiten ihr Hochformat-Foto im Format 4:3
(`object-fit: cover`), beim Foto mit dem Feuer aus Ästen den unteren Teil. Je nach Zuschnitt sind das
Tarp im Hintergrund und der Kamin nicht zu sehen. Die Alt-Texte beschreiben deshalb nur, was in
beiden Zuschnitten sicher zu erkennen ist (Feuer, Funken, Rauch, Asche), nicht Tarp oder Kamin.

## Logo und abgeleitete Grafiken

Tabelle: Logo und Grafiken

| Datei                                          | Motiv                                                     | Quelle                                                                                                                                               | Einbauort                                                                                           |
| ---------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `site/src/assets/logo-hell.svg`                | Logo „F&S“ (Vektor)                                       | eigener Entwurf des Betreibers                                                                                                                       | Seitenkopf aller Seiten (de und en), helles Farbschema und Druck                                    |
| `site/src/assets/logo-dunkel.svg`              | Logo „F&S“, dunkle Fassung                                | eigener Entwurf des Betreibers, Farben angepasst                                                                                                     | Seitenkopf im dunklen Farbschema                                                                    |
| `site/public/favicon.ico` (16, 32, 48 px)      | Logo                                                      | aus IMG_1067 verkleinert                                                                                                                             | Favicon                                                                                             |
| `site/public/icon-192.png` (192 × 192)         | Logo                                                      | aus IMG_1067 verkleinert                                                                                                                             | Favicon für hochauflösende Bildschirme                                                              |
| `site/public/apple-touch-icon.png` (180 × 180) | Logo auf hellem Grund                                     | aus IMG_1067 verkleinert                                                                                                                             | Symbol auf dem Home-Bildschirm (iOS)                                                                |
| `site/public/og-bild.png` (1200 × 630)         | Logo auf Seitenhintergrund                                | aus `logo-hell.svg` und der bisherigen Farbleiste                                                                                                    | Standard-Vorschaubild (`og:image`) aller Seiten ohne Titelbild                                      |
| `site/public/logo.png` (512 × 512)             | Logo, quadratisch, transparent                            | aus `logo-hell.svg` gerendert                                                                                                                        | `logo` der `Organization` in den strukturierten Daten                                               |
| `site/src/assets/bilder/striker-kanten.svg`    | Balkendiagramm: scharfe Kanten je Striker, Länge je Kante | eigene Grafik, erstellt aus den Messdaten des Betreibers (Notion-Seite „Feuerstahl · Masterdaten: Stäbe, Striker und Schnur“, Datenstand 29.09.2026) | Artikel `striker-worauf-achten`, Abschnitt „Was zeigen meine Messungen an elf Strikern?“            |
| `site/src/assets/bilder/striker-griff.svg`     | Balkendiagramm: nutzbare Grifflänge je Striker            | eigene Grafik, erstellt aus den Messdaten des Betreibers (Notion-Seite „Feuerstahl · Masterdaten: Stäbe, Striker und Schnur“, Datenstand 22.11.2026) | Artikel `striker-worauf-achten`, über „Was unterscheidet einen guten Striker von einem schlechten?“ |
| `site/src/assets/bilder/striker-kanten-en.svg` | Balkendiagramm: scharfe Kanten je Striker, Länge je Kante (englische Beschriftung)| wie `striker-kanten.svg`, englisch beschriftet (Dezimalpunkt, Datenstand 29.09.2026); Werte unverändert                                              | Artikel `buying-a-striker` (englische Fassung von `striker-worauf-achten`), Abschnitt „What do my measurements of eleven strikers show?“|
| `site/src/assets/bilder/striker-griff-en.svg`  | Balkendiagramm: nutzbare Grifflänge je Striker (englische Beschriftung)| wie `striker-griff.svg`, englisch beschriftet (Dezimalpunkt, Datenstand 22.11.2026); Werte unverändert                                               | Artikel `buying-a-striker`, nach den drei Auffälligkeiten unter der Tabelle                         |
