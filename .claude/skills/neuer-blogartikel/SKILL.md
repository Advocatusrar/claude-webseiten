---
name: neuer-blogartikel
description: Begleitet einen neuen Blogartikel für die Website in site/, von der Leitfrage über Quellen, Datei und Frontmatter bis zum grünen npm test, danach Testagent, reviewer und seo-check. Den Text schreibt immer Andreas, Agenten kommentieren und prüfen. Aktivieren bei "neuer Artikel", "Artikel anlegen", "schreib einen Artikel über", "Blogbeitrag zu", "Artikel für die Seite". Nicht für Produkte im Vergleichstest.
---

# Neuer Blogartikel

Verbindlich sind die Regeln in `site/CLAUDE.md` und `.claude/rules/artikel.md`. Dieser Skill gibt nur die
Reihenfolge vor. Widerspricht etwas hier diesen Dateien, gelten die Dateien. Übernommen aus dem Skill `artikel-anlegen` des Übungs-Repos.

**Den Artikeltext schreibt immer Andreas**, auch wenn die Anfrage „schreib einen Artikel über …“ lautet.
Es gilt der Redaktionsablauf in `docs/redaktion/01_Ablauf_und_Grundregeln.md` (zehn Schritte, Rollen
von Autor und KI) mit den Checklisten in `docs/redaktion/02_Checklisten_je_Artikel.md`. Der Agent liefert
Kommentare, Änderungslisten und Quellen und überschreibt den Text nicht (Ausnahme: Änderungen, die
Andreas vorher freigegeben hat, siehe `CLAUDE.md`). Die Schritte hier gelten für Frontmatter, Datei,
Prüfung und Pull Request. Gibt es noch keinen Text, endet die Arbeit nach Schritt 4 mit der Bitte darum.

## 1. Auftrag klären

Zuerst müssen feststehen:

- **Leitfrage des Lesers**, die der Titel beantwortet (z. B. „Welcher Striker für
  Handschuhe?“)
- **themen** und **zielgruppen** aus den Werten in `site/src/content.config.ts`.
  Passt kein Wert, nachfragen. Neue Werte nur nach Zustimmung, dann Schema **und**
  `site/src/lib/labels.ts` ergänzen.
- **Autor**: Standard ist der Betreiber (`SITE.betreiber.name` in `site/src/site.ts`, zurzeit Andreas Bauer), nur auf ausdrücklichen Wunsch ein anderer Name. Nie „Redaktion“, die Website spricht in der Ich-Form des Betreibers.

Fehlt die Leitfrage oder ist die Zielgruppe offen, fragen statt raten.

Vorhandene Artikel in `site/src/content/blog/` überfliegen: Gibt es das Thema
schon, eher den bestehenden Artikel erweitern und das vorschlagen.

## 2. Zweig

Den Feature-Zweig legt der Orchestrator an, etwa `content/<slug>`. Slug:
Kleinbuchstaben, Bindestriche, keine Umlaute (ä → ae, ß → ss), kurz, aus der
Leitfrage abgeleitet, ohne Datum. Er wird Teil der URL `/blog/<slug>/` und bleibt
für immer.

## 3. Recherche

- Jede Faktenaussage braucht eine Quelle mit `titel`, `url` und `abgerufen`
  (heutiges Datum). Was sich nicht belegen lässt: weglassen oder als offene Frage
  formulieren.
- Herstellerangaben im Text als „laut Hersteller“ kennzeichnen.
- **Niemals** Messwerte, Testergebnisse, Erfahrungsberichte, Bewertungen oder Zitate
  erfinden. Wo eigene Tests fehlen: „Noch nicht getestet“.

## 4. Datei anlegen

```bash
cp site/src/content/blog/_vorlage.md site/src/content/blog/<slug>.md
```

Frontmatter füllen und die Kommentare der Vorlage entfernen. Titel, Beschreibung und FAQ, die nicht von
Andreas stammen, sind Vorschläge und gelten erst nach Freigabe:

| Feld | Prüfen |
| --- | --- |
| `title` | Es zählt der volle `<title>`: Artikel-Titel plus „ \| Funken & Stahl“ (17 Zeichen), Ziel etwa 60 Zeichen, also Artikel-Titel bis etwa 43 (Schema erlaubt höchstens 70), beantwortet die Leitfrage |
| `description` | 50 bis 155 Zeichen (Schema: 50 bis 160), enthält die Antwort |
| `pubDate` | im Entwurf `2099-12-31`, bei der Veröffentlichung das echte Veröffentlichungsdatum (ein Datum in der Zukunft lehnt die Seitenprüfung ab) |
| `stand` | heute |
| `updatedDate` | nur bei Überarbeitung nach Veröffentlichung („aktualisiert am“) |
| `autor` | aus Schritt 1 |
| `testbasiert` | `false`, außer der Artikel enthält Ergebnisse eigener Tests (Zündtests) |
| `messungen`   | `false`, außer der Artikel enthält eigene Messungen ohne Zündtests |
| `quellen` | alle Quellen aus Schritt 3, keine `example.org` |
| `faq` | echte Leserfragen, Antworten in ein bis drei Sätzen |
| `draft` | `true` lassen, bis der Auftraggeber freigibt. Beim Umstellen auf `draft: false` zugleich `pubDate` auf das Veröffentlichungsdatum und `stand` auf das Datum der letzten Faktenprüfung setzen |

Zeichen zählen, nicht schätzen:
`node -e 'console.log([...process.argv[1]].length)' "<text>"`

**Titelbild** (optional, Feld `titelbild`): ein Foto, das der Betreiber geliefert hat
und dessen Lizenz die Nutzung erlaubt. Agenten suchen oder erzeugen keine Bilder selbst.

1. Foto vorbereiten: auf Querformat 3:2 zuschneiden, 1600 × 1067 px, JPEG (Qualität etwa 82),
   Metadaten (EXIF, GPS) entfernen. `sharp` liegt in `site/node_modules`, z. B.
   `sharp(quelle).extract({...}).resize({ width: 1600, height: 1067, fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true })`;
   ohne `withMetadata()` fallen die Metadaten weg. Mindestens 1200 px breit, sonst bricht der
   Build ab (Vorschaubild 1200 × 630).
2. Ablegen in `site/src/assets/bilder/<sprechender-name>.jpg` (Kleinbuchstaben, Bindestriche,
   keine Umlaute). Nicht in `public/`: Nur Bilder aus `src/assets` werden als AVIF und WebP in
   passenden Größen gebaut.
3. Ins Frontmatter:

   ```yaml
   titelbild:
     bild: ../../assets/bilder/<name>.jpg
     alt: "Was auf dem Foto zu sehen ist, in einem oder zwei Sätzen."
     quelle: "Pexels, Pexels-Lizenz"   # optional, wird nicht angezeigt
     quelle_url: "https://…"          # optional, Seite des Fotos
   ```

4. Alt-Text: beschreibt nur, was zu sehen ist (10 bis 250 Zeichen). Nichts behaupten, was
   nicht im Bild ist, etwa einen Feuerstahl auf einem Foto von einem Lagerfeuer. Keine
   Bildquelle und kein „Bild von …“ im Alt-Text.
5. Das Foto in `docs/bildnachweise.md` eintragen (Datei, Motiv, Quelle, Link, Einbauort).

Die Seite zeigt das Titelbild unter dem Artikelkopf (sofort geladen, `fetchpriority="high"`).
Beginnt der Artikeltext mit der H2 „Kurz gesagt“ (englisch „In short“), steht das Foto stattdessen
direkt hinter diesem ersten Abschnitt, vor der zweiten H2 (`site/src/lib/kurz-gesagt.ts`,
`site/src/components/Ueberschriften.astro`); die H1 bleibt im Kopf, am Text ändert sich nichts. Gibt es
keine zweite H2 auf oberster Ebene, steht das Foto vor dem Text. Die Seite nutzt es als Vorschaubild
(`og:image`, 1200 × 630) und für `BlogPosting.image`. Ohne Titelbild nimmt sie dafür das Foto aus `vorschaubild`
(nur wenn es schon im Text steht, siehe `.claude/rules/artikel.md`; `titelbild` und `vorschaubild` zugleich brechen den
Build ab), sonst das Vorschaubild der Seite mit dem Logo.

Weitere Fotos im Text stehen als Markdown-Bild an der passenden Stelle, mit Pfad relativ zum
Artikel: `![Alt-Text](../../assets/bilder/<name>.jpg)`. Sie werden höchstens 576 px hoch und
so breit wie die Textspalte gezeigt und erst beim Scrollen geladen. Auch sie stehen in
`docs/bildnachweise.md`.

Strukturierte Daten (`BlogPosting`, `BreadcrumbList`, `FAQPage`) erzeugt die Seite
aus dem Frontmatter selbst.

## 5. Text von Andreas einsetzen und prüfen

Den gelieferten Text unverändert einsetzen. Abweichungen von den folgenden Punkten als Änderungsliste
(Stelle, alt, neu, Grund) vorlegen und erst nach Freigabe einbauen. Dasselbe gilt für Titel,
Beschreibung und FAQ im Frontmatter: Vorschläge vorlegen, Andreas entscheidet.

- Die Leitfrage steht als Überschrift oder im Titel, die Antwort direkt danach in
  zwei, drei Sätzen.
- Zwischenüberschriften ab `##`, Fakten in Tabellen mit `Tabelle: …`-Absatz davor,
  Anleitungen mit nummerierten Schritten.
- Mindestens **zwei interne Links** auf verwandte Artikel oder Seiten, relativ und
  mit Schrägstrich am Ende, z. B. `../anderer-artikel/`.
- Anrede du, typografische Anführungszeichen „so“ und ‚so‘, keine Gedankenstriche
  (– oder —), Spannen als „80 bis 100 mm“.
- FAQ und Quellen nicht im Text wiederholen.

## 6. Prüfen

```bash
cd site && npm run format:check && npm run typecheck && npm test
```

Danach weiter nach dem Skill `orchestrator` ab Schritt 4: Testagent und `reviewer`
gleichzeitig, dann Skill `seo-check`.

Der Pull Request nennt das Ergebnis von `seo-check` und `reviewer`. Links auf
vorhandene Seiten gehören zur Veröffentlichung des Artikels und kommen nicht
später. Nur Links auf noch nicht existierende Artikel dürfen später kommen: Bis
dahin erscheinen sie als Text mit „(Artikel folgt)“ (siehe `site/CLAUDE.md`).

## 7. Bericht

- Datei und Zweig
- welche Aussagen offen geblieben sind und warum
- dass `draft: true` noch gesetzt ist (falls ja) und Messwerte nur von Menschen
  eingetragen werden
- Titelbild: welches Foto mit welcher Quelle, oder dass keins geliefert wurde (siehe Schritt 4)
- Hinweis an den Betreiber für nach der Veröffentlichung (optional, beschleunigt die
  Aufnahme bei Google): in der Search Console „URL prüfen“ mit der Adresse des Artikels,
  dann „Indexierung beantragen“. Die Sitemap aktualisiert sich von selbst. Nur wenn der
  Artikel eine neue Sitemap-Art einführt (etwa für Bilder oder Videos), deren Adresse
  einmalig in der Search Console unter „Sitemaps“ nachtragen (siehe
  `docs/zieldefinition.md`, „Noch offen“).
