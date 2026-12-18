// The operator's fixed supervision sentence (decision of 18 December 2026), for tests/unit/nach-dem-feuerkurs.test.ts and
// hero-wortlaut.spec.ts. Since 18 December 2026 the age calculator has no supervision at all (no note per age group, no
// line in the result, no column in the table: tests/unit/rechner-alter-seiten.test.ts); the sentence stands in full in
// the safety points of "Nach dem Feuerkurs", in "Sicherheit zuerst" on the start page and in "Kurz gesagt" of the article
// for parents (the checklists have a short form of it).
// No browser APIs: vitest imports this file as well.
import type { Sprache } from './hilfen';

/** The operator's fixed supervision sentence, written out. */
export const AUFSICHTSSATZ: Record<Sprache, string> = {
  de: 'Ein Kind schlägt Funken nur, wenn ein Erwachsener direkt daneben sitzt, nicht abgelenkt ist und sofort eingreifen kann.',
  en: 'A child strikes sparks only when an adult is sitting right beside them, is not distracted and can step in immediately.',
};
