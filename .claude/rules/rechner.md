---
paths:
  - 'site/src/data/rechner.json'
  - 'site/src/lib/{rechner,rechner-en,rechner-marke,rechner-schnur-texte,rechner-staebe,regler,rechner-uebergabe,finder-fragment}.ts'
  - 'site/src/components/Rechner*.astro'
  - 'site/src/components/StabUebrig.astro'
  - 'site/src/pages/{rechner,nach-dem-feuerkurs}.astro'
  - 'site/src/pages/en/{calculators,after-the-fire-lighting-course}.astro'
  - 'site/src/pages/{index,vergleichstest}.astro'
  - 'site/src/pages/en/{index,comparison}.astro'
  - 'site/src/content/blog/{feuerstahl-mit-kindern,feuerstahl-worauf-achten,verbindung-shockcord-worauf-achten}.md'
  - 'site/src/content/blog-en/{ferro-rods-with-children,buying-a-ferro-rod,paracord-or-shock-cord}.md'
---

# Rechner

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

Rechenlogik nur in `src/lib/rechner.ts` ändern (wird von Server und Browser gemeinsam genutzt).

## Seiten, Anker und Links

- Beide Rechner stehen auf `/rechner/` und `/en/calculators/` (`src/pages/rechner.astro`, `src/pages/en/calculators.astro`;
  Komponenten `RechnerLebensdauer*`, `RechnerAlter*`). Der Altersrechner gilt dort ab 18 Jahren, für 5 bis 17 Jahre steht er auf
  „Nach dem Feuerkurs“. Unter beiden verlinken
  `/rechner/` und `/en/calculators/` den Schnur-Rechner im Artikel ihrer Sprache (`#rechner-schnur`).
- Unter der H1 von `/rechner/` und `/en/calculators/` stehen zwei Zweitknöpfe (`.kopf-sprung`), „Lebensdauer“ und „Stablänge nach
  Alter“ (englisch „Rod life“ und „Rod length by age“). Sie springen zu `#rechner-lebensdauer` und `#rechner-alter`. Bei 390 × 844
  stehen beide und die Auswahl „Welcher Stab?“ im ersten Bildschirm (Entscheidung vom 31.12.2026).
- „So rechnet der Rechner“ und „Parameter“ sind aufklappbar (auf „Nach dem Feuerkurs“ dazu „Alle Altersgruppen“):
  `<details class="aufklapp">`, zu Beginn zugeklappt, ohne Skript. Der Titel steht als `<h3 class="aufklapp-titel">` in der
  `<summary>`, damit die Überschriftennavigation ihn erreicht.
- Anker: `#rechner-lebensdauer` und `#rechner-alter`, in beiden Sprachen gleich, dazu `#stab-uebrig` (die Startseiten
  verlinken ihn seit 27.12.2026 nicht mehr, „Dein Feuerstahl-Set“ führt dort zu Artikeln). Die Vergleichsseite hat nur einen kurzen
  Hinweisabschnitt mit Link. Er steht seit 31.12.2026 unter den Set-Karten, direkt vor „So teste ich“, damit oben der grün gefüllte Knopf
  „Zu den gemessenen Sets“ als einziger gefüllter Knopf auffällt. Seine id `rechner` (englisch `calculators`) und die leeren `<span id="rechner-lebensdauer">` und
  `<span id="rechner-alter">` darin bleiben, sie fangen alte Links auf.

| Link auf                       | aus `src/texte/`                                   | aus Artikeln                                          |
| ------------------------------ | -------------------------------------------------- | ----------------------------------------------------- |
| Lebensdauer                    | `../rechner/#rechner-lebensdauer`                  | `../../rechner/#rechner-lebensdauer`                  |
| Lebensdauer, englisch          | `../calculators/#rechner-lebensdauer`              | `../../calculators/#rechner-lebensdauer`              |
| Alter (Kinder und Jugendliche) | `../nach-dem-feuerkurs/#rechner-alter`             | `../../nach-dem-feuerkurs/#rechner-alter`             |
| Alter, englisch                | `../after-the-fire-lighting-course/#rechner-alter` | `../../after-the-fire-lighting-course/#rechner-alter` |

## Eingaben

Entscheidung vom 25.12.2026:

- Der Hinweis „Außerhalb des Bereichs“ am Zahlenfeld erscheint erst nach etwa 0,8 s Tipppause, ebenso der Hinweis
  bei leerem Feld oder einzelnem Komma. Andere ungültige Zeichen meldet das Feld sofort.
- Beim Verlassen des Felds wird der Wert sofort korrigiert. Der Text dazu („Auf 80 Jahre begrenzt. …“) erscheint nach dem Klick oder
  Tipp, der das Feld verlässt, sonst rutscht dessen Ziel weg. Ebenso die Zeile zur Auswahl („Wert geändert: …“), der
  Hinweis zum gemessenen Bereich und das Ergebnis (`nachDemDruck` in `src/lib/regler.ts`): Bis nach dem Loslassen ändert
  nichts Sichtbares seine Höhe. Auswahl und Ansage für Bildschirmleser folgen sofort. Sichtbares, das eine Rechnung
  ändert, läuft deshalb über `setzeText` oder `zeigeAn`, nicht direkt ins DOM. Mit Tastatur (Tab, Enter) und beim Ziehen
  eines Schiebers ändern sich Ergebnis und eine sichtbare Zeile zur Auswahl sofort (Entscheidung vom 27.12.2026), auch wenn
  derselbe Druck gerade ein Zahlenfeld verlassen hat. Hält er den Schieber nur, folgt das Ergebnis darunter sofort, die Zeile
  darüber erst nach dem Loslassen.
- Deutsche Hinweise sagen „mit dem Wert N“, wenn die Einheit ein Wort ist oder fehlt; „mm“ und „cm“ bleiben („mit 10 mm“).
- Nach „Zurück“ passen Regler, Zahlenfeld, Händigkeit und Ergebnis zusammen: Lädt der Browser die Seite neu, steht alles auf den
  Standardwerten; holt er sie aus seinem Zwischenspeicher, bleiben alle Eingaben.

**Absatz zu Set und Kauf** (Entscheidung vom 02.01.2027): `/rechner/` und `/en/calculators/` enden mit einem eigenen Absatz
hinter dem zum Schnur-Rechner: „Welches Set passt zu dir? Das zeigt der Set-Finder. Worauf du beim Kauf achtest, steht im
Artikel Feuerstahl kaufen: Worauf du achten solltest.“ Der Titel kommt aus dem Artikel und steht ohne Anführungszeichen; ist
der Artikel ein Entwurf, entfällt der zweite Satz.

## Eingaben mitnehmen

Entscheidung vom 02.01.2027 (`src/lib/rechner-uebergabe.ts`, jeder Rechner ruft `verbindeUebergabe` am Ende seines Skripts auf):

- **Zum Schnur-Rechner** geht von `/rechner/` und `/en/calculators/` nur der gewählte Stab mit: `#rechner-schnur&stab=…` am Link mit
  `data-schnur-link`. Maße und Striker stellt der Schnur-Rechner selbst ein. „Eigener Stab“, Alter und Hand gehen nicht mit, dort gibt
  es kein Feld dafür. Ein Stab ohne Schnurloch fehlt dort, es bleibt bei „Eigener Stab“.
- **Sprachlink** auf `/rechner/`, „Nach dem Feuerkurs“, im Schnur-Artikel und den englischen Seiten: alle Eingaben aller Rechner der
  Seite, aber nur, was von den Startwerten abweicht, Zahlen mit Punkt (`#stab=…&alter=45&hand=links`). Unangetastet und ohne
  JavaScript stehen beide Links wie ausgeliefert.
- **Am Ziel** übernimmt das Skript nur Werte, die ein Feld als Option hat oder die als Zahl in seinen Grenzen liegen, über die
  Ereignisse der Felder und ohne Ansage für Bildschirmleser. Nie als HTML oder Selektor verwenden. Danach entfernt es sie ohne neuen
  Verlaufseintrag aus der Adresse (Sprung zu `#rechner-schnur` oder kein Fragment): Neu laden setzt auf die Standardwerte. Andere
  Fragmente, etwa Sprungmarken, bleiben unberührt.
- Ein neues Eingabefeld geht von selbst mit (`data-zahl`, `data-stab`, `data-striker`), eine neue Gruppe von Radioknöpfen braucht
  einen Namen in `GRUPPEN`. Nichts wird gespeichert oder gesendet; die Datenschutzerklärung nennt die Adresse.
- Der Link zum Set-Finder und dessen Sprachlink laufen getrennt davon (`finder-fragment.ts`, `set-finder.md`).

## Lebensdauer-Rechner

Gliederung und Festlegungen des Betreibers vom 22.12.2026:

- Reihenfolge: H2 und genau ein Satz; Auswahl „Welcher Stab?“ (natives `<select>`); Eingaben; Ergebnis; „So rechnet der Rechner“ und
  „Parameter“ eingeklappt. Die Auswahl ist der erste Bedienschritt im Rechner und bei 390 × 844 ohne Scrollen sichtbar.
- Zwischen Ergebnis und „So rechnet der Rechner“ steht sichtbar „Wie viel Stab bleibt übrig?“ (`StabUebrig.astro`, `#stab-uebrig`,
  Entscheidung vom 23.12.2026), nur hier: ein gemessener Stab (Beast 8) mit Gesamtlänge, Griff, Länge zum Schaben, Anteil und
  „Eigene Messung, Stand <Datum>“. Alle Werte und das Datum kommen beim Bauen aus den Produktdaten (`messungen`).
- Auswahl: „Eigener Stab“ (Standard: 6 cm nutzbare Stablänge, 10 mm Durchmesser) oder ein gemessener Stab aus
  `src/content/produkte/stab-*.json` (`src/lib/rechner-staebe.ts`). Er füllt beide Werte und zeigt eine Zeile zu Griff und
  Paracordverlängerung am Stab (ohne Schnurloch „kein Schnurloch“), alles aus den Produktdaten. Ändert der Leser einen der beiden
  Werte, springt die Auswahl auf „Eigener Stab“, und die Zeile sagt das (auch in der Ansage für Bildschirmleser).
- Eingegeben wird die nutzbare Stablänge in cm (nicht die Gesamtlänge). Gerechnet wird mit den exakten Messwerten; der Regler geht
  in Schritten (`step`), Werte behalten die feinere Genauigkeit (`genau`).
- Ergebnis als Spanne: ein Satz und die Kacheln Züge, Zündungen, Dauer. Dauer mit beiden Enden in Wochen, wenn das kleinere Ende
  unter einem Jahr liegt, sonst in Jahren. Gerundet: Züge, Zündungen und Wochen ab 1.000 auf 100, ab 100 auf 10; Jahre unter 10
  auf halbe, sonst ganze, über 100 „über 100“.
- Sichtbarer Hinweis „Grobe Schätzung“: Abtrag pro Zug aus einem fremden Hobbytest mit zwei Stäben und kräftigen Schlägen,
  Dichte und Rest-Durchmesser angenommen, der wirkliche Abtrag hängt von Stab, Striker, Druck und Technik ab. Jede Aussage steht
  im Rechner nur einmal.
- „So rechnet der Rechner“: Formel, Annahme des gleichmäßigen Abtrags, Volumen und Masse als Zwischenwerte.
- Parameter: Abtrag 6 bis 15 mg (`quelle`: Trueprepper, 0,1 oz geteilt durch 460 und 190 Schläge; URL und Abrufdatum wie im
  Kauf-Artikel), Dichte 6,0 und Rest-Durchmesser 3 mm (`annahme`). `wert` ist eine Spanne `{ "min", "max" }` oder ein Einzelwert.
- Blanke Stäbe werden nicht umgedreht (kein eigener Fall). Abtrag und Dichte misst der Betreiber später selbst; die Website nennt
  dafür keinen Termin.

## Schnur-Rechner

„Wie lang muss die Schnur sein?“ (`RechnerSchnur.astro`, Anker `#rechner-schnur` in beiden Sprachen, Entscheidung vom 27.12.2026, englisch seit
28.12.2026):

- Er steht nur in Artikeln, an der Marke `<!-- rechner-schnur -->` als eigenem Absatz, nicht in Liste oder Zitat. Markdown-Fassung:
  statt der Marke ein Satz mit Link; RSS enthält keinen Artikeltext. Die Marke steht in
  `verbindung-shockcord-worauf-achten.md` am Ende von „Paracord oder Shockcord?“ und in der Übersetzung
  `blog-en/paracord-or-shock-cord.md` an derselben Stelle.
- Beide Sprachen nutzen dieselbe Komponente (`sprache="en"`, `data-sprache="en"` am `<section>`), Skript und Rechnung.
  Texte in beiden Sprachen und die englischen Feldnamen stehen in `src/lib/rechner-schnur-texte.ts`, die deutschen Feldnamen
  in `rechner.json`. Englisch mit Dezimalpunkt und den Begriffen aus `docs/glossar.md`; die Schnursorte heißt dort „550“
  statt „550er“.
- Zuglänge = 23,62 + 0,786 × Gesamtlänge des Stabs (cm), berechnet aus eigenen Messungen (nicht `gemessen`). Schlaufe =
  Zuglänge + beide Griffverlängerungen + Reserve (Paracord 5, Shockcord 0). Zuschnitt = 2 × (Schlaufe + 5 für den Knoten),
  auf ganze cm aufgerundet. Reserve und Knoten sind `regel`. Alles im Block `schnur` von `src/data/rechner.json` mit eigenem
  `stand`; das `stand` oben in der Datei steht auf `/rechner/` beim Lebensdauer-Rechner und bleibt bei Änderungen an diesem
  Block.
- Stäbe (mit Schnurloch) und Striker kommen aus den Produktdaten (`schnurTeile()`), ein gewählter Stab stellt den Striker seines Sets
  ein. Grenzen: Gesamtlänge 5 bis 30 cm, Griffverlängerung 0 bis 20 cm; außerhalb von 9,5 bis 23,3 cm Gesamtlänge ein Hinweis.
- Sichtbar heißt die Länge „Zuglänge“, nicht „Zug“. Der Rechner hat keinen Satz zum Tragen um den Hals, der steht nur im
  Kinderartikel.
- Auf der Seite heißt es „Griffverlängerung“ (einmal mit „Paracordverlängerung“ in Klammern). Zahlenfelder ohne Regler, Verhalten wie
  unter „Eingaben“. Die beiden Griffverlängerungen stehen nebeneinander (`.regler-paar`, ohne Platz untereinander). Der Bereich
  unter den Feldern ist nur für Bildschirmleser da.
- Lochprüfung, nur bei Paracord: Feld „Kleinstes Loch an Stab und Striker“ (1 bis 15 mm, zwei Nachkommastellen, darf leer sein,
  `data-leer`), bei gemessenem Stab und Striker mit dem kleineren `loch_mm` der Produktdateien gefüllt, mit eigenem Teil leer (ein
  vom Leser getippter Wert bleibt im Feld). Ist genau eines der beiden Teile gemessen, rechnet die Ergebniszeile (sichtbar und in
  der Ansage) mit dem kleineren Wert aus Eingabe und Loch des gemessenen Teils, sonst mit der Eingabe (Betreiber, 27.12.2026).
  Eine Ergebniszeile nennt das
  dickste Paracord, das dünner als das Loch ist. Ausnahme (Betreiber, 27.12.2026, selbst ausprobiert): 425er (3 mm) ist weich
  genug und geht auch durch das 2,74-mm-Loch des Wildo-Strikers (`weich.ab_mm`, `regel`); von 2,74 bis 3 mm heißt die Zeile
  „…, weil es weich genug ist.“ Nicht auf andere Schnüre oder kleinere Löcher hochrechnen. Schnurdicken in
  `schnur.loch.paracords` (`quelle`); die Quellen stehen auf der Seite in der Quellenliste des Artikels.

## Parameter

Die Werte stehen in `src/data/rechner.json`. Jeder Parameter des Lebensdauer-Rechners hat einen
`status` (die Altersgruppen haben nur `laenge_status: regel`, siehe unten):

| Status     | Bedeutung                      | Anzeige                                                                                                                                                                           |
| ---------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `annahme`  | Platzhalter, noch nicht belegt | „Annahme“; im Lebensdauer-Rechner nennt der sichtbare Hinweis „Grobe Schätzung“ die angenommenen Werte; im Altersrechner Ergebnis als „vorläufiger Richtwert“, nie als Empfehlung |
| `quelle`   | belegter Literaturwert         | „Quelle“ mit Link; `quelle` als URL oder `{ "titel", "url", "abgerufen" }`                                                                                                        |
| `gemessen` | eigene Messung des Betreibers  | „Eigene Messung“                                                                                                                                                                  |
| `regel`    | Regel des Betreibers           | „Meine Regel“ (als `laenge_status` einer Altersgruppe, siehe unten, und als `status` von Knoten und Reserve im Block `schnur`)                                                    |

Optionale Felder wie `begruendung`, `hinweis`, `quelle`/`quellen` und `handmasse`
werden angezeigt, wenn sie vorhanden sind. `gemessen` setzen nur Menschen nach einer
eigenen Messung. `stand` oben in der Datei bei jeder Änderung anpassen (Ausnahme: Block `schnur`, siehe oben).

Altersrechner (`stablaenge_nach_alter`, Entscheidung des Betreibers vom 18.12.2026): Die Längen sind die
Mindest-Gesamtlänge des Stabs und eine Regel des Betreibers: 5 bis 8 Jahre mindestens 20 cm, 9 bis 11 Jahre 15 cm, 12 bis 14 Jahre
12 cm, 15 bis 17 Jahre 9,5 cm (Hinweis „Nach meiner Einschätzung darf es ab diesem Alter auch ein härterer Stab sein.“, als Einschätzung
gekennzeichnet, Entscheidung vom 23.12.2026; ohne Markennamen), ab 18 Jahren 7,5 cm. Jede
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

„Nach dem Feuerkurs“, Aufbau (Entscheidung vom 01.01.2027): Die Seite gilt für alle, die einen Feuerkurs beim Betreiber besucht
haben, und für Eltern, die mit ihrem Kind weiter üben. Reihenfolge: Einleitung (mit Link auf `/rechner/#rechner-alter` für
Übende ab 18), Sicherheitspunkte, „Das Set aus deinem Kurs“, Stablänge nach Alter, Checkliste, „Und die gemessenen Sets?“.
Alles ist sichtbar, eingeklappt nur, was im Rechner eingeklappt ist. „Das Set aus deinem Kurs“ ist Text des Betreibers: Seine Striker
im Kurs (Wildo, für die harten Stäbe Sharpal 129N) und zwei Verbesserungen. Beim Striker steht „Stand Januar 2027 gibt es ihn
nicht einzeln, nur im Set Wildo Fire-Flash Pro Large.“ (Aussage des Betreibers, 01.01.2027; Wortlaut mit Stand vom
02.01.2027). Name, Ort und Link des Kurses, Einladungen und
Kursanfragen kommen nicht auf die Website (Entscheidung vom 23.12.2026).

„Nach dem Feuerkurs“, Abschnitt zu den gemessenen Sets (Entscheidungen vom 31.12.2026):

- Der Link zum Set-Finder trägt per Skript die Altersgruppe und die gewählte Hand des Altersrechners als Fragment
  (`#alter=9-11&hand=links`, „Keine Angabe“ ohne `hand`, `src/lib/finder-fragment.ts`), schon beim Laden und nach jeder
  Änderung. Im ausgelieferten HTML steht er ohne Fragment.
- Direkt hinter „… gelten als kinderfreundlich.“ steht „Beim Ödland gilt das nur für die Stablänge: Der Striker hat nur eine
  scharfe Kante. Ich empfehle dort einen anderen Striker und eine längere Schnur.“ (wörtlich freigegeben), nur solange der
  Ödland XXL 20 cm als kinderfreundlich gilt und genau eine gemessene scharfe Kante hat.

Aufsicht (Entscheidung vom 18.12.2026): Das Ergebnis des Altersrechners hat keine Zeile zur Aufsicht (auch nicht in der
Ansage für Bildschirmleser) und die Tabelle keine Spalte dazu. Der feste Aufsichtssatz („Ein Kind schlägt Funken nur, wenn ein
Erwachsener direkt daneben sitzt, nicht abgelenkt ist und sofort eingreifen kann.“) steht voll in den Sicherheitspunkten von „Nach dem
Feuerkurs“, auf der Startseite („Sicherheit zuerst“), im Kinderartikel („Kurz gesagt“) und im Sicherheitscheck von „Feuerstahl richtig benutzen“. Die Checkliste (auf „Nach dem Feuerkurs“ und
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
