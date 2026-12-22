# Projektkontext für Claude Code

Website zu Feuerstahl, Striker und deren Verbindung (Shockcord): unabhängige
Informationsquelle und Vergleichstest für Outdoor-Leute, Bushcrafter, Selbstversorger,
Survival-Interessierte, Eltern, Linkshänder, Einsteiger und Hersteller. Zweisprachig:
Deutsch unter `/` („Funken & Stahl“), britisches Englisch unter `/en/` („Sparks & Steel“).
Gepflegt mit Hilfe von KI-Agenten.

## Sprache gegenüber dem Auftraggeber

Antworten an den Auftraggeber immer auf Deutsch, auch nach einer Kontext-Zusammenfassung und
bei Systemmeldungen, GitHub-Benachrichtigungen oder Agentenberichten auf Englisch. Code,
Commit-Messages und PR-Beschreibungen bleiben Englisch.

## Konventionen

- Sprache im Code und in Commit-Messages: Englisch. Diskussion: Deutsch (siehe oben). Website-Inhalte:
  Deutsch, dazu die englische Fassung unter `/en/` in britischem Englisch.
- Englische Seiten sind Übersetzungen der deutschen nach `docs/spec-englisch.md` und der
  Begriffsliste `docs/glossar.md`. Jede Übersetzung prüft ein zweiter Agent, der sie nicht
  geschrieben hat, gegen das deutsche Original. Eine englische Seite geht erst online, wenn sie
  vollständig übersetzt und geprüft ist.
- Blogartikel folgen dem Redaktionsablauf in `docs/redaktion/01_Ablauf_und_Grundregeln.md`
  mit den Checklisten in `docs/redaktion/02_Checklisten_je_Artikel.md`. Andreas schreibt die
  Texte, Agenten liefern Kommentare und Änderungslisten und überschreiben seinen Text nie.
  Ausgenommen sind Änderungen, die Andreas vorher je Stelle oder als Gliederung freigegeben
  hat; die baut ein Agent ein. Die Regeln in `site/CLAUDE.md` gelten daneben weiter, auch:
  keine Kauf- oder Affiliate-Links ohne ausdrückliche Entscheidung des Betreibers.
- Für alles in `site/` gelten die Regeln in `site/CLAUDE.md`, vor allem: Messwerte und
  Testergebnisse kommen nur von Menschen, jede Faktenaussage braucht eine Quelle.
- Jede Änderung auf einem eigenen Branch und als Pull Request gegen `main`. `main` ist
  geschützt und nimmt nur Pull Requests mit grünen Checks an (`docs/ci-cd.md`).
- Vor dem Push in `site/`: `npm test` (der Git-Hook macht das automatisch).
- Server-Konfiguration in `deploy/` ändert sich wie Code: per Pull Request, danach nach
  `docs/server.md` auf den Server übertragen.

## Befehle (in `site/`)

- `npm run dev`: lokaler Server
- `npm run build`: Build nach `dist/`
- `npm test`: Unit-Tests, Build, Seitenprüfung, HTML-Validierung
- `npm run test:e2e`: Browsertests mit Barrierefreiheitsprüfung

## Zweigmodell

Feature-Zweig → Pull Request nach `main`. Sobald Staging steht:
Feature-Zweig → Pull Request nach `staging` → Pull Request nach `main`.

## Regeln

- Jede Änderung geht durch den Agenten `tester` oder `tester-check`. Tests schreibt nie,
  wer den Code geschrieben hat. (Gilt, sobald die Agenten angelegt sind.)
- Nie direkt auf `staging` oder `main` pushen, nie per Hand auf dem Server deployen.
  Alles geht per Pull Request durch die Pipeline.
- „Fertig“ heißt: `npm test` lokal grün, Pipeline grün; sobald Staging steht, zeigt
  `version.txt` auf Staging den Commit.
- Versionen von Paketen, Actions und Images immer live prüfen.
- Keine Ressourcen von fremden Servern (Schriften, Skripte, CSS, Bilder). Bei jeder
  neuen Funktion prüfen, ob Impressum oder Datenschutzerklärung angepasst werden müssen.
- Jede neue oder geänderte Seite erfüllt die SEO-Pflichten (Skill `seo-check`, sobald
  angelegt).
- Sicherheits-Header und Content-Security-Policy nie ohne Rückfrage aufweichen.
- Keine Secrets in Repo, Logs oder Chat.
- Vor Änderungen an Server, DNS oder Kosten fragen.
- Was der Auftraggeber selbst tun muss, als nummerierte Schritte mit genauem Ort.
- Tests laufen schnell. Lokal nur die betroffenen Browsertests, die ganze Suite läuft in
  der CI (4 Shards, siehe `docs/ci-cd.md`). Neue Tests messen keine Kombination doppelt
  (etwa dasselbe in beiden Playwright-Projekten), bündeln Messungen pro Seitenaufruf und
  warten auf Bedingungen statt auf feste Zeiten. Wer Tests hinzufügt, nennt ihre Laufzeit
  im Bericht. Steigt die CI-Dauer der Browsertests deutlich (Richtwert: längster Shard über
  10 Minuten), ist Optimieren Teil der Aufgabe.
- Für sichtbare Änderungen gilt der Abschnitt „Übersichtlichkeit bei sichtbaren Änderungen“.

## Übersichtlichkeit bei sichtbaren Änderungen

Ziel: Leser finden auf dem Handy ohne langes Scrollen, worum es geht und was sie als Nächstes tun.

Gilt für Änderungen an Layout, Struktur oder Textumfang einer Ansicht. Gilt nicht für reine
Wortkorrekturen.

### Vor dem Bau

- Bei neuen Seiten und bei Umbauten einer Seite: Lege dem Auftraggeber vor dem Bau die
  Gliederung zur Freigabe vor, also Abschnitte in Reihenfolge, je mit Inhalt in einem Satz
  und mit dem Hinweis, was sichtbar bleibt und was eingeklappt wird. Gebaut wird erst nach
  der Freigabe.
- Prüfe die Gliederung vor dem Bau auf doppelte Aussagen: Jede Aussage (etwa Herkunft des
  Testmusters, Platzierung, Eignung) steht auf der Seite genau einmal. Ein zweiter Agent, der
  die Gliederung nicht geschrieben hat, macht diese Prüfung.
- Hinweise von Reviewer oder Prüfagenten zu Inhalt und Darstellung gibst du dem Auftraggeber
  als Frage weiter. Tu sie nicht selbst als Kleinigkeit ab.

### Gestaltung

- Hauptaussage und nächster Bedienschritt liegen im ersten Handy-Bildschirm, also ohne Scrollen
  sichtbar bei 390 × 844 Pixeln direkt nach dem Laden.
- Hat eine Seite keinen Bedienschritt, gilt das nur für die Hauptaussage.
- Streiche überflüssige Wiederholungen.
- Nutze aufklappbare Bereiche für ergänzende Details.
- Wichtige Hinweise und Werte, die Leser direkt vergleichen sollen, bleiben sichtbar und werden
  nicht eingeklappt.

### Sichtprüfung vor dem Pull Request

- Prüfe die geänderte Ansicht anhand von Screenshots: auf dem Handy im hellen Modus und auf dem
  Desktop im dunklen Modus.
- Achte auf Lesbarkeit, Abstände und abgeschnittene Inhalte.
- Bei Änderungen an einem gemeinsamen Layout genügt eine repräsentative Seite je betroffenem
  Seitentyp.
- Zeige die Screenshots dem Auftraggeber im Chat und nenne im Pull Request, welche Ansichten
  geprüft und übergeben wurden.
- Kannst du keine Screenshots erstellen, schreibe im Pull Request „Ansicht nicht geprüft“ und
  nenne den Grund. Gib die Prüfung nicht als erfolgt aus.

### Angaben im Pull Request

- Auffindbarkeit: Nenne je geprüfter Seite, was du als Hauptaussage und als nächsten
  Bedienschritt gewertet hast und ob beides im ersten Handy-Bildschirm liegt, ja oder nein. Bei
  nein begründe kurz, warum es nicht anders geht.
- Seitenhöhe: Nenne die mobile Seitenhöhe vor und nach der Änderung in Pixeln.
- Miss beide Werte bei 390 × 844 Pixeln, in derselben Sprache und im Zustand direkt nach dem
  Laden, ohne Bereiche auf- oder zuzuklappen.
- Miss den Vorher-Wert auf dem Basis-Branch. Nur wenn das nicht möglich ist, kennzeichne ihn als
  fehlend und nenne den Grund.
- Bei Änderungen an einem gemeinsamen Layout genügt eine Messung je betroffenem Seitentyp.
- Bei neuen Seiten genügt der aktuelle Wert.
- Wächst die Seite um mindestens 844 Pixel, begründe kurz, was die zusätzliche Länge den Lesern
  bringt.
- Nenne Inhalte, die durch die Änderung neu eingeklappt wurden.
