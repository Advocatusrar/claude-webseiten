---
paths:
  - 'site/src/content/blog/**'
  - 'site/src/content/blog-en/**'
  - 'site/src/content.config.ts'
  - 'site/src/lib/{blog,labels,artikelart,autor,verweise,sprungknoepfe}.ts'
  - 'site/src/pages/blog/**'
  - 'site/src/components/{ArtikelListe,ZielgruppenTags,QuellenKlappe,Sprungknoepfe}.astro'
  - 'site/src/components/feuerstahl/**'
  - 'site/src/pages/en/blog/**'
  - 'site/src/pages/kontakt.astro'
  - 'site/src/pages/en/contact.astro'
  - 'site/src/lib/format.ts'
---

# Artikel anlegen

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

Den deutschen Text schreibt immer Andreas (Redaktionsablauf siehe `CLAUDE.md`). Agenten legen Datei und Frontmatter an. Englische
Fassungen übersetzen Agenten nach `englisch.md`.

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
Titel. Details und Beispiel in `englisch.md`, „Englischen Artikel anlegen“, Schritt 3.

Optional: `updatedDate`, `autor` (Standard „Andreas Bauer“, kommt aus
`SITE.betreiber.name` in `src/site.ts`; in den strukturierten Daten steht der Autor
immer als Person), `testbasiert` und `messungen` (Standard je `false`), `faq`
(Liste aus `frage`/`antwort`), `titelbild` (`bild`, `alt`, optional `quelle` und
`quelle_url`; Foto in `src/assets/bilder/`, Ablauf im Skill `neuer-blogartikel`), `vorschaubild` (`bild`, `alt`; siehe
unten), `draft`
(`true` = wird nicht veröffentlicht; mit `npm run dev` als „Entwurf“ ansehbar).

**Autorname** (Entscheidung vom 31.12.2026): Unter der Überschrift verlinkt der Name auf „Über mich“ (englisch „About me“),
aber nur, wenn `autor` der Betreiber ist (`autorPfad()` in `src/lib/autor.ts`). Andere Namen stehen ohne Link da.
Unter derselben Bedingung nennt der Autor in den strukturierten Daten diese Seite als `url` (`autorLd()`).

**Vorschaubild ohne Titelbild** (Entscheidung vom 31.12.2026): Steht das Foto eines Artikels ohne `titelbild` schon im Text,
nennt `vorschaubild` es nur für `og:image` und die strukturierten Daten, die Seite zeigt es nicht noch einmal. Der Alt-Text ist
wörtlich der des Fotos im Text. Heute nur der Striker-Artikel, in beiden Sprachen; der Schnur-Artikel bleibt beim Logo, bis
es ein Foto gibt. Ohne beide Felder gilt `public/og-bild.png`.

**Quellenlisten** mit mehr als fünf Einträgen stehen eingeklappt unter der sichtbaren Überschrift, mit der
Anzahl im Aufklapper („Alle 23 Quellen“ / „All 23 sources“), in beiden Sprachen und für jeden Artikel
(Entscheidung des Betreibers vom 22.12.2026; `QuellenKlappe.astro`, Schwelle `QUELLEN_OFFEN_MAX` in
`src/lib/format.ts`). Die Markdown-Fassung enthält alle Quellen, der Druck in Browsern mit
`::details-content` (geprüft in Chromium) auch.

**Datumsanzeige:** `dateModified` im JSON-LD, `article:modified_time` und `lastmod` in der Sitemap sind das spätere
Datum aus `updatedDate ?? stand` und `pubDate` (`zuletztGeaendert()` in `src/lib/blog.ts`), nie früher als
`datePublished`. Die Fußzeile „Stand dieser Seite“ / „Page last checked“ bleibt bei `updatedDate ?? stand`, sie
bedeutet „geprüft“, nicht „veröffentlicht“. Die Datumszeile unter der Überschrift zeigt (Entscheidung vom
01.01.2027) in dieser Reihenfolge „Veröffentlicht“ (`pubDate`), „Aktualisiert“ und „Autor“. „Aktualisiert“ steht nur
da, wenn `dateModified` später ist als `pubDate`, und nennt genau dieses Datum (`aktualisiertAm()` in `src/lib/blog.ts`;
ohne `updatedDate` also `stand`). Das letzte `<time>` der Zeile ist so immer `dateModified`. Artikellisten („Neueste
Artikel“, Blog-Übersicht, Zielgruppenseiten) zeigen „Veröffentlicht“ mit `pubDate`. Ausnahme (Entscheidung vom
01.01.2027): Auf Zielgruppenseiten mit fester Lesereihenfolge (`zuerst` in `ZIELGRUPPEN`, heute Einsteiger) zeigt jeder
Eintrag nur sein letztes Datum, also „Aktualisiert“ mit `dateModified`, ohne spätere Aktualisierung „Veröffentlicht“ mit
`pubDate` (`letztesDatum` in `ArtikelListe.astro`). Englisch „Published“, „Updated“, „Author“.

Ein Datum aus der Komponente `Datum` (`<time>`) bricht nicht in sich um, in beiden Sprachen; Daten als bloßer Text
(Fließtext, Tabellentitel, `data-label`) und Angaben nur aus Monat und Jahr sind nicht gemeint (Entscheidung vom
01.01.2027). Ist die Zeile schmaler als das Datum (große Schrift), darf es umbrechen. In der Datumszeile des Artikels
bleiben Wort und Wert zusammen (`.zusammen`), ein Umbruch am „·“ ist erlaubt. Ein Satzzeichen direkt am `<time>` steht
mit ihm in `.zusammen.mit-zeichen`.

Beginnt ein Artikel mit „Kurz gesagt“, liegt bei 390 × 844 px der erste Punkt ganz im ersten Bildschirm (18.12.2026). Bei
„Feuerstahl richtig benutzen“ endet dort der ganze Abschnitt (23.12.2026). Ausnahme nur auf Deutsch: Er darf bis 860 px
reichen, weil die Tags der vier Zielgruppen über dem Text eine zweite Zeile brauchen (24.12.2026).

„Feuerstahl richtig benutzen“ und seine englische Fassung (28. und 29.12.2026): Erlaubnis, Brandgefahr, Löschmittel und Aufsicht
stehen als Sicherheitscheck im Abschnitt „Worauf musst du bei der Sicherheit achten?“, nicht als eigener Abschnitt weiter
oben; die Vorbereitungsgrafik nennt sie kurz, andere Stellen verlinken den Sicherheitscheck. Fehlersuche,
Vorbereitungsgrafik und beschriftetes Foto kommen aus `src/components/feuerstahl/`. Nach dem ersten Abschnitt steht die
nummerierte Anleitung „Feuerstahl benutzen: Schritt für Schritt“ („How to use a ferro rod: step by step“), alles sichtbar,
direkt dahinter die Fehlersuche „Wo hakt es?“, dann „Was ist grundsätzlich …“; eine Checkliste gibt es in diesem Artikel
nicht (01.01.2027). Die Fehlersuche verlinkt „Schritt 1“ der Anleitung. Ihre Fälle zeigen vor der Nummer denselben Pfeil wie alle anderen
Aufklapper, aus einer Regel in `global.css`, kein Plus und Minus (02.01.2027). Über den Schritten steht neben dem
Sicherheitscheck, dass Kinder zuerst ohne Zunder üben, mit Link auf den Ablauf im Kinderartikel (01.01.2027).
Wer in „Feuerstahl richtig benutzen“ die H2 des ersten Abschnitts, zur Anleitung, zu den Grundlagen, zum Zunder oder zur
Sicherheit ändert, zieht die Anker in `Praxis.astro`, `Funkenhilfe.astro`, `src/lib/sprungknoepfe.ts` und
`src/styles/global.css` (Abstand der Schritte, gilt nur mit genau zwei Absätzen zwischen H2 und Liste) mit;
unter der H2 zum Zunder muss die fette Etappenzeile die erste Zeile bleiben. Sprungziele, die nur diese Bausteine haben (Fehlersuche, Vorbereitungsgrafik), verlinkt der
Artikeltext nicht, weil die Markdown-Fassung sie nicht enthält.
Beim Löschen nennt die deutsche Fassung weder den Namen der Kampagne (Smokey Bear), auch nicht im Titel der Quelle, noch
die USA; die englische behält beides (Entscheidung vom 30.12.2026). Startstellung beim Zurückziehen: Dicht am Zunder
liegt die Hand mit dem Striker, nicht die Stabspitze (Entscheidung vom 30.12.2026). So steht es in der Anleitung
(Schritt 3), in der Fehlersuche, im Schnur-Artikel und im Testprotokoll in `src/texte/testmethodik.md`. Der Punkt „Den Feuerstab möglichst nah am Zunder
ansetzen.“ in „Feuerstahl richtig benutzen“ ist Text des Betreibers und bleibt: Er nennt den Stab, nicht die Spitze.

**Links zur nächsten Seite** (Entscheidung vom 02.01.2027, Wortlaut des Betreibers): Der Schnur-Artikel endet im „Fazit“ mit
dem eigenen Absatz „Welche Maße die gemessenen Sets haben, zeigt der Vergleichstest.“ In „Feuerstahl richtig benutzen“ nennt
die Liste „Wo findest du mehr dazu?“ den Set-Finder: „Drei Angaben, und du siehst, welches gemessene Set am besten zu dir
passt.“ Beides in beiden Sprachen.

**Aufbau des Kauf-Artikels** (`feuerstahl-worauf-achten` und Übersetzung; Entscheidung des Betreibers vom 02.01.2027):
„Kurz gesagt“ mit vier Punkten; „Worauf solltest du beim Kauf achten?“ (Tabelle mit Produktart, Striker, Durchmesser und
Länge, Härte, Griff, Verbindung; darunter der Set-Finder-Satz, die Zweck-Links, Vergleichstest und „So teste ich“, die drei
Angaben, die beim Vergleichen nicht helfen, und der Linkshänder-Absatz); „Was brauchst du außer dem Stab?“; „Wie lange hält
ein Feuerstahl?“; „Was ist ein Feuerstahl und woraus besteht er?“; „Was gilt bei Kälte, Nässe und Lagerung?“; Sicherheit;
FAQ. Einen Abschnitt „Was ich selbst teste“ gibt es nicht. Eingeklappt sind der Ablauf des Hobbytests, der Magnesiumblock,
die Rezeptur, die Namen (mit dem Namensdiagramm, letzter Aufklapper seines Abschnitts) und „Belege und Einzelheiten“. Jede
Aussage steht einmal. Die Zweck-Links `../../set-finder/#zweck=…` sind Auswahlen des Set-Finders (`set-finder.md`, „Auswahl
im Fragment“); `check-site` lässt dort nur Felder und Werte zu, die die Dropdowns der Zielseite haben. Der Artikel verlinkt
in „Feuerstahl richtig benutzen“ die Anker zum Zunder, zur Anleitung und zur Sicherheit.

**Aufbau des Striker-Artikels** (`striker-worauf-achten` und Übersetzung; Entscheidung des Betreibers vom 02.01.2027):
Einleitung mit „Kurz gesagt“ und Foto; „Worauf solltest du bei der Auswahl deines Strikers achten?“; „Was zeigen meine
Messungen an elf Strikern?“ (je Diagramm mit seinem Text: Kanten, dann Griff); „Was unterscheidet einen guten Striker von
einem schlechten?“; „Meine drei besten Striker …“; „Passt jeder Striker zu jedem Stab?“; „Wie hältst du den Striker
richtig?“; „Brauchen Anfänger einen anderen Striker als Geübte?“. Eingeklappt sind die Tabelle mit den elf Strikern („Alle
elf Striker als Tabelle“) und die Messweise des Griffs („So habe ich den Griff gemessen“), beide Diagramme bleiben
sichtbar. Ein FAQ gibt es nicht. Jede Aussage steht einmal. „Grat“ erklärt der Text als „ein scharfer, gut überstehender
Rand“. Die Winkel stehen kurz da, mit Link auf „Welcher Winkel passt zu deinem Striker?“ in „Feuerstahl richtig benutzen“.

**Knöpfe unter dem Titel** (Entscheidung des Betreibers vom 30.12.2026): Vier Artikel zeigen direkt unter der H1 zwei
Knöpfe nebeneinander, den ersten gefüllt, den zweiten als Zweitknopf, in beiden Sprachen (`Sprungknoepfe.astro`, Tabelle
in `src/lib/sprungknoepfe.ts`, Schlüssel ist die deutsche id). Sie stehen nicht in der Markdown-Fassung.

| Artikel | 1. Knopf | 2. Knopf |
| --- | --- | --- |
| `feuerstahl-benutzen` | Zur Anleitung | Zur Fehlersuche |
| `feuerstahl-worauf-achten` | Zum Set-Finder (Seite des Set-Finders) | Zur Lebensdauer (H2 „Wie lange hält ein Feuerstahl?“) |
| `striker-worauf-achten` | Zu den Messwerten (H2 zu den elf Strikern) | Zu meinen drei besten Strikern (H2 zum Vergleich) |
| `verbindung-shockcord-worauf-achten` | Zum Schnur-Rechner (`#rechner-schnur`) | Zu den Messwerten (H2 „Messwerte im Detail“) |

Wer eine dieser Überschriften ändert, zieht den Anker in der Tabelle mit; `npm test` meldet fehlende Anker. Ein Eintrag
für eine id, die kein veröffentlichter Artikel ist, bricht den Build ab (`pruefeSprungknoepfe()`). Die engen Abstände
zwischen Titel und Text (`eng`) gelten nur für „Feuerstahl richtig benutzen“.

**Namen des Stabs** (Entscheidung des Betreibers vom 01.01.2027): In den Texten steht in der Regel „Feuerstahl“ oder
„Stab“. Mischmetallstab, Ferroceriumstab und Ferro-Stab werden nach und nach ersetzt, jeweils wenn ein Artikel sowieso
überarbeitet wird, in beiden Sprachen. Jede Stelle wird dem Betreiber vorher gezeigt. Stehen bleiben die Namen, wo sie
erklärt werden: in der Bildunterschrift des beschrifteten Fotos in „Feuerstahl richtig benutzen“ (`PraxisFoto.astro`), im
Diagramm `feuerstahl-namen.svg` (englisch `feuerstahl-namen-en.svg`) und in der Begriffserklärung im Kauf-Artikel
`feuerstahl-worauf-achten` (Abschnitt „Was ist ein Feuerstahl und woraus besteht er?“). Einzige Ausnahme im Text ist der
Punkt „Den Feuerstab möglichst nah am Zunder ansetzen.“ (siehe oben). Die englische Fassung zeigt eigene englische Namen, keine Übersetzung der
deutschen.

**Löschen:** Feuer und Glut löscht man in allen Texten mit Wasser und Erde, nicht mit Sand (Entscheidung des Betreibers vom
29.12.2026; englisch „water and soil“).

Warnhinweise zum Tragen um den Hals stehen nur im Kinderartikel. Einen Hinweis, dass der Stab bei gedehnter Schnur
abrutschen kann, gibt es nicht (Entscheidung vom 27.12.2026).

**Zielgruppenseiten in der Suche** (Entscheidung vom 01.01.2027): Nur Einsteiger und Linkshänder bleiben in der Suche
(`inSuche` in `ZIELGRUPPEN`), ihre H1 ist der Seitentitel („Feuerstahl und Striker für Einsteiger“). Alle anderen
Zielgruppenseiten sind in beiden Sprachen `noindex` und damit nicht in der Sitemap; Filter, Tags und Links bleiben,
Umschalter und `hreflang` siehe `englisch.md`. Auch `llms.txt` nennt unter „Zielgruppen“ nur die Seiten in der Suche.
Eine Zielgruppe bekommt `inSuche` erst mit eigenem Inhalt.

**Linkshänder-Seite** (Entscheidung vom 01.01.2027): Unter dem Einleitungssatz steht ein Kasten mit dem Link auf den
voreingestellten Set-Finder (`#alter=ab18&hand=links&zweck=anfaenger`), darunter die H2 „Diese Striker haben mindestens zwei
scharfe Kanten“ mit den Namen, dann die Artikel. Die Namen entstehen beim Bauen aus `scharfe_kanten` der Produktdateien
und `linkshaender_min_kanten` (`src/data/set-regeln.json`), nicht von Hand. Ändert sich die Zahl der Striker oder der
Grenzwert, zieh „elf Strikern“ und „mindestens zwei“ in beiden Sprachen mit. `check-site` lässt ein Fragment dieser Art nur
durch, wenn der Set-Finder der Zielseite jedes Feld und jeden Wert anbietet.

**Hersteller** (Entscheidung vom 01.01.2027): Die Hersteller-Seite (nur deutsch, `noindex`) verweist auf „So teste ich“ und den
Blog, der Absatz „Schreib mir“ bleibt. Das Schild „Hersteller“ auf der Startseite verlinkt sie (`startseite.md`). Die Kontaktseite nennt Hersteller als eigenen Punkt, in beiden Sprachen, mit Link auf
den Abschnitt „Unabhängigkeit: Herkunft der Testprodukte“ der Testmethode. Die E-Mail-Adresse bleibt Text ohne Link.

Neue Werte für `themen` oder `zielgruppen` erst im Schema ergänzen und dann in
`src/lib/labels.ts` einen Anzeigenamen eintragen (auch den englischen in `ZIELGRUPPEN_EN` bzw. `THEMEN_EN`, bei
Zielgruppen mit englischer ID für die Adresse).
Die Zielgruppenseiten sortieren nach Datum (neueste zuerst). Sollen Artikel auf der Seite einer Zielgruppe
vorn stehen, führt `ZIELGRUPPEN` in `src/lib/labels.ts` unter `zuerst` ihre deutschen Slugs in der gewünschten
Reihenfolge, je mit einem Orientierungssatz in beiden Sprachen, den die Karte zwischen Titel und Beschreibung zeigt
(Entscheidung vom 28.12.2026; heute Einsteiger: `feuerstahl-benutzen`, `feuerstahl-worauf-achten`,
`striker-worauf-achten`, `verbindung-shockcord-worauf-achten`). Die englische Seite zeigt die Übersetzungen mit
diesem `original`. Die übrigen Artikel folgen ohne Satz nach Datum; Blogübersicht, Startseite und RSS bleiben unberührt
(`zielgruppenArtikel()` und `zielgruppenSatz()` in `src/lib/blog.ts`). Auf den Zielgruppenseiten lassen die Artikelkarten den Tag der eigenen Zielgruppe der Seite weg (`ohne` in
`ArtikelListe` und `ZielgruppenTags`); Blogübersicht und Artikelseiten zeigen alle Tags.
Kurztexte der Zielgruppen ohne Abkürzungen mit Punkt (z. B. „z. B.“) schreiben, weil die Meta-Description nur ganze Sätze übernimmt und jeder Punkt als Satzende gilt.
