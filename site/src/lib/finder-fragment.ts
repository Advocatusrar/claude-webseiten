// The choice of the set finder as the fragment of an address, "#alter=9-11&hand=links" (operator, 31 December 2026): the
// age calculator on "Nach dem Feuerkurs" puts it on the page's link to the set finder, the set finder reads it
// (src/lib/setfinder-client.ts). A fragment, not a query: it is not sent to the server, so the choice never reaches it and
// the site stores nothing of it. The choice can stand in the address (and so in the history of the browser); the privacy
// notice („weder übertragen noch gespeichert“) holds for what is sent to the server and what the site stores.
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
  const fragment = text ? `#${text}` : '';
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-finder-link]'))
    link.setAttribute('href', `${(link.getAttribute('href') ?? '').split('#')[0]}${fragment}`);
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
