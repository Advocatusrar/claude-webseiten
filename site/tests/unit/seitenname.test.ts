// The central setting holds the decided site name as raw text (no HTML entities), and the
// structured data take it over unchanged. The built pages are checked in tests/e2e/seitenname.spec.ts.
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/site';
import { autorLd, ORGANISATION, VORSCHAUBILD } from '../../src/lib/jsonld';
import { absoluteUrl } from '../../src/lib/url';
import { SEITENNAME } from '../e2e/hilfen';

describe('site name', () => {
  it('is the decided name, written with a raw "&"', () => {
    expect(SITE.name).toBe(SEITENNAME);
  });

  it('goes unchanged into organisation and image text', () => {
    expect(ORGANISATION.name).toBe(SEITENNAME);
    expect(VORSCHAUBILD.alt).toContain(SEITENNAME);
  });
});

// Operator decision 4 (docs/zieldefinition.md): the site speaks in the first person of the
// operator, the author in the structured data is always a person, the site stays the publisher.
// Since 31 December 2026 (M45) the operator also names his page as `url`, absolute, in the language of the page
// (/ueber-mich/, /en/about/; German by default), like the link of his name in the author line; nobody else has one.
describe('article author', () => {
  it('is the operator as a person by default, with the address of „Über mich“', () => {
    expect(autorLd(SITE.betreiber.name)).toEqual({
      '@type': 'Person',
      name: SITE.betreiber.name,
      url: absoluteUrl('ueber-mich/'),
    });
    expect(autorLd(SITE.betreiber.name, 'de')).toEqual(autorLd(SITE.betreiber.name));
  });

  it('on English pages the operator names "About me"', () => {
    expect(autorLd(SITE.betreiber.name, 'en')).toEqual({
      '@type': 'Person',
      name: SITE.betreiber.name,
      url: absoluteUrl('en/about/'),
    });
  });

  it('the operator with white space around his name too', () => {
    expect(autorLd(` ${SITE.betreiber.name} `, 'en')).toEqual({
      '@type': 'Person',
      name: SITE.betreiber.name,
      url: absoluteUrl('en/about/'),
    });
  });

  it.each(['de', 'en'] as const)(
    'is a person with the given name and no address for any other name (%s)',
    (sprache) => {
      expect(autorLd('Erika Musterfrau', sprache)).toEqual({ '@type': 'Person', name: 'Erika Musterfrau' });
      expect(autorLd(`${SITE.betreiber.name} und Erika Musterfrau`, sprache)).toEqual({
        '@type': 'Person',
        name: `${SITE.betreiber.name} und Erika Musterfrau`,
      });
    },
  );

  it('has no special case for the former editorial team any more', () => {
    expect(autorLd('Redaktion')).toEqual(expect.objectContaining({ '@type': 'Person' }));
  });
});
