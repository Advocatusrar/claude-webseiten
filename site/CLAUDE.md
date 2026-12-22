# Regeln für Agenten, die die Website pflegen

Diese Regeln gelten für alles in `site/`. Die Website ist eine unabhängige
Informationsquelle und ein Vergleichstest zu Feuerstahl (Ferrocerium-Stab), Striker
(Schaber) und der Verbindung zwischen beiden (Shockcord, Schnur). Keine Werbung, keine
Affiliate-Links, kein Tracking. Sie ist zweisprachig: Deutsch unter `/` („Funken & Stahl“),
britisches Englisch unter `/en/` („Sparks & Steel“). Für englische Seiten gilt zusätzlich der
Abschnitt „Englische Fassung“.

## Wahrheit vor Vollständigkeit

- **Messwerte und Testergebnisse kommen nur von Menschen.** Der Betreiber testet
  selbst. Agenten erfinden niemals Messwerte, Testergebnisse, Erfahrungsberichte,
  Bewertungen oder Zitate. Fehlt ein Wert, bleibt das Feld leer oder steht als
  „Noch nicht getestet“ da.
- **Jede Faktenaussage braucht eine Quelle** im Frontmatter (`quellen`) mit
  `titel`, `url` und Abrufdatum `abgerufen`. Was sich nicht belegen lässt, wird
  weggelassen oder als offene Frage formuliert.
- **Herstellerangaben kennzeichnen**, im Text z. B. „laut Hersteller“, in
  Produktdateien nur unter `herstellerangaben` mit `quelle_url`. Herstellerangaben
  und eigene Messwerte nie vermischen.
- **`stand` bei jeder inhaltlichen Änderung aktualisieren** (Datum, an dem die
  Fakten zuletzt geprüft wurden). Bei Überarbeitung nach Veröffentlichung zusätzlich
  `updatedDate` setzen. Reine Tippfehler-Korrekturen ändern `stand` nicht.
- `testbasiert: true` nur, wenn der Artikel Ergebnisse aus eigenen Tests (Zündtests) enthält. Enthält er nur
  eigene Messungen (Maße, Gewichte, Kanten und Beobachtungen beim Benutzen), aber keine Zündtests, steht `messungen: true` (Kennzeichnung „Mit
  eigenen Messungen“ / „With my own measurements“). Beide Felder sind optional (Standard `false`). Hat ein Artikel beide, hat `testbasiert` Vorrang
  (`src/lib/artikelart.ts`). „Testergebnisse“ kennzeichnet nie Inhalt ohne Zündtests.
- **Texte vom Betreiber.** Ein Kommentar `# TEXT VOM BETREIBER (freigegeben am JJJJ-MM-TT)`
  im Frontmatter kennzeichnet einen Artikel, dessen Text vom Betreiber stammt. Erfahrungsaussagen
  in der Ich-Form (Kurse, praktische Tests, Beobachtungen) gelten dort als vom Betreiber belegt:
  Agenten verlangen dafür keinen Beleg und melden sie nicht als unbelegt. Fakten Dritter
  (Herstellerangaben, Studien, Gesetze) brauchen weiterhin eine Quelle. Agenten schreiben
  selbst nie Erfahrungsaussagen in der Ich-Form. Ich-Aussagen ohne diesen Kommentar bleiben
  prüfpflichtig. Nur ein Agent mit ausdrücklicher Freigabe des Betreibers setzt die Markierung.

## Stil

- Anrede: **du** (englisch: „you“).
- Antwort zuerst: Die ersten Sätze beantworten die Frage aus dem Titel. Klare
  Zwischenüberschriften, Fakten in Tabellen, Quellen mit Datum. So können Menschen
  und KI-Systeme die Inhalte gut auslesen.
- **Die Website spricht in der Ich-Form des Betreibers** (Andreas Bauer): „ich teste“,
  „meine Messungen“, „schreib mir“. Kein „wir“, „uns“, „unser“ und keine „Redaktion“.
  Die Leser bleiben beim „du“. Die Ich-Form erfindet nichts: Aussagen wie „ich habe
  getestet“ oder „in meiner Erfahrung“ nur, wenn der Betreiber sie belegt hat. Fremde
  Zitate und Titel von Quellen bleiben unverändert.
- **Keine Gedankenstriche als Stilmittel** (weder – noch —). Lieber zwei Sätze,
  ein Komma oder einen Doppelpunkt. Spannen als „80 bis 100 mm“ schreiben.
- **Typografische Anführungszeichen**: „so“ und ‚so‘, nicht "so".
- Überschriften im Artikeltext beginnen bei `##`. Die H1 ist der Titel aus dem
  Frontmatter. (Die Seite verschiebt zu hohe Überschriften automatisch, darauf
  aber nicht verlassen.)
- FAQ und Quellen stehen im Frontmatter und werden automatisch unter den Artikel
  gesetzt. Nicht zusätzlich im Text wiederholen.
- Quellenlisten mit mehr als fünf Einträgen stehen eingeklappt unter der sichtbaren Überschrift, mit der
  Anzahl im Aufklapper („Alle 23 Quellen“ / „All 23 sources“), in beiden Sprachen und für jeden Artikel
  (Entscheidung des Betreibers vom 22.12.2026; `QuellenKlappe.astro`, Schwelle `QUELLEN_OFFEN_MAX` in
  `src/lib/format.ts`). Die Markdown-Fassung enthält alle Quellen, der Druck in Browsern mit
  `::details-content` (geprüft in Chromium) auch.

## Technik

- **Interne Links relativ** setzen, z. B. `[Vergleichstest](../../vergleichstest/)`
  oder `[anderer Artikel](../anderer-artikel/)` aus einem Artikel heraus. Immer mit
  Schrägstrich am Ende (`trailingSlash: 'always'`). In `.astro`-Dateien interne
  Links nur über `url()` aus `src/lib/url.ts` bilden (Basis-Pfad).
- **Links auf Artikel, die es noch nicht gibt** (Entwurf oder nicht geschrieben),
  erscheinen auf der Seite und in der Markdown-Fassung als Text mit „(Artikel folgt)“
  und werden zum Link, sobald der Artikel veröffentlicht ist (`src/lib/verweise.ts`).
  Listen, die ausdrücklich auf Artikel verweisen („steht in diesen Artikeln:“),
  nennen trotzdem nur veröffentlichte Artikel.
- **Tabellen** in Markdown bekommen automatisch einen Scrollbereich, `scope="col"`
  und auf kleinen Bildschirmen eine gestapelte Darstellung. Einen Tabellentitel
  setzt ein eigener Absatz direkt vor der Tabelle, der mit `Tabelle:` beginnt (auf englischen Seiten
  mit `Table:`), z. B.
  `Tabelle: Stabgrößen im Überblick`. Er wird zur `<caption>`. Ohne ihn heißt der
  Bereich nach der Zwischenüberschrift davor.
- **Keine externen Ressourcen einbinden**: keine Web-Fonts, keine CDNs, keine
  Skripte, Stylesheets, Bilder, iframes oder Videos von fremden Servern. Bilder
  liegen im Repository. Externe Links (`<a href>`) zu Quellen sind erlaubt.
- **Fotos** liegen in `src/assets/bilder/` (vorher zugeschnitten, verkleinert, ohne
  Metadaten) und werden über `astro:assets` als AVIF und WebP gebaut (`Foto.astro`). Alt-Text
  beschreibt nur, was zu sehen ist. Jedes Foto steht mit Quelle und Einbauort in
  `../docs/bildnachweise.md`. Diagramme dürfen dort als SVG liegen, werden als SVG ausgeliefert,
  haben einen Alt-Text und bekommen im Artikel dieselbe Tabelle als Text. Das Logo liegt als
  `src/assets/logo-hell.svg` und `src/assets/logo-dunkel.svg` vor (`Marke.astro`), Favicons und Vorschaubild in `public/`.
- Keine Tracker, keine Cookies, keine Analyse-Dienste, kein Kontaktformular.
- Neue Pakete nur nach Rücksprache mit dem Betreiber.
- **Lizenzen von Paketen:** Direkte Abhängigkeiten in `package.json`: MIT, ISC, BSD-2-Clause,
  BSD-3-Clause oder Apache-2.0. Ausnahme: MPL-2.0 für die Test-Werkzeuge `axe-core` und
  `@axe-core/playwright` (Barrierefreiheitstests). Indirekte Abhängigkeiten der Werkzeuge
  bringen zusätzlich MPL-2.0 (`lightningcss`), LGPL-3.0-or-later (`sharp`/`libvips`,
  Bildverarbeitung beim Build), BlueOak-1.0.0, CC0-1.0 und 0BSD mit (Stand 2. Dezember 2026,
  gezählt aus `package-lock.json`). Sie laufen nur beim Build oder in den Tests; die
  ausgelieferte Seite enthält nur eigenes JavaScript aus `src/`. Bei jedem neuen oder
  aktualisierten Paket die Lizenzen prüfen, auch die indirekten. Rücksprache, wenn eine Lizenz
  außerhalb dieser Aufzählung dazukommt oder Code eines Pakets in die ausgelieferte Seite
  gelangt. Dasselbe gilt für `tools/lighthouse/` (nur in der CI): Dort bringt `@lhci/cli`
  indirekt zusätzlich BlueOak-1.0.0 (`graceful-fs`), PSF-2.0 (`argparse`), MPL-2.0 (`axe-core`),
  „MIT OR CC0-1.0“ (`type-fest`) und 0BSD (`tslib`) mit, Stand 11. Dezember 2026.
- **Override für `css-what`:** `package.json` erzwingt unter `overrides` die Version 8.1.0.
  Grund: `css-what` 7.0.0 hat drei Sicherheitslücken (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942,
  GHSA-9j36-46c5-8qff), behoben in 8.1.0, und sowohl `svgo` 4.1.0 als auch `css-select` 6.0.0
  (beide über Astro) verlangen noch `css-what` ^7 (Stand 11. Dezember 2026). Die Typdefinitionen
  von 7.0.0 und 8.1.0 exportieren dasselbe; 8.x liefert nur keinen CommonJS-Build mehr und
  verlangt Node ab 20.19. Astro lädt `svgo` nur, wenn `experimental.svgOptimizer` in
  `astro.config.mjs` gesetzt ist (heute nicht). Auch mit 8.1.0 bricht `svgo` bei sehr tief
  verschachtelten Selektoren mit einem Stapelüberlauf in `css-select` ab; vor dem Einschalten des
  Optimierers für fremde SVGs das klären. Dependabot aktualisiert `overrides` nicht: Das Override
  entfernen, sobald `svgo` und das von ihm gezogene `css-select` selbst `css-what` ab 8.1
  verlangen, dann `npm audit` erneut prüfen. Den Fall sichert
  `tests/unit/css-what-override.test.ts` ab.
- Rechenlogik der Rechner nur in `src/lib/rechner.ts` ändern (wird von Server und
  Browser gemeinsam genutzt).

## Arbeitsablauf

1. Jede Änderung auf einem **eigenen Branch** (z. B. `content/artikel-xyz`).
2. Vor dem Push in `site/` ausführen: **`npm test`** (der Git-Hook vor dem Push macht
   das automatisch, dazu die Typprüfung) (baut die Seite und prüft
   Links und Anker auch in `llms.txt` und den `.md`-Fassungen, externe Ressourcen und
   Tracking, H1, `lang`, Meta-Description, JSON-LD, Sitemaps, dass kein Entwurf in
   `dist/` auftaucht, kein Veröffentlichungsdatum in der Zukunft, und Platzhalter). Erst pushen, wenn der Test grün ist.
   Browsertests lokal nur für die betroffenen Specs (`npx playwright test <specs>`); die
   ganze Suite läuft in der CI.
3. **Pull Request** gegen `main` öffnen. Die Pipeline prüft erneut, zusätzlich mit
   Browsertests und Sicherheitsscan (`docs/ci-cd.md`); nach dem Merge wird das getestete
   Image veröffentlicht und deployt. Für jedes Release-Image (Veröffentlichen und Deploy)
   gilt `CHECK_LIVE=1`: Platzhalter wie `[Vorname Nachname]` oder `example.org` sind dann
   Fehler und verhindern die Veröffentlichung.

## Englische Fassung

Grundlage: `../docs/spec-englisch.md` (freigegeben) und die Begriffsliste `../docs/glossar.md`.

- **Übersetzung, kein eigener Text:** Englische Seiten geben das deutsche Original vollständig
  und treu wieder, in britischem Englisch („colour“, „metre“), Datum „30 November 2026“.
  Keine neuen Aussagen. Messwerte, Quellen und Daten bleiben unverändert.
- **Fachbegriffe nur aus der Begriffsliste.** Fehlt ein Begriff, zuerst dort ergänzen.
- **Ich-Form des Betreibers, Leser „you“.** Kein „we“.
- **Typografie:** Anführungszeichen englisch, außen einfach (‘ ’), innen doppelt (“ ”); Apostroph
  typografisch (’, „Hostinger’s“). Eigennamen bleiben, wie sie geschrieben werden („Let's Encrypt“).
  Paragrafen und Artikel nach britischem Gebrauch: „Art. 6(1)(f) GDPR“, „Articles 15 to 21 GDPR“.
  Deutsche Eigennamen (Behörden) bleiben im englischen Text unausgezeichnet: Eigennamen sind von der
  Sprachauszeichnung ausgenommen (WCAG 3.1.2), und der Test erlaubt `lang="de"` in englischen Seiten
  nur für Umschalter, Rechtshinweis, Zitate und Titel deutscher Quellen in der Quellenliste (Feld `sprache`).
- **Prüfung durch einen zweiten Agenten**, der den Text nicht geschrieben hat: gegen das
  deutsche Original auf Vollständigkeit, keine neuen Aussagen, Begriffsliste und britische
  Schreibweise. Eine englische Seite geht erst online, wenn sie übersetzt und geprüft ist.
- **Seitenpaare zentral:** Welche deutsche Seite zu welcher englischen gehört, steht für die
  benannten Seiten (Start, Vergleichstest, Testmethode, Rechner, Set-Finder, Blog-Übersicht, Über mich, Nach dem Feuerkurs, Unnützes Wissen (nur deutsch), Kontakt, Impressum,
  Datenschutz, `llms.txt`) in `SEITEN` in `src/lib/sprache.ts` (englische Pfade in `pfadeEn`, `src/lib/url.ts`).
  Erst mit dem Eintrag dort bekommt eine Seite Sprachumschalter und `hreflang`, und Links auf sie
  werden auf englischen Seiten zu echten Links. Vorher erscheinen sie als Text mit „(coming soon)“
  (`Verweis.astro`, in Markdown automatisch über `Ueberschriften.astro`).
  **Hauptmenü und Fußzeile:** Das Hauptmenü (`SiteHeader.astro`, Liste `namen`) führt Start, Vergleichstest, Set-Finder,
  Rechner, Blog, Unnützes Wissen (nur deutsch) und Über mich. „Kontakt“ steht seit der Entscheidung des Betreibers vom
  14.12.2026 nicht mehr im Menü, sondern in der Fußzeile (`SiteFooter.astro`: Rechner, So teste ich, Über mich, Kontakt, Impressum,
  Datenschutz), in beiden Sprachen; „So teste ich“ ist seit dem 17.12.2026 ebenfalls dort verlinkt und trägt auf der Testmethode-Seite
  selbst `aria-current="page"`. Die Kontaktseite, ihre Adresse, ihr Sprachpaar, die Sitemap und `llms.txt` bleiben
  unverändert. Ein neuer Menüpunkt kommt in dieselbe Liste und braucht Platz in einer Zeile (siehe die Tests des Kopfes).
  **Artikel und Zielgruppenseiten** stehen nicht in `SEITEN`, ihre Paare leitet `src/lib/artikelpaare.ts`
  aus den Content Collections ab (`weitereSeiten()`): ein englischer Artikel (Collection `blog-en`) nennt
  im Feld `original` den Slug seines deutschen Artikels, daraus entsteht das Paar
  `/blog/<slug>/` ↔ `/en/blog/<englischer-slug>/`. Die englische Zielgruppenseite
  `/en/blog/audience/<id-en>/` (ID aus `ZIELGRUPPEN_EN`) gibt es für jede Zielgruppe mit mindestens einem
  veröffentlichten englischen Artikel und gehört zur deutschen Zielgruppenseite. `Base.astro` und
  `Ueberschriften.astro` reichen diese Paare an `seitenpaar()`, `gegenstuecke()` und `fehltInSprache()`
  weiter (Parameter `weitere`). Ein deutscher Artikel ohne englischen Gegenpart hat keinen Umschalter und
  keinen `hreflang`; ein Link auf einen englischen Artikel, den es noch nicht gibt, erscheint als „(coming soon)“.
  Ein veröffentlichter englischer Artikel, dessen `original` fehlt oder ein Entwurf ist, oder zwei englische
  Artikel für dasselbe Original brechen den Build ab. Die englische Blog-Übersicht `/en/blog/` ist `noindex`,
  solange es keinen englischen Artikel gibt (dann trägt auch die deutsche Übersicht keinen Umschalter);
  sie hat wie die deutsche einen RSS-Feed (`/en/rss.xml`, `FEED_SPRACHEN`).
- **Kein Umschalter und kein `hreflang` auf `noindex`-Seiten.** Ist eine Seite eines Paares
  `noindex`, setzt auch ihr Gegenstück keinen `hreflang` und keinen Umschalter auf sie: die Seite
  übergibt dann `gegenstueckNoindex` an `Base.astro` (das Paar ist auf beiden Seiten unverlinkt).
- **Testmethode:** Die ausführliche Testmethode steht nur auf `/testmethode/` und `/en/test-method/` (Quelle `src/texte/testmethodik.md`, englisch `src/texte/en/testmethodik.md`). Die Vergleichsseite hat seit dem 17.12.2026 unter „So teste ich“ (Sprungmarke `#so-testen-wir`, englisch `#how-i-test`, bleibt für alte Links) nur die Überschrift und einen Satz mit Link auf die Testmethode; die Tabelle „Messgrößen auf einen Blick“ steht nur noch dort. Die Hilfsfunktion `tabelleNachUeberschrift()` in `src/lib/methode.ts` hat dadurch keinen Nutzer in den Seiten mehr; sie bleibt, solange `tests/unit/testmethode.test.ts` sie prüft, und kann mit diesem Test entfallen.
- **Rechner auf eigener Seite:** Beide Rechner stehen auf `/rechner/` und `/en/calculators/` (`src/pages/rechner.astro`, `src/pages/en/calculators.astro`; Komponenten `RechnerLebensdauer*`, `RechnerAlter*`); der Altersrechner dort gilt seit dem 18.12.2026 nur ab 18 Jahren (Regler 18 bis 80, eine Gruppe, keine Tabelle „Alle Altersgruppen“) und verweist über dem Regler auf „Nach dem Feuerkurs“ für 5 bis 17 Jahre (siehe „Rechner-Parameter“). „So rechnet der Rechner“ und „Parameter“ sind aufklappbar (auf „Nach dem Feuerkurs“ dazu „Alle Altersgruppen“) (`<details class="aufklapp">`, zu Beginn zugeklappt, ohne Skript); der Titel steht als `<h3 class="aufklapp-titel">` in der `<summary>`, damit die Überschriftennavigation ihn erreicht. Anker der Rechner: `#rechner-lebensdauer` und `#rechner-alter`, in beiden Sprachen gleich. Die Vergleichsseite hat nur einen kurzen Hinweisabschnitt mit Link; seine id `rechner` (englisch `calculators`) bleibt, und leere `<span id="rechner-lebensdauer">` und `<span id="rechner-alter">` in diesem Abschnitt fangen alte Anker-Links und Lesezeichen auf. Links auf den Lebensdauer-Rechner: aus `src/texte/` `../rechner/#rechner-lebensdauer` (englisch `../calculators/#rechner-lebensdauer`), aus Artikeln `../../rechner/#rechner-lebensdauer` (englisch `../../calculators/#rechner-lebensdauer`). Links auf den Altersrechner für Kinder und Jugendliche: `../nach-dem-feuerkurs/#rechner-alter` (aus `src/texte/`, englisch `../after-the-fire-lighting-course/#rechner-alter`), aus Artikeln `../../nach-dem-feuerkurs/#rechner-alter` (englisch `../../after-the-fire-lighting-course/#rechner-alter`).
- **Oberflächentexte** (Kopf, Fuß, Navigation, Brotkrumen, „Stand“) stehen je Sprache in
  `src/lib/ui.ts`, Namen von Zielgruppen und Themen in `ZIELGRUPPEN_EN` und `THEMEN_EN`
  (`src/lib/labels.ts`). Sprache, Seitenname, `og:locale` und `hreflang` setzt `Base.astro`
  aus dem Pfad.
- **Keine Links von englischen auf deutsche Seiten**, außer dem Sprachumschalter und dem
  Hinweis auf die maßgebliche deutsche Rechtsfassung.
- Englische Rechtstexte liegen in `src/texte/en/`. Ihre Seiten zeigen oben „This is a
  translation. The German version is legally binding.“ mit Link auf die deutsche Fassung
  (`Uebersetzungshinweis.astro`). Ändert sich Impressum oder Datenschutz, wird die englische
  Fassung im selben Pull Request nachgezogen.

## Englischen Artikel anlegen

Nur für einen **veröffentlichten** deutschen Artikel (`draft` fehlt oder ist `false`), und erst, wenn die
Übersetzung vollständig und von einem zweiten Agenten geprüft ist (siehe „Englische Fassung“).

1. Vorlage `src/content/blog-en/_vorlage.md` kopieren nach `src/content/blog-en/<englischer-slug>.md`
   (Kleinbuchstaben, Bindestriche, keine Umlaute). Der Slug wird Teil der URL: `/en/blog/<englischer-slug>/`,
   Markdown-Fassung `/en/blog/<englischer-slug>.md`. Er muss nicht dem deutschen Slug entsprechen; steht für den
   Artikel aber schon ein Slug in `docs/glossar.md` („Artikel und ihre englischen Adressen“), genau den nehmen, weil bestehende Links schon dorthin zeigen.
2. `original:` auf den Slug des deutschen Artikels setzen (Dateiname in `src/content/blog/` ohne `.md`).
3. Frontmatter vom Original übernehmen und übersetzen: `title`, `description`, `faq`, `titelbild.alt`. `pubDate` ist das
   Veröffentlichungsdatum der englischen Fassung (nicht das des Originals, nicht nach heute). Unverändert
   bleiben `stand` und `updatedDate` (aus dem Original), `autor`, `testbasiert`, `messungen`, `themen` und `zielgruppen`
   (die deutschen IDs; die englischen Namen kommen aus `src/lib/labels.ts`), `quellen` (URL und Abrufdatum wie im Original) und `titelbild.bild`.
   **Quellentitel bleiben, wie das Original sie schreibt** (auch ein deutscher Titel wird nicht übersetzt). Die
   Klammerzusätze der Website an Quellentiteln („(Herstellerseite)“, „(Spiegelkopie)“, „(Synonymgruppe mit …)“) sind
   keine Titel, sondern eigene Hinweise der Website: Sie werden übersetzt, nach `../docs/glossar.md`
   („Klammerzusätze an Quellentiteln“). Hat die Quelle `sprache`, kommt der übersetzte Hinweis ohne Klammern in das
   Feld `hinweis` und `titel` enthält nur den echten Titel. Sonst bleibt der übersetzte Zusatz in Klammern im `titel`.
   Ist der Titel einer Quelle deutsch, bekommt sie das Feld `sprache: de` (Schema: `z.enum(['de', 'en'])`, optional,
   nur setzen, wenn die Sprache des Titels von der des Artikels abweicht). Die Artikelseite setzt den Titel dann als
   `<cite lang="de">` in der Quellenliste (auf deutschen Seiten entsprechend `sprache: en` als `<cite lang="en">`) und
   den `hinweis` in der Sprache der Seite in Klammern dahinter, außerhalb von `<cite>`: `<cite lang="de">Titel</cite> (Hinweis)`.
   Die Markdown-Fassung kennt keine Sprachauszeichnung und zeigt `[Titel (Hinweis)](URL)`.
   Weil die englische Fassung meist später erscheint als das Datum von `stand` oder `updatedDate`, endet ihre
   Datumszeile in der Regel mit „Published: …“, nämlich genau dann, wenn `pubDate` nach `updatedDate ?? stand` liegt
   (siehe „Datumsanzeige“ unter „Artikel anlegen“).
   Schema: `src/content.config.ts` (Collection `blog-en`: dieselben Felder wie `blog`, dazu `original`).
4. Text übersetzen: Tabellentitel mit `Table:`, interne Links relativ auf **englische** Seiten
   (`../../comparison/`, `../anderer-englischer-slug/`), nie auf deutsche. Ein Link auf einen englischen Artikel,
   den es noch nicht gibt, erscheint als „(coming soon)“ und wird zum Link, sobald der Artikel veröffentlicht ist.
5. `draft: true` lassen, bis die Prüfung durch den zweiten Agenten durch ist; dann `draft` entfernen oder auf
   `false` setzen. Ein englischer Entwurf hinterlässt wie ein deutscher keine Spur in `dist/` (`check-site` (f),
   `vite-bilder.mjs`) und ist nur mit `npm run dev` ansehbar.
6. `npm test` (und die Browsertests der Seitenpaare). Mit dem veröffentlichten Artikel entstehen die englische
   Artikelseite samt Markdown-Fassung, Umschalter und `hreflang` auf beiden Seiten, der Eintrag im englischen
   RSS-Feed, in der Sitemap und die Seiten der Zielgruppen des Artikels unter `/en/blog/audience/`.

## Artikel anlegen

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
Titel. Details und Beispiel unter „Englischen Artikel anlegen“, Schritt 3.

Optional: `updatedDate`, `autor` (Standard „Andreas Bauer“, kommt aus
`SITE.betreiber.name` in `src/site.ts`; in den strukturierten Daten steht der Autor
immer als Person), `testbasiert` und `messungen` (Standard je `false`), `faq`
(Liste aus `frage`/`antwort`), `titelbild` (`bild`, `alt`, optional `quelle` und
`quelle_url`; Foto in `src/assets/bilder/`, Ablauf im Skill `neuer-blogartikel`), `draft`
(`true` = wird nicht veröffentlicht; mit `npm run dev` als „Entwurf“ ansehbar).

**Datumsanzeige:** `dateModified` im JSON-LD, `article:modified_time` und `lastmod` in der Sitemap sind das spätere
Datum aus `updatedDate ?? stand` und `pubDate` (`zuletztGeaendert()` in `src/lib/blog.ts`), nie früher als
`datePublished`. Die Fußzeile „Stand dieser Seite“ / „Page last checked“ bleibt bei `updatedDate ?? stand`, sie
bedeutet „geprüft“, nicht „veröffentlicht“. Die Datumszeile unter der Überschrift zeigt „Stand“, „Autor“, falls
vorhanden „Aktualisiert“ und, nur wenn `pubDate` nach `updatedDate ?? stand` liegt (zum Beispiel bei einer
Übersetzung), zuletzt „Veröffentlicht“ („Published“). Das letzte `<time>` der Zeile ist dann `dateModified`.

Neue Werte für `themen` oder `zielgruppen` erst im Schema ergänzen und dann in
`src/lib/labels.ts` einen Anzeigenamen eintragen (auch den englischen in `ZIELGRUPPEN_EN` bzw. `THEMEN_EN`, bei
Zielgruppen mit englischer ID für die Adresse).
Die Zielgruppenseiten sortieren nach Datum (neueste zuerst). Soll ein Artikel auf der Seite einer Zielgruppe
vorn stehen, trägt `ZIELGRUPPEN` in `src/lib/labels.ts` sein deutsches Slug als `zuerst` (heute: Einsteiger →
`feuerstahl-benutzen`); die englische Seite zeigt dann die Übersetzung mit diesem `original` zuerst. Alle anderen
Artikel behalten ihre Reihenfolge, Blogübersicht, Startseite und RSS bleiben unberührt (`zielgruppenArtikel()` in
`src/lib/blog.ts`). Auf den Zielgruppenseiten lassen die Artikelkarten den Tag der eigenen Zielgruppe der Seite weg (`ohne` in
`ArtikelListe` und `ZielgruppenTags`); Blogübersicht und Artikelseiten zeigen alle Tags.
Kurztexte der Zielgruppen ohne Abkürzungen mit Punkt (z. B. „z. B.“) schreiben, weil die Meta-Description nur ganze Sätze übernimmt und jeder Punkt als Satzende gilt.

## Produkt anlegen

Vorlage: `src/content/produkte/_vorlage.json` kopieren nach
`src/content/produkte/<hersteller>-<modell>.json`.

Pflichtfelder: `name`, `kategorie` (`feuerstahl`, `striker`, `set`),
`herstellerangaben` (Objekt, darf leer sein; Werte nur mit `quelle_url`). `hersteller` ist optional: Der Name
bleibt, wie die Quelle ihn schreibt, Marke und Modell werden nicht getrennt.
Optional: `preis_eur` (`wert`, `stand`), `linkshaender` und `kinderfreundlich`
(`ja`, `nein`, `eingeschraenkt`, `ungeprueft`; Standard `ungeprueft`); bei Sets dazu `harter_feuerstahl` (gleiche Stufen, siehe „Set-Finder“).

Eigene Messungen von Maßen ohne Zündtest stehen im optionalen Block `messungen`, **nie** in `eigenerTest`
(sonst zählt die Seite das Produkt als getestet). Die Felder je Kategorie, die berechneten Felder und die Verweise
der Sets auf Stab und Striker beschreibt `docs/spec-daten.md`; das Schema ist `src/content.config.ts`. Die JSON-Dateien
dieser Produkte (`stab-…`, `striker-…`, `set-…`) erzeugt `tools/messdaten-import.py` aus der Excel-Datei des Betreibers
(`python3 -I tools/messdaten-import.py <xlsx>`); danach sind sie die Quelle. Die Excel-Datei kommt nie ins Repo. Englische
Notizen (`notiz_en`) und `name_en` stehen im Skript.

Der Block `eigenerTest` (`getestet_am`, `tester`, `gemessen`, `bewertung`, optional
`notizen`) wird **nur von Menschen nach einem eigenen Test** eingetragen. Sobald ein
Produkt `eigenerTest` hat, erscheint es auf der Vergleichstest-Seite als getestet und
bekommt strukturierte Daten (Product/Review).

## Rechner-Parameter

Die Werte stehen in `src/data/rechner.json`. Jeder Parameter des Lebensdauer-Rechners hat einen
`status` (die Altersgruppen haben seit dem 18.12.2026 nur `laenge_status: regel`, siehe unten):

| Status     | Bedeutung                      | Anzeige                                                                                                                                                                                                                                                           |
| ---------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `annahme`  | Platzhalter, noch nicht belegt | „Annahme“, plus Hinweis „Vorläufige Werte“ über dem Lebensdauer-Rechner (sagt „Alle“ oder „Einige“); Ergebnis als „vorläufiger Richtwert“ bzw. „mit den vorläufigen Annahmen“, nie als Empfehlung (der Altersrechner hat seit dem 18.12.2026 keine Annahmen mehr) |
| `quelle`   | belegter Literaturwert         | „Quelle“ mit Link; `quelle` als URL oder `{ "titel", "url", "abgerufen" }`                                                                                                                                                                                        |
| `gemessen` | eigene Messung des Betreibers  | „Eigene Messung“                                                                                                                                                                                                                                                  |
| `regel`    | Regel des Betreibers           | „Meine Regel“ (nur als `laenge_status` einer Altersgruppe, siehe unten)                                                                                                                                                                                           |

Optionale Felder wie `begruendung`, `hinweis`, `quelle`/`quellen` und `handmasse`
werden angezeigt, wenn sie vorhanden sind. `gemessen` setzen nur Menschen nach einer
eigenen Messung. `stand` oben in der Datei bei jeder Änderung anpassen.

Altersrechner (`stablaenge_nach_alter`, Entscheidung des Betreibers vom 18.12.2026, „aktuelle Sichtweise“): Die Längen sind die
Mindest-Gesamtlänge des Stabs und eine Regel des Betreibers: 5 bis 8 Jahre mindestens 20 cm, 9 bis 11 Jahre 15 cm, 12 bis 14 Jahre
12 cm, 15 bis 17 Jahre 9,5 cm (ab diesem Alter darf es auch ein härterer Stab sein, ohne Markennamen), ab 18 Jahren 7,5 cm. Jede
Gruppe hat `laenge_status: regel`; `laenge_mm` hat nur `min` („ab 200 mm“, `spanneText`), der optionale `hinweis` einer Gruppe steht
in deren Ergebnis (Übersetzung in `hinweisEn()` in `src/lib/rechner-en.ts`; unbekannter Text bricht den Build ab). Der Durchmesser ist
kein Teil des Altersrechners mehr (laut Betreiber für die Bedienung nicht relevant), ebenso wenig der Aufsichtstext je Altersgruppe,
`aufsicht_status` und der `status` „annahme“ der Gruppen. Dadurch entfallen der Kasten „Vorläufige Werte“, der Kleintext
„Platzhalter. Wird ersetzt …“, die Ergebniszeile „Herkunft der Werte“ und die Tabellenspalten „Aufsicht“, „Durchmesser“ und „Herkunft“;
stattdessen steht im Ergebnis die Zeile „Stand: <Datum>“ (EN „As of <date>“; das Ergebnis selbst sagt „meine Regel“; Längen werden in cm angezeigt, die Daten bleiben in mm, `laengeCmText()`) (Datum aus `stablaenge_nach_alter.stand`, bei
jeder Änderung der Längen anpassen). Die Tabelle „Alle Altersgruppen“ hat die Spalten Alter und Mindestlänge; `status` und
`quelle` je Gruppe bleiben als Möglichkeit im Typ, die Seite zeigt sie nicht.

Zwei Altersbereiche aus einer Datei: `regler.kinder` (5 bis 17, Standard 10) gilt auf „Nach dem Feuerkurs“ (Eigenschaft `kinderSeite`
von `RechnerAlter` / `RechnerAlterEn`), `regler.erwachsene` (18 bis 80, Standard 30) auf `/rechner/` und `/en/calculators/`. Die
Seite zeigt nur die Gruppen, die den Reglerbereich berühren (`gruppenImBereich()`); die Tabelle „Alle Altersgruppen“ gibt es nur, wenn
das mehr als eine Gruppe ist (also nur auf „Nach dem Feuerkurs“). Die letzte Gruppe heißt „ab 18 Jahren“ (`altersgruppeText()`, die
höchste Altersangabe der Daten), die letzte Kindergruppe „15 bis 17 Jahre“. Auf `/rechner/` steht über dem Regler der Satz „Für Kinder und
Jugendliche von 5 bis 17 Jahren: Stablänge nach Alter auf der Seite Nach dem Feuerkurs.“ mit Link auf `/nach-dem-feuerkurs/#rechner-alter`
(die Zahlen kommen aus `regler.kinder`). Der Satz „Die Werte sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das
entscheidet die Aufsicht.“ steht in der Einleitung des Rechners nur auf „Nach dem Feuerkurs“.

Aufsicht (Entscheidung vom 18.12.2026, unverändert): Das Ergebnis des Altersrechners hat keine Zeile zur Aufsicht (auch nicht in der
Ansage für Bildschirmleser) und die Tabelle keine Spalte dazu. Der feste Aufsichtssatz („Ein Kind schlägt Funken nur, wenn ein
Erwachsener direkt daneben sitzt, nicht abgelenkt ist und sofort eingreifen kann.“) steht voll in den Sicherheitspunkten von „Nach dem
Feuerkurs“, auf der Startseite („Sicherheit zuerst“) und im Kinderartikel („Kurz gesagt“). Die Checkliste (auf „Nach dem Feuerkurs“ und
im Kinderartikel) hat nur die Kurzform „Ein Erwachsener sitzt direkt daneben und ist nicht abgelenkt.“; die Aufsicht steht auf „Nach dem
Feuerkurs“ damit bewusst zweimal sichtbar (Sicherheitspunkte und Checkliste; die Checkliste bleibt eine vollständige Liste zum Abhaken).

Die Kennzeichnung „Für Kinder geeignet“ an den gemessenen Sets ist davon getrennt und bleibt: Stab mit mindestens 20 cm Gesamtlänge,
ab 5 Jahren (`kinder_min_gesamtlaenge_cm` in `src/data/set-regeln.json`, `eignung_set()` in `tools/messdaten-import.py`). Der Satz „Für
ältere Kinder passen auch kürzere Stäbe, siehe Stablänge nach Alter.“ steht an der Stelle, die die Kennzeichnung erklärt, im Abschnitt
„Eignung für Kinder“ der Testmethode (`src/texte/testmethodik.md`, englisch `src/texte/en/testmethodik.md`), mit Link auf
`/nach-dem-feuerkurs/#rechner-alter`. Die Kinderartikel, die sonst auf die Regel verweisen, nennen die Längen der Altersgruppen und
verlinken auf „Nach dem Feuerkurs“. „Feuerstahl kaufen: Worauf du achten solltest“ und seine Übersetzung nennen die Längen der
Altersgruppen seit dem 22.12.2026 nicht mehr: Die Kauftabelle nennt nur die 7,5 cm für Erwachsene („meine Regel“), für Kinder verlinken
Tabelle und Sicherheitspunkte auf den Rechner auf „Nach dem Feuerkurs“. Die Mess-Einstufung der Sets für Kinder und Linkshänder kommt
nicht aus dieser Datei, sondern aus `tools/messdaten-import.py` (`eignung_set()`).

## Set-Finder

`/set-finder/` und `/en/set-finder/` (`src/pages/set-finder.astro`, `src/pages/en/set-finder.astro`; Komponenten
`Setfinder.astro` und `SetfinderErgebnis.astro`). Drei Dropdowns (Altersgruppe mit den Stufen 5 bis 8, 9 bis 11, 12 bis 14, 15 bis 17 und ab 18 Jahren, Standard ab 18; Hand; Anwendungszweck) zeigen das Set, das
nach den Regeln des Betreibers (freigegeben am 14.12.2026) am besten passt, bis zu zwei Alternativen, einen Regel-Satz und
einen Hinweis. Die Rechnung steht in `src/lib/setfinder.ts` (nutzt die Platz-Helfer aus `src/lib/messdaten.ts`), die Texte in
`src/lib/setfinder-texte.ts` (Deutsch und Englisch), das Skript in `src/lib/setfinder-client.ts`. Alles wird beim Build aus
den Produktdaten berechnet, nichts von Hand eingetragen; die Seite enthält das Ergebnis aller 40 Kombinationen (5 Altersstufen × 2 Hände × 4 Anwendungszwecke) als
`<template>`, das Skript blendet nur das gewählte ein. Ohne JavaScript steht statt des Ergebnisses ein Link auf die
Set-Karten des Vergleichstests (Linktext „Vergleichsübersicht“, seit 18.12.2026).

- **Regeln des Betreibers im Code:** Plätze immer unter allen gemessenen Sets, danach filtern (Altersstufe: Gesamtlänge des Stabs mindestens so lang wie die Mindestlänge der Stufe aus `src/data/rechner.json`, `altersgruppeDaten()` in `src/lib/setfinder.ts`, damit steht die Länge nur einmal in den Daten und der Build bricht ab, wenn die Altersgruppen dort nicht zu den fünf Stufen passen; Entscheidung des Betreibers vom 18.12.2026, heute 3, 5, 9, 12 und 12 Sets je Stufe ohne die übrigen Filter und ohne „Bushmen Hardy XL, ab Werk“;
  Linkshänder: `linkshaender: ja`; Gaskocher: `harter_feuerstahl: ja`); Reihenfolge je Zweck nach dem Durchschnitt der Plätze,
  alle Werte gleich gewichtet, fehlender Wert = letzter Platz; bei Gleichstand erst „Stab mit eigenem Griff“ (nur Handschuhe
  und Fluchtrucksack), dann die Gesamtplatzierung, dann der Name. „Bushmen Hardy XL, ab Werk“ wird nicht angeboten
  (`AUSGENOMMEN`), zählt aber für die Plätze. Die Vorteile sind die Werte des gewählten Zwecks auf Platz 1 bis 3, sonst der
  beste Platz; was die Filter garantieren, steht nur im Regel-Satz.
- **Härte ist eine Einschätzung, keine Messung:** `harter_feuerstahl: ja` (Einschätzung des Betreibers vom 14.12.2026) tragen
  nur das Wildo Fire-Flash Pro Large und das Light My Fire Army. Das Importskript schreibt es aus der Liste
  `HARTE_FEUERSTAEHLE` (wie `HERSTELLERANGABEN` und `eignung_set()`), sonst löschte der nächste Import es; das Schema steht in
  `src/content.config.ts`. Die Seite sagt „nach meiner Einschätzung“, nie „gemessen“. Dokumentiert auch in
  `../docs/spec-daten.md`.
- **Set ohne Schnur oder ohne Striker im Lieferumfang** (Entscheidung des Betreibers vom 14.12.2026): ein Set mit
  `schnurmessung: keine-schnur` oder `striker_nicht_im_lieferumfang: true` ist nie „Passt am besten“, es steht nur unter den
  Alternativen, an der Stelle, an die es nach der Reihenfolge gehört (heute das Silent Bushcraft XXXL: aus Platz 1 wird die
  erste Alternative; weiterhin höchstens zwei Alternativen). Erfüllen alle passenden Sets diese Bedingung (kommt mit den
  heutigen Daten nicht vor), steht das erste trotzdem als Ergebnis, mit seinem Hinweis.
- **Gaskocher beim Camping** (Entscheidung des Betreibers vom 14.12.2026): Die Boxen zeigen keine Plätze, sondern die eine
  Zeile „Harter Feuerstahl (meine Einschätzung)“ / „Hard ferro rod (my assessment)“. Der Regel-Satz nennt zusätzlich die
  Reihenfolge („Die Reihenfolge folgt der Gesamtplatzierung.“). Der allgemeine Rückfall „bester Platz, wenn kein Wert
  auf Platz 1 bis 3 liegt“ gilt für die anderen Zwecke weiter. Für 5 bis 14 Jahre kommt mit dem Gaskocher „Kein gemessenes Set erfüllt diese Kriterien“ heraus, weil die beiden harten Sets nur 11 und 9,5 cm lang sind (Betreiber am 18.12.2026: so lassen). Zu Funken steht auf der Seite nichts; der Betreiber prüft später,
  welches Set viele Funken macht.
- **Hinweis unter dem Ergebnis** (für alle Zwecke gleich): „Grundlage sind meine Messungen, meine Regeln und beim Gaskocher meine
  Einschätzung der Härte. Das Ergebnis ist berechnet und keine Bewertung der Qualität.“, danach am Ende „Datenstand <Datum>.“ /
  „Data as of <date>.“. Ein Satz zu den Zündtests steht nicht dabei (Entscheidung des Betreibers vom 17.12.2026: Auf der Website
  steht kein Satz, der den Stand der Zündtests meldet). Das Datum kommt aus
  den Daten (`nachweis()` in `src/lib/messdaten.ts`, wie bei der Nachweisleiste der Startseite), nicht von Hand.
- **Link je Set:** die Produktseite, wenn sie freigegeben ist (`freigegebeneProduktseitenAdressen()`, `noindex: false`), sonst die
  Karte des Sets im Vergleichstest (`vergleichstest/#<Produkt-id>`, jede Karte trägt diese id).

## Vergleichstest: Set-Karten

Der Abschnitt „Sets (13)“ des Vergleichstests (`src/components/Messdaten.astro`, Stil in `global.css` unter `.set-karte*`) ist
seit dem 18.12.2026 eine Liste von Karten statt einer Tabelle: eine Karte mit Rahmen je Set (`ul` > `li`, `id` der Karte =
Produkt-id des Sets). Überschriftenfolge `h3` „Sets“, `h4` Name des Sets (Link auf die Produktseite, wenn es sie gibt), `h5`
die Blöcke unter „Alle Maße“.

- **Reihenfolge:** nach der Gesamtplatzierung (`mittlerePlatz()` in `src/lib/messdaten.ts`), bei gleichem Platz nach
  Name. Der Satz unter „Sets (13)“ nennt die Sortierung und rechnet den Platz vor; der Rechensatz steht in `PLATZ_HINWEIS`
  (`src/lib/messdaten.ts`) und ist dieselbe Quelle wie der Hinweis unter „Plätze je Messwert“ auf der Produktseite. Er nennt die
  fünf Werte („Die Gesamtplatzierung ergibt sich aus dem Durchschnitt der Plätze bei fünf Werten: nutzbare Stablänge, Gesamtlänge des Stabs,
  freie Schnur, Durchmesser des Stabs und Griff des Strikers. …“, Wortlaut vom 18.12.2026; der Name „Gesamtplatzierung“, englisch „overall rank“, gilt überall, auch als Beschriftung auf der Karte und, mit „(berechnet)“, als letzte Zeile der Tabelle „Plätze je Messwert“ der Produktseite). Die Namen entsprechen den Zeilen
  „Plätze je Messwert“ der Produktseite („Nutzbare Stablänge“, „Stab gesamt“, „Freie Schnur (berechnet)“, „Durchmesser Stab“,
  „Griff Striker“) nur dem Sinn nach, nicht Wort für Wort; wer eine dieser Zeilen oder den Satz ändert, prüft, dass beide
  denselben Wert meinen.
- **Wortwahl „Übersicht“:** Die Liste der Set-Karten heißt „Übersicht“ („Produktübersicht“ in der Meta-Beschreibung,
  „Vergleichsübersicht“ im Set-Finder), nicht „Tabelle“. „Tabelle“ bleibt für die Produkttabelle (Spalten „Linkshänder“,
  „Kinderfreundlich“) und die Tabellen der Produktseite.
- **Sichtbar auf der Karte:** Gesamtplatzierung („2 von 13, berechnet“; das „berechnet“ in kleiner Schrift, auf dem Handy unter der
  Zahl), nutzbare Stablänge mit Anteil („58 % berechnet“; unsichtbar für Screenreader „58 % der Gesamtlänge, berechnet“) und Balken auf einer Zeile nebeneinander, scharfe Kanten des
  Strikers, die Marken „Für Kinder geeignet“ / „Für Linkshänder geeignet“ nur bei `ja`, als dunkelgrünes Band mit eingekerbtem Ende,
  goldenem Stern (Inline-SVG, `aria-hidden`, Farbe `--star-gold`) und weißer fetter Schrift in 1 rem (Variante C2, Entscheidung des
  Betreibers vom 18.12.2026). Die Marken stehen nebeneinander, wo Platz ist, sonst untereinander (auf dem Handy meist untereinander);
  der Text darf im Band umbrechen (`min-width: 0`), die Festlegung „nebeneinander“ vom selben Tag entfällt. Alles andere steht je Karte unter „Alle Maße“; im Block „Eignung“ steht bei `ja` nur die Regel dahinter, die
  Marke „Annahme“ der freien Schnurlänge im Block „Schnur“, „aus Foto“ nur als Zeile „Herkunft Durchmesser“.
- **Vorschaubild:** Es steht links neben dem Namen (80 px breit), nur wenn das Set in `src/lib/set-fotos.ts` einen Eintrag hat
  (heute nur das Beast 8). Weiteres Foto: Datei nach `src/assets/bilder/`, dort importieren, unter der Produkt-id des Sets
  eintragen (mit deutschem und englischem Alt-Text), in `../docs/bildnachweise.md` aufnehmen. Eine Produkt-id, die kein gemessenes Set ist, bricht den Build
  ab (`pruefeSetFotos()`, aufgerufen von `vergleichstest.astro` und `en/comparison.astro`).
- **Anker:** Die `id` des Sets, `#sets`, die leeren Anker der früheren Tabellen (`staebe`, `staebe-caption`, `striker`, `striker-caption`, `sets-caption`;
  englisch `rods`, `rods-caption`, `strikers`, `strikers-caption`, `sets-caption`) und die ids der Stäbe und Striker am jeweiligen „Heimat“-Set bleiben.

## Produktseiten (Collection `produkttexte`)

Eine Produktseite besteht aus dem Produkt-Set in `src/content/produkte/` (Messwerte, Einstufungen) und einem
Produkttext des Betreibers: `src/content/produkttexte/<id>.md` (Deutsch) und
`src/content/produkttexte-en/<id>.md` (Englisch, `original:` nennt den deutschen Text). Die Adresse steht im
Frontmatter; je Seite gibt es eine kleine Wrapper-Seite in `src/pages/` (Layout `Produktseite.astro`).
Messwerte, Einstufungen und Plätze kommen aus den Produktdaten; was der Hersteller behauptet, steht nur
unter „Herstellerangaben“ (`hersteller.angaben`, mit Quelle und Abrufdatum), bei Bedarf mit einer
`einordnung` (Text plus Link auf den erklärenden Artikelabschnitt). Texte des Betreibers sind mit
`# TEXT VOM BETREIBER (freigegeben am …)` markiert; Agenten ändern sie nicht ohne Freigabe.

**Regel für neue Produkttexte** (Entscheidung des Betreibers vom 18.12.2026; gilt für neue Texte, das Beast 8 bleibt wie
freigegeben):

- Keine Zahl im Text, die die Messtabelle der Seite zeigt (Längen, Durchmesser, Plätze); der Text verweist nicht auf Zahlen,
  die schon in den Produktdaten stehen.
- Der Name des Produkts kommt aus den Produktdaten (`name`), nicht aus einer eigenen Schreibweise im Text.
- „Ausführlich“ ist der ganze Text. Kurzfassungen (`vorteile`, `nachteile`, `einstieg`) fassen ihn zusammen und wiederholen
  keine Aussage wörtlich, die schon sichtbar auf der Seite steht.
- Doppelte Stellen (dieselbe Aussage an mehreren Orten der Seite) sucht ein Agent und legt sie dem Betreiber als Streichliste
  zur Freigabe vor; gestrichen wird erst danach.

**Freigabe:** Solange `noindex: true` im Frontmatter steht (Standardwert, wenn die Zeile fehlt), ist die Seite
nicht indexierbar, steht nicht in der Sitemap und hat weder `hreflang` noch Sprachumschalter. Freigeben heißt
`noindex: false` in **beiden** Dateien (Deutsch und Englisch) und den Test dazu anpassen, erst nach
ausdrücklicher Freigabe des Betreibers. Freigegebene Seiten (Beast 8, 2026-12-13) haben dann Canonical,
`hreflang` und Umschalter (über `Base.astro`), stehen in der Sitemap und in `llms.txt` (Abschnitt
„Produktseiten“, aus den Produkttexten ohne `noindex`).

## Werbung und Affiliate-Links

Zurzeit gibt es **keine Werbung und keine Affiliate-Links**. Das ändert sich nur nach
ausdrücklicher Entscheidung des Betreibers. Dann wird jede Werbung und jeder
Affiliate-Link klar als „Werbung“ / „Anzeige“ gekennzeichnet (§ 6 DDG), und die
Aussagen „Keine Werbung“ auf der Website (Fußzeile, Meta-Beschreibung der Startseite
DE/EN, Vergleichstest, Kontakt, llms.txt) werden angepasst. Agenten fügen von sich aus
nie Werbung, Affiliate-Links oder Sponsoring-Hinweise ein.
