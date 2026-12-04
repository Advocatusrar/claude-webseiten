// The buttons of the start page heroes, by the rule of src/pages/en/index.astro: the German hero has a button to the
// comparison and one to the blog; the English hero has the same buttons, in the same order, for those of their targets
// that exist in English, and leaves out the others. Which pages exist in English is read from SEITEN (seitentabelle.ts),
// the table the page itself asks, so the expectation follows when a target gets its English path.
// Shared by hero-wortlaut.spec.ts, pixel-funken.spec.ts and, through englischeKnoepfe in hero-funken.ts, by
// hero-funken.spec.ts, ersatzschriften-funken.spec.ts and zoom-funken-en.spec.ts.
import type { Sprache } from './hilfen';
import { seitenTabelle, type SeitenName } from './seitentabelle';

/**
 * The targets of the hero buttons in the order of the German hero, with the text of the button in each language and
 * its class. Written out here and not read from the page, so that a wrong text or class fails.
 */
export const HERO_ZIELE: readonly { seite: SeitenName; text: Record<Sprache, string>; klasse: string }[] = [
  { seite: 'vergleichstest', text: { de: 'Zum Vergleichstest', en: 'See the comparison' }, klasse: 'knopf' },
  { seite: 'blog', text: { de: 'Alle Artikel', en: 'All articles' }, klasse: 'knopf knopf-zweit' },
];

/** A button the hero of a language has to show: its target, text, class and the path of the target without base. */
export type HeroKnopf = { seite: SeitenName; text: string; klasse: string; pfad: string };

/**
 * The buttons the hero of a language has to show (`da`, in order), and the targets it has to leave out because they do
 * not exist in that language (`fehlen`, with the German path of the target, the only one it has). Every target has a
 * German path, so the German hero shows them all.
 */
export async function heroKnoepfe(sprache: Sprache): Promise<{ da: HeroKnopf[]; fehlen: HeroKnopf[] }> {
  const tabelle = await seitenTabelle();
  const da: HeroKnopf[] = [];
  const fehlen: HeroKnopf[] = [];
  for (const { seite, text, klasse } of HERO_ZIELE) {
    const pfad = tabelle[seite][sprache];
    if (pfad === undefined) fehlen.push({ seite, text: text[sprache], klasse, pfad: tabelle[seite].de });
    else da.push({ seite, text: text[sprache], klasse, pfad });
  }
  return { da, fehlen };
}
