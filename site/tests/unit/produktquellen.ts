// The collection produkte built from its source files (src/content/produkte), for unit tests that render pages with the
// real or with changed products. getCollection() reads a stale or missing data store in vitest (sammlungen.ts), so the
// tests mock astro:content with these entries. The data go through the schema of src/content.config.ts, so defaults
// and dates are what getCollection() would give; a file the schema refuses throws, as the build stops.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { CollectionEntry } from 'astro:content';
import { collections } from '../../src/content.config';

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
