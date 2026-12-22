// The English names of the products (`name_en` in src/content/produkte/*.json, docs/glossar.md: „Forest Fundamentals
// Beast 8 Zoll“ is "Forest Fundamentals Beast 8 (8 inch)"), for the tests that compare an English article or chart with
// its German original (diagramm-tabelle.test.ts, uebersetzung.test.ts): there a product of the German text has the
// English name of its data, every other name stays as it is. Operator's release of 22 December 2026 (package 11).
// Read from the product files as the collection does (every .json whose name does not start with _). Pure functions.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ORDNER = new URL('../../src/content/produkte/', import.meta.url);

/** German name -> English name of every product with `name_en`; throws if one German name has two English ones. */
export const ENGLISCHE_NAMEN: ReadonlyMap<string, string> = (() => {
  const namen = new Map<string, string>();
  for (const datei of readdirSync(fileURLToPath(ORDNER)).filter((f) => f.endsWith('.json') && !f.startsWith('_'))) {
    const { name, name_en } = JSON.parse(readFileSync(new URL(datei, ORDNER), 'utf8')) as {
      name: string;
      name_en?: string;
    };
    if (name_en === undefined) continue;
    if (namen.has(name) && namen.get(name) !== name_en)
      throw new Error(`src/content/produkte/${datei}: „${name}“ hat zwei englische Namen`);
    namen.set(name, name_en);
  }
  return namen;
})();

/** The English name of a product by its German name: `name_en` of its data, else the German name. */
export const englischerName = (name: string, namen: ReadonlyMap<string, string> = ENGLISCHE_NAMEN) =>
  namen.get(name) ?? name;

/** A German text with every German product name replaced by its English one, the longest names first. */
export const mitEnglischenNamen = (text: string, namen: ReadonlyMap<string, string> = ENGLISCHE_NAMEN) =>
  [...namen.keys()].sort((a, b) => b.length - a.length).reduce((t, de) => t.split(de).join(namen.get(de)!), text);
