# Spezifikation: Eigene Messdaten übernehmen (Schritt 2)

Version 0.1, Entwurf vom 02.12.2026. Gilt erst nach Freigabe durch den Betreiber.

## Ziel

Die eigenen Messungen des Betreibers aus der Excel-Datei
`Feuerstahl_Messungen_ohne_Personen.xlsx` (bereinigt, ohne das Blatt „Personen“) kommen ins
Datenmodell der Website und erscheinen im Vergleichstest, deutsch und englisch. Die Rohdatei
mit Personenangaben kommt nie ins Repo.

## Umfang dieses Schritts

1. **Stäbe** (12, Blatt „Stäbe“): Bauart, Gesamtlänge, nutzbare Länge, Grifflänge,
   Paracordverlängerung (Wert oder Bereich bis), Durchmesser, Lochdurchmesser.
2. **Striker** (12, Blatt „Striker“): nutzbarer Griff, Paracordverlängerung, Anzahl scharfer
   Kanten, Kantenlänge (eine oder zwei), Lochdurchmesser.
3. **Sets** (13, Blatt „Schnur“): welcher Stab, welcher Striker, Schnurlänge (einfache
   Länge), Herkunft der Schnur („ab Werk“ oder „selbst gewählt“).
4. **Pullback** (Blatt „Pullback 2026-11-23“, 31 Kombinationen aus Stab und Striker, je
   5 Züge): gespeichert alle 5 Werte, angezeigt der Median, dazu Datum der Messung.
5. **Volumen** des Stabs, berechnet aus Durchmesser und Länge (π · r² · L), als
   „berechnet“ gekennzeichnet; welche Länge je Stab zählt, übernimmt die Spalte
   „Länge für Volumen“ aus der Datei.
6. **Testmethodik** im Vergleichstest um Messmittel und Pullback ergänzt (siehe unten).

## Nicht in diesem Schritt (offen beim Betreiber)

- **Zündversuche und Bewertungen:** Bedeutung von „Züge“ (100 = abgebrochen?), „Zunder“,
  „Hilfe“, Bewertungsskala und „Kordel frei“ ist offen. Die Daten werden erst übernommen,
  wenn das geklärt ist. Damit auch die getrennte Auswertung für Linkshänder und Kinder (Blatt
  „Gruppen“).
- **Puffer und freie Länge:** Bedeutung der Formeln im Blatt „Puffer“ ist offen; nicht
  angezeigt.
- **Herstellerangaben und Preise:** nicht Teil der Excel-Datei; Felder bleiben leer, bis sie
  mit Quelle ergänzt werden.
- **Rangliste und Rechner** zu Einsatzzwecken: Schritt 3.

## Begriffe und Messmethode

- **Pullback:** Der Striker bleibt mit der Hand an einer Stelle, der Stab wird zurückgezogen.
  Gemessen ist die Strecke in cm, bis die Bewegung von selbst stoppt. Sie hängt vom
  Verhältnis zwischen der Weichheit des Stabs und der Härte der Strikerkante ab, und von der
  Länge des Stabs. Gemessen ohne Schnur, damit die Bewegung frei ist. (Wortlaut nach Angabe
  des Betreibers; Formulierung auf der Seite vom Betreiber freizugeben.)
- **Messmittel:** Längen mit Gliedermaßstab der Genauigkeitsklasse II, Durchmesser mit
  digitalem Messschieber. Keine Angabe zu Toleranzen ohne Quelle.
- **Tester:** „Funken & Stahl“.

## Datenmodell

- Erweiterung von `site/src/content.config.ts` (Sammlung `produkte`): je Kategorie
  (`feuerstahl`, `striker`, `set`) eigene optionale Messfelder im Block `eigenerTest.gemessen`;
  Sets verweisen auf Stab und Striker per Kennung.
- Pullback als eigene Sammlung oder Datei je Kombination (Stab, Striker, Datum, 5 Werte).
- Ein Skript übernimmt die Daten aus der bereinigten Excel-Datei einmalig in JSON-Dateien;
  die JSON-Dateien sind danach die Quelle. Das Skript prüft, dass kein Blatt „Personen“ und
  keine Spalte mit Alter, Handkraft, Handbreite oder Datum zu Personen übernommen wird.
- Englische Feldbezeichnungen nach `docs/glossar.md`; neue Begriffe (Pullback, nutzbare
  Länge, Grifflänge, Lochdurchmesser, Kantenlänge, Schnur ab Werk) vorher ins Glossar,
  Freigabe durch den Betreiber.

## Abnahmekriterien

- [ ] Alle 12 Stäbe, 12 Striker und 13 Sets erscheinen im Vergleichstest, deutsch und
      englisch, mit den Werten aus der Datei; Zahlen stimmen mit der Datei überein (Test
      gegen eine Prüfliste).
- [ ] Pullback zeigt je Kombination den Median der 5 Züge und das Messdatum; alle 5 Werte
      sind in den Daten gespeichert.
- [ ] Berechnete Werte (Volumen) sind als berechnet gekennzeichnet.
- [ ] Kein Wert erscheint, der nicht in der Datei steht; leere Felder bleiben leer.
- [ ] Keine Personendaten im Repo und auf der Website (Prüfung im Test).
- [ ] Testmethodik nennt Messmittel und beschreibt Pullback.
- [ ] Englische Fassung von einem zweiten Agenten gegen die deutsche geprüft.
- [ ] `npm test` und CI grün; SEO-Check für den Vergleichstest; Barrierefreiheit (Tabellen
      mit Kopfzeilen, auf dem Handy lesbar).
