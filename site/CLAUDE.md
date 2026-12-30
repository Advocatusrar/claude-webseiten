# Regeln für Agenten, die die Website pflegen

Diese Regeln gelten für alles in `site/`. Die Website ist eine unabhängige
Informationsquelle und ein Vergleichstest zu Feuerstahl (Ferrocerium-Stab), Striker
(Schaber) und der Verbindung zwischen beiden (Shockcord, Schnur). Keine Werbung, keine
Affiliate-Links, kein Tracking. Sie ist zweisprachig: Deutsch unter `/` („Funken & Stahl“),
britisches Englisch unter `/en/` („Sparks & Steel“). Branch, Pull Request und Pipeline: siehe
`../CLAUDE.md`.

## Regeln je Bereich

Diese Regeldateien in `../.claude/rules/` lädt Claude Code, sobald eine passende Datei gelesen oder
geschrieben wird. Agenten lesen die passende Datei **vor** der ersten Änderung selbst, falls sie
nicht schon geladen ist (etwa bei Änderungen per Shell-Befehl oder bei neuen Dateien).

| Bereich                                                                       | Datei               |
| ----------------------------------------------------------------------------- | ------------------- |
| Artikel anlegen, Frontmatter, Quellenlisten, Datumsanzeige, Zielgruppen       | `artikel.md`        |
| Englische Fassung, Englischen Artikel anlegen, Seitenpaare, Menü und Fußzeile | `englisch.md`       |
| Produkt anlegen, Produktseiten, Messdaten-Import                              | `produkte.md`       |
| Rechner, Rechner-Parameter, Stablänge nach Alter, Aufsichtssatz               | `rechner.md`        |
| Set-Finder                                                                    | `set-finder.md`     |
| Vergleichstest: Set-Karten, Testmethode                                       | `vergleichstest.md` |
| Startseite: Aufbau des Kopfs, „Was suchst du?“, Sätze des Betreibers          | `startseite.md`     |

## Wahrheit vor Vollständigkeit

- **Messwerte und Testergebnisse kommen nur von Menschen.** Der Betreiber testet
  selbst. Agenten erfinden niemals Messwerte, Testergebnisse, Erfahrungsberichte,
  Bewertungen oder Zitate. Fehlt ein Wert, bleibt das Feld leer oder steht als
  „Noch nicht getestet“ da.
- **Kein Satz, der den Stand der Zündtests meldet**, auf der ganzen Website (Entscheidung des
  Betreibers vom 17.12.2026).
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
  Datendateien (etwa `src/data/*.ts`) tragen die Markierung als Kommentar
  `// TEXT VOM BETREIBER (freigegeben am …)`; spätere Freigaben ergänzen das Datum
  (etwa „Ergänzungen freigegeben am …“ oder „Absatz 1 geändert am …“). Allgemeine Aussagen des Betreibers über Handel oder
  Produkte ohne Quelle stehen als Erfahrung („Nach meiner Erfahrung …“).

## Stil

- **Technik beim Funkenschlagen** (Entscheidung des Betreibers vom 23.12.2026, für alle Texte in beiden Sprachen):
  Kinder bis Anfänger halten den Striker ruhig und ziehen den Stab zurück, eher schnell als langsam. Der Stab hängt
  dabei in der Luft, die Funken fliegen möglichst zielgerichtet ins Zundernest. Geübte schieben den Striker am Stab
  entlang, vom Körper weg. Den Linkshänder-Artikel schreibt der Betreiber neu.
  Kein Text spricht vom Wegschieben des Zunders mit dem Striker (Entscheidung vom 28.12.2026).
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
- **Zahl und Einheit bleiben in einer Zeile** (Entscheidung des Betreibers vom 22.12.2026). Beim
  Ausgeben setzt `src/lib/einheiten.ts` ein geschütztes Leerzeichen; in Texten und Daten steht ein
  normales Leerzeichen. Markdown, das durch `Ueberschriften.astro` läuft, ist damit abgedeckt. Wer
  Frontmatter-, Daten- oder Skripttext neu sichtbar ausgibt, ruft `einheitenSchuetzen` auf (in `.astro`-Seiten
  mit festem Text `&nbsp;`), eine neue Einheit kommt in die Liste dort. `title`, Meta-Description, JSON-LD,
  Attribute, Markdown-Fassungen und `llms.txt` bleiben unverändert.
- **Keine externen Ressourcen einbinden**: keine Web-Fonts, keine CDNs, keine
  Skripte, Stylesheets, Bilder, iframes oder Videos von fremden Servern. Bilder
  liegen im Repository. Externe Links (`<a href>`) zu Quellen sind erlaubt.
- **Fotos** liegen in `src/assets/bilder/` (vorher zugeschnitten, verkleinert, ohne
  Metadaten) und werden über `astro:assets` als AVIF und WebP gebaut (`Foto.astro`). Alt-Text
  beschreibt nur, was zu sehen ist. Jedes Foto steht mit Quelle und Einbauort in
  `../docs/bildnachweise.md`. Diagramme dürfen dort als SVG liegen, werden als SVG ausgeliefert,
  haben einen Alt-Text und bekommen im Artikel dieselbe Tabelle als Text. Ausnahme: nur das Namensdiagramm
  `feuerstahl-namen.svg` (und `feuerstahl-namen-en.svg`) hat keine Tabelle, weil sein Alt-Text alle sechs Namen
  mit Einordnung nennt (Entscheidung des Betreibers vom 30.12.2026). Diagramme mit Werten behalten ihre Tabelle. Das Logo liegt als
  `src/assets/logo-hell.svg` und `src/assets/logo-dunkel.svg` vor (`Marke.astro`), Favicons und Vorschaubild in `public/`.
- **Bergzeichnung** (Entscheidung des Betreibers vom 23.12.2026): `zeichnung-berge.jpg` steht auf jeder
  Seite genau einmal, deutsch und englisch. Oben auf „Über mich“, Kontakt (nach der E-Mail-Adresse) und der
  Zielgruppenseite Outdoor (`<BergZeichnung oben />`, die Seite übergibt `zeichnungOben` an `Base.astro`), auf allen
  anderen Seiten am Seitenende über der Fußzeile (kommt von selbst aus `Base.astro`, schmückend mit leerem
  Alt-Text, nicht im Druck). Am Desktop ist es so breit wie der Seitenrahmen. Die Höhengrenze des
  Set-Finders gilt ohne dieses Bild.
- Keine Tracker, keine Cookies, keine Analyse-Dienste, kein Kontaktformular.
- Neue Pakete nur nach Rücksprache mit dem Betreiber.
- **Lizenzen von Paketen:** Direkte Abhängigkeiten nur MIT, ISC, BSD-2-Clause, BSD-3-Clause oder
  Apache-2.0 (Ausnahme: `axe-core` und `@axe-core/playwright`, MPL-2.0). Bei jedem neuen oder
  aktualisierten Paket die Lizenzen prüfen, auch die indirekten und die in `tools/lighthouse/`.
  Rücksprache, wenn eine Lizenz dazukommt, die in `../docs/pakete.md` nicht für diesen Bereich steht
  (`site/` und `tools/lighthouse/` haben getrennte Listen), oder Code eines
  Pakets in die ausgelieferte Seite gelangt.
- **Overrides für `css-what`** (8.1.0) und **`css-select`** (7.0.0, zieht das reparierte `domutils`) in
  `package.json` wegen Sicherheitslücken in den älteren Fassungen: nicht entfernen und
  `experimental.svgOptimizer` nicht einschalten, ohne `../docs/pakete.md` zu lesen.

## Prüfen

- `npm test` baut die Seite und prüft Links und Anker (auch in `llms.txt` und den `.md`-Fassungen),
  externe Ressourcen und Tracking, H1, `lang`, Meta-Description, JSON-LD, Sitemaps, Entwürfe in
  `dist/`, Veröffentlichungsdaten in der Zukunft und Platzhalter.
- Für jedes Release-Image gilt `CHECK_LIVE=1`: Platzhalter wie `[Vorname Nachname]` oder
  `example.org` sind dann Fehler und verhindern die Veröffentlichung.

## Werbung und Affiliate-Links

Zurzeit gibt es **keine Werbung und keine Affiliate-Links**. Das ändert sich nur nach
ausdrücklicher Entscheidung des Betreibers. Dann wird jede Werbung und jeder
Affiliate-Link klar als „Werbung“ / „Anzeige“ gekennzeichnet (§ 6 DDG), und die
Aussagen „Keine Werbung“ auf der Website (Fußzeile, Meta-Beschreibung der Startseite
DE/EN, Vergleichstest, Über mich, Kontakt (nur Meta-Beschreibung), llms.txt) werden
angepasst. Agenten fügen von sich aus nie Werbung, Affiliate-Links oder
Sponsoring-Hinweise ein.
