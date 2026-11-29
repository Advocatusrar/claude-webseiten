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
  und ihr Zusammenspiel mit Ferrocerium. Später kommen Messer als Striker und die
  Eignung verschiedener Messerstähle für Outdoor-Anwendungen hinzu.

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

## Abgleich mit dem Ist-Stand (29.11.2026, Stand `main` b268b46)

Legende: ✅ vorhanden · 🟡 teilweise · ❌ fehlt · ⚠️ Widerspruch zu bestehenden Regeln

| Ziel                                                                                                       | Ist-Stand                                                                                                                                                                                                                                                | Bewertung |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Deutsch und Englisch, umschaltbar                                                                          | Nur Deutsch (`sprache: 'de-DE'` in `site/src/site.ts`). `README.md` und `site/CLAUDE.md` beschreiben die Seite als deutschsprachig. Keine Sprachumschaltung, keine englischen Texte.                                                                     | ❌ ⚠️     |
| Themenbereiche „Funken“ und „Stahl“                                                                        | Themen sind `feuerstahl`, `striker`, `verbindung`, `sicherheit`, `recht` (`site/src/content.config.ts`). Kein Thema Zunder oder Feuer, keine Materialfragen zu Stahl, keine Gliederung in zwei Bereiche.                                                 | 🟡        |
| Schwerpunkt Vergleich von Feuerstahl-Sets                                                                  | Seite `/vergleichstest/` mit Produkttabelle und Testmethodik. Kategorie `set` ist im Schema vorhanden. Es ist noch kein Produkt erfasst und keins getestet.                                                                                              | 🟡        |
| Zielgruppen: Outdoor, Einsteiger, Linkshänder, Eltern nach dem Feuerkurs, Hersteller                       | Zielgruppen sind `outdoor`, `bushcraft`, `selbstversorger`, `survival`, `eltern-kinder`, `linkshaender`. Es fehlen Einsteiger und Hersteller. Bushcraft, Selbstversorger und Survival stehen nicht im Ziel. Der Feuerkurs kommt auf der Seite nicht vor. | 🟡        |
| Empfehlungen aus eigener Erfahrung, in der Ich-Form                                                        | Texte sprechen von „wir“ und „Redaktion“ (Standard-Autor in `content.config.ts`).                                                                                                                                                                        | 🟡        |
| Rechner 1: Setup für meinen Einsatz (zwei Empfehlungen, eine Alternative, Ideal)                           | Fehlt. Vorhanden sind zwei andere Rechner: Lebensdauer eines Stabs und Stabgröße nach Alter. Alle Rechnerwerte sind noch `annahme`.                                                                                                                      | ❌        |
| Rechner 2: eigenes Set verbessern (Dropdowns, Liste verengt sich, Funkenanzahl und Glühdauer im Vergleich) | Fehlt. Das Produktschema kennt keine Funkenanzahl, keine Glühdauer, keine Schnurlänge, kein Paracord, keine nutzbare Stablänge und keine Griffform. Für Funken gibt es nur eine Bewertung von 1 bis 5.                                                   | ❌        |
| Rangliste der erhältlichen, getesteten Sets je Einsatz, mit Verbesserungsvorschlägen                       | Fehlt. Die Produkttabelle hat keine Einsatzzuordnung, kein Feld „erhältlich“ und kein Feld für Verbesserungsvorschläge (nur `notizen`).                                                                                                                  | ❌        |
| Testbedingungen und Messwerte dokumentiert                                                                 | Testmethodik mit Protokollkopf, Bedingungen und Messgrößen vorhanden (`site/src/texte/testmethodik.md`).                                                                                                                                                 | ✅        |
| Glühende Teilchen, Zünderfolg mit feuchter Birkenrinde                                                     | Die Methodik misst Züge bis zur Zündung mit Standardzunder und einen Nässetest. Anzahl und Glühdauer der Teilchen und Naturzunder bei Feuchte sind nicht vorgesehen.                                                                                     | ❌        |
| Grafiken als PNG in Artikeln                                                                               | Technisch möglich, Bilder liegen im Repository. Es gibt noch keine Diagramme und keinen festgelegten Ablauf, wie Rohdaten zur Grafik werden.                                                                                                             | 🟡        |
| Zielkonflikte in Artikeln, Fußnote am Rechner                                                              | Rechner zeigen Status und Quellen je Wert, aber keine Fußnoten zu Zielkonflikten.                                                                                                                                                                        | ❌        |
| Anleitungen und Blogartikel                                                                                | Blog mit 2 veröffentlichten Artikeln und 2 Entwürfen, alle ohne eigene Tests (`testbasiert: false`).                                                                                                                                                     | 🟡        |
| Ansprechend, schnelle Antworten                                                                            | Eigenes Design, Antwort zuerst als Stilregel, Barrierefreiheitsprüfung in den Browsertests.                                                                                                                                                              | ✅        |
| Rückmeldung und Modellvorschläge per Kontakt                                                               | Kontaktseite mit E-Mail-Adresse, nennt ausdrücklich Produktvorschläge. Kein Formular, keine Analyse-Dienste.                                                                                                                                             | ✅        |
| Erfolg prüfen mit ausgewählten Lesern                                                                      | Findet außerhalb der Seite statt und braucht kein Tracking.                                                                                                                                                                                              | ✅        |

## Offene Entscheidungen vor der Umsetzung

1. **Zweisprachigkeit:** Aufbau der englischen Fassung (z. B. `/en/`), was übersetzt
   wird (alles oder zuerst Rechner und Vergleich) und wer die Übersetzung prüft.
   `README.md`, `site/CLAUDE.md` und Impressum/Datenschutz müssen dann angepasst werden.
2. **Zielgruppen:** Einsteiger und Hersteller aufnehmen. Bushcraft, Selbstversorger und
   Survival behalten, zusammenfassen oder streichen.
3. **Bestehende Rechner:** Lebensdauer und Stabgröße nach Alter behalten, umbauen oder
   ersetzen.
4. **Datenmodell für Tests:** neue Messgrößen (Funkenanzahl, Glühdauer, Zünderfolg mit
   Naturzunder, nutzbare Stablänge, Schnurlänge, Paracord, Griff, Einsatzzwecke,
   erhältlich, Verbesserungsvorschläge) und wie sie gemessen werden. Die Methodik muss
   dafür ergänzt werden.
5. **Einsatzzwecke:** feste Liste der Einsätze, nach denen Rechner 1 und die Rangliste
   filtern.
6. **Reihenfolge:** Vorschlag: erst Datenmodell und Methodik, dann Rangliste, dann
   Rechner 1, dann Rechner 2, Englisch parallel oder danach. Jeder Baustein bekommt
   vorher eine Spezifikation mit Akzeptanzkriterien.
