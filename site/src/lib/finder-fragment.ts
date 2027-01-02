// The choice of the set finder as the fragment of an address, "#alter=9-11&hand=links" (operator, 31 December 2026): the
// age calculator on "Nach dem Feuerkurs" puts it on the page's link to the set finder, and the target group page for
// left-handers links the set finder with a fixed one (src/pages/blog/zielgruppe/[zielgruppe].astro,
// src/pages/en/blog/audience/[audience].astro, operator, 1 January 2027); the buying guide
// links it with a purpose (operator, 2 January 2027). The set finder reads it and puts it on its
// language link (src/lib/setfinder-client.ts). A fragment, not a query: it is not sent to the server, and the site stores
// nothing of it. The choice then stands in the address of the page and can stand in the history of the browser; the
// privacy notice says both (src/texte/datenschutz.md, src/texte/en/privacy.md).
import { altersgruppeId, findeAltersgruppe, type Altersgruppe } from './rechner';

/** The choices of the set finder, in the order of its key; each the `data-feld` of a dropdown. */
export const FINDER_FELDER = ['alter', 'hand', 'zweck'] as const;

/**
 * Gives every link `a[data-finder-link]` the age group of this age and, if one is chosen, the hand. The age group and its
 * id come from the groups of src/data/rechner.json; `hand` is the value of the radio button ("" for not specified).
 */
export function setzeFinderLink(alter: number, hand: string | undefined, gruppen: Altersgruppe[]): void {
  const gruppe = findeAltersgruppe(alter, gruppen);
  const auswahl = new URLSearchParams();
  if (gruppe) auswahl.set('alter', altersgruppeId(gruppe, gruppen));
  if (hand) auswahl.set('hand', hand);
  // the text, not `auswahl.size`: older browsers lack `size`
  const text = auswahl.toString();
  setzeFragment(document.querySelectorAll<HTMLAnchorElement>('a[data-finder-link]'), text ? `#${text}` : '');
}

/** Gives every one of these links this fragment ("#…", "" for none) in place of the one it has. */
export function setzeFragment(links: Iterable<HTMLAnchorElement>, fragment: string): void {
  for (const link of links) link.setAttribute('href', `${(link.getAttribute('href') ?? '').split('#')[0]}${fragment}`);
}

/** The fragment with the values of all dropdowns of the set finder. */
export function finderFragment(dropdowns: readonly HTMLSelectElement[]): string {
  const auswahl = new URLSearchParams();
  for (const feld of FINDER_FELDER) {
    const dropdown = dropdowns.find((s) => s.dataset.feld === feld);
    if (dropdown) auswahl.set(feld, dropdown.value);
  }
  return `#${auswahl}`;
}

/**
 * Sets the dropdowns to the values of the fragment that they offer as an option; anything else is ignored, and a value is
 * only compared, never used as markup or selector. True if at least one value was taken over.
 */
export function leseFinderFragment(hash: string, dropdowns: readonly HTMLSelectElement[]): boolean {
  const auswahl = new URLSearchParams(hash.replace(/^#/, ''));
  let uebernommen = false;
  for (const dropdown of dropdowns) {
    const wert = auswahl.get(dropdown.dataset.feld ?? '');
    if (wert === null || ![...dropdown.options].some((o) => o.value === wert)) continue;
    dropdown.value = wert;
    uebernommen = true;
  }
  return uebernommen;
}
