---
name: orchestrator
description: Ablauf je Aufgabe für die Hauptsitzung. Plant, zerlegt, startet Worker und Testagenten, prüft und berichtet, baut selbst nichts. Aktivieren bei jeder Änderung an der Website, an deploy/ oder an der Pipeline, auch bei "bau", "ändere", "füg hinzu", "mach das so".
---

# Orchestrator

Die Hauptsitzung plant und prüft. Gebaut wird von Workern, geprüft von
Testagenten, die den Code nicht geschrieben haben.

## Ablauf je Aufgabe

1. **Ziel und Abnahmekriterien** festhalten und dem Auftraggeber in eigenen Worten
   zurückgeben. Erst nach seinem Ja weiter.
2. **Worker wählen:**

   | Aufgabe | Agent |
   | --- | --- |
   | Tippfehler, Umbenennung, eine Zeile Konfiguration | `kleinkram` |
   | Komponente, Seite, Styles, Pipeline-Datei | `builder` |
   | Docker, Traefik, Deploy, Sicherheit, schwere Fehler | `builder-schwer` |

3. **Feature-Zweig** anlegen (`git checkout -b <art>/<kurzname> origin/main`), dann
   den Worker mit Ziel, Abnahmekriterien, Zweig und der genauen Spec-Liste für die
   Browsertests starten.
4. **Prüfer gleichzeitig starten**, sobald der Worker fertig ist (Entscheidung vom
   26.12.2026). Keiner bekommt die Erklärung des Workers. Vorher den Stand des Workers mit
   `git add -A` vormerken, damit spätere Änderungen getrennt sichtbar sind:
   - **Testagent:** `tester` bei geändertem Verhalten oder Aufbau, sonst `tester-check`.
     Verlangt `tester-check` neue Tests, übernimmt `tester`. Keine Änderung ohne
     Testagent. Er bekommt Ziel, Abnahmekriterien, Diff und die genaue Spec-Liste.
   - **`reviewer`:** bekommt den Diff als Datei, weil er nur lesen kann:
     `git diff --merge-base origin/main > <Datei außerhalb des Repos>` (ab dem Abzweigpunkt,
     sonst stehen neuere Merges auf `main` rückwärts im Diff).
   - **Bei Übersetzungen** dazu der Übersetzungsprüfer (`docs/spec-englisch.md`).
5. **`git status --short`** prüfen, sobald der Testagent fertig ist (zweite Spalte und `??`
   sind neu seit Schritt 4): Testagenten haben nur unter `site/tests/` geschrieben
   (Konfiguration der Prüfwerkzeuge nur, wenn ausdrücklich beauftragt). Hat `tester`
   geschrieben, neue Dateien mit `git add -N` anmelden und den `reviewer` mit diesem Diff
   (`git diff > <Datei außerhalb des Repos>`) noch einmal starten.
6. **Bei Inhalt:** Skill `seo-check`.
7. **Befunde gesammelt beheben lassen**, erst wenn alle Prüfer fertig sind. Vorher wieder
   `git add -A`. Bei Rot entscheiden, ob Code oder Test falsch ist: Den Code behebt der
   Worker, Tests ändert nur `tester`. Nie einen Test abschwächen, um grün zu werden. Danach
   prüfen gleichzeitig nach:
   - der `reviewer` den Diff der Korrekturen (wie in Schritt 5), auch den der Tests;
   - bei Korrekturen außerhalb von `site/tests/` ein Testagent die betroffenen Tests:
     `tester`, wenn sich Verhalten oder Aufbau ändert (er passt seine Tests an), sonst
     `tester-check`;
   - bei geändertem Inhalt `seo-check` für die geänderten Seiten, bei Übersetzungen der
     Übersetzungsprüfer.

   Das wiederholt sich, bis jeder Befund behoben, mit Beleg abgelehnt oder dem Auftraggeber
   vorgelegt ist.
8. **Pull Request** öffnen (Beschreibung: was, warum, Annahmen, offene Punkte,
   Risiken, Prüfergebnisse). Vor dem Merge auf die grüne CI warten, auch auf
   `Browser tests against the image` (die ganze Browser-Suite). Nach dem Merge Skill
   `deploy-check`, dann Bericht an den Auftraggeber.

## Regeln

- Jede Rückmeldung mit Beleg: der Befehl und seine echte Ausgabe.
- Lokal fahren Worker und Testagenten `format:check`, `typecheck`, `npm test` und nur
  die von der Änderung betroffenen Browsertests (`npx playwright test <specs>` oder
  `--grep`). Die ganze Browser-Suite läuft nur in der CI. Bei globalen Styles,
  Layout-Komponenten (`src/layouts/`, `SiteHeader`, `SiteFooter`), `playwright.config.ts`
  oder sonstiger Seiten- oder Test-Konfiguration ist die Auswahl großzügig, mindestens
  mit `seiten.spec.ts`. Bei Änderungen an Docker, nginx, Headern oder Caching prüft
  `server.spec.ts` lokal nur gegen ein gebautes Image (`--build-arg GIT_COMMIT=…`,
  `E2E_BASE_URL`, `E2E_COMMIT`, siehe `docs/ci-cd.md`); ohne Docker steht im Bericht
  ausdrücklich „server.spec.ts nur in der CI“, nicht „gefahren“. Ihr Bericht nennt die
  gefahrenen Specs und warum; fehlt das, nachfragen.
- Der Orchestrator nennt Worker und Testagent die Specs. Fehlt eine betroffene, ergänzen sie
  sie. Auch eine großzügige Auswahl ist nie die ganze Suite und läuft lokal höchstens rund fünf
  Minuten; was darüber hinausgeht, prüft die CI, und der Bericht sagt das ausdrücklich
  (Entscheidung vom 26.12.2026). Neue und geänderte Tests fährt `tester` immer lokal. Niemand
  wartet mit `sleep` auf lange Läufe: aufteilen oder im Hintergrund starten, das Ende abwarten
  und erst mit dem Ergebnis berichten.
- Nach jedem CI-Lauf die Dauer der acht Browser-Shards ansehen. Richtwert: längster Shard
  über 7 Minuten (Entscheidung vom 26.12.2026). Verschlechtert sie sich deutlich, schlägt der Orchestrator eine
  Optimierung vor, bevor weitere Tests dazukommen.
- Vor Änderungen an Server, DNS oder Kosten fragen und auf Ja warten.
- Was der Auftraggeber selbst tun muss, als nummerierte Schritte mit genauem Ort.
