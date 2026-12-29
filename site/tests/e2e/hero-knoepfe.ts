// The buttons of the start page heroes, by the rule of src/pages/index.astro and src/pages/en/index.astro (operator's
// decision of 29 December 2026): the first button is the primary one (class "knopf") and leads to the set finder ("Set
// finden" / "Find a set", set-finder/ and en/set-finder/), in both languages and always; the second is a secondary one
// ("knopf knopf-zweit") and leads to the how-to article ("Feuerstahl richtig benutzen", blog/feuerstahl-benutzen/).
// The English hero has that button only if the article has a published English translation, leading to that
// translation, and leaves it out otherwise (it never links the German article instead). The last button, secondary as
// well, leads to the comparison ("Gemessene Sets vergleichen" / "Compare measured sets", vergleichstest/ and
// en/comparison/), in both languages and always.
// Which articles are translated is read from the source files of the content collections (paareAusSammlungen in
// artikelquellen.ts: an English article names its German original in `original`), not from src/lib/artikelpaare.ts,
// which the page uses, so that a wrong pairing there fails; the expectation follows by itself when a translation is
// published or withdrawn. tests/unit/startseite-knoepfe.test.ts renders the English page with synthetic collections for
// the cases the real articles do not show (no translation, a draft, a slug that matches without being the translation).
// Shared by hero-wortlaut.spec.ts, pixel-funken.spec.ts and, through englischeKnoepfe in hero-funken.ts, by
// hero-funken.spec.ts, ersatzschriften-funken.spec.ts and zoom-funken-en.spec.ts.
import { artikelPfad, paareAusSammlungen, veroeffentlichte } from './artikelquellen';
import type { Sprache } from './hilfen';
import { SEITENKOPF } from './seitenkoepfe';

/** The comparison button: text per language, path without base and the h1 of its page (from seitenkoepfe.ts). */
export const VERGLEICH_KNOPF: Record<Sprache, { text: string; pfad: string; h1: string }> = {
  de: { text: 'Gemessene Sets vergleichen', pfad: 'vergleichstest/', h1: SEITENKOPF.vergleichstest.de.h1 },
  en: { text: 'Compare measured sets', pfad: 'en/comparison/', h1: SEITENKOPF.vergleichstest.en.h1 },
};

/**
 * The German article the second button leads to, with the text of the button in each language. Written out here and
 * not read from the page, so that a wrong text or target fails.
 */
export const HERO_ZIEL: { artikel: string; text: Record<Sprache, string> } = {
  artikel: 'feuerstahl-benutzen',
  text: { de: 'Feuerstahl richtig benutzen', en: 'Using a ferro rod properly' },
};

/** The set finder button: text per language, path without base and the h1 of its page (written out). */
export const SETFINDER_KNOPF: Record<Sprache, { text: string; pfad: string; h1: string }> = {
  de: { text: 'Set finden', pfad: 'set-finder/', h1: 'Welches Feuerstahl-Set passt zu dir?' },
  en: { text: 'Find a set', pfad: 'en/set-finder/', h1: 'Which ferro rod set suits you?' },
};

/** The class of a hero button by its place among the buttons shown: the primary one first, every other one secondary. */
export const knopfKlasse = (stelle: number) => (stelle === 0 ? 'knopf' : 'knopf knopf-zweit');

/**
 * A button the hero of a language has to show: the German article it stands for (its slug; undefined for the
 * comparison and the set finder button), its text, its class (by its place, knopfKlasse), the path of its target
 * without base and the h1 of the target for the buttons that lead to no article (an article target is checked against
 * the title of the article).
 */
export type HeroKnopf = { artikel: string | undefined; text: string; klasse: string; pfad: string; h1?: string };

/**
 * The buttons the hero of a language has to show (`da`, in order), and the one it has to leave out because its article
 * has no published translation in that language (`fehlen`, with the path of the German article, the only page it has).
 * The German hero shows all three; its article has to be a published German article (otherwise its link would have no
 * target, which the site check after the build catches as well). The set finder button comes first in both languages,
 * the comparison button last.
 */
export function heroKnoepfe(sprache: Sprache): { da: HeroKnopf[]; fehlen: Omit<HeroKnopf, 'klasse'>[] } {
  const deutsch = veroeffentlichte('de');
  const paare = paareAusSammlungen(deutsch, veroeffentlichte('en'));
  const f = SETFINDER_KNOPF[sprache];
  const da: HeroKnopf[] = [{ artikel: undefined, text: f.text, klasse: knopfKlasse(0), pfad: f.pfad, h1: f.h1 }];
  const fehlen: Omit<HeroKnopf, 'klasse'>[] = [];
  const { artikel, text } = HERO_ZIEL;
  const original = deutsch.find((a) => a.id === artikel);
  if (!original) throw new Error(`target of a hero button "${artikel}" is no published German article`);
  const pfadDe = artikelPfad(original);
  const pfad = sprache === 'de' ? pfadDe : paare.find((p) => p.de === pfadDe)?.en;
  if (pfad === undefined) fehlen.push({ artikel, text: text[sprache], pfad: pfadDe });
  else da.push({ artikel, text: text[sprache], klasse: knopfKlasse(da.length), pfad });
  const v = VERGLEICH_KNOPF[sprache];
  da.push({ artikel: undefined, text: v.text, klasse: knopfKlasse(da.length), pfad: v.pfad, h1: v.h1 });
  return { da, fehlen };
}
