// The entries of the main navigation (SiteHeader.astro) in their order, each with the page it leads to and its name and
// path per language, written out (not read from src/lib/ui.ts or src/lib/url.ts). One list for the tests of the header
// (tests/unit/kopf-fuss.test.ts, kopf-menue.spec.ts, nav-schriftgroesse.spec.ts), so that a new entry is added in one
// place and every check of the header, its order and the rows it forms on small screens follows from it.
//
// A navigation lists the entries whose page exists in the language of the page. The list writes out in which languages
// each page exists (a name and a path in that language), and sollEintraege() holds it against SEITEN in
// src/lib/sprache.ts, which the header asks (seitenPfad): if the table and the list disagree for an entry, in either
// direction, it throws. So a page that gets its English path there, or loses it, fails these tests until its English
// name and path are written here (or removed): nothing is added to or dropped from a navigation silently.
// "Unnützes Wissen" (/unnuetzes-wissen/, since 14 December 2026) has its English version "Useless knowledge for nerds"
// (/en/useless-knowledge/) since 28 December 2026; its English entry, in the menu and in the breadcrumbs, is "Trivia"
// (operator's decision of 28 December 2026, docs/glossar.md). The set finder stands right after the comparison
// (14 December 2026).
// "Kontakt" / "Contact" is no entry since the operator's decision of 14 December 2026: the footer links it
// (tests/unit/kopf-fuss.test.ts, every built page: sprachen.spec.ts).
import type { Sprache } from './hilfen';
import type { Seiten, SeitenName } from './seitentabelle';

export interface NavEintrag {
  seite: SeitenName;
  /** Name in the navigation per language; a page without English version has no English name here. */
  text: { de: string; en?: string };
  /** Path without base per language, as url() takes it. */
  pfad: { de: string; en?: string };
}

export const HAUPTNAVIGATION: readonly NavEintrag[] = [
  { seite: 'start', text: { de: 'Start', en: 'Home' }, pfad: { de: '', en: 'en/' } },
  {
    seite: 'vergleichstest',
    text: { de: 'Vergleichstest', en: 'Comparison' },
    pfad: { de: 'vergleichstest/', en: 'en/comparison/' },
  },
  {
    seite: 'setFinder',
    text: { de: 'Set-Finder', en: 'Set finder' },
    pfad: { de: 'set-finder/', en: 'en/set-finder/' },
  },
  { seite: 'rechner', text: { de: 'Rechner', en: 'Calculators' }, pfad: { de: 'rechner/', en: 'en/calculators/' } },
  { seite: 'blog', text: { de: 'Blog', en: 'Blog' }, pfad: { de: 'blog/', en: 'en/blog/' } },
  {
    seite: 'unnuetzesWissen',
    text: { de: 'Unnützes Wissen', en: 'Trivia' },
    pfad: { de: 'unnuetzes-wissen/', en: 'en/useless-knowledge/' },
  },
  { seite: 'ueberMich', text: { de: 'Über mich', en: 'About me' }, pfad: { de: 'ueber-mich/', en: 'en/about/' } },
];

/** The names of the German navigation, in order (every page exists in German). */
export const DEUTSCHE_EINTRAEGE: readonly string[] = HAUPTNAVIGATION.map((e) => e.text.de);

/**
 * The entries a navigation in this language must list, in order: those whose page exists in it. Throws if SEITEN and
 * the list above disagree on whether a page of the navigation exists in this language.
 */
export function sollEintraege(seiten: Seiten, sprache: Sprache): { text: string; pfad: string }[] {
  return HAUPTNAVIGATION.flatMap((e) => {
    const inTabelle = seiten[e.seite][sprache] !== undefined;
    const text = e.text[sprache];
    const pfad = e.pfad[sprache];
    const inListe = text !== undefined && pfad !== undefined;
    if (inTabelle !== inListe) {
      throw new Error(
        inTabelle
          ? `"${e.seite}" has a path in "${sprache}" in SEITEN (src/lib/sprache.ts), but hauptnavigation.ts writes out no name or path for it in that language: add them`
          : `hauptnavigation.ts writes out "${e.seite}" in "${sprache}", but SEITEN (src/lib/sprache.ts) has no path for it in that language`,
      );
    }
    return inListe ? [{ text, pfad }] : [];
  });
}
