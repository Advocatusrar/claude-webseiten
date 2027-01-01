# Website: Feuerstahl, Striker und Verbindung

Unabhängige Informationsquelle und Vergleichstest zu Feuerstahl (Ferrocerium-Stab),
Striker (Schaber) und der Verbindung zwischen beiden (Shockcord, Schnur). Der Betreiber
testet selbst. Keine Werbung, keine Affiliate-Links, kein Tracking, keine Cookies.
Zweisprachig: Deutsch unter `/` („Funken & Stahl“), britisches Englisch unter `/en/`
(„Sparks & Steel“), nach [`../docs/spec-englisch.md`](../docs/spec-englisch.md) und der
Begriffsliste [`../docs/glossar.md`](../docs/glossar.md).

Gebaut mit [Astro](https://astro.build/) als statische Seite, ausgeliefert als
Docker-Image (nginx) hinter Traefik auf einem eigenen Server. Pipeline und Server:
[`../docs/ci-cd.md`](../docs/ci-cd.md), [`../docs/server.md`](../docs/server.md).

Regeln für KI-Agenten, die die Seite pflegen: [`CLAUDE.md`](CLAUDE.md).

## Lokale Entwicklung

Voraussetzung: Node.js 26 oder neuer (siehe `engines` in `package.json` und `.nvmrc`).

```sh
cd site
npm install        # einmalig (in CI: npm ci), richtet auch die Git-Hooks ein
npm run dev        # Entwicklungsserver, http://localhost:4321/ (zeigt auch Entwürfe)
npm test           # Unit-Tests, Build, Seitenprüfung, HTML-Validierung
npm run test:e2e   # alle Browsertests mit Barrierefreiheitsprüfung (einmalig: npx playwright install chromium)
npx playwright test tests/e2e/seiten.spec.ts   # nur einzelne Specs, lokal der Normalfall
npm run verify     # alle Prüfungen lokal, Browsertests gegen astro preview statt gegen das Image
npm run preview    # gebaute Seite lokal ansehen
```

`npm test` führt die Unit-Tests aus (`tests/unit/`, u. a. alle Rechnerformeln), baut die Seite, validiert das HTML und prüft mit `scripts/check-site.mjs`: interne Links und Anker (auch in `llms.txt` und den
Markdown-Fassungen `/blog/<slug>.md`), keine eingebundenen externen Ressourcen und
kein Tracking (auch in CSS, SVG und `<style>`), genau eine H1, `lang="de-DE"` (unter `/en/`:
`lang="en-GB"`) und eine Meta-Description pro Seite, gültiges JSON-LD, die Sitemaps (nur indexierbare
HTML-Seiten), dass kein Entwurf (`draft: true`) in `dist/` auftaucht, dass jede Bild-Datei in
`dist/_astro/` von einer ausgelieferten Datei verlinkt wird (so bleiben Bilder von Entwürfen
nicht unverlinkt abrufbar), Platzhalter wie `[Vorname Nachname]`, `example.org`, `mailto:[` oder einen redaktionellen Linkplatzhalter in runden Klammern
(`(Verlinkung)`, `(Link)`, `(Link folgt)`, `(Link einfügen)`, `(Verweis)`; Groß- und Kleinschreibung spielt keine Rolle; die sichtbaren Marker „(Artikel folgt)“ und
„(coming soon)“ sind erlaubt) und dass kein Artikel ein Veröffentlichungsdatum in der Zukunft hat (`datePublished`
und `dateModified` im JSON-LD, Stichtag ist heute in `Europe/Berlin`, überschreibbar mit `CHECK_HEUTE=JJJJ-MM-TT`;
immer ein Fehler). Platzhalter sind lokal und
in Pull Requests nur ein Hinweis; mit `CHECK_LIVE=1` sind sie ein Fehler
(`CHECK_LIVE=1 npm test`).

Entwürfe (`draft: true`) zeigt nur `npm run dev`, mit dem Hinweis „Entwurf“ und
`noindex`. Im Build, in Listen, Sitemap, `llms.txt` und den Markdown-Fassungen
fehlen sie. Links aus anderen Artikeln auf einen Entwurf oder einen noch nicht
geschriebenen Artikel erscheinen als Text mit „(Artikel folgt)“ und werden zum Link,
sobald der Artikel veröffentlicht ist (`src/lib/verweise.ts`).

## Struktur

| Pfad                              | Inhalt                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `astro.config.mjs`                | Astro-Konfiguration, Sitemap; Adresse aus `adresse.mjs` (`SITE_URL`, `BASE_PATH`)                                                                                                                                                                                                                                                                                                                                           |
| `vite-bilder.mjs`                 | Vite-Plugin: Bilder, die kein veröffentlichter Artikel nutzt (nur Entwürfe), kommen nicht in den Build                                                                                                                                                                                                                                                                                                                      |
| `entwurf.mjs`                     | Entscheidet, ob ein Artikel ein Entwurf ist: liest das Frontmatter mit dem Parser von Astro, genauso wie die Collection                                                                                                                                                                                                                                                                                                     |
| `src/site.ts`                     | Seitenname und Claim je Sprache (`SITE`, `SITE_EN`), Betreiberdaten                                                                                                                                                                                                                                                                                                                                                         |
| `src/content.config.ts`           | Schema für deutsche Artikel (`blog`), englische Artikel (`blog-en`) und Produkte (`produkte`)                                                                                                                                                                                                                                                                                                                               |
| `src/content/blog/`               | Deutsche Artikel als Markdown, Vorlage `_vorlage.md`; englische Artikel (Übersetzungen) in `src/content/blog-en/`                                                                                                                                                                                                                                                                                                           |
| `src/content/produkte/`           | Produkte als JSON, Vorlage `_vorlage.json`                                                                                                                                                                                                                                                                                                                                                                                  |
| `src/data/rechner.json`           | Parameter der beiden Rechner mit Status                                                                                                                                                                                                                                                                                                                                                                                     |
| `src/texte/`                      | Impressum, Datenschutz, Testmethodik (Markdown); englische Fassungen in `src/texte/en/`                                                                                                                                                                                                                                                                                                                                     |
| `src/pages/`                      | Seiten: Startseite, Vergleichstest, Rechner, Testmethode, Blog, Kontakt, Impressum, Datenschutz, 404, `llms.txt`, Markdown-Fassungen der Artikel; englische Seiten in `src/pages/en/`                                                                                                                                                                                                                                       |
| `src/components/`                 | Kopf, Fuß, Sprachumschalter, Artikelliste, Rechner                                                                                                                                                                                                                                                                                                                                                                          |
| `src/lib/`                        | Hilfsfunktionen: `url.ts` (Basis-Pfad), `rechner.ts` (Rechenlogik für Server und Browser), `rechner-staebe.ts` (gemessene Stäbe im Rechner), `regler.ts` (Eingabefelder der Rechner), `verweise.ts` (Links auf unveröffentlichte Artikel und noch nicht übersetzte Seiten), `sprache.ts` (Sprachen und Seitenpaare), `ui.ts` (Oberflächentexte je Sprache), `blog.ts`, `labels.ts`, `format.ts`, `jsonld.ts`, `markdown.ts` |
| `src/styles/global.css`           | Farben, Typografie, Hell/Dunkel                                                                                                                                                                                                                                                                                                                                                                                             |
| `public/`                         | `favicon.ico`, `icon-192.png`, `apple-touch-icon.png` (Favicons), `og-bild.png` (Vorschaubild 1200 × 630 mit Logo für geteilte Links), `og-start.jpg` und `og-start-en.jpg` (Vorschaubilder der Startseiten), `logo.png` (Logo für strukturierte Daten)                                                                                                                                                                     |
| `src/assets/`                     | Logo für den Seitenkopf (`logo-hell.svg`, `logo-dunkel.svg`) und Fotos (`bilder/`, Nachweise in `docs/bildnachweise.md`), Fotos gebaut als AVIF und WebP; Diagramme liegen dort als SVG und werden als SVG ausgeliefert; das Logo bleibt SVG                                                                                                                                                                                |
| `scripts/check-site.mjs`          | Prüfskript ohne Abhängigkeiten                                                                                                                                                                                                                                                                                                                                                                                              |
| `tests/`, `Dockerfile`, `docker/` | Unit- und Browsertests; Produktions-Image (nginx-Konfiguration in `docker/nginx.conf`)                                                                                                                                                                                                                                                                                                                                      |

## Zweisprachigkeit

Deutsch liegt unter `/`, Englisch unter `/en/`. Die Seitenpaare der benannten Seiten stehen zentral in `SEITEN`
(`src/lib/sprache.ts`), die der Artikel und Zielgruppenseiten leitet `src/lib/artikelpaare.ts` aus den Content
Collections ab. Daraus folgen `lang`, Seitenname, `og:locale`, die `hreflang`-Links
(de, en, x-default auf Deutsch) und der Sprachumschalter (DE | EN, nur auf Seiten mit
Gegenstück, normale Links ohne Skript und Cookies). Auf englischen Seiten erscheinen Links auf
noch nicht übersetzte Seiten als Text mit „(coming soon)“. Regeln für Übersetzungen:
[`.claude/rules/englisch.md`](../.claude/rules/englisch.md).

## Artikel anlegen

1. `src/content/blog/_vorlage.md` kopieren nach `src/content/blog/<slug>.md`.
2. Frontmatter ausfüllen (Pflichtfelder: `title`, `description`, `pubDate`,
   `stand`, `themen`, `zielgruppen`, `quellen`), Text schreiben.
3. `draft: false` setzen und im selben Zug `pubDate` auf das Veröffentlichungsdatum (und `stand` auf das Datum der letzten Faktenprüfung) setzen, `npm test` ausführen, Pull Request öffnen.

Der Artikel erscheint unter `/blog/<slug>/`, im Blog, auf den passenden
Zielgruppen-Seiten, auf der Startseite (solange er zu den neuesten zählt, mit seinen Themen), in der Sitemap, in
`llms.txt` und als Markdown unter `/blog/<slug>.md`.

## Produkt anlegen

1. `src/content/produkte/_vorlage.json` kopieren nach
   `src/content/produkte/<hersteller>-<modell>.json`.
2. Name, Hersteller, Kategorie und Herstellerangaben (mit Quelle) eintragen.
3. Den Block `eigenerTest` erst nach einem eigenen Test ausfüllen, sonst löschen.

Freitext in `herstellerangaben.material` braucht die englische Übersetzung in
`material_en`; für `eigenerTest.notizen` gilt entsprechend `notizen_en`. Die englische
Vergleichsseite bricht den Build ab, wenn eine dieser Übersetzungen fehlt. Messwerte,
Namen und Quellen bleiben in beiden Sprachfassungen identisch.

Die englischen Rechner übersetzen die derzeitigen Freitexte aus `src/data/rechner.json`
in `src/lib/rechner-en.ts` und den englischen Rechnerkomponenten. Wenn Hinweise oder
Aufsichtstexte geändert oder Begründungen und Handmaße hinzugefügt werden, müssen die
englischen Fassungen ebenfalls ergänzt werden. Der Build weist unbekannte Texte zurück,
damit keine veralteten oder deutschen Hinweise auf der englischen Seite erscheinen.

## Deploy

Siehe [`../docs/ci-cd.md`](../docs/ci-cd.md). Kurz: Jeder Pull Request durchläuft
Qualitätsprüfung, Image-Build, Browsertests gegen das Image und Sicherheitsscan. Nach
dem Merge in `main` wird genau dieses Image veröffentlicht, sobald die
Repository-Variable `PUBLISH_ENABLED` auf `true` steht (nur veröffentlichen, kein
Deploy), und zusätzlich auf den Server deployt, sobald `DEPLOY_ENABLED` auf `true`
steht (das schließt das Veröffentlichen ein). Dann gilt `CHECK_LIVE=1`: Solange
Platzhalter (Impressum, Datenschutz, `src/site.ts`, `example.org`) übrig sind, bricht
der Build ab und nichts geht online.

Die Adresse der Seite kommt aus `SITE_URL` (Repository-Variable, im Image als
Build-Argument) und muss gesetzt sein, sobald eine der beiden Variablen `true` ist.
`BASE_PATH` braucht es nur, wenn die Seite nicht an der Wurzel der
Domain liegt. `robots.txt` und `llms.txt` werden mit dieser Adresse erzeugt.

`robots.txt` sperrt die Crawler, die Inhalte zum Training von KI-Modellen sammeln
(Liste `AI_TRAINING_CRAWLERS` in `src/pages/robots.txt.ts`). Suchmaschinen und KI-Suchen
bleiben erlaubt. Die Datei ist freiwillig und wirkt nur auf künftiges Sammeln. Begründung
und Stand: [`../docs/zieldefinition.md`](../docs/zieldefinition.md).

## Offene Platzhalter

- `src/site.ts`: Seitenname „Funken & Stahl“ ist festgelegt; Betreiber-Name,
  Anschrift und E-Mail stehen noch in `[eckigen Klammern]`. Die Kontaktseite zeigt
  den E-Mail-Knopf erst, wenn dort eine echte Adresse steht.
- Der Claim in `src/site.ts` entspricht der Hauptüberschrift „Feuerstahl vergleichen,
  auswählen, verbessern“. „getestet“ erst wieder aufnehmen, wenn Produkte mit eigenem
  Test veröffentlicht sind.
- `src/texte/impressum.md`, `datenschutz.md`, `testmethodik.md`: Inhalte werden
  separat erstellt; Impressum und Datenschutz müssen vor dem Livegang vollständig
  sein.
- `src/data/rechner.json`: Parameter mit `status: "annahme"` durch Quellen oder
  eigene Messungen ersetzen.
- `src/content/produkte/`: noch keine Produkte und keine eigenen Testergebnisse.
  Bis zum ersten Produkt meldet jeder Build `[WARN] [glob-loader] No files found
matching "**/[^_]*.json" in directory "src/content/produkte"`. Diese Warnung ist
  erwartet und verschwindet mit dem ersten Produkt. Keine Scheindatei anlegen.
- Zielgruppen ohne veröffentlichten Artikel bekommen
  `noindex` und fehlen in Sitemap und `llms.txt`, bis es einen Artikel gibt. Zielgruppen ohne `inSuche`
  (`src/lib/labels.ts`) sind auch mit Artikeln `noindex` und fehlen ebenso in beiden.
- Domain: `SITE_URL` ist noch nicht gesetzt, gebaut wird mit `https://www.example.org`.
