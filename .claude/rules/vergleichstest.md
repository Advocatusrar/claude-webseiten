---
paths:
  - 'site/src/components/Messdaten.astro'
  - 'site/src/pages/**/{vergleichstest,comparison,testmethode,test-method,unnuetzes-wissen,useless-knowledge}.astro'
  - 'site/src/components/UnnuetzesWissen.astro'
  - 'site/src/lib/{messdaten,set-fotos,set-hinweise,methode}.ts'
  - 'site/src/texte/**/testmethodik.md'
  - 'site/src/styles/global.css'
  - 'site/src/layouts/Produktseite.astro'
---

# Vergleichstest

Pfade wie `src/…` und `tests/…` gelten ab `site/`, `docs/…` und `tools/…` ab der Repo-Wurzel.

## Set-Karten

Der Abschnitt „Sets (13)“ des Vergleichstests (`src/components/Messdaten.astro`, Stil in `global.css` unter `.set-karte*`) ist
eine Liste von Karten: eine Karte mit Rahmen je Set (`ul` > `li`, `id` der Karte =
Produkt-id des Sets). Überschriftenfolge `h3` „Sets“, `h4` Name des Sets (Link auf die Produktseite, wenn es sie gibt), `h5`
die Blöcke unter „Alle Maße“.

- **Reihenfolge:** nach der Gesamtplatzierung (`mittlerePlatz()` in `src/lib/messdaten.ts`), bei gleichem Platz nach
  Name. Der Satz unter „Sets (13)“ nennt die Sortierung und rechnet den Platz vor; der Rechensatz steht in `PLATZ_HINWEIS`
  (`src/lib/messdaten.ts`) und ist dieselbe Quelle wie der Hinweis unter „Plätze je Messwert“ auf der Produktseite. Er nennt die
  fünf Werte („Die Gesamtplatzierung ergibt sich aus dem Durchschnitt der Plätze bei fünf Werten: nutzbare Stablänge, Gesamtlänge des Stabs,
  freie Schnur, Durchmesser des Stabs und Griff des Strikers. …“, Wortlaut vom 18.12.2026; der Name „Gesamtplatzierung“, englisch „overall rank“, gilt überall, auch als Beschriftung auf der Karte und, mit „(berechnet)“, als letzte Zeile der Tabelle „Plätze je Messwert“ der Produktseite). Die Namen entsprechen den Zeilen
  „Plätze je Messwert“ der Produktseite („Nutzbare Stablänge“, „Stab gesamt“, „Freie Schnur (berechnet)“, „Durchmesser Stab“,
  „Griff Striker“) nur dem Sinn nach, nicht Wort für Wort; wer eine dieser Zeilen oder den Satz ändert, prüft, dass beide
  denselben Wert meinen.
- **Feste Sätze unter „Sets (13)“** (Entscheidung des Betreibers vom 24.12.2026, nur auf der Vergleichsseite, nicht im Seitenkopf und
  nicht auf der Produktseite): direkt hinter `PLATZ_HINWEIS` „Die Gesamtplatzierung ist keine Bewertung der Qualität.“, im Absatz
  danach „Alle gemessenen Sets sind selbst gekauft, keins hat ein Hersteller gestellt.“ und „Welches Set zu dir passt, zeigt der
  Set-Finder.“ (Link). Der Satz zur Herkunft ist vom Betreiber bestätigt (einschließlich Sharpal 129N). Kommt je ein gestelltes Produkt
  dazu, muss er weg, in beiden Sprachen.
- **Wortwahl „Übersicht“:** Die Liste der Set-Karten heißt „Übersicht“ („Produktübersicht“ in der Meta-Beschreibung,
  „Vergleichsübersicht“ im Set-Finder), nicht „Tabelle“. „Tabelle“ bleibt für die Produkttabelle (Spalten „Linkshänder“,
  „Kinderfreundlich“) und die Tabellen der Produktseite.
- **Sichtbar auf der Karte:** Gesamtplatzierung („2 von 13, berechnet“; das „berechnet“ in kleiner Schrift, auf dem Handy unter der
  Zahl), nutzbare Stablänge mit Anteil („58 % berechnet“; unsichtbar für Screenreader „58 % der Gesamtlänge, berechnet“) und Balken auf einer Zeile nebeneinander, scharfe Kanten des
  Strikers, „Nutzbarer Griff am Striker“ in cm, „Puffer der Schnur“ in cm mit kleinem „berechnet“ hinter der
  Beschriftung, nicht hinter dem Wert, damit die Zeile bei 390 px einzeilig bleibt (negative Werte mit Vorzeichen; ohne Schnur
  steht „keine Schnur“ ohne „berechnet“; ruht der Puffer auf einer angenommenen Striker-Verlängerung
  (`striker_verlaengerung_annahme`, heute Ours Furtif), steht dort „berechnet, Annahme“; beide Zeilen Entscheidung des Betreibers
  vom 25.12.2026), die Marken „Für Kinder geeignet“ / „Für Linkshänder geeignet“ nur bei `ja`, als dunkelgrünes Band mit eingekerbtem Ende,
  goldenem Stern (Inline-SVG, `aria-hidden`, Farbe `--star-gold`) und weißer fetter Schrift in 1 rem (Variante C2, Entscheidung des
  Betreibers vom 18.12.2026). Die Marken stehen nebeneinander, wo Platz ist, sonst untereinander (auf dem Handy meist untereinander);
  der Text darf im Band umbrechen (`min-width: 0`). Alles andere steht je Karte unter „Alle Maße“; im Block „Eignung“ steht bei `ja` nur die Regel dahinter, die
  Marke „Annahme“ der freien Schnurlänge und des Puffers im Block „Schnur“ (hinter dem Wert).
  Die Zeile „Herkunft Durchmesser“ sagt bei jedem Stab „eigene Messung“: Durchmesser und Lochmaße hat der Betreiber selbst
  gemessen (Entscheidung vom 02.01.2027).
- **Hinweis unter dem Namen** (Entscheidung des Betreibers vom 25.12.2026): sichtbar auf der geschlossenen Karte, direkt unter
  dem Set-Namen (`src/lib/set-hinweise.ts`), was vom verkauften Set abweicht. Ohne Schnur oder Striker kommt er aus den Daten
  (`lieferumfangText()` des Set-Finders, heute Silent Bushcraft); fest eingetragen sind „Mit dem Wildo-Striker statt des
  Originalstrikers.“ (Ours Furtif) und die eigene Notiz „Von mir verlängerte Schnur.“ (Bushmen Hardy XL, optimiert), die
  dann nicht nochmals im Block „Schnur“ steht. Die anderen Karten haben keinen Hinweis. Eine eingetragene Produkt-id, die kein
  gemessenes Set ist, bricht den Build ab (`pruefeSetHinweise()`).
- **Hinweis unter der Marke** (Entscheidung des Betreibers vom 30.12.2026): sichtbar auf der geschlossenen Karte, direkt
  unter den Marken, heute nur beim Ödland XXL 20 cm (`MARKEN_HINWEISE` in `src/lib/set-hinweise.ts`): „‚Für Kinder
  geeignet‘ bezieht sich auf die Stablänge. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.“, mit
  Links auf den Striker-Artikel und den Schnur-Rechner. Das Zitat ist wörtlich die Marke der Karte und steht deshalb nur
  dort, wo die Marke steht; die Marke bleibt. Eine eingetragene Produkt-id, die kein gemessenes Set ist, bricht den Build
  ab (`pruefeSetHinweise()`).
- **Hinweis zum Striker** (Entscheidung vom 01.01.2027): sichtbar auf der geschlossenen Karte an derselben Stelle, auf einer
  Karte ohne Marken allein (`STRIKER_HINWEISE` in `src/lib/set-hinweise.ts`, auch für den Set-Finder). Silent Bushcraft XXXL +
  Sharpal 129N: „Der Stab ist für diesen Striker eigentlich zu weich: große Späne, wenige Funken. Für Kinder und Jugendliche
  bis 14 Jahre empfehle ich das Set trotzdem, ab 15 Jahren mit dem Wildo-Striker. Den Wildo-Striker gibt es nur im Set Wildo
  Fire-Flash Pro Large.“ (der letzte Satz Entscheidung vom 02.01.2027). Outdoor Ninja: „Der Striker hat nur eine scharfe Kante
  und wenig Griff. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.“ Das Ödland behält auf der Karte seinen
  Hinweis unter der Marke. Wo der Kinder-Artikel das Set mit dem Sharpal nennt, steht dazu: „Der Stab ist für den Sharpal
  eigentlich zu weich, für Kinder empfehle ich das Set trotzdem.“, auf „Nach dem Feuerkurs“: „Beim Silent Bushcraft XXXL ist
  der Stab für den Sharpal eigentlich zu weich, für Kinder empfehle ich das Set trotzdem.“ Ours Furtif XL +
  Wildo-Striker: „Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.“ (Entscheidung vom 02.01.2027).
- **Block „Eignung“** (Entscheidung des Betreibers vom 25.12.2026): Bei `ungeprueft` steht, was die Regeln des Betreibers aus
  den Messwerten ergeben; die Daten bleiben `ungeprueft`. Kinder: „Stablänge nach Alter“, „nach meiner Regel ab … Jahren lang
  genug“, mit dem jüngsten Alter aus `src/data/rechner.json`, dessen Mindestlänge die Gesamtlänge des Stabs erreicht
  (Vergleich wie im Set-Finder, ohne Runden auf mm). Liegt dieses Alter unter 18 und hat der Striker weniger scharfe Kanten,
  als der Set-Finder dort verlangt (`ANFAENGER_UND_UNTER_18_MIN_KANTEN`), steht dahinter „, im Set-Finder verlange ich unter
  18 aber auch mindestens zwei scharfe Kanten“. Linkshänder: „nur eine scharfe Kante am Striker, nach meiner Regel sind
  mindestens zwei nötig“ (`LINKSHAENDER_MIN_KANTEN`). Fehlt der Messwert, bleibt „noch nicht geprüft“. `ja`, `eingeschraenkt`
  und `nein` stehen wie in der Datei. Steht die Stufe für Kinder auf `ja` und hat der Striker weniger scharfe Kanten, als der
  Set-Finder unter 18 verlangt (heute nur Ödland), folgt auf die Regel derselbe Zusatz zum Set-Finder; die Marke „Für Kinder
  geeignet“ bleibt.
- **Einleitungssatz** (Entscheidung des Betreibers vom 25.12.2026): Als Beispiele für „Alle Maße“ nennt er den Durchmesser
  (Block „Stab“) und die freie Schnurlänge (Block „Schnur“).
- **Negativer Puffer:** Dass die freie Schnur dann rechnerisch nicht bis zur Stabspitze reicht, steht auf der Seite nur im
  Einleitungssatz vor den Karten, nicht noch einmal im Hinweiskasten darunter.
- **Keine „Mindestschnur“** (Entscheidung des Betreibers vom 25.12.2026): Wie viel Schnur nötig ist, richtet sich nach dem
  Zurückziehen des Stabs (Pullback). „Mindestschnur“ / „minimum cord length“ steht nirgends auf der Website; die Daten behalten
  `mindestschnur_cm`. Der Kasten unter den Karten sagt: „Der Puffer ist berechnet und noch nicht in der Praxis geprüft. Er sagt,
  wie viel Schnur rechnerisch über die Stabspitze hinaus bleibt. Wie viel Schnur du beim Zurückziehen des Stabs brauchst, sagt er
  nicht.“ Pullback-Messungen liefert der Betreiber: keine Zahlen dazu und auf der Website kein Termin. Ausnahme
  (Entscheidung vom 27.12.2026): Der Schnur-Rechner in Artikeln rechnet mit einer Formel für die Zuglänge, die aus diesen
  Messungen berechnet ist (`rechner.md`). Zweite Ausnahme (Entscheidung vom 01.01.2027): Unter den Schwächen des Beast 8 steht,
  dass der Werksschnur zum ganzen Zurückziehen „2,5 bis 9 cm“ fehlen, Zahlen aus dem Schnur-Artikel, mit Link auf den Rechner.
- **Vorschaubild:** Es steht links neben dem Namen (80 px breit), nur wenn das Set in `src/lib/set-fotos.ts` einen Eintrag hat
  (heute nur das Beast 8). Ist der Platz neben dem
  Foto zu knapp (sehr schmales Handy oder stark vergrößerte Schrift), steht es über dem Namen, damit kein Name mitten im Wort
  bricht (Entscheidung vom 23.12.2026; Container-Query in rem unter `.set-karte-kopf-bild` in `global.css`, Schwelle nach dem
  längsten Wort aller Set-Namen in DejaVu Sans, bei neuen Set-Namen prüfen). Ist ein Wort breiter als die ganze Karte
  (schmales Handy und Schrift ab etwa 150 %), bricht es weiterhin um, auch auf Karten ohne Foto. Weiteres Foto: Datei nach `src/assets/bilder/`, dort importieren, unter der Produkt-id des Sets
  eintragen (mit deutschem und englischem Alt-Text), in `docs/bildnachweise.md` aufnehmen. Eine Produkt-id, die kein gemessenes Set ist, bricht den Build
  ab (`pruefeSetFotos()`, aufgerufen von `vergleichstest.astro` und `en/comparison.astro`).
- **Anker:** Die `id` des Sets, `#sets`, die leeren Anker der früheren Tabellen (`staebe`, `staebe-caption`, `striker`, `striker-caption`, `sets-caption`;
  englisch `rods`, `rods-caption`, `strikers`, `strikers-caption`, `sets-caption`) und die ids der Stäbe und Striker am jeweiligen „Heimat“-Set bleiben.

## So teste ich

Die ausführliche Testmethode steht nur auf `/testmethode/` und `/en/test-method/` (Quelle `src/texte/testmethodik.md`, englisch
`src/texte/en/testmethodik.md`), auch die Tabelle „Messgrößen auf einen Blick“. Die Vergleichsseite hat unter „So teste ich“ nur die
Überschrift und einen Satz mit Link. Die Sprungmarke `#so-testen-wir` (englisch `#how-i-test`) bleibt für alte Links.
`tabelleNachUeberschrift()` in `src/lib/methode.ts` nutzt keine Seite; sie darf nur zusammen mit ihrem Test in
`tests/unit/testmethode.test.ts` entfallen.

**Textspalte** (Entscheidung vom 02.01.2027): Beide Seiten nutzen `container schmal` wie die Artikel, damit der Text bei
gleicher Fensterbreite an derselben Stelle beginnt. Ebenso `/unnuetzes-wissen/` und `/en/useless-knowledge/`. Rechner,
Vergleichstest und Set-Finder behalten den breiten Rahmen.

**Überschrift der Seite** (Entscheidung vom 01.01.2027): Die H1 von `/testmethode/` lautet „So teste ich Feuerstahl und
Striker“ (englisch „How I test ferro rods and strikers“). Menü, Brotkrume, Fußzeile und der Abschnitt im Vergleichstest
bleiben bei „So teste ich“ / „How I test“.

**Stand der Seite** (Entscheidung vom 01.01.2027): Die Fußzeile beider Seiten nennt „Stand dieser Seite“ / „Page last
checked“ aus `METHODE_STAND` in `src/lib/methode.ts`, der einzigen Stelle für dieses Datum. Bei jeder inhaltlichen
Änderung an `testmethodik.md` das Datum nachziehen.

Aufbau und feste Angaben (Entscheidung des Betreibers vom 22.12.2026):

- **Eingeklappt:** Bedingungen und Ablauf, Maße und Gewicht, Abtrag pro Zug, Züge bis zur Zündung, Haltbarkeit der Verbindung und
  Wiederholungen und Ausreißer zeigen Überschrift und Kernsatz; der Rest steht in `<details class="aufklapp">` (HTML in der
  Markdown-Datei, Leerzeilen um den Inhalt, unterscheidbare Titel). Der Druck zeigt ihn (`.methode` in `global.css`).
- **Messmittel:** Längen mit dem Gliedermaßstab der Genauigkeitsklasse II, Durchmesser mit dem digitalen Messschieber.
  Gerundet wird auf ganze Millimeter (Längen) und 0,01 mm (Durchmesser).
- **Nutzbare Stablänge** ist der Teil des Stabs, der zum Schaben übrig ist; nicht „freie Länge“. Die „freie Schnurlänge“ ist das
  Paracord nach Abzug beider Paracordverlängerungen.
- **Sets:** Test des Stabs zuerst mit dem mitgelieferten Striker, danach zusätzlich mit dem Referenz-Striker. Beim Set zählen die Werte mit dem
  mitgelieferten Striker, beim Stab und im Rechner die mit dem Referenz-Striker.
- **Herkunft:** „selbst gekauft“ (ohne Händler, Kaufdatum und Preis) oder „gestellt“.
