---
paths:
  - 'site/src/data/rechner.json'
  - 'site/src/lib/{rechner,rechner-en,regler}.ts'
  - 'site/src/components/Rechner*.astro'
  - 'site/src/pages/{rechner,nach-dem-feuerkurs}.astro'
  - 'site/src/pages/en/{calculators,after-the-fire-lighting-course}.astro'
  - 'site/src/pages/{index,vergleichstest}.astro'
  - 'site/src/pages/en/{index,comparison}.astro'
  - 'site/src/content/blog/{feuerstahl-mit-kindern,feuerstahl-worauf-achten}.md'
  - 'site/src/content/blog-en/{ferro-rods-with-children,buying-a-ferro-rod}.md'
---

# Rechner

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

Rechenlogik nur in `src/lib/rechner.ts` ändern (wird von Server und Browser gemeinsam genutzt).

## Seiten, Anker und Links

- Beide Rechner stehen auf `/rechner/` und `/en/calculators/` (`src/pages/rechner.astro`, `src/pages/en/calculators.astro`;
  Komponenten `RechnerLebensdauer*`, `RechnerAlter*`). Der Altersrechner gilt dort ab 18 Jahren, für 5 bis 17 Jahre steht er auf
  „Nach dem Feuerkurs“.
- „So rechnet der Rechner“ und „Parameter“ sind aufklappbar (auf „Nach dem Feuerkurs“ dazu „Alle Altersgruppen“):
  `<details class="aufklapp">`, zu Beginn zugeklappt, ohne Skript. Der Titel steht als `<h3 class="aufklapp-titel">` in der
  `<summary>`, damit die Überschriftennavigation ihn erreicht.
- Anker: `#rechner-lebensdauer` und `#rechner-alter`, in beiden Sprachen gleich. Die Vergleichsseite hat nur einen kurzen
  Hinweisabschnitt mit Link; seine id `rechner` (englisch `calculators`) und die leeren `<span id="rechner-lebensdauer">` und
  `<span id="rechner-alter">` darin bleiben, sie fangen alte Links auf.

| Link auf                       | aus `src/texte/`                                   | aus Artikeln                                          |
| ------------------------------ | -------------------------------------------------- | ----------------------------------------------------- |
| Lebensdauer                    | `../rechner/#rechner-lebensdauer`                  | `../../rechner/#rechner-lebensdauer`                  |
| Lebensdauer, englisch          | `../calculators/#rechner-lebensdauer`              | `../../calculators/#rechner-lebensdauer`              |
| Alter (Kinder und Jugendliche) | `../nach-dem-feuerkurs/#rechner-alter`             | `../../nach-dem-feuerkurs/#rechner-alter`             |
| Alter, englisch                | `../after-the-fire-lighting-course/#rechner-alter` | `../../after-the-fire-lighting-course/#rechner-alter` |

## Parameter

Die Werte stehen in `src/data/rechner.json`. Jeder Parameter des Lebensdauer-Rechners hat einen
`status` (die Altersgruppen haben nur `laenge_status: regel`, siehe unten):

| Status     | Bedeutung                      | Anzeige                                                                                                                                                                                           |
| ---------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `annahme`  | Platzhalter, noch nicht belegt | „Annahme“, plus Hinweis „Vorläufige Werte“ über dem Lebensdauer-Rechner (sagt „Alle“ oder „Einige“); Ergebnis als „vorläufiger Richtwert“ bzw. „mit den vorläufigen Annahmen“, nie als Empfehlung |
| `quelle`   | belegter Literaturwert         | „Quelle“ mit Link; `quelle` als URL oder `{ "titel", "url", "abgerufen" }`                                                                                                                        |
| `gemessen` | eigene Messung des Betreibers  | „Eigene Messung“                                                                                                                                                                                  |
| `regel`    | Regel des Betreibers           | „Meine Regel“ (nur als `laenge_status` einer Altersgruppe, siehe unten)                                                                                                                           |

Optionale Felder wie `begruendung`, `hinweis`, `quelle`/`quellen` und `handmasse`
werden angezeigt, wenn sie vorhanden sind. `gemessen` setzen nur Menschen nach einer
eigenen Messung. `stand` oben in der Datei bei jeder Änderung anpassen.

Altersrechner (`stablaenge_nach_alter`, Entscheidung des Betreibers vom 18.12.2026): Die Längen sind die
Mindest-Gesamtlänge des Stabs und eine Regel des Betreibers: 5 bis 8 Jahre mindestens 20 cm, 9 bis 11 Jahre 15 cm, 12 bis 14 Jahre
12 cm, 15 bis 17 Jahre 9,5 cm (ab diesem Alter darf es auch ein härterer Stab sein, ohne Markennamen), ab 18 Jahren 7,5 cm. Jede
Gruppe hat `laenge_status: regel`; `laenge_mm` hat nur `min` („ab 200 mm“, `spanneText`), der optionale `hinweis` einer Gruppe steht
in deren Ergebnis (Übersetzung in `hinweisEn()` in `src/lib/rechner-en.ts`; unbekannter Text bricht den Build ab). Der
Altersrechner zeigt keinen Durchmesser, keine Aufsicht, keine Herkunft der Werte und keinen Kasten „Vorläufige Werte“. Im Ergebnis
steht „Stand: <Datum>“ (EN „As of <date>“) aus `stablaenge_nach_alter.stand`; das Datum bei jeder Änderung der Längen anpassen. Das
Ergebnis sagt „meine Regel“. Längen werden in cm angezeigt (`laengeCmText()`), die Daten bleiben in mm. Die Tabelle „Alle
Altersgruppen“ hat die Spalten Alter und Mindestlänge; `status` und `quelle` je Gruppe sind im Typ möglich, die Seite zeigt sie nicht.

Zwei Altersbereiche aus einer Datei: `regler.kinder` (5 bis 17, Standard 10) gilt auf „Nach dem Feuerkurs“ (Eigenschaft `kinderSeite`
von `RechnerAlter` / `RechnerAlterEn`), `regler.erwachsene` (18 bis 80, Standard 30) auf `/rechner/` und `/en/calculators/`. Die
Seite zeigt nur die Gruppen, die den Reglerbereich berühren (`gruppenImBereich()`); die Tabelle „Alle Altersgruppen“ gibt es nur, wenn
das mehr als eine Gruppe ist (also nur auf „Nach dem Feuerkurs“). Die letzte Gruppe heißt „ab 18 Jahren“ (`altersgruppeText()`, die
höchste Altersangabe der Daten), die letzte Kindergruppe „15 bis 17 Jahre“. Auf `/rechner/` steht über dem Regler der Satz „Für Kinder und
Jugendliche von 5 bis 17 Jahren: Stablänge nach Alter auf der Seite Nach dem Feuerkurs.“ mit Link auf `/nach-dem-feuerkurs/#rechner-alter`
(die Zahlen kommen aus `regler.kinder`). Der Satz „Die Werte sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das
entscheidet die Aufsicht.“ steht in der Einleitung des Rechners nur auf „Nach dem Feuerkurs“.

Aufsicht (Entscheidung vom 18.12.2026): Das Ergebnis des Altersrechners hat keine Zeile zur Aufsicht (auch nicht in der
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
verlinken auf „Nach dem Feuerkurs“. „Feuerstahl kaufen: Worauf du achten solltest“ und seine Übersetzung nennen sie nicht
(Stand 22.12.2026): Die Kauftabelle nennt nur die 7,5 cm für Erwachsene („meine Regel“), für Kinder verlinken Tabelle und
Sicherheitspunkte auf den Rechner auf „Nach dem Feuerkurs“. Die Mess-Einstufung der Sets
für Kinder und Linkshänder kommt nicht aus dieser Datei, sondern aus `tools/messdaten-import.py` (`eignung_set()`).
