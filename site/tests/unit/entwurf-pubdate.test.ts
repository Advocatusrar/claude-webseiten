// Every draft in src/content/blog keeps pubDate: 2099-12-31 until it is published (4 December 2026). check-site (j)
// refuses only a publication date in the future, so a draft that carries a past date (2026-10-22, the day it was
// written) would go live with that old, backdated date when draft is set to false; with 2099-12-31 check-site stops it
// until the author sets the real publication date. The test reads the real content files: every .md file of the blog
// collection, subfolders included, whose name does not start with "_" (src/content.config.ts: **/[^_]*.md, so not
// _vorlage.md). What a draft is decides entwurf.mjs (frontmatterVon, istEntwurf), the one definition the collection,
// vite-bilder.mjs, check-site and the e2e page list follow, so "draft": true and draft : true are drafts here as well,
// and a front matter the parser cannot read counts as a draft whose pubDate is unknown (the safe side). pubDate counts
// as the collection reads it (z.coerce.date()): the date 2099-12-31, written as a date or as the string "2099-12-31".
// The same rule also runs on a few synthetic articles, so the test cannot pass by finding nothing once no draft is left.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { frontmatterVon, istEntwurf } from '../../entwurf.mjs';

const BLOG = fileURLToPath(new URL('../../src/content/blog/', import.meta.url));
const ENTWURF_DATUM = '2099-12-31';

/** The articles of the blog collection as paths relative to src/content/blog, sorted. */
function artikel(): string[] {
  return readdirSync(BLOG, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.md') && !d.name.startsWith('_'))
    .map((d) => relative(BLOG, join(d.parentPath, d.name)).replace(/\\/g, '/'))
    .sort();
}

/** pubDate as the schema coerces it, as YYYY-MM-DD if it is a whole day in UTC, else what it is. */
function datum(wert: unknown): string {
  if (wert === undefined) return 'missing';
  const d = wert instanceof Date ? wert : typeof wert === 'string' ? new Date(wert) : undefined;
  if (d === undefined || Number.isNaN(d.getTime())) return JSON.stringify(wert);
  const iso = d.toISOString();
  return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso;
}

/** "src/content/blog/<datei>: pubDate <value>" for a draft without pubDate 2099-12-31, else undefined. */
function befund(datei: string, text: string): string | undefined {
  const frontmatter = frontmatterVon(text);
  if (!istEntwurf(frontmatter)) return undefined;
  const pubDate = frontmatter === null ? 'unknown, the front matter cannot be read' : datum(frontmatter.pubDate);
  return pubDate === ENTWURF_DATUM ? undefined : `src/content/blog/${datei}: pubDate ${pubDate}`;
}

describe('drafts in src/content/blog', () => {
  it(`every draft (entwurf.mjs) keeps pubDate: ${ENTWURF_DATUM} until it is published`, () => {
    const dateien = artikel();
    expect(dateien.length, `no article found in ${BLOG}`).toBeGreaterThan(0);
    const falsch = dateien.flatMap((datei) => befund(datei, readFileSync(join(BLOG, datei), 'utf8')) ?? []);
    expect(falsch, `drafts must keep pubDate: ${ENTWURF_DATUM} until they are published`).toEqual([]);
  });

  it('the rule names a draft with any other pubDate, also as entwurf.mjs spells it, and passes published articles', () => {
    const faelle: [front: string, erwartet: string | undefined][] = [
      // a draft with the day it was written: it would go live backdated
      ['draft: true\npubDate: 2026-10-22', 'pubDate 2026-10-22'],
      // a draft only as the collection reads it, not for a search for "draft: true"
      ['"draft": true\npubDate: 2026-10-22', 'pubDate 2026-10-22'],
      ['draft : true\npubDate: 2026-10-22', 'pubDate 2026-10-22'],
      ['draft: true', 'pubDate missing'],
      ['draft: true\npubDate: [', 'pubDate unknown, the front matter cannot be read'],
      // the placeholder as a date and as a string, both coerced to 2099-12-31
      ['draft: true\npubDate: 2099-12-31', undefined],
      ['draft: true\npubDate: "2099-12-31"', undefined],
      // published: a past date is right
      ['draft: false\npubDate: 2026-10-22', undefined],
      ['pubDate: 2026-10-22', undefined],
    ];
    expect(faelle.map(([front]) => befund('test.md', `---\n${front}\n---\n\nText.\n`))).toEqual(
      faelle.map(([, erwartet]) => (erwartet === undefined ? undefined : `src/content/blog/test.md: ${erwartet}`)),
    );
  });
});
