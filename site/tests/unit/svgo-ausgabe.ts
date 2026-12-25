// Reading svgo output in the tests that run svgo (tests/unit/svgo-css-what.test.ts,
// tests/unit/css-select-override.test.ts). Every element of the test SVGs carries a data-t marker;
// svgo keeps data-* attributes, so the output can be checked per element.
import { expect } from 'vitest';

export type Element = { name: string; attrs: Record<string, string> };

/** Start tags of an svgo output with their attributes; svgo always writes double quotes. */
export function elements(svg: string): Element[] {
  return [...svg.matchAll(/<([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*\/?>/g)].map(([, name, attrs]) => ({
    name,
    attrs: Object.fromEntries([...attrs.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])),
  }));
}

/** The element with data-t="marker"; fails if svgo dropped it or it is not unique. */
export function byMarker(svg: string, marker: string): Element {
  const found = elements(svg).filter((el) => el.attrs['data-t'] === marker);
  expect(found, `element data-t="${marker}" in ${svg}`).toHaveLength(1);
  return found[0];
}

/** The declarations of a style attribute as a map, so their order does not matter. */
export function declarations(style: string | undefined): Record<string, string> {
  if (style === undefined) return {};
  return Object.fromEntries(
    style
      .split(';')
      .filter((part) => part.trim() !== '')
      .map((part) => {
        const colon = part.indexOf(':');
        return [part.slice(0, colon).trim(), part.slice(colon + 1).trim()];
      }),
  );
}
