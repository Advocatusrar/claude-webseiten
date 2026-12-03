// Is an article a draft (entwurf.mjs, shared by vite-bilder.mjs and check-site (f), 3 December 2026)? Exactly as the
// blog collection decides it: for every spelling of tests/unit/entwurf-schreibweisen.ts the expectation is first checked
// against Astro's own front matter parser (astro/markdown, the parser of the glob loader) with the draft field of the real
// schema (src/content.config.ts), then istEntwurf(frontmatterVon(text)) must say draft for a draft and published for a
// published article; what the collection refuses (draft: "true", yes, null, broken YAML) counts as a draft, the safe side,
// because then no image of it reaches the build and check-site (f) watches its slug. frontmatterVon gives the front
// matter as the parser reads it and null instead of an error. Whether the plugin and check-site use this answer:
// tests/unit/vite-bilder.test.ts and tests/unit/check-site-entwurf.test.ts.
import { describe, expect, it } from 'vitest';
import { frontmatterVon, istEntwurf } from '../../entwurf.mjs';
import { artikel, sammlung, SCHREIBWEISEN } from './entwurf-schreibweisen';

describe('entwurf.mjs: a draft exactly as the blog collection decides it', () => {
  it.each(SCHREIBWEISEN)('$fall', ({ text, sammlung: erwartet }) => {
    const datei = text('Ein Absatz.');
    expect(sammlung(datei), 'content collection (Astro parser and schema)').toBe(erwartet);
    expect(istEntwurf(frontmatterVon(datei)), 'istEntwurf(frontmatterVon(text))').toBe(erwartet !== 'veroeffentlicht');
  });

  it('frontmatterVon: the front matter as Astro reads it, null for one the parser cannot read', () => {
    expect(frontmatterVon(artikel(['draft: true', 'slug: eigener-name']))).toEqual({
      title: 'Ein Testartikel',
      draft: true,
      slug: 'eigener-name',
    });
    expect(frontmatterVon('Nur Text, kein Kopf.\n')).toEqual({});
    expect(frontmatterVon(artikel(['description: "nicht geschlossen']))).toBeNull();
    expect(frontmatterVon(artikel(['draft: false', 'draft: false']))).toBeNull();
  });
});
