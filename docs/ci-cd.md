# CI/CD: vom Commit bis zur Live-Seite

```
 lokal              GitHub: Pull Request (CI)               GitHub: main (CD)
┌───────────────┐   ┌──────────────────────────────┐        ┌───────────────────────────┐
│ commit        │   │ 1 Qualität                   │        │ dieselben Prüfungen, dann │
│  └ Format,    │   │   Format, Typen, Unit-Tests, │        │ 5 Image veröffentlichen   │
│    Unit-Tests │──►│   Build, Seitenprüfung, HTML │──────► │   (GHCR, sha-<commit>)    │
│ push          │   │ 2 Docker-Image bauen (1×),   │ Merge  │   mit PUBLISH_ENABLED     │
│  └ Typen,     │   │   gleichzeitig mit 1         │ nur    │   oder DEPLOY_ENABLED     │
│    npm test   │   │ 3 Browsertests gegen Image   │ grün   │ 6 Deploy auf den Server   │
│               │   │   (8 Shards, ein Status)     │        │   nur mit DEPLOY_ENABLED  │
│               │   │ 4 Sicherheitsscan des Images │        │   (Freigabe, Rollback)    │
│               │   │   und Lighthouse gegen Image │        │ 7 Live-Prüfung            │
└───────────────┘   └──────────────────────────────┘        └───────────────────────────┘
   Frühwarnung           verbindliche Prüfung                  nur getestetes Image
```

Datei: [`.github/workflows/ci-cd.yml`](../.github/workflows/ci-cd.yml).

## Grundsätze

- **Committen darf man immer**, auch halbfertig. Verbindlich ist erst die Prüfung auf
  GitHub: Nach `main` kommt nur ein Pull Request mit grünen Checks (Ruleset, unten).
- **Einmal bauen, genau das ausliefern.** Das Docker-Image wird einmal gebaut, getestet,
  gescannt und dann unverändert veröffentlicht und deployt.
- **Nur `main` wird veröffentlicht oder deployt**, und erst, wenn eine der Variablen
  `PUBLISH_ENABLED` (nur veröffentlichen) oder `DEPLOY_ENABLED` (veröffentlichen und
  deployen) auf `true` steht. Dann gilt für jedes Release-Image (Veröffentlichen und
  Deploy) `CHECK_LIVE=1`: Platzhalter im Impressum oder `example.org` brechen den Build
  ab, ein unvollständiges Impressum geht nie online. Außerdem muss `SITE_URL` gesetzt
  sein, sonst bricht die Pipeline mit einer klaren Fehlermeldung ab, bevor das Image
  gebaut wird.
- **Jedes Image nennt seinen Commit.** Die Pipeline gibt `github.sha` als Build-Argument
  `GIT_COMMIT` ins Image; die Seite liefert ihn unter `/version.txt` aus (Abschnitt
  „Version der ausgelieferten Seite“). Ein Release-Image ohne gültigen Commit bricht mit
  `CHECK_LIVE=1` ab.
- **Kein Start von Hand.** Auch der erste Start auf dem Server läuft über die Pipeline:
  `DEPLOY_ENABLED` und die Freigabe des Environments `production` in GitHub. `deploy.sh`
  prüft den Zustand und rollt bei Fehlern zurück.
- **`DEPLOY_ENABLED` erst setzen, wenn der Server vorbereitet ist.** `setup-server.sh`
  legt weder `deploy.sh` noch die Website an. Auf dem Oracle-Server folgt das mit dem
  Aufbau von Live und Staging; auf dem Hostinger-VPS bereitet ihr `/opt/website` von Hand
  vor, ohne etwas zu starten ([`server.md`](server.md), „Variante Hostinger-VPS“). Ohne
  vorbereiteten Server würde der Deploy-Job nach jedem Merge nach `main` fehlschlagen.
  Wer vorher einen grünen Lauf mit veröffentlichtem Image sehen will, setzt nur
  `PUBLISH_ENABLED` (siehe Abschnitt 3).
- **Rollback statt Hoffnung.** Wird das neue Image auf dem Server nicht gesund, startet
  `deploy.sh` automatisch das vorige.

## Lokal

| Befehl (in `site/`)       | Was passiert                                                            |
| ------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`             | Entwicklungsserver                                                      |
| `npm run test:unit`       | Unit-Tests (Vitest), u. a. alle Rechnerformeln                          |
| `npm test`                | Unit-Tests, Build, Seitenprüfung (`check-site`), HTML-Validierung       |
| `npm run typecheck`       | Typprüfung (`astro check`)                                              |
| `npm run test:e2e`        | Browsertests mit Barrierefreiheitsprüfung (Playwright + axe)            |
| `npm run format`          | Code formatieren (Prettier)                                             |
| `npm run verify`          | alles zusammen lokal, Browsertests gegen astro preview statt das Image |

Git-Hooks (Lefthook, [`lefthook.yml`](../lefthook.yml)) richten sich bei `npm install`
selbst ein:

- **pre-commit:** Format der geänderten Dateien, Unit-Tests (wenige Sekunden).
- **pre-push:** Typprüfung und `npm test`.

Browsertests lokal brauchen einmal `npx playwright install chromium`. Lokal laufen nur die
Specs, die eine Änderung betrifft (`npx playwright test tests/e2e/<datei>.spec.ts` oder
`--grep`); die ganze Suite (Stand 26. Dezember 2026: 1415 Tests; die Zahl ändert sich mit
jedem neuen Test) läuft in der CI. Welche Specs Worker und Testagenten wählen, regeln
`.claude/agents/` und der Skill `orchestrator`.

`server.spec.ts` (Header, Caching, `/version.txt`) prüft nur ein ausgeliefertes Image
sinnvoll. Bei Änderungen an Docker, nginx, Headern oder Caching läuft es lokal nur gegen
ein selbst gebautes Image (`docker build --build-arg GIT_COMMIT="$(git rev-parse HEAD)"`,
dann `E2E_BASE_URL` und `E2E_COMMIT` setzen, Einzelheiten im Abschnitt „Version der
ausgelieferten Seite“). Ohne Docker lokal läuft `server.spec.ts` nur in der CI, und der
Bericht sagt das ausdrücklich, statt es als gefahren zu melden.

## Die Jobs

| Job                                   | Prüft                                                                                              |
| ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Quality                               | Format, Typen, Unit-Tests, Build, Links/Anker, keine externen Ressourcen, JSON-LD, Entwürfe, HTML |
| Build Docker image                    | baut das Produktions-Image (nginx) einmal, mit dem Commit als `/version.txt`. Startet gleichzeitig mit „Quality“ (siehe unten). Die Build-Stufe kommt aus dem Cache, die nginx-Stufe (`runtime`) wird immer neu gebaut (`no-cache-filters`), damit `apk upgrade` die aktuellen Alpine-Fixes holt |
| Browser tests against the image, shard 1/8 bis 8/8 | alle Seiten aus der Sitemap: Status, eine H1, kein Querscrollen, axe (WCAG 2.1 AA), Rechner, Security-Header, 404, Caching, `/version.txt` (genau der Commit des Images mit Zeilenumbruch, `text/plain`, `no-cache`, in keiner Sitemap; `server.spec.ts`). Acht Jobs parallel, jeder startet das Image selbst und fährt ein Achtel der Tests (`--shard`) |
| Browser tests against the image       | fasst die acht Shards zusammen: grün nur, wenn alle grün sind; läuft immer, auch wenn ein Shard fehlschlägt, abgebrochen oder übersprungen wird, und ist dann rot. Führt die Berichte zu einem HTML-Bericht zusammen (Artefakt `playwright-report`, nur bei Fehlern). Der einzige Status der Browsertests für Ruleset und „Publish image“ |
| Security scan of the image            | Trivy: bekannte kritische/hohe Lücken mit verfügbarem Fix                                          |
| Lighthouse against the image          | Lighthouse CI gegen das Image: Barrierefreiheit, Best Practices und SEO mindestens 0,9 (sonst rot), Performance unter 0,9 nur Warnung; Berichte im Artefakt `lighthouse-report` (Abschnitt „Lighthouse“) |
| Publish image                         | nur `main` + (`PUBLISH_ENABLED` oder `DEPLOY_ENABLED`) und erst, wenn alle Jobs darüber grün sind: Image nach `ghcr.io/<owner>/<repo>/website` |
| Prune old image versions in GHCR      | nur nach „Publish image“ (läuft neben dem Deploy, wartet nicht auf die Freigabe): löscht alte Versionen des Images in GHCR, die neuesten 30 bleiben (Abschnitt „Aufräumen in GHCR“). Bleibt bei jedem Problem grün und meldet eine Warnung |
| Deploy to production                  | nur `main` + `DEPLOY_ENABLED`: SSH auf den Server, `deploy.sh` mit dem Image-Digest, danach Live-Prüfung (`/healthz`, `/` und `/version.txt` mit genau dem deployten Commit, bis zu etwa 12 Minuten mit Wiederholungen) |

„Build Docker image“ wartet nicht auf „Quality“, damit die Browsertests früher anfangen. Ungeprüft
geht trotzdem nichts hinaus: „Publish image“ braucht „Quality“, alle Shards mit ihrem gemeinsamen
Status, den Sicherheitsscan und Lighthouse, und der Deploy braucht „Publish image“. Bei einem Pull
Request hält das Ruleset den Merge auf, solange „Quality“ nicht grün ist. Die Kehrseite: Ist
„Quality“ rot, laufen die übrigen Jobs trotzdem zu Ende und belegen so lange Runner; auf `main`
wartet der nächste Lauf entsprechend länger.

### Browsertests in Shards

Die Browsertests laufen in acht Shards auf normalen `ubuntu-latest`-Runnern (Matrix im Job
`e2e`, `fail-fast: false`). Playwright teilt die Tests bei `fullyParallel: true` nach
Anzahl, nicht nach Laufzeit: Jeder Shard bekommt rund 177 Tests. Welche das sind, folgt aus der
Reihenfolge der Dateien; sie steht mit der Anleitung zum Neuschätzen als Kommentar in
`site/playwright.config.ts`. Die langen Funkentests stehen deshalb in eigenen Dateien
(`hero-funken`, `ersatzschriften-funken`, `pixel-funken`, `hero-zoom-de`, `zoom-funken-en`), damit
sie sich auf mehrere Shards verteilen. Geschätzt aus den Testdauern des Laufs 51914408692 dauert der
Testschritt je Shard 0,9 bis 3,3 min (2,5 / 2,2 / 0,9 / 1,7 / 1,5 / 2,4 / 3,3 / 1,9), dazu kommen
rund 80 Sekunden für Start, Installation und Laden des Images. Ein einzelner Runner kann deutlich
langsamer sein, das gleicht keine Verteilung aus.
Tests, die die Breite selbst setzen und nur Layout messen, laufen nur in
einem Projekt (Tags in `site/tests/e2e/projekte.ts`, `grepInvert` in `site/playwright.config.ts`); die Wache
`projekt-gleich.spec.ts` prüft, dass beide Projekte dort dasselbe Layout ergeben, für die Startseiten und für jede Seite, Breite und Schriftgröße der Schriftgrößen-Specs (`messfaelle()` in `site/tests/e2e/schriftgroesse.ts`). `schriftgroesse-alle-seiten.spec.ts` bekommt seine Seiten beim Laden aus `src/` (`site/tests/e2e/seitenliste.ts`), je Seite und Schriftgröße ein eigener Test, damit sich die Arbeit mit jeder neuen Seite auf die Shards verteilt. Mit
`--project=…` läuft lokal deshalb nur ein Teil der Starttests.
In der CI zeichnet Playwright nur den ersten Wiederholungsversuch eines fehlgeschlagenen
Tests als Trace auf. Das spart Arbeit bei erfolgreichen Tests; der ursprüngliche Fehler
selbst hat dadurch keinen Trace. Lokal bleibt der Trace eines fehlgeschlagenen Tests erhalten.
(Stand 26. Dezember 2026. Die Testzahlen sind gezählt, die Verteilung ist geschätzt. Sie ändern
sich mit jedem neuen Test; bei Bedarf neu zählen, etwa mit `npx playwright test --list`.)

Ein Lauf belegt meist 10 Jobs gleichzeitig (8 Shards, Sicherheitsscan, Lighthouse), kurz 11,
solange „Quality“ noch läuft. Im Free-Tarif laufen höchstens 20 Jobs zugleich; Standard-Runner sind
für öffentliche Repositories kostenlos (GitHub Docs, abgerufen am 26. Dezember 2026). Bei zwei
Läufen zugleich warten also höchstens kurz einzelne Jobs, ab drei warten mehr, und die betroffenen
Läufe dauern länger.

Jeder Shard schreibt einen Blob-Bericht
(`--reporter=list,blob`), der Job „Browser tests against the image“ führt sie mit
`npx playwright merge-reports` zusammen. Dabei gilt:

- **Neustart eines Shards:** Die Blob-Artefakte heißen `blob-report-1` bis `-8` und werden
  bei jedem Versuch überschrieben (`overwrite: true`). Scheitert ein Shard vor den Tests
  (Image, `npm ci`, Playwright-Installation), schreibt Playwright keinen Bericht, und
  `upload-artifact` würde ohne Datei nichts hochladen: Das Artefakt des früheren Versuchs
  bliebe liegen und ginge als veralteter Bericht in den Merge. Deshalb legt jeder Shard
  gleich nach dem Checkout eine Platzhalterdatei in `site/blob-report/` an. Der Blob-Reporter
  leert das Verzeichnis erst, wenn er am Ende des Laufs den Bericht schreibt (Playwright
  1.65.1, `BlobReporter.onEnd`); nach einem echten Lauf liegt dort nur der Bericht;
  `merge-reports` liest nur die `.zip`-Berichte und übergeht den Platzhalter (lokal mit
  Playwright geprüft).
- **Kein Bericht da:** Scheitern alle Shards vor den Tests, liegen nur Platzhalter vor, und
  `merge-reports` bräche mit „No report files found“ ab. Ein Schritt davor prüft, ob
  `.zip`-Berichte da sind, und überspringt sonst Merge und HTML-Upload mit einer Warnung
  („No shard reports“). Der Status bleibt rot: Der letzte Schritt prüft
  `needs.e2e.result` und danach, ob die Prüfung „keine Berichte“ gemeldet hat. Sind alle
  Shards grün, aber kommt kein Bericht an (etwa weil der Download scheitert), endet der Job
  rot mit genau einer Fehlermeldung („No shard reports“). Ist ein Shard rot, nennt die eine
  Fehlermeldung dessen Ergebnis, die fehlenden Berichte bleiben dann bei der Warnung.
- **Aufbewahrung:** Die Blob-Artefakte bleiben 3 Tage, wie das Image (`website-image`).
  Wer nach einem Tag nur einen Shard neu startet, braucht die Berichte der anderen noch
  für den Merge. Der HTML-Bericht (`playwright-report`, nur bei Fehlern) bleibt 7 Tage.
- **Zeitlimits:** Jeder Shard bricht nach 30 Minuten ab, der zusammenfassende Job nach 10.
  Das sind Sicherungen gegen hängende Browser oder Container. Gemessen mit 4 Shards
  (Stand 2. Dezember 2026) dauerte der Testschritt eines Shards 2,3 bis 6,5 min, der ganze Job 3 bis
  8,2 min; mit 8 Shards sollte beides kürzer sein (geschätzt, noch nicht gemessen). Das Limit hat
  also reichlich Abstand. Ohne Limit stoppt
  GitHub einen Job erst nach 360 Minuten, und auf `main` hielte das Veröffentlichen und Deployen auf.
  Steigt die Laufzeit deutlich, ist das Limit neu festzulegen.
- **Abgebrochene Läufe:** Bei Pull Requests bricht `cancel-in-progress` den laufenden Lauf ab,
  sobald ein neuer Commit kommt. Dann erscheint am alten Commit „Browser tests against the
  image“ rot (abgebrochen), nicht übersprungen. Das ist Absicht: Der Job hat `if: always()`
  statt `!cancelled()`, damit er auch bei Abbruch läuft und im letzten Schritt rot wird. Ein
  übersprungener Check zählt im Ruleset als bestanden; mit `!cancelled()` bliebe der Check bei
  einem Abbruch übersprungen, und ein abgebrochener, nie fertig getesteter Commit sähe grün aus.
  Der Check am neuen Commit ist der, der zählt.

Die Browser-Binaries werden zwischengespeichert (`actions/cache`, Pfad
`~/.cache/ms-playwright`). Playwright rät davon grundsätzlich ab, weil das Wiederherstellen
etwa so lange dauert wie der Download und die Systempakete ohnehin installiert werden müssen
([Playwright: Caching browsers](https://playwright.dev/docs/ci#caching-browsers)). Der Grund
für die Ausnahme ist ein gemessener Ausreißer: `npx playwright install --with-deps chromium`
brauchte meist 0,2-0,5 Minuten, in zwei der letzten drei Läufe aber auf einem Shard
4,5-4,8 Minuten (Lauf 46839084520, Shard 2), und dieser Shard bestimmte dann die Dauer des
ganzen Jobs. Der Schlüssel besteht aus Runner-System, Architektur und der Playwright-Version
aus `site/package-lock.json` (`playwright-<OS>-<Architektur>-<Version>`). Bei einem Cache-Treffer
läuft nur noch `npx playwright install-deps chromium` (Systempakete per apt, die der Cache
nicht enthält), sonst wie bisher `install --with-deps chromium`. Aktualisiert Dependabot
Playwright, ändert sich die Version in der Lock-Datei, der Schlüssel ist neu, der erste Lauf
lädt die neuen Browser und speichert sie, und die alten Browser werden nie wiederhergestellt
(keine `restore-keys`). Ein Cache, den ein Pull Request speichert, sieht nur dieser Pull
Request; der Lauf auf `main` (derselbe Job) füllt den Cache, aus dem die übrigen Pull Requests
lesen. Gespeichert wird nur, wenn der Job grün endet. Ob der Cache den Ausreißer wirklich
beseitigt, zeigen erst die nächsten Läufe (Schritt „Restore the Playwright browsers“ im
Log: Treffer oder Fehlschlag); die Wirkung ist noch nicht gemessen.

Alle Actions sind auf Commit-Hashes gepinnt. Tags lassen sich verschieben; bei
`aquasecurity/trivy-action` wurden im März 2026 fast alle Tags auf Schadcode umgebogen
(CVE-2026-33634). Dependabot ([`.github/dependabot.yml`](../.github/dependabot.yml))
aktualisiert Hashes, npm-Pakete und Docker-Images wöchentlich per Pull Request, und
jeder davon läuft durch dieselbe Pipeline.

### Lighthouse

Der Job „Lighthouse against the image“ lädt dasselbe Image wie die Browsertests (Artefakt
`website-image`), startet es auf Port 8080 und prüft es mit Lighthouse CI (`@lhci/cli`
0.18.0, darin Lighthouse 13.9.0) und dem Google Chrome, das auf dem Runner vorinstalliert
ist. Er läuft bei jedem Pull Request und auf `main`. „Publish image“ und damit der Deploy
warten auf ihn: Ein roter Lighthouse-Job verhindert ein Release.

- **Seiten:** `/`, `/vergleichstest/`, `/blog/feuerstahl-worauf-achten/` (ein
  veröffentlichter deutscher Artikel) und `/en/`, jede dreimal (`numberOfRuns: 3`).
  Lighthouse misst mit seinen Standardeinstellungen (mobil, simulierte Drosselung).
  Konfiguration: [`tools/lighthouse/lighthouserc.cjs`](../tools/lighthouse/lighthouserc.cjs).
- **Schwellen:** Barrierefreiheit (`accessibility`), Best Practices (`best-practices`) und
  SEO (`seo`) brauchen mindestens 0,9, sonst ist der Job rot. Performance unter 0,9 gibt nur
  eine Warnung, weil sie von der Last des Runners abhängt. Je Seite zählt nach der
  Voreinstellung von Lighthouse CI der beste der drei Läufe (`aggregationMethod`
  `optimistic`).
- **Bericht:** HTML- und JSON-Bericht jedes Laufs im Artefakt `lighthouse-report`
  (Actions → Lauf → Artifacts), auch wenn der Job rot ist. Er bleibt 7 Tage. Welche
  Kategorie unter der Schwelle liegt, steht außerdem im Log des Schritts „Run Lighthouse CI“.
- **Keine Daten nach außen:** Upload-Ziel ist nur `filesystem`. Kein
  `temporary-public-storage`, kein LHCI-Server, kein GitHub-Token für Statusmeldungen, und
  die Fehlerberichte von Lighthouse (Sentry) sind ausgeschaltet.
- **Werkzeug:** eigene `package.json` und `package-lock.json` in `tools/lighthouse/`, mit
  exakter Version und nicht in `site/package.json`. Nur dieser Job installiert es, mit
  `npm ci --ignore-scripts`; kein Paket im Baum hat ein Installationsskript. Dependabot hält
  die Version aktuell (Eintrag `/tools/lighthouse`).
- **Chrome:** der Pfad aus `CHROME_BIN` des Runner-Images (`/usr/bin/google-chrome`).
  Lighthouse CI startet Chrome selbst headless (`--headless=new`), die Sandbox von Chrome
  bleibt an. `--no-sandbox` braucht es nur in Containern, in denen Chrome als root läuft.

Lokal ausführen (gegen `astro preview` statt das Image):

```sh
cd site && npm ci --ignore-scripts && npm run build
npx astro preview --port 4417 --host 127.0.0.1   # läuft im Hintergrund, Ende: npx astro preview stop
cd ../tools/lighthouse && npm ci --ignore-scripts
LIGHTHOUSE_BASE_URL=http://127.0.0.1:4417 CHROME_PATH=<Pfad zu Chrome> npx --no -- lhci autorun
```

Läuft Chrome als root (etwa in einem Container), zusätzlich
`--collect.settings.chromeFlags="--headless --no-sandbox"` anhängen. Die Berichte landen in
`tools/lighthouse/reports/` (nicht eingecheckt). `astro preview` liefert ohne nginx aus
(andere Header, keine Komprimierung), die Werte können also von der CI abweichen.
Verbindlich ist der Job in der CI.

**Einmal vom Betreiber einzurichten** (geht nur in der GitHub-Oberfläche):

1. Settings → Rules → Rulesets → `main schützen` öffnen, unter **Require status checks to
   pass** den Check `Lighthouse against the image` hinzufügen und speichern. Der Check
   erscheint in der Auswahl erst, wenn der Job einmal gelaufen ist (im ersten Pull Request
   mit diesem Job). Bis dahin blockiert ein roter Lighthouse-Job zwar Veröffentlichen und
   Deploy, aber nicht den Merge.

## Version der ausgelieferten Seite (`/version.txt`)

`/version.txt` enthält den vollen Git-Commit (40 Zeichen, eine Zeile mit Zeilenumbruch),
aus dem das ausgelieferte Image gebaut wurde. Der Skill `deploy-check` vergleicht ihn nach
einem Merge mit dem Merge-Commit (`curl -fsS <url>/version.txt`). Die Pipeline prüft ihn
nach dem Deploy selbst (Punkt „Live-Prüfung“ unten).

- **Woher:** Der Job „Build Docker image“ übergibt `GIT_COMMIT=${{ github.sha }}`
  (derselbe Wert wie das Label `org.opencontainers.image.revision` und der Tag
  `sha-<commit>`). Das Dockerfile schreibt ihn nach dem Astro-Build nach
  `dist/version.txt`. Bei einem Push auf `main` ist das der gepushte Commit; bei einem Pull
  Request ist es der Test-Merge-Commit, den GitHub für den Pull Request anlegt (solche
  Images werden nie ausgeliefert).
- **Lokal** (`npm run build`, `npm run dev`, `docker build` ohne `GIT_COMMIT`) gibt es
  keine `version.txt`, `/version.txt` antwortet mit 404. Bewusst kein Platzhalter: Eine
  fehlende Datei ist eindeutig, und kein Platzhalter kann versehentlich wie eine Version
  aussehen oder ausgeliefert werden. Lokal mit Version bauen:
  `docker build --build-arg GIT_COMMIT="$(git rev-parse HEAD)" ...`.
  Die beiden `/version.txt`-Tests in `site/tests/e2e/server.spec.ts` werden lokal gegen
  ein Image ohne `GIT_COMMIT` (404) übersprungen. Das gilt nur, solange weder `CI` noch
  `GITHUB_SHA` noch `E2E_COMMIT` gesetzt ist; sobald ein erwarteter Commit gesetzt ist,
  laufen sie streng und schlagen bei 404 fehl. Streng lokal prüfen: Image mit
  `docker build --build-arg GIT_COMMIT="$(git rev-parse HEAD)" ...` bauen, das Image
  ausliefern und dann `E2E_BASE_URL=<url> E2E_COMMIT="$(git rev-parse HEAD)"` setzen,
  bevor `npm run test:e2e` läuft (Logik in `site/tests/e2e/version-txt.ts`).
- **Prüfung** (`scripts/check-site.mjs`, Punkt h): Gibt es `version.txt`, muss sie genau
  40 Zeichen `0-9a-f` und einen Zeilenumbruch enthalten, und zwar `GIT_COMMIT`, wenn das
  gesetzt ist. Mit `CHECK_LIVE=1` (jedes Release-Image) muss sie da sein, sonst bricht der
  Build ab. Ein Release ohne echten Commit geht also nie durch.
- **Live-Prüfung** (Job „Deploy to production“, Schritt „Check the live site“): Nach dem
  Deploy ruft die Pipeline `<SITE_URL>/version.txt` ab und verlangt genau `github.sha` plus
  Zeilenumbruch (41 Byte). Ein anderer Inhalt, auch ein fehlender Zeilenumbruch oder
  `\r\n`, ein anderer Status als 200 oder ein 404 gilt als Fehlversuch. Das gehört zur
  Wiederholschleife (18 Versuche im Abstand von 10 Sekunden), denn direkt nach dem Deploy
  kann noch der alte Container antworten. Erst nach dem letzten Fehlversuch schlägt der
  Job fehl, mit einer Meldung, die `/version.txt`, den Grund und die gelesene und erwartete
  Länge nennt. So geht ein Deploy, der den alten Stand stehen lässt, nicht als grün durch.
- `version.txt` steht in keiner Sitemap, wird nirgends verlinkt und braucht keine SEO.
- **Caching:** nginx liefert sie mit `Cache-Control: no-cache` aus (`map $cache_control`
  in `site/docker/nginx.conf`, wie die Seiten). Browser und Zwischenspeicher müssen also
  bei jedem Abruf nachfragen und zeigen nach einem Deploy nie eine alte Version.

## Einmalige Einrichtung in GitHub

### 1. Ruleset für `main` (die eigentliche Sperre)

Settings → Rules → Rulesets → New ruleset → New branch ruleset:

- Name: `main schützen`, Enforcement: **Active**
- Target branches: **Include default branch**
- **Restrict deletions** und **Block force pushes**
- **Require a pull request before merging** (Approvals: 0, solange ihr allein seid;
  mit zwei Personen 1)
- **Require status checks to pass**, „Require branches to be up to date“ **aus** (Begründung unten), Checks:
  - `Quality (format, types, unit tests, build, checks)`
  - `Build Docker image`
  - `Browser tests against the image`
  - `Security scan of the image`
  - `Lighthouse against the image`

  (Die Checks erscheinen in der Auswahl, sobald die Pipeline einmal gelaufen ist.
  `Browser tests against the image` ist der zusammenfassende Job; die einzelnen Shards
  `Browser tests against the image, shard 1/8` bis `8/8` nicht eintragen, er deckt sie ab.)

  Warum „up to date“ aus ist: An der Seite arbeiten oft mehrere Sessions parallel, und mit
  der Einstellung müsste jeder Pull Request vor dem Merge auf den neuesten `main` gebracht
  werden und die Pipeline noch einmal durchlaufen. Die Lücke fängt die Pipeline auf `main`
  ab: Veröffentlicht und deployt wird nur ein Stand von `main`, der vollständig grün geprüft
  ist. (Bei schnell aufeinanderfolgenden Merges ersetzt ein neuer Lauf einen wartenden; der
  ausgelassene Stand wird im nächsten Lauf mitgeprüft.) Ein Pull Request mit Rückstand kann
  also gemergt werden, ein Fehler, der erst im Zusammenspiel mit dem neuen `main` entsteht,
  zeigt sich dann aber erst auf `main` und nicht im Pull Request. Vorher `main` hereinholen,
  wenn der Pull Request dieselben Dateien wie frische Merges ändert oder Dateien, die Tests
  gegeneinander prüfen (Workflow, `docs/ci-cd.md`, `site/tests/unit/`).

### 2. Variablen (Settings → Secrets and variables → Actions → Variables)

| Variable         | Beispiel                     | Zweck                                         |
| ---------------- | ---------------------------- | --------------------------------------------- |
| `SITE_URL`       | `https://www.meine-domain.de` | Adresse für Canonical, Sitemap, JSON-LD: genau `https://` plus `DOMAIN` aus der `.env` des Servers (siehe Abschnitt 3) |
| `DEPLOY_HOST`    | `203.0.113.10`               | Server                                        |
| `DEPLOY_USER`    | `deploy`                     | Benutzer auf dem Server                       |
| `PUBLISH_ENABLED` | `true`                      | schaltet nur das Veröffentlichen des getesteten Images nach GHCR ein, ohne Deploy (Abschnitt 3) |
| `DEPLOY_ENABLED` | `true`                       | schaltet Veröffentlichen und Deploy ein (setzt `PUBLISH_ENABLED` nicht voraus); **erst setzen, wenn der Server vorbereitet ist** (Oracle: nach dem Aufbau von Live und Staging; Hostinger-VPS: nach den Schritten 1 bis 9 in `server.md`, „Variante Hostinger-VPS“), sonst schlägt der Deploy-Job fehl |

Das Veröffentlichen läuft nie bei Pull Requests und nie bei Aktionen von Dependabot
(`github.actor`), nur nach einem Push auf `main` oder einem manuellen Start auf `main`. Weil
GitHub Ausdrücke ohne Beachtung der Groß- und Kleinschreibung vergleicht (ein Branch
`Main` würde `main` entsprechen), prüft zusätzlich jeweils der erste Schritt der Jobs
„Publish image“ und „Deploy to production“ in der Shell exakt auf `refs/heads/main` und
auf einen Akteur ungleich `dependabot[bot]`. `SITE_URL` ist Pflicht, sobald
eine der beiden Variablen `true` ist.

| Ereignis                | `PUBLISH_ENABLED` | `DEPLOY_ENABLED` | Ergebnis                                  |
| ----------------------- | ----------------- | ---------------- | ----------------------------------------- |
| Pull Request            | egal              | egal             | weder Veröffentlichen noch Deploy         |
| Push auf `main` durch `dependabot[bot]` | egal      | egal             | weder Veröffentlichen noch Deploy         |
| Push auf `main`         | nicht `true`      | nicht `true`     | weder Veröffentlichen noch Deploy         |
| Push auf `main`         | `true`            | nicht `true`     | nur Veröffentlichen                       |
| Push auf `main`         | nicht `true`      | `true`           | Veröffentlichen, dann Deploy              |
| Push auf `main`         | `true`            | `true`           | Veröffentlichen, dann Deploy              |

### 3. Erster Release: SITE_URL, veröffentlichen prüfen, dann deployen

Kein Schritt hier startet etwas von Hand auf dem Server. Der erste Start läuft über die
Pipeline und die Freigabe in GitHub.

1. **`SITE_URL` setzen** (Abschnitt 2): genau `https://` plus der Wert `DOMAIN` aus der
   `.env` des Servers, ohne Schrägstrich am Ende. Beim Hostinger-Aufbau ist
   `DOMAIN=funkenundstahl.de` (ohne `www`), also `SITE_URL=https://funkenundstahl.de`.
   Nutzt die `.env` eine andere Schreibweise (die Vorlage `deploy/.env.example` nimmt
   `www.meine-domain.de`), muss `SITE_URL` dieser Schreibweise folgen, sonst zeigen
   Canonical, Sitemap und JSON-LD auf eine Adresse, die auf die andere weiterleitet.
2. **Optional: `PUBLISH_ENABLED=true` setzen**, um vor dem Deploy einen grünen Lauf zu
   sehen. Nach dem nächsten Merge nach `main` (oder einem manuellen Start unter Actions →
   CI/CD auf `main`) baut die Pipeline das Image mit der echten `SITE_URL` und
   `CHECK_LIVE=1`, testet es, scannt es mit Trivy und veröffentlicht es nach GHCR. „Publish
   image“ ist dann grün, „Deploy to production“ wird übersprungen, auf dem Server ändert
   sich nichts. Das Image liegt unter Packages → `website`
   (`ghcr.io/<owner>/<repo>/website:sha-<commit>`, Sichtbarkeit: Abschnitt 5).
3. **`DEPLOY_ENABLED=true` setzen**, sobald Server, Deploy-Schlüssel und Environment
   `production` (Abschnitt 4, mit Required reviewers) stehen. Der nächste Lauf auf `main`
   veröffentlicht das Image und wartet dann beim Job „Deploy to production“ auf eure
   Freigabe (Actions → Lauf → „Review deployments“ → `production` → Approve).
4. Nach der Freigabe ruft die CI `deploy.sh` mit dem Image-Digest auf. `deploy.sh` trägt
   den Digest als `WEBSITE_IMAGE` in die `.env` ein, startet das Image, wartet auf den
   Gesundheitscheck und startet bei einem Fehler automatisch das vorige Image. Danach
   prüft die CI die Live-Seite (Schritt „Check the live site“): `SITE_URL` muss mit
   `https://` beginnen, sonst bricht der Schritt sofort ab. `/healthz`, `/` und
   `/version.txt` müssen genau mit `200` antworten (eine Weiterleitung zählt nicht), `/`
   zusätzlich mit dem Header `strict-transport-security`, und `/version.txt` muss genau den
   Commit dieses Laufs plus Zeilenumbruch enthalten (sonst läuft noch der alte Stand). Die
   TLS-Prüfung bleibt vollständig eingeschaltet.
   Traefik holt das Let's Encrypt-Zertifikat erst bei der ersten Anfrage nach dem Start; in
   dieser Zeit schlägt curl mit Exit-Code 60 fehl. Deshalb wiederholt der Schritt die
   Prüfung bis zu 18-mal im Abstand von 10 Sekunden (gut 3 Minuten Wartezeit, im
   schlechtesten Fall, wenn jede Anfrage in ihr 10-Sekunden-Limit läuft, rund 12 Minuten;
   der Schritt wird nach 13 Minuten abgebrochen). Jeder Fehlversuch steht mit URL und
   Grund im Log; nach dem letzten schlägt der Job mit einer Fehlermeldung fehl, die die
   URL und den letzten Fehler nennt.
5. `PUBLISH_ENABLED` kann danach gelöscht werden; `DEPLOY_ENABLED` schließt das
   Veröffentlichen ein.

`WEBSITE_IMAGE` in der `.env` setzt allein `deploy.sh`, mit dem Digest. Nie von Hand auf
`:latest` (oder einen anderen Tag) stellen: Das würde die Freigabe umgehen.

Ist `SITE_URL` nicht gesetzt, schlägt der Job „Build Docker image“ gleich im ersten
Schritt mit „SITE_URL is not set“ fehl. Enthält `SITE_URL` `example.org`, bricht der
Build mit `CHECK_LIVE=1` ab.

GitHub vergleicht Variablenwerte ohne Beachtung der Groß- und Kleinschreibung: `TRUE`
oder `True` schalten also ebenfalls ein. Zum Ausschalten die Variable löschen oder auf
`false` setzen.

### 4. Environment `production` (Settings → Environments → New environment)

- **Required reviewers:** euch selbst eintragen. Dann wartet jeder Deploy auf einen
  Freigabe-Klick. Ohne Reviewer geht es nach dem Merge direkt live.
- **Deployment branches:** nur `main`.
- **Environment secrets:**
  - `DEPLOY_SSH_KEY`: privater Schlüssel des Deploy-Schlüsselpaars (siehe
    [`server.md`](server.md))
  - `DEPLOY_KNOWN_HOSTS`: Ausgabe von `ssh-keyscan <server>`, damit sich die CI nur mit
    eurem echten Server verbindet

### 5. Paket-Sichtbarkeit

Nach dem ersten Veröffentlichen unter Packages → `website` → Package settings: Ist das
Repository privat, bleibt das Image privat, und der Server braucht einmal
`docker login ghcr.io` mit einem Token (Recht `read:packages`).

### 6. Löschrecht für das Aufräumen in GHCR

Der Job „Prune old image versions in GHCR“ löscht mit dem `GITHUB_TOKEN` des Laufs. Das darf
er nur, wenn das Repository am Paket die Rolle **Admin** hat (Schreiben reicht nicht):

1. GitHub → euer Profil bzw. die Organisation → Packages → `claude-webseiten/website`.
2. Rechts **Package settings** → Abschnitt **Manage Actions access**.
3. Beim Repository `claude-webseiten` die Rolle auf **Admin** stellen (Repository ist dort
   eingetragen, weil das Image das Label `org.opencontainers.image.source` trägt; fehlt der
   Eintrag, mit **Add Repository** hinzufügen).

Ohne diesen Schritt bricht nichts: Der Job meldet beim Löschen „403“ als Warnung (gelbe
Anmerkung am Lauf), der Lauf bleibt grün, die alten Versionen bleiben liegen.

## Rollback

- **Automatisch:** `deploy.sh` startet das vorige Image, wenn das neue nicht gesund wird.
- **Über die Pipeline (der Weg):** den fehlerhaften Commit mit `git revert` rückgängig
  machen (oder im gemergten Pull Request auf „Revert“ klicken) und als Pull Request
  nach `main` schicken. Nach dem Merge läuft der normale Ablauf: Prüfungen, Image,
  Veröffentlichen, Deploy mit Freigabe von `production`. Es gibt keinen Rollback von
  Hand auf dem Server.

## Aufräumen in GHCR

Jeder Merge nach `main` mit `PUBLISH_ENABLED` oder `DEPLOY_ENABLED` legt eine neue Version des
Pakets `ghcr.io/<owner>/<repo>/website` an. Damit der Speicher nicht endlos wächst, löscht der
Job „Prune old image versions in GHCR“ (`cleanup` in `ci-cd.yml`) nach dem Veröffentlichen
alles bis auf die neuesten 30 Versionen. Er läuft nur, wenn „Publish image“ lief (also nur auf
`main`, nie bei Pull Requests oder Dependabot), parallel zum Deploy. Er hat nur
`packages: write` (kein Checkout, kein Zugriff auf Repository-Inhalt).

**Was nie gelöscht wird:**

- die neuesten 30 Versionen, nach Anlagezeit gezählt (getaggte und ungetaggte zusammen);
- der Digest, den dieser Lauf veröffentlicht hat (also das Image, das gerade ausgeliefert
  wird), sowie jede Version mit dem Tag `latest` oder `sha-<Commit dieses Laufs>`. Diese drei
  Ausnahmen stehen zusätzlich zu den 30, der Gürtel zum Hosenträger: Wird ein unveränderter
  Digest erneut hochgeladen (etwa „Re-run“ nur von „Publish image“), behält seine Version das
  alte Anlagedatum und läge sonst außerhalb der neuesten 30.

**Warum 30 reichen (Rollback, `deploy/deploy.sh`):**

- Der automatische Rollback von `deploy.sh` startet das Image, das auf dem Server vorher
  lief (`ALT`, ein Digest). Es liegt dort schon lokal, weil `docker image prune` erst nach
  einem erfolgreichen Deploy läuft und nur ungenutzte Images löscht, die älter als 30 Tage
  sind. Bei einem fehlschlagenden Deploy ist `ALT` also noch da; GHCR wird dafür nicht
  gebraucht.
- Der Weg bei einem Fehler ist laut Abschnitt „Rollback“ `git revert` und ein neuer Lauf. Er
  baut ein neues Image und braucht keine alte Version aus GHCR.
- Gebraucht wird eine alte Version nur, wenn jemand `deploy.sh` von Hand mit einem älteren
  Digest aufruft (Kopfkommentar des Skripts) oder ein neuer Server ein Image zieht. Das
  vorige und die 29 davor liegen bei einer Version je Merge für mindestens die letzten 30
  Merges in GHCR. Ein Digest, der älter ist, lässt sich über `git revert` des Commits neu
  bauen.
- Grenzfall: Werden 30 oder mehr Versionen hintereinander nicht deployt (Freigabe
  verweigert, Deploy schlägt fehl), läuft auf dem Server weiter das lokale Image, das aus
  GHCR gelöscht sein kann. Es läuft weiter und bleibt lokal erhalten; nur ein Neu-Pull
  dieses Digests ginge dann ins Leere.

**Ungetaggte Versionen:** Die Pipeline lädt ein einzelnes Image für eine Plattform ohne
Attestations hoch (`docker push` aus der geladenen Tar-Datei, kein Index mit untergeordneten
Manifesten). Eine Version ist dann genau ein Image, und die ältesten Versionen nach
Alter zu löschen kann kein behaltenes Image beschädigen. Ungetaggte Versionen entstehen
nur, wenn ein Tag auf einen anderen Digest umzieht (Wiederholung eines Laufs mit neu
gebautem Image); sie zählen wie alle anderen nach Alter. Das Log nennt ihre Anzahl. Ändert
sich das (Multi-Arch, Provenance- oder SBOM-Attestations, `provenance: true` im Build),
besteht ein Image aus einem Index und mehreren ungetaggten Kindern, und ein Schnitt nach
Alter könnte ein Image zerteilen. Dann muss der Job vorher umgebaut werden (Kinder eines
behaltenen Index mitbehalten). Nach dem ersten Lauf lohnt ein Blick unter Packages →
`website` → Versions: Pro Merge sollte genau eine Version dazukommen.

**Warum ein `gh`-Skript und nicht `actions/delete-package-versions`:** Die Action ist die
naheliegende Wahl, ihr letzter Stand ist aber v5.0.0 (Commit vom Juni 2025, danach keine
Version mehr) und sie läuft auf Node 20. GitHub hat Node 20 nach eigener Ankündigung im
September 2026 von den Runnern entfernt; die Action würde nicht mehr starten. Außerdem
zählt sie nur nach Anlagezeit und kennt weder den gerade veröffentlichten Digest noch Tags
als Schutz. Das Skript im Job nutzt `gh`, das auf dem Runner vorinstalliert ist, und
dieselben REST-Endpunkte (`/users/<owner>/packages/container/<name>/versions` bzw.
`/orgs/…`, Löschen per `DELETE …/versions/<id>`), ohne fremden Code mit Schreibrecht. Gibt
es später eine gepflegte Action (Node 24), kann man zurückwechseln.

**Sicherungen im Skript:** Es löscht nichts, wenn der Digest des Laufs nicht in der
Versionsliste steht (falsches Paket, unvollständige Liste; es wartet bis zu 3 Versuche à
10 Sekunden), wenn der Digest nicht dem Muster `sha256:<64 Hex>` entspricht oder wenn die
Liste nicht lesbar ist. Es löscht pro Lauf höchstens 100 Versionen, die ältesten zuerst
(der erste Lauf nach dem Einschalten kann mehrere Läufe brauchen, bis alles aufgeholt ist),
behandelt „404“ beim Löschen als „schon weg“ und bricht nach drei fehlgeschlagenen Löschungen
ab (meist fehlt das Recht, Abschnitt 6 der Einrichtung).

**Fehler bleiben sichtbar, aber nicht rot:** Jedes Problem endet als Warnung (gelbe
Anmerkung am Lauf, „GHCR cleanup …“) und Exit-Code 0. Ein unerwarteter Fehler im Skript
wird über eine `ERR`-Falle zur selben Warnung (kein `continue-on-error`: Der Pipeline-Test
erlaubt es nur einmal, beim Download der Blob-Berichte). Jeder `gh`-Aufruf hat ein eigenes
Zeitlimit (60 Sekunden), und das Skript hört nach 7 Minuten auf, damit nichts in das
Zeitlimit des Jobs (10 Minuten) läuft, das den Job rot machen würde. Der Job ist von nichts
abhängig: Deploy und Live-Prüfung laufen unabhängig davon.
