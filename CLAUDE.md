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
- Wer etwas ausprobiert oder umbaut, hält es kompakt und achtet auf Optik: keine doppelten Listen oder Erklärungen, Details zum Aufklappen statt langer Tabellen, nur so viel Text wie nötig. Vor dem Pull Request prüft er auf Screenshots vom Handy (hell) und vom Desktop (dunkel), ob es aufgeräumt und stimmig aussieht, und nennt im Bericht die Seitenhöhe auf dem Handy vorher und nachher. Wird eine Seite deutlich länger, braucht das eine Begründung.
