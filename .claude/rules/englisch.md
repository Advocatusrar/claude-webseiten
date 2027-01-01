---
paths:
  - 'site/src/**/en/**'
  - 'site/src/content/*-en/**'
  - 'site/src/components/*En.astro'
  - 'site/src/components/UnnuetzesWissen.astro'
  - 'site/src/data/unnuetzes-wissen.ts'
  - 'site/src/components/{SiteHeader,SiteFooter,Sprachwahl,Verweis,Ueberschriften,Uebersetzungshinweis}.astro'
  - 'site/src/layouts/Base.astro'
  - 'site/src/lib/{sprache,ui,url,labels,artikelpaare}.ts'
  - 'site/src/lib/*-en.ts'
  - 'site/src/texte/{impressum,datenschutz}.md'
  - 'docs/{glossar,spec-englisch}.md'
  - 'site/src/pages/{impressum,datenschutz}.astro'
---

# Englische Fassung

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

Grundlage: `docs/spec-englisch.md` (freigegeben) und die Begriffsliste `docs/glossar.md`.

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
  nur für Umschalter, Rechtshinweis, Zitate (auch zitierte Handelsbezeichnungen als `<q lang="de">`), Titel deutscher
  Quellen in der Quellenliste (Feld `sprache`) und deutsche Produkttitel der Beispiele auf „Useless knowledge“
  (`<cite lang="de">`).
- **Prüfung durch einen zweiten Agenten**, der den Text nicht geschrieben hat: gegen das
  deutsche Original auf Vollständigkeit, keine neuen Aussagen, Begriffsliste und britische
  Schreibweise. Eine englische Seite geht erst online, wenn sie übersetzt und geprüft ist.
- **Seitenpaare zentral:** Welche deutsche Seite zu welcher englischen gehört, steht für die
  benannten Seiten (Start, Vergleichstest, Testmethode, Rechner, Set-Finder, Blog-Übersicht, Über mich, Nach dem Feuerkurs, Unnützes Wissen, Kontakt, Impressum,
  Datenschutz, `llms.txt`) in `SEITEN` in `src/lib/sprache.ts` (englische Pfade in `pfadeEn`, `src/lib/url.ts`).
  Erst mit dem Eintrag dort bekommt eine Seite Sprachumschalter und `hreflang`, und Links auf sie
  werden auf englischen Seiten zu echten Links. Vorher erscheinen sie als Text mit „(coming soon)“
  (`Verweis.astro`, in Markdown automatisch über `Ueberschriften.astro`).
  **Hauptmenü und Fußzeile:** Das Hauptmenü (`SiteHeader.astro`, Liste `namen`) führt Start, Vergleichstest, Set-Finder,
  Rechner, Blog, Unnützes Wissen und Über mich. Im englischen Menü und in der Brotkrume heißt „Unnützes
  Wissen“ „Trivia“ (Entscheidung vom 28.12.2026); H1, Adresse `/en/useless-knowledge/` und Verweise auf die
  Seite im Text bleiben bei „Useless knowledge“. Seit 01.01.2027 lautet der Seitentitel (`title`, `og:title`) „Unnützes
  Wissen zu Feuerstahl und Striker“ / „Useless knowledge: ferro rods and strikers“, die H1 bleibt „Unnützes Wissen für
  Nerds“ / „Useless knowledge for nerds“. „Kontakt“ steht nicht im Menü, sondern in der Fußzeile (Entscheidung
  des Betreibers vom 14.12.2026; `SiteFooter.astro`: Rechner, So teste ich, Über mich, Kontakt, Impressum, Datenschutz), in beiden
  Sprachen. „So teste ich“ trägt auf der Testmethode-Seite selbst `aria-current="page"`. Die Kontaktseite behält Adresse, Sprachpaar und ihren Platz in
  Sitemap und `llms.txt`. Ein neuer Menüpunkt kommt in dieselbe Liste und braucht Platz in einer Zeile (siehe die Tests des Kopfes).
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
- **Nur deutsche Seite:** Eintrag in `SEITEN` nur mit `de` (so zurzeit nur `llms: { de: 'llms.txt' }`):
  kein englischer Menüpunkt, kein `hreflang` und kein Umschalter auf Englisch. Steht eine solche Seite im Hauptmenü,
  den Eintrag in `HAUPTNAVIGATION` (`tests/e2e/hauptnavigation.ts`) ebenfalls nur mit `de` anlegen.
- **Kein Umschalter und kein `hreflang` auf `noindex`-Seiten.** Ist eine Seite eines Paares
  `noindex`, setzt auch ihr Gegenstück keinen `hreflang` und keinen Umschalter auf sie: die Seite
  übergibt dann `gegenstueckNoindex` an `Base.astro` (das Paar ist auf beiden Seiten unverlinkt).
  **Ausnahme für den Umschalter** (Entscheidung vom 01.01.2027): Zielgruppenseiten mit Artikeln, die nur aus der
  Suche genommen sind (ohne `inSuche` in `ZIELGRUPPEN`, `src/lib/labels.ts`), sind in beiden Sprachen `noindex` und
  behalten den Sprachumschalter in beiden Richtungen (`sprachwahlTrotzNoindex` in `Base.astro`). `hreflang` und
  `og:locale:alternate` entfallen auf beiden Seiten. Andere `noindex`-Seiten haben weiter keinen Umschalter.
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
3. Frontmatter vom Original übernehmen und übersetzen: `title`, `description`, `faq`, `titelbild.alt`, `vorschaubild.alt`. `pubDate` ist das
   Veröffentlichungsdatum der englischen Fassung (nicht das des Originals, nicht nach heute). Unverändert
   bleiben `stand` und `updatedDate` (aus dem Original), `autor`, `testbasiert`, `messungen`, `themen` und `zielgruppen`
   (die deutschen IDs; die englischen Namen kommen aus `src/lib/labels.ts`), `quellen` (URL und Abrufdatum wie im Original), `titelbild.bild` und `vorschaubild.bild`.
   **Quellentitel bleiben, wie das Original sie schreibt** (auch ein deutscher Titel wird nicht übersetzt). Die
   Klammerzusätze der Website an Quellentiteln („(Herstellerseite)“, „(Spiegelkopie)“, „(Synonymgruppe mit …)“) sind
   keine Titel, sondern eigene Hinweise der Website: Sie werden übersetzt, nach `docs/glossar.md`
   („Klammerzusätze an Quellentiteln“). Hat die Quelle `sprache`, kommt der übersetzte Hinweis ohne Klammern in das
   Feld `hinweis` und `titel` enthält nur den echten Titel. Sonst bleibt der übersetzte Zusatz in Klammern im `titel`.
   Ist der Titel einer Quelle deutsch, bekommt sie das Feld `sprache: de` (Schema: `z.enum(['de', 'en'])`, optional,
   nur setzen, wenn die Sprache des Titels von der des Artikels abweicht). Die Artikelseite setzt den Titel dann als
   `<cite lang="de">` in der Quellenliste (auf deutschen Seiten entsprechend `sprache: en` als `<cite lang="en">`) und
   den `hinweis` in der Sprache der Seite in Klammern dahinter, außerhalb von `<cite>`: `<cite lang="de">Titel</cite> (Hinweis)`.
   Die Markdown-Fassung kennt keine Sprachauszeichnung und zeigt `[Titel (Hinweis)](URL)`.
   Erscheint die englische Fassung erst am Datum von `updatedDate ?? stand` oder danach, zeigt ihre
   Datumszeile kein „Updated: …“, nur „Published: …“ und den Autor (siehe „Datumsanzeige“ unter „Artikel anlegen“,
   `artikel.md`).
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
