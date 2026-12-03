// Menu button of the site header on small screens (below 48rem, see SiteHeader.astro and global.css). The styles show
// the button and fold the navigation behind it only on a page marked `mit-skript` (src/lib/mit-skript.js, in <head>),
// so without JavaScript there is none and the navigation stays open. This script makes the button work:
// aria-expanded on the button is the only state, and the styles hide the navigation below 48rem while it is "false". From 48rem the styles hide the button and always show the navigation.
// Escape closes the open menu and puts the focus back on the button; following a link of the menu closes it too.
// Nothing is stored in the browser.

/** Connects every menu button in `wurzel` with the navigation it controls (aria-controls). */
export function menueVerbinden(wurzel: Document | HTMLElement): void {
  for (const knopf of wurzel.querySelectorAll<HTMLButtonElement>('button.menue-knopf[aria-controls]')) {
    const ziel = knopf.ownerDocument.getElementById(knopf.getAttribute('aria-controls') ?? '');
    if (!ziel) continue;

    const offen = () => knopf.getAttribute('aria-expanded') === 'true';
    const setzen = (wert: boolean) => knopf.setAttribute('aria-expanded', String(wert));

    knopf.addEventListener('click', () => setzen(!offen()));

    // Escape closes the open menu wherever the focus is and puts it back on the button.
    knopf.ownerDocument.addEventListener('keydown', (e) => {
      // From 48rem the button is not shown and the navigation is always open: nothing to close there.
      if (e.key !== 'Escape' || !offen() || knopf.getClientRects().length === 0) return;
      setzen(false);
      knopf.focus();
    });

    // A link in the menu closes it (also an anchor on the same page, such as the calculators).
    ziel.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a')) setzen(false);
    });

    setzen(false);
  }
}
