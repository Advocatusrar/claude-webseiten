// The buttons of the start page heroes, by the rule of src/pages/index.astro and src/pages/en/index.astro: the first
// button is the primary one (class "knopf") and leads to the comparison ("Gemessene Sets vergleichen" /
// "Compare measured sets", vergleichstest/ and en/comparison/), in both languages and always; the second is the
// secondary one ("knopf knopf-zweit") and leads to the how-to article ("Feuerstahl richtig benutzen",
// blog/feuerstahl-benutzen/). The English hero has the second button only if that article has a published English
// translation, leading to that translation, and leaves it out otherwise (it never links the German article instead).
// Which articles are translated is read from the source files of the content collections (paareAusSammlungen in
// artikelquellen.ts: an English article names its German original in `original`), not from src/lib/artikelpaare.ts,
// which the page uses, so that a wrong pairing there fails; the expectation follows by itself when a translation is
// published or withdrawn. tests/unit/startseite-knoepfe.test.ts renders the English page with synthetic collections for
// the cases the real articles do not show (no translation, a draft, a slug that matches without being the translation).
// Shared by hero-wortlaut.spec.ts, pixel-funken.spec.ts and, through englischeKnoepfe in hero-funken.ts, by
// hero-funken.spec.ts, ersatzschriften-funken.spec.ts and zoom-funken-en.spec.ts.
import { artikelPfad, paareAusSammlungen, veroeffentlichte } from './artikelquellen';
import type { Sprache } from './hilfen';

/** The comparison button: text per language, path without base and the h1 of its page. */
export const VERGLEICH_KNOPF: Record<Sprache, { text: string; pfad: string; h1: string }> = {
  de: { text: 'Gemessene Sets vergleichen', pfad: 'vergleichstest/', h1: 'Vergleichstest' },
  en: { text: 'Compare measured sets', pfad: 'en/comparison/', h1: 'Comparison' },
};

/**
 * The German article the second button leads to, with the text of the button in each language. Written out here and
 * not read from the page, so that a wrong text or target fails.
 */
export const HERO_ZIEL: { artikel: string; text: Record<Sprache, string> } = {
  artikel: 'feuerstahl-benutzen',
  text: { de: 'Feuerstahl richtig benutzen', en: 'Using a ferro rod properly' },
};

/** The class of a hero button by its place among the buttons shown: the primary one first, then the secondary one. */
export const KNOPF_KLASSEN = ['knopf', 'knopf knopf-zweit'] as const;

/**
 * A button the hero of a language has to show: the German article it stands for (its slug; undefined for the
 * comparison button), its text, its class (by its place, KNOPF_KLASSEN), the path of its target without base and the h1
 * of the target for the comparison button (an article target is checked against the title of the article).
 */
export type HeroKnopf = { artikel: string | undefined; text: string; klasse: string; pfad: string; h1?: string };

/**
 * The buttons the hero of a language has to show (`da`, in order), and the one it has to leave out because its article
 * has no published translation in that language (`fehlen`, with the path of the German article, the only page it has).
 * The German hero shows both; its article has to be a published German article (otherwise its link would have no
 * target, which the site check after the build catches as well).
 */
export function heroKnoepfe(sprache: Sprache): { da: HeroKnopf[]; fehlen: Omit<HeroKnopf, 'klasse'>[] } {
  const deutsch = veroeffentlichte('de');
  const paare = paareAusSammlungen(deutsch, veroeffentlichte('en'));
  const v = VERGLEICH_KNOPF[sprache];
  const da: HeroKnopf[] = [{ artikel: undefined, text: v.text, klasse: KNOPF_KLASSEN[0], pfad: v.pfad, h1: v.h1 }];
  const fehlen: Omit<HeroKnopf, 'klasse'>[] = [];
  const { artikel, text } = HERO_ZIEL;
  const original = deutsch.find((a) => a.id === artikel);
  if (!original) throw new Error(`target of a hero button "${artikel}" is no published German article`);
  const pfadDe = artikelPfad(original);
  const pfad = sprache === 'de' ? pfadDe : paare.find((p) => p.de === pfadDe)?.en;
  if (pfad === undefined) fehlen.push({ artikel, text: text[sprache], pfad: pfadDe });
  else da.push({ artikel, text: text[sprache], klasse: KNOPF_KLASSEN[da.length], pfad });
  return { da, fehlen };
}
