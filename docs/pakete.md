# Pakete: Lizenzen und Overrides

Ergänzt `site/CLAUDE.md`, Abschnitt „Technik“. `package.json` meint `site/package.json`.

## Lizenzen

Direkte Abhängigkeiten in `package.json`: MIT, ISC, BSD-2-Clause,
BSD-3-Clause oder Apache-2.0. Ausnahme: MPL-2.0 für die Test-Werkzeuge `axe-core` und
`@axe-core/playwright` (Barrierefreiheitstests). Indirekte Abhängigkeiten der Werkzeuge
bringen zusätzlich MPL-2.0 (`lightningcss`), LGPL-3.0-or-later (`sharp`/`libvips`,
Bildverarbeitung beim Build), BlueOak-1.0.0, CC0-1.0 und 0BSD mit (Stand 2. Dezember 2026,
gezählt aus `package-lock.json`). Sie laufen nur beim Build oder in den Tests; die
ausgelieferte Seite enthält nur eigenes JavaScript aus `src/`. Bei jedem neuen oder
aktualisierten Paket die Lizenzen prüfen, auch die indirekten. Rücksprache, wenn eine Lizenz
außerhalb dieser Aufzählung dazukommt oder Code eines Pakets in die ausgelieferte Seite
gelangt. Dasselbe gilt für `tools/lighthouse/` (nur in der CI): Dort bringt `@lhci/cli`
indirekt zusätzlich BlueOak-1.0.0 (`graceful-fs`), PSF-2.0 (`argparse`), MPL-2.0 (`axe-core`),
„MIT OR CC0-1.0“ (`type-fest`) und 0BSD (`tslib`) mit, Stand 11. Dezember 2026.

## Overrides für `css-what` und `css-select`

`package.json` erzwingt unter `overrides` `css-what` 8.1.0 und `css-select` 7.0.0. Beide zieht nur
`svgo` 4.1.0 über Astro.

- **`css-what`:** 7.0.0 hat drei Sicherheitslücken (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942,
  GHSA-9j36-46c5-8qff), behoben in 8.1.0. `svgo` 4.1.0 verlangt noch `css-what` ^7 (Stand
  25. Dezember 2026). Die Typdefinitionen von 7.0.0 und 8.1.0 exportieren dasselbe; 8.x liefert nur
  keinen CommonJS-Build mehr und verlangt Node ab 20.19.
- **`css-select`:** 6.0.0 zieht `domutils` 3.2.2. `domutils` bis 4.0.2 hat sechs Sicherheitslücken
  (GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj,
  GHSA-pvqx-4ghw-x6gp, GHSA-67qx-9g9r-35qr), behoben ab 4.1. Erst `css-select` 7.0.0 verlangt
  `domutils` ^4.0.2, `package-lock.json` hält 4.1.2 fest (Issue #182). Geprüft am 25. Dezember 2026:
  `svgo` liefert mit beiden Fassungen von `css-select` dasselbe Ergebnis, der Build ist Datei für
  Datei gleich.

Keines dieser Pakete gelangt in die ausgelieferte Seite. Astro lädt `svgo` nur, wenn
`experimental.svgOptimizer` in `astro.config.mjs` gesetzt ist (heute nicht). Auch mit beiden Overrides
bricht `svgo` bei sehr tief verschachtelten Selektoren mit einem Stapelüberlauf ab. `svgo` 4.1.0 wertet
außerdem den Inhalt von `:not(...)` als eigene Regel und kann dadurch mit `preset-default` sichtbare
Elemente entfernen (mit `css-select` 6 und 7 gleich). Vor dem Einschalten des Optimierers beides klären.

Dependabot aktualisiert `overrides` nicht. Entfernen, dann `npm audit` erneut prüfen:

- `css-select`, sobald `svgo` selbst `css-select` ab 7 verlangt,
- `css-what`, sobald `svgo` und das von ihm gezogene `css-select` selbst `css-what` ab 8.1 verlangen.

Den Fall `css-what` sichert `tests/unit/css-what-override.test.ts` ab, den Fall `css-select`
`tests/unit/css-select-override.test.ts`.
