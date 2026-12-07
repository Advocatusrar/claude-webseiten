// The buttons of the start page heroes, by the rule of src/pages/index.astro and src/pages/en/index.astro: the German
// hero has a button to the how-to article ("Feuerstahl richtig benutzen", blog/feuerstahl-benutzen/) and one to the
// striker buying guide ("Den passenden Striker finden", blog/striker-worauf-achten/); the English hero has the same
// buttons, in the same order, each leading to the published English translation of its German article, and leaves out
// a button whose article has no published translation (it never links the German article instead). The first button
// shown is the primary one (class "knopf"), the second the secondary one ("knopf knopf-zweit"), so a lone button is the
// primary one, whichever it is. Which articles are
// translated is read from the source files of the content collections (paareAusSammlungen in artikelquellen.ts: an
// English article names its German original in `original`), not from src/lib/artikelpaare.ts, which the page uses, so
// that a wrong pairing there fails; the expectation follows by itself when a translation is published or withdrawn.
// tests/unit/startseite-knoepfe.test.ts renders the English page with synthetic collections for the cases the real
// articles do not show (one or no translation, a draft, a slug that matches without being the translation).
// Shared by hero-wortlaut.spec.ts, pixel-funken.spec.ts and, through englischeKnoepfe in hero-funken.ts, by
// hero-funken.spec.ts, ersatzschriften-funken.spec.ts and zoom-funken-en.spec.ts.
import { artikelPfad, paareAusSammlungen, veroeffentlichte } from './artikelquellen';
import type { Sprache } from './hilfen';

/**
 * The German articles the hero buttons lead to, in the order of the German hero, with the text of the button in each
 * language. Written out here and not read from the page, so that a wrong text or target fails.
 */
export const HERO_ZIELE: readonly { artikel: string; text: Record<Sprache, string> }[] = [
  {
    artikel: 'feuerstahl-benutzen',
    text: { de: 'Feuerstahl richtig benutzen', en: 'Using a ferro rod properly' },
  },
  {
    artikel: 'striker-worauf-achten',
    text: { de: 'Den passenden Striker finden', en: 'Find the right striker' },
  },
];

/** The class of a hero button by its place among the buttons shown: the primary one first, then the secondary one. */
export const KNOPF_KLASSEN = ['knopf', 'knopf knopf-zweit'] as const;

/**
 * A button the hero of a language has to show: the German article it stands for (its slug), its text, its class (by its
 * place, KNOPF_KLASSEN) and the path of its target without base.
 */
export type HeroKnopf = { artikel: string; text: string; klasse: string; pfad: string };

/**
 * The buttons the hero of a language has to show (`da`, in order), and those it has to leave out because their article
 * has no published translation in that language (`fehlen`, with the path of the German article, the only page it has).
 * The German hero shows them all; each of its articles has to be a published German article (otherwise its link would
 * have no target, which the site check after the build catches as well).
 */
export function heroKnoepfe(sprache: Sprache): { da: HeroKnopf[]; fehlen: Omit<HeroKnopf, 'klasse'>[] } {
  const deutsch = veroeffentlichte('de');
  const paare = paareAusSammlungen(deutsch, veroeffentlichte('en'));
  const da: HeroKnopf[] = [];
  const fehlen: Omit<HeroKnopf, 'klasse'>[] = [];
  for (const { artikel, text } of HERO_ZIELE) {
    const original = deutsch.find((a) => a.id === artikel);
    if (!original) throw new Error(`target of a hero button "${artikel}" is no published German article`);
    const pfadDe = artikelPfad(original);
    const pfad = sprache === 'de' ? pfadDe : paare.find((p) => p.de === pfadDe)?.en;
    if (pfad === undefined) fehlen.push({ artikel, text: text[sprache], pfad: pfadDe });
    else da.push({ artikel, text: text[sprache], klasse: KNOPF_KLASSEN[da.length], pfad });
  }
  return { da, fehlen };
}
