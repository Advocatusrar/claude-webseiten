# Zieldefinition: Funken & Stahl

Festgehalten am 29.11.2026, Wortlaut vom Betreiber. Diese Datei beschreibt das Ziel der
Website. Sie ist noch keine freigegebene Spezifikation mit Akzeptanzkriterien. Die
Regeln für die Umsetzung stehen in `CLAUDE.md` und `site/CLAUDE.md`. Der Abgleich mit
dem Ist-Stand steht am Ende.

## Ziel

Ich baue eine deutsch- und englischsprachige Webseite, die Menschen hilft, ein
Feuerstahl-Set passend zu ihrem Einsatz auszuwählen oder ihr eigenes Set gezielt zu
verbessern. Die Empfehlungen beruhen auf meinen Erfahrungen und nachvollziehbaren
Praxistests. Die Seite soll ansprechend gestaltet sein, schnelle Antworten liefern und
beim Weiterlesen Lust machen, mehr über das Thema zu erfahren und etwas für die eigene
Praxis mitzunehmen.

## Inhalt und Zielgruppen

Die Webseite hat zwei Themenbereiche und lässt sich zwischen Deutsch und Englisch
umschalten.

- **Funken** umfasst Feuer, Feuerstahl und Zunder. Der Schwerpunkt der ersten Version
  liegt auf dem Vergleich von Feuerstahl-Sets.
- **Stahl** behandelt Materialfragen wie die Härte und Kantenbeständigkeit von Strikern
  und ihr Zusammenspiel mit Ferrocerium. Später kommt ein Messervergleich hinzu: Messer
  als Striker, schneidfreudige Messer und ihre Klingengeometrie, Messer passend zur
  Anwendung sowie zähe Messerstähle und ihre Vorteile.

Die Seite richtet sich an Outdoor-Begeisterte, Einsteiger, Linkshänder und Eltern nach
meinem Feuerkurs, die ein passendes Set für das weitere Üben ihres Kindes unter
Aufsicht suchen. Hersteller sollen aus den Tests konkrete Anregungen für die
Verbesserung ihrer Produkte ableiten können.

## Drei Entscheidungen, bei denen die Seite hilft

| Frage des Lesers                                     | Was die Seite liefert                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wie sieht das optimale Setup für meinen Einsatz aus? | Ein Rechner zeigt nach Auswahl der Kriterien zwei passende Empfehlungen und eine Alternative. Er erklärt das angestrebte Ideal und zeigt, welche getesteten Optionen ihm nahekommen.                                                                                                                                                                                               |
| Was kann ich an meinem eigenen Set verbessern?       | Ein zweiter Rechner lässt den Leser sein Setup und mögliche Änderungen über Dropdowns auswählen. Links stehen die Eingaben, rechts verengt sich die Liste der getesteten Sets. Beim Wechsel eines Strikers wird direkt sichtbar, wie sich Anzahl und Glühdauer der Funken im Vergleich verändern. Weitere Kriterien sind etwa Schnurlänge, Paracord, nutzbare Stablänge und Griff. |
| Welches Komplettset soll ich kaufen?                 | Eine Rangliste zeigt, welche aktuell erhältlichen, getesteten Sets sich für den jeweiligen Einsatz eignen und was ich an einzelnen Modellen verbessern würde.                                                                                                                                                                                                                      |

## Was die Aussagen nachvollziehbar macht

Ich dokumentiere meine Erfahrungen, Testbedingungen und Messwerte und grenze mögliche
Ursachen ein. Beim Beispiel Birkenrinde bei feuchter Witterung zeige ich, welche
Kombinationen viele länger glühende Teilchen erzeugen und wie sich das im Test auf den
Zünderfolg auswirkt. Messwerte und Rohdaten stelle ich grafisch dar und binde die
Grafiken als PNG in die Artikel ein. Zielkonflikte erläutere ich in den Artikeln und
weise direkt am Rechner per Fußnote darauf hin. Anleitungen und Blogartikel vertiefen
Technik und Materialfragen.

## Woran ich erkenne, dass die Seite funktioniert

Eine Person aus der Zielgruppe findet ohne Hilfe eine passende Option und kann anhand
eines Testergebnisses erklären, warum sie diese für ihren Einsatz wählt. Das prüfe ich
mit ausgewählten Lesern und vorbereiteten Fragen. Ich frage auch, was sie neugierig
gemacht hat und was sie aus dem Weiterlesen für sich mitnehmen. Über eine
Kontaktmöglichkeit können Leser Rückmeldung geben und weitere Modelle für den Vergleich
vorschlagen.

## Abgleich mit dem Ist-Stand (29.11.2026, Stand `main` b268b46, einzelne Zeilen aktualisiert)

Legende: ✅ vorhanden · 🟡 teilweise · ❌ fehlt · ⚠️ Widerspruch zu bestehenden Regeln

| Ziel                                                                                                       | Ist-Stand                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Bewertung |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| Deutsch und Englisch, umschaltbar                                                                          | Nur Deutsch (`sprache: 'de-DE'` in `site/src/site.ts`). `README.md` und `site/CLAUDE.md` beschreiben die Seite als deutschsprachig. Keine Sprachumschaltung, keine englischen Texte.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | ❌ ⚠️     |
| Themenbereiche „Funken“ und „Stahl“                                                                        | Themen sind `feuerstahl`, `striker`, `verbindung`, `sicherheit`, `recht` (`site/src/content.config.ts`). Kein Thema Zunder oder Feuer, keine Materialfragen zu Stahl, keine Gliederung in zwei Bereiche.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 🟡        |
| Schwerpunkt Vergleich von Feuerstahl-Sets                                                                  | Seite `/vergleichstest/` mit Produkttabelle und Link auf die Testmethodik, die ausführliche Testmethodik steht auf `/testmethode/`, die Rechner auf `/rechner/`. Kategorie `set` ist im Schema vorhanden. Gemessen sind bisher nur Maße der Produkte.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 🟡        |
| Zielgruppen: Outdoor, Einsteiger, Linkshänder, Eltern nach dem Feuerkurs, Hersteller                       | Zielgruppen sind `einsteiger`, `outdoor`, `bushcraft`, `selbstversorger`, `survival`, `eltern-kinder`, `linkshaender`, `hersteller`. Bushcraft, Selbstversorger und Survival stehen nicht im Ziel und bleiben auf Wunsch des Betreibers. Der Feuerkurs hat die Seite `/nach-dem-feuerkurs/` (nicht im Hauptmenü, von der Startseite verlinkt, seit 01.01.2027 mit dem Abschnitt „Das Set aus deinem Kurs“). Seit 01.01.2027 führt auf der Startseite unter „Was suchst du?“ der Link „Ich war bei dir im Feuerkurs“ dorthin, das Schild „Hersteller“ verlinkt die Hersteller-Seite, und die Erklärung im Kopf spricht alle an, die draußen Feuer machen, ob neu oder erfahren. Zur Eignung der Sets für Kinder: Nach der Regel des Betreibers vom 13.12.2026 (Stab gesamt mindestens 20 cm, ab 5 Jahren, immer mit Erwachsenem direkt daneben) sind das Forest Fundamentals Beast 8 Zoll (Produktseite `/vergleichstest/forest-fundamentals-beast-8-zoll/`), der Ödland XXL 20 cm und der Silent Bushcraft XXXL kinderfreundlich; die übrigen gemessenen Sets sind ungeprüft. Linkshänder: Sets mit einem Striker mit mindestens zwei scharfen Kanten gelten als geeignet (9 Sets). | 🟡        |
| Empfehlungen aus eigener Erfahrung, in der Ich-Form                                                        | Alle Texte sprechen in der Ich-Form des Betreibers. Standard-Autor ist „Andreas Bauer“ (`content.config.ts`, aus `SITE.betreiber.name`), in den strukturierten Daten als Person (`site/src/lib/jsonld.ts`). Eigene Erfahrungswerte und Testergebnisse fehlen noch.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | 🟡        |
| Rechner 1: Setup für meinen Einsatz (zwei Empfehlungen, eine Alternative, Ideal)                           | Fehlt. Vorhanden sind zwei andere Rechner: Lebensdauer eines Stabs und Stabgröße nach Alter. Altersrechner (Entscheidung des Betreibers vom 18.12.2026): Die Mindestlänge (Gesamtlänge des Stabs) folgt der Regel des Betreibers (`laenge_status: regel`: 5 bis 8 Jahre mindestens 20 cm, 9 bis 11 Jahre 15 cm, 12 bis 14 Jahre 12 cm, 15 bis 17 Jahre 9,5 cm, ab 18 Jahren 7,5 cm); Durchmesser und Aufsicht sind nicht mehr Teil des Altersrechners. Kinder und Jugendliche (5 bis 17 Jahre) rechnen auf „Nach dem Feuerkurs“, `/rechner/` gilt ab 18 Jahren.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | ❌        |
| Rechner 2: eigenes Set verbessern (Dropdowns, Liste verengt sich, Funkenanzahl und Glühdauer im Vergleich) | Fehlt. Das Produktschema kennt keine Funkenanzahl, keine Glühdauer, keine Schnurlänge, kein Paracord, keine nutzbare Stablänge und keine Griffform. Für Funken gibt es nur eine Bewertung von 1 bis 5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | ❌        |
| Rangliste der erhältlichen, getesteten Sets je Einsatz, mit Verbesserungsvorschlägen                       | Fehlt. Die Produkttabelle hat keine Einsatzzuordnung, kein Feld „erhältlich“ und kein Feld für Verbesserungsvorschläge (nur `notizen`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | ❌        |
| Testbedingungen und Messwerte dokumentiert                                                                 | Testmethodik mit Protokollkopf, Bedingungen und Messgrößen vorhanden (`site/src/texte/testmethodik.md`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | ✅        |
| Glühende Teilchen, Zünderfolg mit feuchter Birkenrinde                                                     | Die Methodik misst Züge bis zur Zündung mit Standardzunder und einen Nässetest. Anzahl und Glühdauer der Teilchen und Naturzunder bei Feuchte sind nicht vorgesehen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | ❌        |
| Grafiken als PNG in Artikeln                                                                               | Technisch möglich, Bilder liegen im Repository. Es gibt noch keine Diagramme und keinen festgelegten Ablauf, wie Rohdaten zur Grafik werden.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 🟡        |
| Zielkonflikte in Artikeln, Fußnote am Rechner                                                              | Rechner zeigen Status und Quellen je Wert, aber keine Fußnoten zu Zielkonflikten.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | ❌        |
| Anleitungen und Blogartikel                                                                                | Blog mit 2 veröffentlichten Artikeln und 2 Entwürfen, alle ohne eigene Tests (`testbasiert: false`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | 🟡        |
| Ansprechend, schnelle Antworten                                                                            | Eigenes Design, Antwort zuerst als Stilregel, Barrierefreiheitsprüfung in den Browsertests.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | ✅        |
| Rückmeldung und Modellvorschläge per Kontakt                                                               | Kontaktseite mit E-Mail-Adresse, nennt ausdrücklich Produktvorschläge. Kein Formular, keine Analyse-Dienste.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | ✅        |
| Erfolg prüfen mit ausgewählten Lesern                                                                      | Findet außerhalb der Seite statt und braucht kein Tracking.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | ✅        |

## Entscheidungen des Betreibers (29.11.2026)

1. **Grundsatz:** Die neuen Ziele ergänzen die bestehende Seite. Vorhandene Inhalte,
   Themen, Zielgruppen und Rechner bleiben erhalten.
2. **Englisch zuerst**, unter `/en/`. Deutsch bleibt unter `/`. Jede Seite bekommt eine
   Sprachumschaltung auf ihr Gegenstück. Zum Start wird alles Veröffentlichte übersetzt:
   Startseite, Vergleichstest mit Rechnern, Testmethodik, Kontakt, die veröffentlichten
   Artikel sowie Impressum und Datenschutz (als Übersetzung mit dem Hinweis, dass die
   deutsche Fassung maßgeblich ist). Danach erscheint jeder neue Inhalt in beiden
   Sprachen. Auf den englischen Seiten heißt die Website „Sparks & Steel“, auf den
   deutschen weiter „Funken & Stahl“; die Domain bleibt `funkenundstahl.de`.
   `README.md`, `CLAUDE.md` und `site/CLAUDE.md` werden entsprechend angepasst.
3. **Prüfung der Übersetzung:** Der Betreiber verlässt sich vorerst auf die Übersetzung
   durch die Agenten. Deshalb prüft jede Übersetzung ein zweiter Agent, der den Text
   nicht geschrieben hat, gegen das deutsche Original (Inhalt, Fachbegriffe, keine
   neuen Aussagen). Fachbegriffe werden in einem Glossar festgelegt.
4. **Ich-Form:** Alle Seiten und Artikel sprechen in der Ich-Form. Autor ist
   „Andreas Bauer“ statt „Redaktion“.
5. **Zielgruppen:** Einsteiger und Hersteller kommen dazu. Outdoor, Bushcraft,
   Selbstversorger, Survival, Eltern und Kinder sowie Linkshänder bleiben. Rechner und
   Artikel werden teilweise auf die Zielgruppen zugeschnitten.
6. **Rechner:** Lebensdauer und Stablänge nach Alter bleiben (Altersrechner seit dem 18.12.2026 mit den Stufen 5 bis 8, 9 bis 11, 12 bis 14, 15 bis 17 und ab 18 Jahren). Die Rechner für das
   Setup, die Verbesserung des eigenen Sets und die Rangliste kommen dazu und werden
   nach und nach aufgebaut.
7. **Daten:** Zuerst werden die einfachen Daten der Feuerstahl-Sets eingepflegt. Der
   Betreiber hat eine Excel-Datei mit Rohdaten; sie wird auf Anfrage zum passenden
   Zeitpunkt übernommen. Messwerte stammen nur aus dieser Datei oder späteren eigenen
   Tests des Betreibers.

## Entscheidung des Betreibers zu KI-Crawlern (01.12.2026)

Fokus auf Besucher. Die Datei `robots.txt` (`site/src/pages/robots.txt.ts`) sperrt die
Crawler, die Inhalte zum Training von KI-Modellen sammeln: `GPTBot` (OpenAI),
`ClaudeBot` (Anthropic), `Google-Extended` (Google, Gemini), `Applebot-Extended` (Apple),
`CCBot` (Common Crawl) und `meta-externalagent` (Meta). Die Tokens sind am 01.12.2026
in der Dokumentation der Anbieter geprüft.

- **Erlaubt bleiben** Suchmaschinen (Googlebot, Bingbot) und KI-Suchen samt
  Nutzer-Abrufen (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User,
  PerplexityBot). Sie fallen unter die allgemeine Gruppe `User-agent: *`. `Google-Extended`
  und `Applebot-Extended` sind reine Steuer-Tokens und lassen Suche und Indexierung
  unberührt.
- **Freiwillig:** `robots.txt` ist eine Bitte, keine technische Sperre. Wer sich nicht
  daran hält, wird dadurch nicht aufgehalten.
- **Nur künftiges Sammeln:** Die Sperre betrifft neue Abrufe. Was schon gesammelt wurde,
  bleibt davon unberührt.
- **Änderbar:** Die Liste steht als Konstante `AI_TRAINING_CRAWLERS` im Code. Wer die
  Entscheidung ändert, passt die Liste an und diesen Abschnitt.
- `llms.txt` und die Datenschutzerklärung sagen nichts zu KI-Crawlern und brauchen
  deshalb keine Anpassung.

## Reihenfolge

1. Englische Fassung unter `/en/` mit Sprachumschaltung, Ich-Form und neuen Zielgruppen.
2. Datenmodell und Testmethodik für die Sets erweitern, Excel-Rohdaten übernehmen.
3. Rangliste, dann Rechner für das Setup, dann Rechner für die Verbesserung des eigenen
   Sets, jeweils schrittweise.
4. Später: Messervergleich, mit eigener Spezifikation.
   **Messer wird ein großes Thema im Bereich Stahl (Angabe des Betreibers,
   07.12.2026).** Mit dem Messervergleich dann Themen-Schema, Startseite,
   „Über mich“ und `llms.txt` um den Umfang ergänzen.

Jeder Baustein bekommt vorher eine kurze Spezifikation mit Abnahmekriterien.

## Noch offen

- **Einsatzzwecke:** feste Liste der Einsätze, nach denen Rangliste und Rechner filtern.
  Klärung vor Schritt 3.
- **Neue Messgrößen:** welche Spalten die Excel-Datei enthält und wie sie gemessen
  wurden. Klärung in Schritt 2.
- **Feuerkurs:** Angaben zum Feuerkurs (Name, Ort, Link) werden erst erfragt, wenn es 4
  Rechner und mindestens 5 eigene Blogartikel des Betreibers gibt; Kurseinladungen und Kursanfragen kommen vorerst nicht auf
  die Website (Entscheidung vom 23.12.2026).
- **Search Console (eingerichtet am 01.12.2026):** Domain `funkenundstahl.de` per TXT-Eintrag bei Strato
  bestätigt, Sitemap `https://funkenundstahl.de/sitemap-index.xml` eingereicht. Der TXT-Eintrag bleibt dauerhaft.
  Neue Seiten kommen bei jedem Build automatisch in die Sitemap, nichts neu einreichen.
  - **Bei neuer Sitemap-Art** (etwa für Bilder oder Videos): deren Adresse einmalig in der Search Console unter
    „Sitemaps“ nachtragen. Derzeit nicht geplant.
  - **Nach jedem neuen Artikel** (optional, beschleunigt die Aufnahme): in der Search Console „URL prüfen“, dann
    „Indexierung beantragen“.
- **Arbeitsumgebung der Agenten (zurückgestellt am 01.12.2026):** Erst wieder ansprechen, wenn der Betreiber
  danach fragt oder eine Aufgabe daran scheitert.
  - Netzwerkfreigabe für `playwright.dev`, damit Aussagen zur Playwright-Doku geprüft werden können.
  - Node 26 in der Umgebung (dort läuft Node 22, das Projekt verlangt 26).
- **Absicherung, zurückgestellt am 13.12.2026:** Stand nach PR #138 mit Trusted Types in der CSP: SSL Labs A+, Mozilla
  Observatory A+ mit 120 Punkten. Folgende Punkte sollen später noch einmal betrachtet werden:
  - **TLS:** Traefik bietet bei TLS 1.2 noch zwei CBC-Verfahren an (`TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA`,
    `…_256_CBC_SHA`), SSL Labs stuft sie als schwach ein. Abschalten kostet nur sehr alte Geräte. Änderung in `deploy/`,
    danach nach `docs/server.md` auf den Server.
  - **CAA:** Bei Strato ist in der DNS-Verwaltung kein CAA-Eintrag möglich. Zur Wahl stehen: Strato-Support fragen, ob sie
    den Eintrag setzen, oder den DNS-Anbieter wechseln (Mail-Einträge mitnehmen).
  - **DNSSEC:** Ist aus. Strato bietet es laut eigener Hilfe an. Risiko: Ein späterer Wechsel des DNS-Anbieters kann die
    Domain zeitweise unerreichbar machen.
  - **HSTS:** Bisher ohne `includeSubDomains` und `preload`, bewusst so. Erst prüfen, welche Subdomains es gibt.
  - **`security.txt`, Permissions-Policy aufräumen, `Cross-Origin-Resource-Policy`:** Vorgeschlagen, vom Betreiber
    vorerst nicht gewollt.
  - **Prüfwerkzeuge:** `api.ssllabs.com` und `observatory-api.mdn.mozilla.net` sind in der Agentenumgebung freigegeben.
- **Leitfaden auf der Startseite, zurückgestellt am 29.12.2026:** Übersichtsgrafik „Dein Weg zum ersten Feuer“ („Steig dort
  ein, wo du gerade stehst.“), geplant direkt unter dem Kopf, auf Deutsch und Englisch. Jede Station nennt, wo der Leser steht,
  was danach das Ergebnis ist und den Link zum nächsten Schritt. Der Betreiber hat die Idee gewünscht, Aufbau und Texte sind
  noch nicht freigegeben. Entwurf:
  1. **Set auswählen:** „Ich habe noch kein Set.“ Ergebnis: Du kennst ein gemessenes Set, das zu dir passt. Ziel: Set-Finder.
  2. **Vorbereiten:** „Mein Set liegt noch unbenutzt da.“ Ergebnis: Platz, Wasser, Zunder und Holz sind bereit. Ziel:
     Sicherheitscheck in „Feuerstahl richtig benutzen“.
  3. **Funken erzeugen:** „Es kommen keine oder kaum Funken.“ Ergebnis: Aus deinem Stab kommen Funken. Ziel: Etappe 1.
  4. **Zunder entzünden:** „Funken kommen, aber keine Flamme.“ Ergebnis: Dein Zunder brennt, und du weißt, wie du das Feuer
     löschst. Ziel: Etappen 2 und 3.
  5. **Set verbessern:** „Es klappt, ich will es leichter haben.“ Ergebnis: Du weißt, was du an Striker oder Schnur ändern
     kannst. Ziel: Vergleichstest.

  Offen: „Set finden“ und „Gemessene Sets vergleichen“ stünden dann auch im Kopf (doppelt), und der Entwurf ist auf dem
  Handy rund 960 px hoch.
- **Set-Finder erweitern, geplant (Aussagen des Betreibers vom 01.01.2027):** Noch nichts davon ist gebaut, Gliederung und
  Texte legt ein Agent vorher zur Freigabe vor.
  - **Stablänge nach Anwendung:**

    | Anwendung | Stablänge | Worauf es ankommt |
    | --- | --- | --- |
    | Kurse (Anfänger, Kinder, Jugendliche) | 15 bis 20,5 cm | Mehr Griff ist hier wichtiger. Die nutzbare Länge gleicht einen ungenauen Schabweg aus. |
    | Lagerfeuer | 15 bis 25 cm | Gewicht zählt kaum, soll lange halten und für alle nutzbar sein |
    | Trekking | 10 bis 13 cm | kürzer und leicht |
    | Fluchtrucksack, Notfall | 12 bis 18 cm | zuverlässig bei Regen, Kälte und mit Handschuhen, extra Griff, eventuell Zunderfach; vor allem zählt der Preis |
    | Camping mit Gaskocher oder Feuerschale | 10 bis 13 cm | Die Härte des Mischmetalls zählt mehr als die Länge; kurze, heiße Funken reichen |

  - **Handschuhe:** Ein langer Stab ist griffiger, lässt genug Stab zum Schaben und bringt mehr Abstand, wenn sich
    austretendes Gas entzündet.
  - **Obergrenze:** Ab 24 bis 30 cm wird ein Stab unnötig lang, schwerer und unhandlicher.
  - **Outdoor Ninja und Beast 8** sind für den Notfall unnötig lang. Bei gutem Preis-Leistungs-Verhältnis noch einmal mit dem
    Betreiber besprechen, die Preisrecherche ist freigegeben.
  - **Rangliste unter dem Set-Finder:** alle Modelle, auch Wunschmodelle mit Traummaßen, die es noch nicht gibt (klar als
    solche gekennzeichnet). Die Höhengrenze der Seite darf dafür steigen.
  - **Kupilka 8:** dritter harter Stab, kommt bald zu den Tests.
  - **Eigener Artikel** des Betreibers zu Stablänge, Metallmischung, Anwendungsbereich und Geschichte.
- **Vorbereitungsgrafik in „Feuerstahl richtig benutzen“, zurückgestellt am 29.12.2026:** Sie fragt wie der Sicherheitscheck
  nach Erlaubnis, Wetter und Löschwasser. In einer eigenen Runde prüfen, ob das so bleibt.
- **Clip der Handbewegung (29.12.2026):** Der Betreiber filmt ihn selbst (seine Sicht, Schabkante, ruhender Striker, frei
  zurückgezogener Stab). Danach in „Feuerstahl richtig benutzen“ einbauen.
- **Vier Diagramme für einen eigenen Artikel, zurückgestellt am 30.12.2026:** Sie warten auf den Artikel, den der Betreiber
  selbst schreibt (Arbeitstitel „Was ist ein Feuerstahl?“, frei änderbar). Die Entwürfe (SVG, Alt-Texte, Quellenliste) hat der
  Betreiber in seiner Datei `Neu_feuerstahl-diagramme-einbau.md`, im Repository liegen sie nicht. Alle vier brauchen eine
  englische Fassung und eine direkte Prüfung ihrer Quellen. Das Namensdiagramm aus derselben Datei ist seit #202 im Kauf-Artikel.
  Hinweis (02.01.2027): Wenn der eigene Artikel „Was ist ein Feuerstahl?“ steht, den Abschnitt „Was ist ein Feuerstahl und
  woraus besteht er?“ im Kauf-Artikel kürzen und dorthin verlinken.
  - **Zündmittel im Überblick** (Funken, Reibung, chemisch, optisch, Kompression, elektrisch): Für die Einteilung fehlt eine
    Quelle. Der Teil „Funken“ überschneidet sich mit der Tabelle im Kauf-Artikel.
  - **Woraus der Stab besteht** (von den Seltenerdmetallen bis zum Ferrocerium-Stab): Den Kern sagt der Kauf-Artikel schon
    in zwei Sätzen, Doppelung vermeiden.
  - **Vom Schlageisen zum Stab** (Zeitstrahl): „um 400, erster belegter Feuerstahl“ stimmt so nicht. brand-feuer.de
    nennt 400 v. Chr., laut feuerzeugservice.ch gibt es keinen Fund aus der Eisenzeit. Offen ist auch der Beginn der
    Zündsteine aus Treibach: 1907 laut Quellenliste des Betreibers, 1903 laut chemie.de („Treibacher Industrie AG“). Alle
    drei Seiten sind bisher nur aus Suchauszügen vom 29. und 30.12.2026 bekannt.
    1980, 1995 und 1997 sind Angaben des Herstellers Light My Fire.
  - **Was zum Set gehört** (Stab, Striker, optional Griff, Kordel, Pfeife): Der Betreiber will es aufheben (30.12.2026). Startseite
    und beschriftetes Foto zeigen die Teile schon. Die Kordel steht dort unter „optional“, im Glossar gehört die
    Verbindung zum Set.
