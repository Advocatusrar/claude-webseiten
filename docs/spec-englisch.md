# Spezifikation: Englische Fassung „Sparks & Steel“

Status: freigegeben
Version: 1.7
Freigegeben vom Betreiber am 30.11.2026 (britisches Englisch, englische Adressen unter `/en/`).
Grundlage: `docs/zieldefinition.md`, Entscheidungen 2 und 3.
Änderung 1.1 vom Betreiber am 30.11.2026 freigegeben: kein Umschalter und kein `hreflang`, wenn eine Seite des Paares
`noindex` ist (Punkte 3 und 4).
Änderung 1.2, vom Betreiber am 4.12.2026 freigegeben: Titel deutscher Quellen in der Quellenliste (Feld `sprache`)
sind auf englischen Seiten als `lang="de"` ausgezeichnet und gelten nicht als deutscher Fließtext.
Änderung 1.3, vom Betreiber am 6.12.2026 freigegeben: neue Seite „So teste ich“ mit der vollständigen Testmethode,
`/testmethode/` und `/en/test-method/`.
Änderung 1.4, vom Betreiber am 6.12.2026 freigegeben: neue Seite „Rechner“ mit beiden Rechnern (Lebensdauer, Stabgröße nach
Alter), `/rechner/` und `/en/calculators/`. Die Rechner ziehen von der Vergleichsseite auf diese Seite.
Änderung 1.5, vom Betreiber am 14.12.2026 freigegeben: neue Seite „Set-Finder“ (Auswahl von Altersgruppe, Hand und Zweck), `/set-finder/`
und `/en/set-finder/`.
Änderung 1.6, vom Betreiber am 28.12.2026 beauftragt: englische Fassung der Seite „Unnützes Wissen für Nerds“,
`/unnuetzes-wissen/` und `/en/useless-knowledge/`.
Änderung 1.7, vom Betreiber am 1.1.2027 beauftragt: Zielgruppenseiten ohne eigenen Inhalt sind `noindex` und
behalten den Sprachumschalter (Punkte 3 und 4).

## Ziel

Die Website lässt sich zwischen Deutsch und Englisch umschalten. Deutsch bleibt unter `/`,
Englisch liegt unter `/en/`. Auf den englischen Seiten heißt die Website „Sparks & Steel“.

## Festlegungen

1. **Sprache:** britisches Englisch (z. B. „colour“, „metre“), metrische Einheiten, Datumsformat
   „30 November 2026“.
2. **Adressen:** englische Pfade unter `/en/`. Zuordnung:

   | Deutsch                  | Englisch                      |
   | ------------------------ | ----------------------------- |
   | `/`                      | `/en/`                        |
   | `/vergleichstest/`       | `/en/comparison/`             |
   | `/testmethode/`          | `/en/test-method/`            |
   | `/rechner/`              | `/en/calculators/`            |
   | `/set-finder/`           | `/en/set-finder/`             |
   | `/blog/`                 | `/en/blog/`                   |
   | `/blog/<slug>/`          | `/en/blog/<englischer-slug>/` |
   | `/blog/zielgruppe/<id>/` | `/en/blog/audience/<id-en>/`  |
   | `/ueber-mich/`           | `/en/about/`                  |
   | `/nach-dem-feuerkurs/`   | `/en/after-the-fire-lighting-course/` |
   | `/unnuetzes-wissen/`     | `/en/useless-knowledge/`      |
   | `/kontakt/`              | `/en/contact/`                |
   | `/impressum/`            | `/en/legal-notice/`           |
   | `/datenschutz/`          | `/en/privacy/`                |
   | `/llms.txt`              | `/en/llms.txt`                |

3. **Sprachumschalter:** im Kopf jeder Seite, die ein Gegenstück in der anderen Sprache hat
   (DE | EN), mit Link auf genau dieses Gegenstück. Ohne Gegenstück kein Umschalter auf dieser
   Seite. Ist eine der beiden Seiten `noindex`, erscheint auf beiden kein Umschalter. Ausnahme (Entscheidung vom
   1.1.2027): Zielgruppenseiten mit Artikeln, die nur aus der Suche genommen sind (alle außer Einsteiger und
   Linkshänder), sind in beiden Sprachen `noindex` und behalten den Umschalter in beiden Richtungen. Keine automatische Weiterleitung nach Browsersprache, keine Cookies, kein Skript. Ausnahme: Auf dem Set-Finder gibt das Skript die Auswahl als Fragment an den Link weiter (Entscheidung vom 31.12.2026), auf Seiten mit Rechner die Eingaben (Entscheidung vom 02.01.2027).
4. **Suchmaschinen:** `<html lang="en-GB">` auf englischen Seiten, `de-DE` auf deutschen.
   Jede Seite mit Gegenstück nennt beide Fassungen per `<link rel="alternate" hreflang>`,
   dazu `x-default` auf die deutsche Fassung. Ist eine der beiden Seiten `noindex`, entfallen
   `hreflang` und `og:locale:alternate` auf beiden, auch dort, wo nach Punkt 3 der Umschalter bleibt.
   `og:locale` und `og:locale:alternate` passend. Englische Seiten ohne `noindex` stehen in der Sitemap.
5. **Name:** „Sparks & Steel“ in Titel, Kopf, Fußzeile und strukturierten Daten der englischen
   Seiten. Die Domain bleibt `funkenundstahl.de`.
6. **Rechtstexte:** Englische Fassungen von Impressum und Datenschutz als Übersetzung mit dem
   Hinweis, dass die deutsche Fassung rechtlich maßgeblich ist, und einem Link darauf.
7. **Begriffsliste:** `docs/glossar.md` legt die Fachbegriffe für beide Sprachen fest. Jede
   Übersetzung hält sich daran.
8. **Übersetzung und Prüfung:** Ein Agent übersetzt. Ein zweiter Agent, der den Text nicht
   geschrieben hat, prüft gegen das deutsche Original: vollständig, keine neuen Aussagen,
   Fachbegriffe laut Begriffsliste, britische Schreibweise. Messwerte, Quellen und Daten
   bleiben unverändert.
9. **Ich-Form und Anrede:** Englische Seiten sprechen in der Ich-Form des Betreibers und
   reden die Leser mit „you“ an.
10. **Reihenfolge:** Eine englische Seite wird erst veröffentlicht, wenn sie vollständig
    übersetzt und geprüft ist. Teilschritte:
    1. Grundgerüst, Begriffsliste, englische Startseite, Impressum und Datenschutz.
    2. Vergleichstest, Rechner und Testmethodik.
    3. Veröffentlichte Artikel, Zielgruppenseiten, Blog, Kontakt, 404 und `/en/llms.txt`.

## Abnahmekriterien

- [ ] Jede englische Seite hat `lang="en-GB"`, jede deutsche `lang="de-DE"`.
- [ ] Jede Seite mit Gegenstück (keine der beiden `noindex`) hat `hreflang`-Links auf `de`, `en` und `x-default`, und die
      Ziele antworten mit 200.
- [ ] Der Sprachumschalter erscheint genau auf Seiten mit Gegenstück, bei dem keine der beiden Seiten `noindex` ist,
      und auf den Zielgruppenseiten nach der Ausnahme in Punkt 3, und führt auf dieses.
- [ ] Englische Seiten enthalten keinen deutschen Fließtext, außer Eigennamen, Zitaten, Titeln deutscher Quellen in der
      Quellenliste (Feld `sprache`, als `<cite lang="de">` ausgezeichnet) und dem Link auf die maßgebliche deutsche Rechtsfassung.
- [ ] Auf englischen Seiten heißt die Website „Sparks & Steel“, auf deutschen „Funken & Stahl“.
- [ ] Englische Seiten ohne `noindex` stehen in der Sitemap, alle internen Links funktionieren.
- [ ] Die englischen Rechtstexte nennen die deutsche Fassung als maßgeblich und verlinken sie.
- [ ] Es gibt keine automatische Weiterleitung nach Sprache, keine Cookies, keine externen
      Ressourcen.
- [ ] Barrierefreiheitsprüfung (axe) und alle bestehenden Prüfungen bleiben grün.
