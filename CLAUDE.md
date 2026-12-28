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

## Aufbau

- `site/`: die Website (Astro), Inhalte in `site/src/content/`, Tests in `site/tests/`.
- `deploy/`: Server-Konfiguration (Docker Compose, Traefik, Deploy-Skript).
- `docs/`: Spezifikationen, Glossar, CI/CD, Server, Redaktionsablauf, Pakete.
- `tools/`: Import der Messdaten, Lighthouse für die CI.
- `.claude/`: Agenten, Skills und `rules/` (Regeln je Bereich der Website, Übersicht in
  `site/CLAUDE.md`).

## Konventionen

- Sprache im Code und in Commit-Messages: Englisch. Diskussion: Deutsch (siehe oben). Website-Inhalte:
  Deutsch, dazu die englische Fassung unter `/en/` in britischem Englisch.
- Englische Seiten sind Übersetzungen der deutschen nach `docs/spec-englisch.md` und der
  Begriffsliste `docs/glossar.md`. Jede Übersetzung prüft ein zweiter Agent, der sie nicht
  geschrieben hat, gegen das deutsche Original. Eine englische Seite geht erst online, wenn sie
  vollständig übersetzt und geprüft ist.
- Blogartikel folgen dem Redaktionsablauf in `docs/redaktion/01_Ablauf_und_Grundregeln.md`
  mit den Checklisten in `docs/redaktion/02_Checklisten_je_Artikel.md`. Andreas schreibt die
  Texte immer selbst, Agenten liefern Kommentare und Änderungslisten und überschreiben seinen Text nie.
  Ausgenommen sind Änderungen, die Andreas vorher je Stelle oder als Gliederung freigegeben
  hat; die baut ein Agent ein. Die Regeln in `site/CLAUDE.md` gelten daneben weiter, auch:
  keine Kauf- oder Affiliate-Links ohne ausdrückliche Entscheidung des Betreibers.
- Für alles in `site/` gelten die Regeln in `site/CLAUDE.md`, vor allem: Messwerte und
  Testergebnisse kommen nur von Menschen, jede Faktenaussage braucht eine Quelle.
- Server-Konfiguration in `deploy/` ändert sich wie Code: per Pull Request, danach nach
  `docs/server.md` auf den Server übertragen.

## Befehle (in `site/`)

- `npm run dev`: lokaler Server
- `npm run build`: Build nach `dist/`
- `npm test`: Unit-Tests, Build, Seitenprüfung, HTML-Validierung (vor jedem Push; der Git-Hook
  macht das automatisch, dazu die Typprüfung)
- `npm run typecheck` und `npm run format:check`: Typen und Formatierung (`npm run format` behebt sie)
- `npm run test:e2e`: Browsertests mit Barrierefreiheitsprüfung; lokal nur die betroffenen
  (`npx playwright test <specs>`)

## Zweigmodell

Jede Änderung auf einem eigenen Feature-Zweig → Pull Request nach `main`. `main` ist geschützt und
nimmt nur Pull Requests mit grünen Checks an (`docs/ci-cd.md`). Sobald Staging steht:
Feature-Zweig → Pull Request nach `staging` → Pull Request nach `main`.

Gemergt wird nur nach ausdrücklichem Ja des Auftraggebers zu diesem Pull Request. Danach wartet der Lauf
auf `main` (Status `waiting`) auf seine Freigabe: ihm den Link und die Schritte schicken („Review
deployments“ → `production` → „Approve and deploy“), nach dem Deploy Skill `deploy-check`.

Jeder Merge nach `main` deployt, dabei antwortet die Live-Seite einige Sekunden mit 404
(`docs/server.md`). Mehrere fertige Pull Requests deshalb direkt nacheinander mergen (Entscheidung vom
22.12.2026): Solange ein Lauf auf `main` läuft, ersetzt jeder weitere Merge den wartenden, es deployen
nur der erste und der letzte Stand.

## Regeln

- Jede Änderung geht durch den Agenten `tester` oder `tester-check`. Tests schreibt nie,
  wer den Code geschrieben hat.
- Nie direkt auf `staging` oder `main` pushen, nie per Hand auf dem Server deployen.
  Alles geht per Pull Request durch die Pipeline.
- „Fertig“ heißt: `npm test` lokal grün, Pipeline grün; sobald Staging steht, zeigt
  `version.txt` auf Staging den Commit.
- Versionen von Paketen, Actions und Images immer live prüfen.
- Dependabot-Pull-Requests (Entscheidung vom 22.12.2026): Updates für `site/` vor dem Merge
  zusammen auf aktuellem `main` testen. Nach einem Konflikt erstellt Dependabot sie neu, teils mit
  neuerer Version. Dann Version, Lizenzen und Checks erneut prüfen.
- Keine Ressourcen von fremden Servern (Einzelheiten in `site/CLAUDE.md`). Bei jeder
  neuen Funktion prüfen, ob Impressum oder Datenschutzerklärung angepasst werden müssen.
- Jede neue oder geänderte Seite erfüllt die SEO-Pflichten (Skill `seo-check`).
- Sicherheits-Header und Content-Security-Policy nie ohne Rückfrage aufweichen.
- Keine Secrets in Repo, Logs oder Chat.
- Vor Änderungen an Server, DNS oder Kosten fragen.
- Was der Auftraggeber selbst tun muss, als nummerierte Schritte mit genauem Ort.
- Tests laufen schnell. Die ganze Browser-Suite läuft in der CI (8 Shards, siehe
  `docs/ci-cd.md`). Neue Tests messen keine Kombination doppelt (etwa dasselbe in beiden Playwright-Projekten), bündeln Messungen pro Seitenaufruf und
  warten auf Bedingungen statt auf feste Zeiten. Wer Tests hinzufügt, nennt ihre Laufzeit
  im Bericht. Steigt die CI-Dauer der Browsertests deutlich (Richtwert: längster Shard über
  7 Minuten, Entscheidung vom 26.12.2026), ist Optimieren Teil der Aufgabe.
- Lokal laufen nur die betroffenen Browsertests, höchstens rund fünf Minuten; den Rest prüft die CI.
  Testagent und `reviewer` starten gleichzeitig, sobald der Worker fertig ist (Entscheidungen vom
  26.12.2026, Einzelheiten im Skill `orchestrator`).
- CI-Fehler ohne Bezug zum Code (etwa apt-Fehler auf dem Runner, SSH-Timeout beim Deploy):
  einmal `gh api -X POST repos/Advocatusrar/claude-webseiten/actions/runs/<id>/rerun-failed-jobs`,
  beim zweiten Fehlschlag melden statt wiederholen. Ein neu gestarteter Deploy braucht die Freigabe des
  Auftraggebers erneut.
- Dauerhafte Entscheidungen des Auftraggebers kommen per Pull Request in die passende Regeldatei
  (`CLAUDE.md`, `site/CLAUDE.md` oder `.claude/rules/`), nicht nur ins automatische Gedächtnis. Dort
  steht nur, was gilt, mit Datum der Entscheidung. Was früher galt, steht in Git.
  Am Ende einer Sitzung hilft `/claude-md-management:revise-claude-md`.
- Für sichtbare Änderungen gilt der Abschnitt „Übersichtlichkeit bei sichtbaren Änderungen“.

## Hinweise für Agenten

- Seit #138 (13.12.2026) erzwingt die CSP Trusted Types. Test-Helfer im Browser (`page.evaluate`,
  `evaluateAll`) geben keinen bloßen String an `innerHTML` oder `DOMParser`, sondern nutzen
  DOM-Methoden oder eine eigens benannte Policy nur für diesen Aufruf, nie `default`.
- Die CI rendert mit DejaVu Sans, breiter als das lokale Inter: Layout- und Funkentests lokal mit
  DejaVu per fontconfig nachstellen. `hero-funken.spec.ts` („deep sparks“, 1340 px) ist mit Inter immer
  rot und zählt nur mit DejaVu.
- Nach jeder Änderung an englischem Text lokal `sprachen.spec.ts` und `npm test` fahren: Sie melden
  deutsche Wörter und Zahlen, die vom deutschen Original abweichen.
- In der Cloud-Umgebung: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`, `--workers=2 --trace off`,
  nie `playwright install`. Nicht mehr Worker: 4 sind dort auf 4 Kernen langsamer als 2 (gemessen
  am 26.12.2026).
- GitHub dort nur per `gh api` (REST), `gh pr` geht nicht. Checks über
  `commits/<sha>/check-runs`, Merge mit `pulls/<n>/merge` und `-f sha=`.
- Bricht eine Codeänderung Unit-Tests, blockiert der pre-commit-Hook den Commit: Der Bauagent staged
  nur, `tester` passt die Tests an, danach kommt beides in einen Commit. Agenten nutzen nie
  `--no-verify`.
- Die CI baut mit der echten Adresse, lokal gilt der Platzhalter `www.example.org`. Tests bilden Adressen
  mit `absoluteUrl()`. Vor dem Push bei neuen Seiten oder Links: `SITE_URL=https://funkenundstahl.de npm test`.
- Neuer Artikel oder neuer Baustein im Artikel: lokal auch `email.spec.ts` fahren, er vergleicht die Links
  der Markdown-Fassung mit der Seite. Playwright-Specs importieren nichts aus `src/`, das
  `import.meta.env` liest (etwa `src/lib/url.ts`).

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
