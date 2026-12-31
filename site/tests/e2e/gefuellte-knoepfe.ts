// The filled controls in the first screen of a page, for the check that a page has exactly one filled button up there
// and that it leads where it should (M38 of package 2, 31 December 2026: on the comparison pages „Zu den gemessenen
// Sets“ / "To the measured sets", the only filled button, so that the way to the sets stands out more than the status
// box and the pointer to the calculators). Filled means a background colour that is not fully transparent or a
// background image; a control is a link, a button, a summary or a form field. Run in the browser (page.evaluate),
// as loaded, not scrolled, with the part of the page to look at: the whole body on a phone; on a wide screen only
// <main>, since there the main navigation of the header marks the current page by a filled pill on every page (a
// state of the navigation, not part of M38).

/** A filled control in the first screen: its text and, for a link, its href as written. */
export type Gefuellt = { text: string; href: string | null; tag: string };

/** Every filled control in `bereich` (a selector) shown in the viewport, wholly or in part, in document order. */
export function gefuellteImBild(bereich: string): Gefuellt[] {
  const gefuellt = (el: Element) => {
    const s = getComputedStyle(el);
    const farbe = s.backgroundColor;
    // the alpha of the colour: after a slash (color(), oklch() ...), the fourth number of rgba(), else opaque
    const alpha = farbe.includes('/')
      ? parseFloat(farbe.split('/')[1]!)
      : /^rgba\(/.test(farbe)
        ? parseFloat((farbe.match(/[\d.]+/g) ?? [])[3] ?? '1')
        : 1;
    return (farbe !== 'transparent' && alpha > 0) || s.backgroundImage !== 'none';
  };
  const steuer = 'a, button, summary, input, select, textarea, [role="button"]';
  return [...document.querySelectorAll(`${bereich} :is(${steuer})`)].flatMap((el) => {
    const r = el.getBoundingClientRect();
    const imBild =
      r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
    if (!imBild || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !gefuellt(el)) return [];
    return [
      { text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(), href: el.getAttribute('href'), tag: el.tagName },
    ];
  });
}
