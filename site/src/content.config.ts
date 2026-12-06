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
  // Language of the source's title, only where it differs from the language of the article (a German
  // title in an English article, or the other way round). The article page then marks the title
  // as <cite lang="de"> or <cite lang="en"> (WCAG 3.1.2). Left out: the title is in the page language.
  sprache: z.enum(['de', 'en']).optional(),
  // The site's own label about the source ("manufacturer page", "mirror copy", "synonym group with …"),
  // in the language of the page. It stands after the title, in brackets and outside the <cite>, so it is
  // never marked as the language of the title. The title itself stays as the source gives it.
  hinweis: z.string().trim().min(1).optional(),
});

// Fields of an article, shared by the German collection `blog` and the English collection
// `blog-en`: an English article has the same fields (texts in English) and one more, `original`.
const artikelFelder = {
  title: z.string().max(70),
  description: z.string().min(50).max(160),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  // Date the facts in this article were last checked; shown as "Stand" on the page.
  stand: z.coerce.date(),
  autor: z.string().default(SITE.betreiber.name),
  themen: z.array(themen).min(1),
  zielgruppen: z.array(zielgruppen).min(1),
  // true only if the article contains results from our own hands-on tests (ignition tests). The page
  // then says "Mit eigenen Testergebnissen" / "With my own test results".
  testbasiert: z.boolean().default(false),
  // true only if the article contains the operator's own measurements (dimensions, weights, edges and observations in use) but no
  // ignition tests. The page then says "Mit eigenen Messungen" / "With my own measurements", never "test
  // results". If `testbasiert` is true as well, the test label wins (src/lib/artikelart.ts).
  messungen: z.boolean().default(false),
  quellen: z.array(quelle).min(1),
  faq: z.array(z.object({ frage: z.string(), antwort: z.string() })).default([]),
  // Title image above the text, also the preview image (og:image) and BlogPosting.image.
  // `bild` is the path of a photo in src/assets/bilder relative to the article
  // (../../assets/bilder/x.jpg), landscape 3:2 with at least 1200 px width; src/lib/bilder.ts
  // turns it into the image (a plain string here, so the schema stays a Zod object).
  // `alt` describes only what the photo shows (in the language of the article).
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
};

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object(artikelFelder),
});

// English articles (translations of published German articles, spec docs/spec-englisch.md): a
// collection of their own, because the slug differs (/en/blog/<english-slug>/) and a German article
// may exist without an English one. The folder is a sibling of src/content/blog, so the glob of the
// German collection never reads it. Which German article an English one translates is `original`;
// src/lib/artikelpaare.ts turns the two collections into the page pairs. Target groups and topics
// are the German ids (as in the original); their English names come from labels.ts.
const blogEn = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog-en' }),
  schema: z.object({
    ...artikelFelder,
    // Slug (id) of the German article this one translates. It must be a published article.
    original: z.string().trim().min(1),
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

export const collections = { blog, 'blog-en': blogEn, produkte };
