// The central setting holds the decided site name as raw text (no HTML entities), and the
// structured data take it over unchanged. The built pages are checked in tests/e2e/seitenname.spec.ts.
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/site';
import { autorLd, ORGANISATION, VORSCHAUBILD } from '../../src/lib/jsonld';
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
describe('article author', () => {
  it('is the operator as a person by default', () => {
    expect(autorLd(SITE.betreiber.name)).toEqual({ '@type': 'Person', name: SITE.betreiber.name });
  });

  it('is a person with the given name for any other name', () => {
    expect(autorLd('Erika Musterfrau')).toEqual({ '@type': 'Person', name: 'Erika Musterfrau' });
  });

  it('has no special case for the former editorial team any more', () => {
    expect(autorLd('Redaktion')).toEqual(expect.objectContaining({ '@type': 'Person' }));
  });
});
