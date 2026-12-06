// The content collections blog and blog-en built from their source files, for unit tests that need the real articles.
// getCollection() from astro:content cannot give them in vitest: there it reads Astro's data store from
// .astro/data-store.json, and only `astro dev` writes that file (astro build, astro sync and astro check write
// node_modules/.astro/data-store.json). On a fresh checkout and in the CI the collections are therefore empty in vitest,
// and in a working copy they are as old as the last `astro dev`. Tests mock astro:content with these entries instead
// (vi.mock or vi.doMock, as for synthetic articles).
//
// Which files are articles, their ids and whether they are drafts: tests/e2e/artikelquellen.ts (the rules of the glob
// loader and entwurf.mjs). The data go through the schema of src/content.config.ts, so defaults (autor, faq,
// testbasiert, messungen, draft) and dates are what getCollection() would give; a file the schema refuses throws, as the
// build stops.
import { readFileSync } from 'node:fs';
import { parseFrontmatter } from 'astro/markdown';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { quellartikel } from '../e2e/artikelquellen';

export type Sammlung = 'blog' | 'blog-en';
type Eintrag<S extends Sammlung> = S extends 'blog' ? Artikel : ArtikelEn;

interface Schema {
  safeParse: (wert: unknown) => { success: boolean; data?: unknown; error?: { message: string } };
}

/** All entries of a collection, drafts included, as getCollection(name) returns them. */
export function sammlungAusDateien<S extends Sammlung>(name: S): Eintrag<S>[] {
  const schema = collections[name].schema as unknown as Schema;
  return quellartikel(name === 'blog-en' ? 'en' : 'de').map((a) => {
    if (!a.lesbar) throw new Error(`src/content/${name}/${a.datei}: front matter not readable`);
    const geprueft = schema.safeParse(a.daten);
    if (!geprueft.success) throw new Error(`src/content/${name}/${a.datei}: ${geprueft.error?.message}`);
    return {
      id: a.id,
      collection: name,
      data: geprueft.data,
      body: parseFrontmatter(readFileSync(a.url, 'utf8')).content,
      filePath: `src/content/${name}/${a.datei}`,
    } as unknown as Eintrag<S>;
  });
}

/** getCollection() over the entries of the source files, with the optional filter of astro:content. */
export async function getCollectionAusDateien(
  name: Sammlung,
  filter?: (eintrag: Artikel | ArtikelEn) => unknown,
): Promise<(Artikel | ArtikelEn)[]> {
  return sammlungAusDateien(name).filter((e: Artikel | ArtikelEn) => !filter || filter(e));
}
