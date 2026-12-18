// Script of the set finder page (src/components/Setfinder.astro): switches the result when a dropdown changes. The result
// of every combination is already on the page, computed at build time (src/lib/setfinder.ts), as a <template> per
// combination; this script calculates nothing, it copies the template of the chosen combination into the result region
// (aria-live="polite", so a screen reader announces the change). The copy is made with the DOM (no innerHTML: Trusted
// Types), nothing is stored in the browser and nothing is sent anywhere. The result is also set again on `pageshow`: when
// the visitor comes back with "back", the browser restores the dropdown values after the script has run (form
// restoration) or restores the whole page from its cache (bfcache), and the result must follow the dropdowns.

/** The dropdowns in the order of the key (the same as `schluessel()` in src/lib/setfinder.ts), found by `data-feld`. */
const FELDER = ['alter', 'hand', 'zweck'] as const;

/** Key of the combination of the three dropdowns, as `data-kombi` of the templates: "ab18|rechts|anfaenger". */
export function kombination(wurzel: ParentNode): string {
  return FELDER.map((f) => wurzel.querySelector<HTMLSelectElement>(`select[data-feld="${f}"]`)?.value ?? '').join('|');
}

/**
 * Connects every set finder in `wurzel`: on a change of a dropdown the result region shows the template of that
 * combination. Also at load, if the browser has restored other dropdown values than those of the shown result (back
 * navigation) - then the region is changed without a change event, so the page does not show a result for other choices
 * than those in the dropdowns.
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

    for (const s of finder.querySelectorAll<HTMLSelectElement>('select[data-feld]'))
      s.addEventListener('change', anzeigen);
    anzeigen();
    finder.ownerDocument.defaultView?.addEventListener('pageshow', anzeigen);
  }
}
