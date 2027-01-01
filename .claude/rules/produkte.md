---
paths:
  - 'site/src/content/produkte/**'
  - 'site/src/content/produkttexte*/**'
  - 'site/src/content.config.ts'
  - 'site/src/layouts/Produktseite.astro'
  - 'site/src/lib/produktseiten.ts'
  - 'site/src/pages/**/{vergleichstest,comparison}/**'
  - 'tools/messdaten-import.py'
---

# Produkte und Produktseiten

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

## Produkt anlegen

Vorlage: `src/content/produkte/_vorlage.json` kopieren nach
`src/content/produkte/<hersteller>-<modell>.json`.

Pflichtfelder: `name`, `kategorie` (`feuerstahl`, `striker`, `set`),
`herstellerangaben` (Objekt, darf leer sein; Werte nur mit `quelle_url`). `hersteller` ist optional: Der Name
bleibt, wie die Quelle ihn schreibt, Marke und Modell werden nicht getrennt.
Optional: `preis_eur` (`wert`, `stand`), `linkshaender` und `kinderfreundlich`
(`ja`, `nein`, `eingeschraenkt`, `ungeprueft`; Standard `ungeprueft`); bei Sets dazu `harter_feuerstahl` (gleiche Stufen, siehe `set-finder.md`).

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

## Produktseiten (Collection `produkttexte`)

Eine Produktseite besteht aus dem Produkt-Set in `src/content/produkte/` (Messwerte, Einstufungen) und einem
Produkttext des Betreibers: `src/content/produkttexte/<id>.md` (Deutsch) und
`src/content/produkttexte-en/<id>.md` (Englisch, `original:` nennt den deutschen Text). Die Adresse steht im
Frontmatter; je Seite gibt es eine kleine Wrapper-Seite in `src/pages/` (Layout `Produktseite.astro`).
Messwerte, Einstufungen und Plätze kommen aus den Produktdaten; was der Hersteller behauptet, steht nur
unter „Herstellerangaben“ (`hersteller.angaben`, mit Quelle und Abrufdatum), bei Bedarf mit einer
`einordnung` (Text plus Link auf den erklärenden Artikelabschnitt). Texte des Betreibers sind mit
`# TEXT VOM BETREIBER (freigegeben am …)` markiert; Agenten ändern sie nicht ohne Freigabe.

**Eigenes Urteil** (Entscheidung des Betreibers vom 30.12.2026): Der Kasten unter dem Seitenkopf heißt „Mein persönliches
Urteil: Platz x von y gemessenen Sets“ (englisch „My personal verdict: …“). Darunter steht der Link zu den
berechneten Plätzen je Messwert. Einen Satz zum besseren Set gibt es erst, wenn der Betreiber den Grund dafür liefert. Beast 8: Platz 2.

**Beschreibung und Einleitung** (Entscheidung vom 01.01.2027): `description` steht in Trefferliste und beim Teilen
(meta description, `og:description`, JSON-LD) und in `llms.txt`. Der Satz unter der H1 ist `einleitung`, ohne dieses
Feld `description`.
Beim Beast 8 wiederholt die `description` die H1, deshalb steht dort sichtbar die `einleitung`.

**Eindruck statt Messung** (Entscheidung vom 01.01.2027): Beim Beast 8 stehen Handschuhe und Funkenregen als eigener Eindruck
(„Nach meinem Eindruck …“, „… mich positiv überrascht hat“), nicht als Testergebnis. Die zu kurze Werksschnur steht unter den
Schwächen (Zahlen: `vergleichstest.md`, „Keine ‚Mindestschnur‘“).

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
