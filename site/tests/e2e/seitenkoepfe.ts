// Title and H1 of the comparison page and of the calculators page per language, written out (not read from the pages or
// from src/), as the operator approved them on 26 December 2026 (docs/glossar.md): the H1 names the subject
// („Feuerstahl-Vergleichstest“ / "Ferro rod comparison", „Feuerstahl-Rechner“ / "Ferro rod calculators"), while the
// menu entries and the breadcrumbs keep the short names (Vergleichstest / Comparison, Rechner / Calculators: written
// out in hauptnavigation.ts and tests/unit/rechner-seite.test.ts). The titles of the comparison pages stayed as they
// were. `titel` is the title without the site name, which Base.astro adds after " | " (og:title is `titel` alone).
// Checked on the rendered pages in tests/unit/rechner-seite.test.ts; the browser tests that follow a link to one of
// these pages (hero-knoepfe.ts, kopf-menue.spec.ts, setfinder.spec.ts, vergleichstest.spec.ts) take the H1 from here,
// so that a change of wording is made in one place.
import type { Sprache } from './hilfen';

export const SEITENKOPF: Record<'vergleichstest' | 'rechner', Record<Sprache, { titel: string; h1: string }>> = {
  vergleichstest: {
    de: { titel: 'Vergleichstest Feuerstahl und Striker', h1: 'Feuerstahl-Vergleichstest' },
    en: { titel: 'Ferro rod and striker comparison', h1: 'Ferro rod comparison' },
  },
  rechner: {
    de: { titel: 'Feuerstahl-Rechner: Lebensdauer und Länge', h1: 'Feuerstahl-Rechner' },
    en: { titel: 'Ferro rod calculators: rod life and length', h1: 'Ferro rod calculators' },
  },
};
