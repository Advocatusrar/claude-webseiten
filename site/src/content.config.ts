import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SITE } from './site';

const themen = z.enum(['feuerstahl', 'striker', 'verbindung', 'sicherheit', 'recht']);
const zielgruppen = z.enum([
  'einsteiger',
  'outdoor',
  'bushcraft',
  'selbstversorger',
  'survival',
  'eltern-kinder',
  'linkshaender',
  'hersteller',
]);

const quelle = z.object({
  titel: z.string(),
  url: z.url(),
  abgerufen: z.coerce.date(),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(50).max(160),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    // Date the facts in this article were last checked; shown as "Stand" on the page.
    stand: z.coerce.date(),
    autor: z.string().default(SITE.betreiber.name),
    themen: z.array(themen).min(1),
    zielgruppen: z.array(zielgruppen).min(1),
    // true only if the article contains results from our own hands-on tests.
    testbasiert: z.boolean().default(false),
    quellen: z.array(quelle).min(1),
    faq: z.array(z.object({ frage: z.string(), antwort: z.string() })).default([]),
    // Title image above the text, also the preview image (og:image) and BlogPosting.image.
    // `bild` is the path of a photo in src/assets/bilder relative to the article
    // (../../assets/bilder/x.jpg), landscape 3:2 with at least 1200 px width; src/lib/bilder.ts
    // turns it into the image (a plain string here, so the schema stays a Zod object).
    // `alt` describes only what the photo shows (German).
    // `quelle`/`quelle_url` record where the photo comes from (not shown on the page; the
    // credits list is docs/bildnachweise.md).
    titelbild: z
      .object({
        bild: z.string().regex(/^\.\.\/\.\.\/assets\/bilder\/[a-z0-9-]+\.(?:jpe?g|png|webp)$/),
        alt: z.string().trim().min(10).max(250),
        quelle: z.string().trim().min(1).optional(),
        quelle_url: z.url().optional(),
      })
      .optional(),
    draft: z.boolean().default(false),
  }),
});

// Products for the comparison. Measurement fields come ONLY from our own tests.
const produkte = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/produkte' }),
  schema: z.object({
    name: z.string(),
    hersteller: z.string(),
    kategorie: z.enum(['feuerstahl', 'striker', 'set']),
    herstellerangaben: z.object({
      laenge_mm: z.number().positive().optional(),
      durchmesser_mm: z.number().positive().optional(),
      gewicht_g: z.number().positive().optional(),
      material: z.string().optional(),
      // Product material is free text. Its English version is required by the English page when present.
      material_en: z.string().min(1).optional(),
      quelle_url: z.url().optional(),
    }),
    preis_eur: z.object({ wert: z.number().positive(), stand: z.coerce.date() }).optional(),
    linkshaender: z.enum(['ja', 'nein', 'eingeschraenkt', 'ungeprueft']).default('ungeprueft'),
    kinderfreundlich: z.enum(['ja', 'nein', 'eingeschraenkt', 'ungeprueft']).default('ungeprueft'),
    eigenerTest: z
      .object({
        getestet_am: z.coerce.date(),
        tester: z.string(),
        gemessen: z.object({
          laenge_mm: z.number().positive().optional(),
          durchmesser_mm: z.number().positive().optional(),
          gewicht_g: z.number().positive().optional(),
          abtrag_mg_pro_zug: z.number().positive().optional(),
          zuege_bis_zuendung_median: z.number().positive().optional(),
        }),
        bewertung: z.object({
          funken: z.number().int().min(1).max(5).optional(),
          handhabung: z.number().int().min(1).max(5).optional(),
          handschuhe: z.number().int().min(1).max(5).optional(),
          nass: z.number().int().min(1).max(5).optional(),
        }),
        notizen: z.string().optional(),
        notizen_en: z.string().min(1).optional(),
      })
      .optional(),
  }),
});

export const collections = { blog, produkte };
