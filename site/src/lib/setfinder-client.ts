// Script of the set finder page (src/components/Setfinder.astro): switches the result when a dropdown changes. The result
// of every combination is already on the page, computed at build time (src/lib/setfinder.ts), as a <template> per
// combination; this script calculates nothing, it copies the template of the chosen combination into the result region
// (aria-live="polite", so a screen reader announces the change). The copy is made with the DOM (no innerHTML: Trusted
// Types). The result is also set again on `pageshow`: when the visitor comes back with "back", the browser restores the
// dropdown values after the script has run (form restoration) or restores the whole page from its cache (bfcache), and
// the result must follow the dropdowns.
// The choice can come in the fragment of the address (src/lib/finder-fragment.ts, operator, 31 December 2026), read at
// load and on `hashchange`: at load the fragment sets the dropdowns, then the shown result is replaced once. Only values
// that a dropdown offers are taken over. The choice can stand in the address; nothing else is stored, and nothing is
// sent to the server (a fragment is not part of the request).
// The link of the header to the page in the other language (Sprachwahl.astro) takes the choice along as that fragment.
import { FINDER_FELDER as FELDER, finderFragment, leseFinderFragment, setzeFragment } from './finder-fragment';

/** Key of the combination of the three dropdowns, as `data-kombi` of the templates: "ab18|rechts|anfaenger". */
export function kombination(wurzel: ParentNode): string {
  return FELDER.map((f) => wurzel.querySelector<HTMLSelectElement>(`select[data-feld="${f}"]`)?.value ?? '').join('|');
}

/**
 * Connects every set finder in `wurzel`: on a change of a dropdown the result region shows the template of that
 * combination. Also at load, if the browser has restored other dropdown values than those of the shown result (back
 * navigation) - then the region is changed without a change event, so the page does not show a result for other choices
 * than those in the dropdowns. A choice in the fragment sets the dropdowns first; once it has, later changes by the
 * visitor are written back into the address (`replaceState`), so that reload and "back" show the last choice. Without
 * such a fragment the address stays as it is.
 *
 * The same holds for the other entries of the history, such as the one the skip link ("#inhalt") adds: an entry whose
 * fragment this script has read or written carries a mark in its state (it survives a reload). A `hashchange` to a
 * marked entry ("back", "forward"), or one without a value for a dropdown, keeps the dropdowns and writes their choice
 * into the address; a new entry with a valid fragment is taken over. The focus stays where the browser has put it.
 *
 * The link to the other language (the link of the switcher that is not the current page) gets the whole choice as its
 * fragment once a choice came in the fragment or the visitor has changed a dropdown, also one the browser has restored
 * ("back", reload). Until then it stays as delivered, without a fragment.
 */
export function setfinderVerbinden(wurzel: Document | HTMLElement): void {
  for (const finder of wurzel.querySelectorAll<HTMLElement>('[data-setfinder]')) {
    const region = finder.querySelector<HTMLElement>('[data-ergebnis]');
    if (!region) continue;
    const vorlagen = new Map<string, HTMLTemplateElement>();
    for (const v of finder.querySelectorAll<HTMLTemplateElement>('template[data-kombi]'))
      vorlagen.set(v.dataset.kombi ?? '', v);

    const anzeigen = () => {
      const schluessel = kombination(finder);
      const vorlage = vorlagen.get(schluessel);
      if (!vorlage || region.dataset.aktuell === schluessel) return;
      region.replaceChildren(vorlage.content.cloneNode(true));
      region.dataset.aktuell = schluessel;
    };

    const fenster = finder.ownerDocument.defaultView;
    const dropdowns = [...finder.querySelectorAll<HTMLSelectElement>('select[data-feld]')];

    const sprachlinks = finder.ownerDocument.querySelectorAll<HTMLAnchorElement>(
      '.sprachwahl a[hreflang]:not([aria-current])',
    );

    let ausFragment = false;
    let geaendert = false;
    const verlinken = () => {
      // restored by the browser: no change event, but not the option the page was delivered with
      const wiederhergestellt = dropdowns.some((s) => !s.selectedOptions[0]?.defaultSelected);
      if (ausFragment || geaendert || wiederhergestellt) setzeFragment(sprachlinks, finderFragment(dropdowns));
    };
    // Marks the current entry of the history; without an address it stays as it is.
    const merken = (adresse?: string) =>
      fenster?.history.replaceState({ ...fenster.history.state, setfinder: true }, '', adresse);
    const uebernehmen = () => {
      if (!leseFinderFragment(fenster?.location.hash ?? '', dropdowns)) return false;
      ausFragment = true;
      merken();
      return true;
    };
    const nachziehen = () => {
      if (ausFragment) merken(finderFragment(dropdowns));
    };

    // The result and the language link follow the dropdowns.
    const folgen = () => {
      anzeigen();
      verlinken();
    };

    for (const s of dropdowns)
      s.addEventListener('change', () => {
        geaendert = true;
        folgen();
        nachziehen();
      });
    uebernehmen();
    folgen();
    fenster?.addEventListener('hashchange', () => {
      if (!fenster.history.state?.setfinder && uebernehmen()) folgen();
      else nachziehen();
    });
    fenster?.addEventListener('pageshow', folgen);
  }
}
