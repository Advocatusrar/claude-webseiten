// The collection produkte built from its source files (src/content/produkte), for unit tests that render pages with the
// real or with changed products; the same for the product texts of the product pages (produkttexte, produkttexte-en).
// getCollection() reads a stale or missing data store in vitest (sammlungen.ts), so the tests mock astro:content with
// these entries. The data go through the schema of src/content.config.ts, so defaults
// and dates are what getCollection() would give; a file the schema refuses throws, as the build stops.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { CollectionEntry } from 'astro:content';
import { parseFrontmatter } from 'astro/markdown';
import { collections } from '../../src/content.config';
import { produkttexteAusQuellen } from '../e2e/produktquellen';

export type Produkt = CollectionEntry<'produkte'>;

interface Schema {
  safeParse: (wert: unknown) => { success: boolean; data?: unknown; error?: { message: string } };
}

const ORDNER = new URL('../../src/content/produkte/', import.meta.url);

/** The product files as the glob loader of the collection reads them: every .json whose name does not start with _. */
export const PRODUKT_DATEIEN = readdirSync(fileURLToPath(ORDNER))
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .sort();

/** Every product as getCollection('produkte') gives it, freshly read (a test may change the entries it gets). */
export function produkteAusDateien(): Produkt[] {
  const schema = collections.produkte.schema as unknown as Schema;
  return PRODUKT_DATEIEN.map((datei) => {
    const geprueft = schema.safeParse(JSON.parse(readFileSync(new URL(datei, ORDNER), 'utf8')));
    if (!geprueft.success) throw new Error(`src/content/produkte/${datei}: ${geprueft.error?.message}`);
    return { id: datei.replace(/\.json$/, ''), collection: 'produkte', data: geprueft.data } as unknown as Produkt;
  });
}

export type Produkttextsammlung = 'produkttexte' | 'produkttexte-en';

/**
 * The product texts of a collection (src/content/produkttexte, produkttexte-en) as getCollection() gives them: files and
 * ids as tests/e2e/produktquellen.ts reads them, the data through the schema of src/content.config.ts (defaults such as
 * noindex, the reference to the set as { id, collection }), the body as the Markdown after the front matter. A file the
 * schema refuses throws, as the build stops.
 */
export function produkttexteAusDateien(name: Produkttextsammlung): CollectionEntry<Produkttextsammlung>[] {
  const schema = collections[name].schema as unknown as Schema;
  return produkttexteAusQuellen(name === 'produkttexte-en' ? 'en' : 'de').map((t) => {
    const geprueft = schema.safeParse(t.daten);
    if (!geprueft.success) throw new Error(`src/content/${name}/${t.datei}: ${geprueft.error?.message}`);
    return {
      id: t.id,
      collection: name,
      data: geprueft.data,
      body: parseFrontmatter(readFileSync(t.url, 'utf8')).content,
      filePath: `src/content/${name}/${t.datei}`,
    } as unknown as CollectionEntry<Produkttextsammlung>;
  });
}
