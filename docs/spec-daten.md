# Spezifikation: Eigene Messdaten übernehmen (Schritt 2)

Status: freigegeben
Version: 1.9
Freigegeben vom Betreiber am 11.12.2026, mit den Änderungen unten gegenüber dem Entwurf 0.1 vom 02.12.2026.
Änderung 1.2, Entscheidung des Betreibers am 18.12.2026: Die Set-Tabelle ist eine Liste von 13 Karten (eine Karte mit Rahmen je
Set, nach der Gesamtplatzierung sortiert). Auf der Karte stehen sichtbar die Gesamtplatzierung, die nutzbare
Stablänge mit Anteil und Balken, die scharfen Kanten des Strikers und, nur bei „ja“, die Marken „Für Kinder geeignet“ und „Für
Linkshänder geeignet“ (seit 1.5 als Band, nebeneinander oder untereinander); ein Vorschaubild links neben dem Namen, wo ein Foto vorliegt (`src/lib/set-fotos.ts`). Alles andere
steht je Karte unter „Alle Maße“ (Stab gesamt, Durchmesser, Griff Striker und freie Schnur gehören dazu). Im Block „Eignung“ steht
bei „ja“ nur noch die Regel dahinter. Kein Wert fällt weg.
Änderung 1.3, Entscheidung des Betreibers am 18.12.2026: Der Gesamtplatz (seit 1.5 „Gesamtplatzierung“) auf der Karte heißt „2 von 13, berechnet“; Anteil („58 % berechnet“)
und Balken stehen auf einer Zeile nebeneinander. Die Liste heißt „Übersicht“, nicht „Tabelle“ (Meta-Beschreibung, Set-Finder-Link
„Vergleichsübersicht“). Der Rechensatz zum Gesamtplatz (seit 1.5 zur Gesamtplatzierung) nennt die fünf Werte (nutzbare Stablänge, Stab gesamt, freie Schnur,
Durchmesser, Griff des Strikers). Die Regel im Block „Eignung“ bleibt.
Änderung 1.4, Entscheidung des Betreibers am 18.12.2026: Der Rechensatz lautete in der alten Fassung (bis 1.4): „Der Gesamtplatz ergibt sich aus dem Durchschnitt der
Plätze bei fünf Werten: nutzbare Stablänge, Gesamtlänge des Stabs, freie Schnur, Durchmesser des Stabs und Griff des Strikers. Bei jedem
Wert bekommt der größte Wert Platz 1, alle fünf zählen gleich. Fehlt ein Wert, zählt er als letzter Platz.“ In der neuen Fassung (seit 1.5) beginnt er mit „Die Gesamtplatzierung ergibt sich aus dem Durchschnitt der Plätze“ (Wortlaut siehe Änderung 1.5). Der Text galt für Vergleichsseite und
Produktseite, `PLATZ_HINWEIS` in `src/lib/messdaten.ts`; die Klammer zum Durchmesser und „Berechnet aus meinen Messwerten.“ fallen weg). Die
Werte der Karte stehen auch unter „Alle Maße“. Hinter dem Anteil („58 %“) liest ein Screenreader unsichtbar „der Gesamtlänge“ mit
(„58 % der Gesamtlänge, berechnet“); sichtbar ändert sich nichts. Die Marken stehen auf einem Handy mit 360 Pixeln Breite nebeneinander (aufgehoben in 1.5).
Änderung 1.5, Entscheidung des Betreibers am 18.12.2026: Der Name „Gesamtplatz nach Messwerten“ entfällt, überall heißt der berechnete Platz
„Gesamtplatzierung“ (englisch „overall rank“): Beschriftung auf der Karte („Gesamtplatzierung“, Wert weiter „2 von 13, berechnet“),
Sortiersatz („Sortiert nach der Gesamtplatzierung.“), Rechensatz („Die Gesamtplatzierung ergibt sich aus dem Durchschnitt der Plätze bei fünf
Werten: …“, sonst unverändert), Satz im Set-Finder („Die Reihenfolge folgt der Gesamtplatzierung.“) und letzte Zeile der Tabelle der
Produktseite („Gesamtplatzierung (berechnet)“, englisch „Overall rank (calculated)“). Die Marken „Für Kinder geeignet“ und „Für Linkshänder
geeignet“ erscheinen als dunkelgrünes Band mit eingekerbtem Ende, goldenem Stern (reine Zierde, für Screenreader unsichtbar) und weißer fetter
Schrift in 1 rem (Variante C2); sie stehen auf dem Handy wie am Desktop nebeneinander, wo es Platz gibt, sonst untereinander (die Festlegung
„nebeneinander“ aus 1.2 und 1.4 entfällt).
Änderung 1.6, Entscheidung des Betreibers am 18.12.2026 („aktuelle Sichtweise“): Die Eignung für Kinder bleibt als Kennzeichnung (mindestens 20 cm,
ab 5 Jahren). Der Set-Finder bietet fünf Altersstufen (5 bis 8, 9 bis 11, 12 bis 14, 15 bis 17, ab 18 Jahren) und filtert sie nach der
Mindest-Gesamtlänge der Stufe aus dem Altersrechner (siehe unten, Abschnitt zur Eignung der Sets).
Änderung 1.7, Entscheidung des Betreibers am 25.12.2026:
- **Zwei weitere Werte auf der Karte**, nach den scharfen Kanten: „Nutzbarer Griff am Striker“ („Usable striker handle“) in cm
  und „Puffer der Schnur“ („Cord buffer“) in cm mit kleinem „berechnet“ hinter der Beschriftung, negative Werte mit Vorzeichen;
  ohne Schnur „keine Schnur“ ohne „berechnet“. Dass ein negativer Puffer heißt, dass die freie Schnur rechnerisch nicht bis zur
  Stabspitze reicht, steht auf der Seite nur im Einleitungssatz vor den Karten, nicht im Hinweiskasten darunter.
- **Lieferhinweis** auf der geschlossenen Karte direkt unter dem Set-Namen (`site/src/lib/set-hinweise.ts`): „Ohne Schnur,
  Striker nicht im Lieferumfang.“ beim Silent Bushcraft XXXL (aus den Datenfeldern, in den Worten des Set-Finders), „Mit dem
  Wildo-Striker statt des Originalstrikers.“ beim Ours Furtif XL und „Von mir verlängerte Schnur.“ beim Bushmen Hardy XL,
  optimiert (die Notiz des Sets; sie steht dann nicht nochmals im Block „Schnur“). Die anderen Karten haben keinen Hinweis.
  Eine fest eingetragene Set-id, die kein gemessenes Set ist, bricht den Build ab.
- **Block „Eignung“:** Bei einem Set ohne Einstufung (`ungeprueft`) steht nicht mehr „noch nicht geprüft“, sondern das
  Ergebnis der Regeln des Betreibers zu den Messwerten; die Daten bleiben `ungeprueft`. Kinder: „Stablänge nach Alter“ mit
  „nach meiner Regel ab … Jahren lang genug“ (jüngste Altersgruppe aus `site/src/data/rechner.json`, deren Mindestlänge die
  Gesamtlänge des Stabs erreicht, ohne Runden auf mm); unter 18 und mit weniger scharfen Kanten, als der Set-Finder dort
  verlangt, mit dem Zusatz „, im Set-Finder verlange ich unter 18 aber auch mindestens zwei scharfe Kanten“. Linkshänder:
  „nur eine scharfe Kante am Striker, nach meiner Regel sind mindestens zwei nötig“. Fehlt der Messwert, bleibt „noch nicht
  geprüft“. „Ja“ bleibt: dort steht die Regel; bei Kindern mit demselben Zusatz zum Set-Finder, wenn der Striker weniger
  scharfe Kanten hat, als dieser unter 18 verlangt (heute nur Ödland XXL 20 cm). Die Marke „Für Kinder geeignet“ bleibt.
- **Annahme beim Puffer:** Ruht der Puffer auf einer angenommenen Striker-Verlängerung (`striker_verlaengerung_annahme`,
  heute nur Ours Furtif XL), steht auf der Karte „Puffer der Schnur berechnet, Annahme“ („Cord buffer calculated,
  assumption“) und im Block „Schnur“ die Marke „Annahme“ hinter dem Wert, wie bei der freien Schnurlänge.
- **Einleitungssatz:** Als Beispiele für „Alle Maße“ nennt er den Durchmesser und die freie Schnurlänge.
Änderung 1.8, Entscheidung des Betreibers am 25.12.2026: Wie viel Schnur nötig ist, richtet sich nach dem Zurückziehen des Stabs
(Pullback), nicht nach der „Mindestschnur“. Die Mindestschnur („minimum cord length“) steht deshalb nirgends mehr auf der Website:
nicht im Block „Schnur“, nicht unter „Begriffe erklärt“, nicht in der Testmethodik und nicht in `llms.txt`. Daten, Schema und
Import-Skript behalten `mindestschnur_cm`, wie beim Volumen. Der Puffer bleibt. Der Kasten unter den Karten lautet: „Der Puffer ist
berechnet und noch nicht in der Praxis geprüft. Er sagt, wie viel Schnur rechnerisch über die Stabspitze hinaus bleibt. Wie viel
Schnur du beim Zurückziehen des Stabs brauchst, sagt er nicht.“ Pullback-Messungen liefert der Betreiber nach; die Website nennt
dafür keinen Termin.
Änderung 1.9, Bestätigung des Betreibers am 02.01.2027: Die Durchmesser von Ödland, Ember Rock, Newaner und Silent Bushcraft
und alle Lochdurchmesser hat der Betreiber selbst gemessen. Das „Foto IMG_0824“ der Datei zeigt das handschriftliche Messblatt,
übermittelt am 22.11.2026. Diese Maße stehen deshalb als „eigene Messung“ in den Daten und auf der Seite (`durchmesser_herkunft`
und `loch_herkunft`: `eigene-messung`), die vier Durchmesser mit dem Datenstand 22.11.2026. Kein Messwert ändert sich.
Änderung 1.1, Entscheidung des Betreibers am 11.12.2026: Statt dreier Tabellen (Stäbe, Striker, Sets) zeigt der Vergleichstest
eine kompakte Set-Tabelle mit 13 Zeilen (seit 1.2 Karten). Jeder Stab und jeder Striker gehört zu mindestens einem Set (der Sharpal 129N ist der
Ersatz-Striker des Silent Bushcraft XXXL, die beiden Bushmen-Sets teilen sich einen Stab). Unter jeder Zeile (seit 1.2 je Karte) klappt „Alle Maße“
auf (`<details>`, ohne Skript) mit den drei Blöcken Stab, Striker und Schnur (seit 1.2 mit einem vierten Block „Eignung“); kein bisher angezeigter Wert fällt weg. Ein Stab oder
Striker ohne Set bricht den Build ab, weil seine Werte sonst nirgends stünden.

## Ziel

Die eigenen Messungen des Betreibers aus seiner Excel-Datei zu Schnur-, Griff- und Stabmaßen (ohne
Personenangaben, ohne Blatt „Personen“) kommen ins
Datenmodell der Website und erscheinen im Vergleichstest, deutsch und englisch. Die Excel-Datei kommt nie ins
Repo. Die Rohdatei mit Personenangaben ebenso wenig.

## Umfang dieses Schritts

Blätter der Datei: „Übersicht“, „Striker“, „Stäbe“ und „Legende“. Es gibt kein Blatt zu Pullback und kein Blatt mit
Personenangaben.

1. **Stäbe** (12, Blatt „Stäbe“): Bauart, Gesamtlänge, nutzbare Stablänge, nutzbare Grifflänge,
   Paracordverlängerung (Wert oder Bereich von bis), Durchmesser, Lochdurchmesser („Loch am Stab“), dazu berechnet
   Griffstrecke (min und max) und Rundungsrest. Die Seite rechnet außerdem „Anteil nutzbar (%)“ (nutzbare Stablänge
   geteilt durch Gesamtlänge, ganze Prozent) und zeigt dazu einen dekorativen Balken (Gesamtlänge auf einer
   gemeinsamen Skala, der nutzbare Teil hervorgehoben). Der Anteil wird beim Bauen berechnet und nicht gespeichert.
2. **Striker** (11, Blatt „Striker“): nutzbarer Griff, Paracordverlängerung, Anzahl scharfer Kanten, Kantenlänge,
   Lochdurchmesser („Loch am Striker“), dazu berechnet Griff gesamt.
3. **Sets** (13, Blatt „Übersicht“): welcher Stab, welcher Striker, Schnurlänge (einfache Strecke), Schnurmessung
   (ohne Vermerk, nachgemessen, extra Test, keine Schnur), dazu berechnet freie Schnurlänge, Puffer und Mindestschnur
   (die Mindestschnur seit 1.8 nur in den Daten).
4. **Berechnete Werte** sind auf der Seite und in den Daten als „berechnet“ gekennzeichnet: Griffstrecke,
   Rundungsrest, Anteil nutzbar, Griff gesamt, freie Schnurlänge, Puffer und Mindestschnur (diese nur in den Daten). Die Definitionen stehen im Blatt „Legende“ und
   erscheinen einmal unter den Karten (die der Mindestschnur seit 1.8 nicht mehr).
5. **Der Puffer** wird angezeigt, unter „Alle Maße“ mit dem Vermerk „berechnet, nicht in der Praxis geprüft“.
   Er steht seit 1.7 auch auf der Karte, dort mit „berechnet“; dass er nicht in der Praxis geprüft ist, sagt der Kasten
   unter den Karten. Die Mindestschnur wird seit 1.8 nicht mehr angezeigt.
6. **Testmethodik** im Vergleichstest um Messmittel und die Definitionen der Maße ergänzt (siehe unten).

## Nicht in diesem Schritt

- **Pullback:** Die Datei enthält keine Pullback-Messungen. Das Thema kommt später, sobald der Betreiber die Daten
  nachliefert. Bis dahin stehen keine Pullback-Werte in den Daten, auf der Seite oder in der Testmethodik; seit 1.8 sagt nur der
  Kasten unter den Karten, dass der Puffer nichts darüber sagt, wie viel Schnur man beim Zurückziehen des Stabs braucht.
  Ausnahme seit dem 27.12.2026 (Entscheidung des Betreibers): Der Schnur-Rechner in Artikeln rechnet mit einer Formel für die
  Zuglänge, die aus den Pullback-Messungen des Betreibers berechnet ist (Block `schnur` in `site/src/data/rechner.json`,
  Regeln in `.claude/rules/rechner.md`). Einzelne Messwerte stehen weiter nicht in den Daten.
- **Zündversuche und Bewertungen:** Sie sind nicht in der Datei (Blatt „Legende“, „Nicht enthalten“). Bedeutung von
  „Züge“, „Zunder“, „Hilfe“, Bewertungsskala und „Kordel frei“ ist offen. Damit auch die getrennte Auswertung für
  Linkshänder und Kinder.
- **Herstellerangaben und Preise:** nicht Teil der Datei; Felder bleiben leer, bis sie mit Quelle ergänzt werden.
  Auch Angaben von Händlern oder Herstellern, die in einer Notiz der Datei stehen, kommen nicht auf die Seite
  (entfernt: „Händler nennt 8,6 mm Durchmesser“ beim Wildo Fire-Flash Pro Large, weil ohne Quelle).
  Entscheidung des Betreibers am 11.12.2026: Materialangaben sind Herstellerangaben. Beim Exotac polySTRIKER XL ist
  „Hartmetall“ entfernt, weil keine Herstellerquelle erreichbar ist; „rastet im Griff ein“ bleibt als eigene
  Beobachtung. Beim Sharpal 129N steht das Kantenmaterial „Wolframkarbid“ (englisch „tungsten carbide“) unter
  `herstellerangaben` (`material`, `material_en`) mit `quelle_url`
  (https://sharpal.com/products/sharpal-129n-metalkutter-multipurpose-sharpening-tool, dieselbe Quelle wie im Artikel
  „Striker: Worauf achten“). Die Seite zeigt es im Block „Striker“ unter „Alle Maße“ als eigenen Satz „Kanten laut Hersteller aus
  Wolframkarbid (Quelle)“ mit Link, nie vermischt mit den eigenen Messungen; die eigene Beobachtung „sehr stabile und
  harte Kanten“ bleibt in der Notiz.
  Entscheidung des Betreibers am 13.12.2026: Beim Stab des Forest Fundamentals Beast 8 Zoll stehen Länge (203,2 mm) und
  Durchmesser (12,7 mm) unter `herstellerangaben` mit `quelle_url`
  (https://forestfundamentals.com/products/beast-fire-starter%E2%84%A2, abgerufen am 13.12.2026). Das Importskript erzeugt
  sie (`HERSTELLERANGABEN`), sonst löschte der nächste Import sie. Die Freitext-Angaben des Herstellers (Anschläge, Schnur,
  Striker) und das Abrufdatum stehen im Produkttext der Produktseite (`site/src/content/produkttexte/`), den kein Import berührt.
  Ebenso leitet das Skript die Eignung der Sets aus den Daten ab (Regeln des Betreibers vom 13.12.2026, `eignung_set()`):
  Stab gesamt mindestens 20 cm (`KINDER_MIN_GESAMTLAENGE_CM`) ergibt `kinderfreundlich: ja` (für Kinder ab 5 Jahren), ein
  Striker mit mindestens zwei scharfen Kanten (`LINKSHAENDER_MIN_KANTEN`) ergibt `linkshaender: ja`. Trifft keine Regel zu, bleibt
  das Feld `ungeprueft`; „nein“ vergibt keine Regel. Stand: 3 Sets für Kinder (Beast 8, Ödland XXL 20 cm, Silent Bushcraft XXXL),
  9 Sets für Linkshänder. Gemessene Sets stehen nicht in der Produkttabelle des Vergleichstests und damit nicht in deren
  Spalten „Linkshänder“ und „Kinderfreundlich“.
  Entscheidung des Betreibers am 18.12.2026: Die Kennzeichnung „für Kinder“ (`kinderfreundlich: ja`, mindestens 20 cm, ab 5 Jahren)
  bleibt unverändert. Der Set-Finder filtert die Altersstufe aber nicht mehr damit, sondern nach der Mindest-Gesamtlänge der
  Altersgruppe aus `site/src/data/rechner.json` (5 bis 8 Jahre 20 cm, 9 bis 11 Jahre 15 cm, 12 bis 14 Jahre 12 cm, 15 bis 17 Jahre
  9,5 cm, ab 18 Jahren 7,5 cm; eine Quelle mit dem Altersrechner). Passende Sets je Stufe heute nach der Länge: 3, 5, 9, 12, 12
  (ohne „Bushmen Hardy XL, ab Werk“ und ohne die übrigen Filter). Für 5 bis 14 Jahre kann mit dem Gaskocher „kein passendes Set“ herauskommen (so gewollt).
  Entscheidung des Betreibers am 25.12.2026: Beim Zweck „Für Anfänger“ und bei jeder Altersgruppe unter 18 (bei jedem Zweck)
  zeigt der Set-Finder nur Sets, deren Striker mindestens zwei scharfe Kanten hat (`scharfe_kanten`; ein fehlender Wert
  besteht nicht). Die Zahl steht in `set-regeln.json` unter `anfaenger_und_unter_18_min_kanten`; nur die Seite liest sie,
  das Import-Skript nicht. Die Plätze werden weiter unter allen 13 Sets berechnet. Passende Sets je Stufe mit diesem
  Filter (ohne „Bushmen Hardy XL, ab Werk“ und ohne die übrigen Filter): 2, 2, 5, 8 für die Stufen unter 18; ab 18 sind es
  8 beim Zweck „Für Anfänger“ und 12 bei den anderen Zwecken. Außerdem zählt für Anfänger die nutzbare statt der
  gesamten Stablänge (neben nutzbarem Griff des Strikers und Puffer der Schnur).
  Entscheidung des Betreibers am 14.12.2026: Einschätzung „harter Feuerstahl“ (`harter_feuerstahl: ja`) für genau zwei Sets,
  Wildo Fire-Flash Pro Large und Light My Fire Army. Das ist **keine Messung** und kein Testergebnis, sondern die
  Einschätzung des Betreibers (die Seiten sagen „nach meiner Einschätzung“). Sie steht nicht in der Excel-Datei; das Skript
  schreibt sie aus der Liste `HARTE_FEUERSTAEHLE`, sonst löschte der nächste Import sie. Alle anderen Sets bleiben
  `ungeprueft`; „nein“ vergibt keine Regel. Gelesen wird das Feld nur vom Set-Finder (`site/src/lib/setfinder.ts`, Zweck
  „Für den Gaskocher beim Camping“).
  Die Grenzen der beiden Eignungsregeln, die Liste der harten Sets und die Liste der Sets ohne Striker im Lieferumfang
  stehen in einer Datei, `site/src/data/set-regeln.json`. Das Import-Skript und die Seite lesen sie beide, sodass der
  Regelsatz des Set-Finders nicht etwas anderes sagen kann, als gefiltert wurde. Der Build des Set-Finders bricht ab, wenn
  die Produktdateien nicht genau die Sets der Listen tragen (etwa nach Umbenennung in der Excel-Datei).
- **Sharpal 129N und Silent Bushcraft XXXL:** Der Sharpal ist nur ein Ersatz-Striker für den Silent Bushcraft XXXL,
  der ohne Striker kommt, nicht der Referenz-Striker der Testmethode (Entscheidung des Betreibers am 11.12.2026). Die
  Notizen heißen „Ersatz-Striker“ / „stand-in striker“ (Glossar). Dass der Striker nicht zum Lieferumfang gehört, steht als
  Feld `striker_nicht_im_lieferumfang: true` in den Messdaten des Sets (das Skript schreibt es für die Sets der Liste in
  `set-regeln.json`); der Set-Finder liest es, nicht den Notiztext.
  Entscheidung des Betreibers am 01.01.2027: Ab 15 Jahren rechnet und nennt der Set-Finder das Set mit dem
  Wildo-Striker (`anderer_striker_ab_15` in `set-regeln.json`, nur die Seite liest es). Die Produktdateien und das
  Import-Skript bleiben unverändert, neue Messwerte gibt es dafür nicht.
- **Rangliste und Rechner** zu Einsatzzwecken: Schritt 3.

## Begriffe und Messmethode

Die Begriffe stehen im Blatt „Legende“ der Datei und in `docs/glossar.md`. Auf der Seite stehen sie in der Ich-Form des
Betreibers.

- **Messmittel:** Längen mit Gliedermaßstab der Genauigkeitsklasse II, Durchmesser mit digitalem Messschieber. Keine
  Angabe zu Toleranzen ohne Quelle.
- **Berechnet:** Rechenwert aus gemessenen Werten, nicht selbst gemessen. Berechnet sind Griffstrecke,
  Rundungsrest, Anteil nutzbar, Griff gesamt, freie Schnurlänge, Puffer und Mindestschnur (diese nur in den Daten).
- **Volumen:** Die Datei hat ein berechnetes Volumen je Stab. Seine Grundlage ist uneinheitlich: bei sechs Stäben die
  Gesamtlänge, bei sechs die nutzbare Stablänge. Die Werte sind nicht vergleichbar. Entscheidung des Betreibers am
  11.12.2026: Das Volumen steht weiter in den JSON-Dateien (`volumen_cm3`), wird aber nicht angezeigt, weder als Spalte noch
  im Datenstand. Ein Kommentar am Feld im Schema sagt das auch.
- **Längen:** Auch die Längen von Ödland, Ember Rock, Newaner und Silent Bushcraft sind wie bei den anderen Stäben
  gemessen (Bestätigung des Betreibers am 11.12.2026), obwohl die Datei bei ihnen ein Foto als Quelle nennt. Die Seite
  nennt für Längen nie ein Foto.
- **Puffer:** berechnet, nicht in der Praxis geprüft. Ein negativer Puffer heißt: Die freie Schnur
  reicht rechnerisch nicht bis zur Stabspitze. Die seitliche Lage der Strikerhand ist dabei nicht berücksichtigt. Wie viel
  Schnur beim Zurückziehen des Stabs nötig ist, sagt der Puffer nicht.
- **Mindestschnur:** berechnet, steht in den JSON-Dateien (`mindestschnur_cm`), wird aber seit 1.8 nicht angezeigt (Entscheidung
  des Betreibers am 25.12.2026). Ein Kommentar am Feld im Schema sagt das auch.
- **Hinweis zum Ours Furtif XL (Stab):** Der Betreiber hat am 11.12.2026 den Wortlaut „Ich nutze den Stab mit dem
  Wildo-Striker.“ ausdrücklich freigegeben (statt „Im Test läuft der Stab mit dem Wildo-Striker.“): Er nutzt diesen Stab
  zusammen mit dem Wildo-Striker. Ein Test steht nicht dahinter. Das Skript trägt den Satz in `NOTIZEN` ein
  (englisch: „I use the rod with the Wildo striker.“).
- **Annahme:** Beim Set „Ours Furtif XL + Wildo-Striker“ ist die Striker-Verlängerung eine Annahme. Das steht in der
  Notiz des Sets (Block „Schnur“ unter „Alle Maße“) und als Marke „Annahme“ hinter der freien Schnurlänge und dem Puffer im
  Block „Schnur“, seit 1.7 auch auf der Karte beim Puffer. Die Marke kommt aus dem Feld `striker_verlaengerung_annahme` (`true`) in den Messungen des Sets; das Skript
  setzt es, wenn die Notiz der Excel-Datei „Annahme für die Striker-Verlängerung“ enthält.
- **Durchmesser aus Foto:** Ein aus einem Foto vermessener Stabdurchmesser (`durchmesser_herkunft: foto`) steht im Block
  „Stab“ unter „Alle Maße“ mit der Zeile „Herkunft Durchmesser“: „aus einem Foto vermessen“ („measured from a photo“).
  Derzeit hat kein Produkt diese Herkunft. Das Importskript vergibt sie (ohne Datum) nur, wenn die Spalte „Quelle
  Durchmesser“ allein ein Foto nennt: „Foto“, auch mit Bildname, aber nicht „Foto IMG_0824“. Sonst kennt es „eigene
  Messung“ (10.11.2026) und „eigene Messung, Foto IMG_0824“ (Messblatt, 22.11.2026). Jede andere Angabe bei einem Stab mit
  Durchmesser bricht den Import ab, ebenso ein anderer Bildname bei „Lochdurchmesser: Foto“ im Blatt „Legende“. Ohne
  Durchmesser gibt es weder Datum noch Herkunft.
- **Tester:** „Funken & Stahl“.
- **Datenstand:** Längen, Griffe und Paracordverlängerungen am Stab 21.11.2026. Durchmesser 10.11.2026 bei acht Stäben,
  22.11.2026 bei Ödland, Ember Rock, Newaner und Silent Bushcraft. Lochdurchmesser 22.11.2026
  (Messblatt); dafür gibt es kein Datenfeld, die Seite nennt das Datum nicht. Schnur und Strikergriffe 22.11.2026. Strikerkanten 29.09.2026.
- **Herkunft auf der Seite:** Alle Maße sind eigene Messungen („eigene Messung“), auch die Durchmesser und
  Lochdurchmesser, bei denen die Datei ein Foto nennt (es zeigt das Messblatt). Interne Herkunftsangaben der Datei (Programme, Fotonamen, Dateinamen) stehen nur in den
  JSON-Dateien zur Nachvollziehbarkeit und erscheinen nie auf der Seite.

## Datenmodell

- Sammlung `produkte` in `site/src/content.config.ts`: Die Messungen ohne Zündversuch stehen in einem eigenen
  optionalen Block `messungen`, **nicht** in `eigenerTest`. `eigenerTest` bedeutet eigene Tests mit Zündversuch, und die
  Seite zählt solche Produkte als „getestet“. `hersteller` ist optional: Der Name bleibt, wie er in der Datei steht
  (Marke und Modell werden nicht getrennt). `herstellerangaben` bleibt leer, außer wo der Betreiber eine Herstellerangabe mit Quelle freigegeben hat (Sharpal 129N, siehe oben).
- Je Kategorie eigene optionale Felder im Block `messungen`: Stab (`feuerstahl`) mit `bauart`, Längen, Paracord,
  `durchmesser_mm` und `durchmesser_herkunft`, `loch_mm`, berechnet `griffstrecke_min_cm`, `griffstrecke_max_cm`,
  `rundungsrest_cm` und `volumen_cm3` (nicht angezeigt). Striker mit `nutzbarer_griff_cm`, `paracord_cm`, `scharfe_kanten`,
  `kantenlaenge_cm`, `loch_mm`, berechnet `griff_gesamt_cm`. Set (`set`) mit `stab` und `striker` (Verweise auf
  Produkte; eine unbekannte Kennung bricht den Build ab), `schnur_cm`, `schnurmessung`, berechnet `freie_laenge_cm`, optional `striker_verlaengerung_annahme`,
  `puffer_cm`, `mindestschnur_cm` (nicht angezeigt). Dazu je Produkt `tester`, `stand` (Datenstand je Gruppe), `notiz` und `notiz_en`.
- Das Schema prüft, dass bei einem Bereich das Minimum nicht größer ist als das Maximum (`paracord_min_cm` und
  `paracord_max_cm`, `griffstrecke_min_cm` und `griffstrecke_max_cm`).
- Was in der Datei leer ist, fehlt auch in den Daten (zum Beispiel das Loch des Silent Bushcraft XXXL oder die Schnur
  seines Sets).
- Die Dateien der Produkte heißen `stab-…json`, `striker-…json` und `set-…json` in `site/src/content/produkte/`.
- **Import:** `tools/messdaten-import.py` (Aufruf `python3 -I tools/messdaten-import.py <Pfad zur xlsx>`, benötigt
  `openpyxl`, systemweit installiert: `python3 -I` ignoriert die Pakete des Benutzers) liest die Datei und schreibt eine JSON-Datei je Produkt. Es rundet Gleitkommareste (cm auf 0,1, mm auf
  0,01, Volumen auf 0,01), prüft, dass die Sets zu den Stäben und Strikern passen, und bricht ab, wenn die Datei ein
  Blatt oder eine Spalte hat, deren Name die Stämme „person“, „handkraft“ oder „handbreite“ enthält (auch
  „Personendaten“, „Handkraft_kg“), das Wort „Alter“, ein Wort, das mit „Alters“ beginnt („Altersgruppe“), die Zusammensetzungen
  „Lebensalter“, „Kindesalter“, „Kinderalter“, „Jugendalter“ und „Erwachsenenalter“ oder die englischen Wörter „Age“ und
  „Name“ (ganze Wörter); Namen wie „Alternativ“ oder „Schalter“ sind erlaubt. Fehlt in einer Zelle ein Längen- oder
  Verlängerungswert, den die Prüfrechnung braucht, oder steht Text in einer Zahlenzelle (auch bei „Scharfe Kanten“),
  bricht das Skript mit einer Meldung „Import stopped: …“ ab, die Zeile und Spalte nennt. Leere optionale Felder (keine
  Schnur, kein Loch, kein Durchmesser) bleiben weg. Die Datei wird nie ins Repo
  kopiert. **Die JSON-Dateien sind danach die Quelle**; das Skript läuft nur, wenn der Betreiber eine neue Fassung der
  Datei liefert, und überschreibt dann die JSON-Dateien. Das Skript trägt die englischen Notizen (`notiz_en`) und die
  englischen Setnamen (`name_en`) ein; sie sind Übersetzungen nach `docs/glossar.md`.
- Englische Feldbezeichnungen und Begriffe nach `docs/glossar.md` (Abschnitt „Messdaten: Maße, Schnur und berechnete
  Werte“), vorher ins Glossar aufgenommen.

## Abnahmekriterien

- [ ] Alle 13 Sets erscheinen im Vergleichstest als Karten, deutsch und englisch, und alle 12 Stäbe und 11 Striker mit
      allen Werten unter „Alle Maße“ ihres Sets, mit den Werten aus der Datei; Zahlen stimmen mit der Datei überein (Test gegen eine Prüfliste).
- [ ] Berechnete Werte (Griffstrecke, Rundungsrest, Anteil nutzbar, Griff gesamt, freie Schnurlänge, Puffer) sind
      auf der Karte und unter „Alle Maße“ („berechnet“ bei den Werten) und im Schema (Feldname und Kommentar in
      `site/src/content.config.ts`) als berechnet gekennzeichnet, nicht je Wert in den JSON-Dateien; der Puffer unter
      „Alle Maße“ und im Kasten unter den Karten zusätzlich als „nicht in der Praxis geprüft“. Die Mindestschnur steht
      nirgends auf der Website.
- [ ] Kein Wert erscheint, der nicht in der Datei steht oder daraus berechnet ist (nur die Spalten mit „berechnet“); leere Felder bleiben leer; keine Händler- oder
      Herstellerangabe, außer dem Kantenmaterial des Sharpal 129N als eigener Satz „laut Hersteller“ mit Quelle.
- [ ] Keine interne Herkunftsangabe (Programm, Foto- oder Dateiname) auf der Seite.
- [ ] Keine Personendaten im Repo und auf der Website (Prüfung im Test); die Excel-Datei liegt nicht im Repo.
- [ ] Die Statusbox des Vergleichstests (im Kopf der Seite, hinter dem Knopf zu den Sets) nennt nur die Zahlen der
      gemessenen Stäbe, Striker und Sets (Entscheidung des Betreibers vom 17.12.2026); Zündtests erwähnt sie nicht, und
      auf der ganzen Website steht kein Satz, der den Stand der Zündtests meldet. Nirgends steht „getestet“ oder
      „Testergebnisse“ für diese Daten. Es gibt kein schema.org-`Review` und kein `Product` für Produkte, die nur
      Messungen haben.
- [ ] Testmethodik nennt Messmittel und die Definitionen von nutzbarer Länge, Griff, Schnur, freier Länge und Puffer;
      sie beschreibt Pullback noch nicht.
- [ ] Englische Fassung von einem zweiten Agenten gegen die deutsche geprüft.
- [ ] `npm test` und CI grün; SEO-Check für den Vergleichstest; Barrierefreiheit (Karten als Liste, Werte als Liste mit sichtbaren Beschriftungen, auf dem
      Handy lesbar, „Alle Maße“ je Karte mit Tastatur und Screenreader bedienbar).
