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

## Override für `css-what`

`package.json` erzwingt unter `overrides` die Version 8.1.0.
Grund: `css-what` 7.0.0 hat drei Sicherheitslücken (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942,
GHSA-9j36-46c5-8qff), behoben in 8.1.0, und sowohl `svgo` 4.1.0 als auch `css-select` 6.0.0
(beide über Astro) verlangen noch `css-what` ^7 (Stand 11. Dezember 2026). Die Typdefinitionen
von 7.0.0 und 8.1.0 exportieren dasselbe; 8.x liefert nur keinen CommonJS-Build mehr und
verlangt Node ab 20.19. Astro lädt `svgo` nur, wenn `experimental.svgOptimizer` in
`astro.config.mjs` gesetzt ist (heute nicht). Auch mit 8.1.0 bricht `svgo` bei sehr tief
verschachtelten Selektoren mit einem Stapelüberlauf in `css-select` ab; vor dem Einschalten des
Optimierers für fremde SVGs das klären. Dependabot aktualisiert `overrides` nicht: Das Override
entfernen, sobald `svgo` und das von ihm gezogene `css-select` selbst `css-what` ab 8.1
verlangen, dann `npm audit` erneut prüfen. Den Fall sichert
`tests/unit/css-what-override.test.ts` ab.
