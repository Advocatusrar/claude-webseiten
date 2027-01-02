import { defineCollection, reference } from 'astro:content';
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

// Path of a photo in src/assets/bilder relative to the article.
const fotoPfad = z.string().regex(/^\.\.\/\.\.\/assets\/bilder\/[a-z0-9-]+\.(?:jpe?g|png|webp)$/);

// Fields of an article, shared by the German collection `blog` and the English collection
// `blog-en`: an English article has the same fields (texts in English) and one more, `original`.
const artikelFelder = {
  title: z.string().max(70),
  description: z.string().min(50).max(160),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  // Date the facts in this article were last checked; shown in the footer as "Stand dieser Seite"
  // (unless `updatedDate` is set), in the Markdown version and in llms.txt.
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
      bild: fotoPfad,
      alt: z.string().trim().min(10).max(250),
      quelle: z.string().trim().min(1).optional(),
      quelle_url: z.url().optional(),
    })
    .optional(),
  // Preview image only (og:image and BlogPosting.image), for an article without a title image whose photo already
  // stands in the text: the page does not show it again. At least 1200 px wide, cut to 1200 × 630 from the middle.
  // `alt` is word for word the one of the photo in the text, hence the higher limit.
  // Not together with `titelbild`: the build stops (src/lib/blog.ts).
  vorschaubild: z.object({ bild: fotoPfad, alt: z.string().trim().min(10).max(300) }).optional(),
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

// Cm values of the operator's measurements (one decimal), as a number that may be zero but never negative.
const cm = z.number().nonnegative();

// The operator's own measurements of dimensions (docs/spec-daten.md): no ignition tests. They stand in their own block,
// NOT in `eigenerTest`: that block means own tests with ignition attempts, and the comparison page counts a product
// with it as "tested". Fields marked "calculated" are computed from measured values, not measured themselves (the
// page marks them as such). Every field is optional: what is empty in the source stays absent. Which fields belong to
// which category is checked in the refinement of the collection below.
const messungen = z
  .object({
    // Who measured ("Funken & Stahl", docs/spec-daten.md).
    tester: z.string().trim().min(1),
    // Date of the data per group of values (the page shows them under the tables).
    stand: z
      .object({
        laengen: z.coerce.date().optional(), // rods: lengths, handles and paracord extensions
        durchmesser: z.coerce.date().optional(), // rods: diameter
        griffe: z.coerce.date().optional(), // strikers: handles and paracord extensions; sets: cord
        kanten: z.coerce.date().optional(), // strikers: edges
      })
      .default({}),
    // Rods (kategorie feuerstahl)
    bauart: z.enum(['separater-griff', 'ganzer-metallstab', 'blanker-stab', 'buchenholzgriff']).optional(),
    gesamtlaenge_cm: cm.optional(),
    nutzbare_stablaenge_cm: cm.optional(),
    nutzbare_grifflaenge_cm: cm.optional(),
    paracord_min_cm: cm.optional(),
    paracord_max_cm: cm.optional(),
    griffstrecke_min_cm: cm.optional(), // calculated
    griffstrecke_max_cm: cm.optional(), // calculated
    rundungsrest_cm: z.number().optional(), // calculated
    durchmesser_mm: z.number().positive().optional(),
    // 'eigene-messung': measured by the operator. 'foto': measured from a photo (no product at present).
    durchmesser_herkunft: z.enum(['eigene-messung', 'foto']).optional(),
    // Calculated. Kept as the source gives it, but NOT shown on the page: the basis is mixed (overall length for six rods,
    // usable rod length for the other six), so the values are not comparable (decision of the operator, 11 December 2026).
    volumen_cm3: z.number().positive().optional(),
    // Rods and strikers: diameter of the hole for the cord. `loch_herkunft` as for the diameter of the rod.
    loch_mm: z.number().positive().optional(),
    loch_herkunft: z.enum(['eigene-messung', 'foto']).optional(),
    // Strikers (kategorie striker)
    nutzbarer_griff_cm: cm.optional(),
    paracord_cm: cm.optional(),
    griff_gesamt_cm: cm.optional(), // calculated
    scharfe_kanten: z.number().int().nonnegative().optional(),
    kantenlaenge_cm: cm.optional(),
    // Sets (kategorie set): rod and striker are references; an unknown id stops the build.
    stab: reference('produkte').optional(),
    striker: reference('produkte').optional(),
    schnur_cm: cm.optional(), // single length of the cord between striker and rod
    schnurmessung: z.enum(['ohne-vermerk', 'nachgemessen', 'extra-test', 'keine-schnur']).optional(),
    freie_laenge_cm: z.number().optional(), // calculated
    // true: the striker extension of this set is an assumption, not measured, so the free cord length rests on it
    // (the page marks the free cord length of the set "Annahme").
    striker_verlaengerung_annahme: z.boolean().optional(),
    // true: the striker of this set is only a stand-in that does not come with the set (the Sharpal 129N with the Silent
    // Bushcraft XXXL, which comes without a striker). The set finder says "striker not included". Written by the import
    // from src/data/set-regeln.json.
    striker_nicht_im_lieferumfang: z.boolean().optional(),
    puffer_cm: z.number().optional(), // calculated, not checked in practice
    // Calculated, not checked in practice. Kept as the source gives it, but NOT shown on the page: how much cord a set
    // needs follows from pulling the rod back, not from this length (decision of the operator, 25 December 2026).
    mindestschnur_cm: cm.optional(),
    // Note of the operator (German) and its English translation: both or neither (the English page checks it).
    notiz: z.string().trim().min(1).optional(),
    notiz_en: z.string().trim().min(1).optional(),
    // Where the values come from in the source (for traceability only: it is never shown on the page, which says
    // only "measured from a photo" or "my own measurement").
    herkunft_intern: z.record(z.string(), z.string()).optional(),
  })
  .strict();

const FELDER_STAB = [
  'bauart',
  'gesamtlaenge_cm',
  'nutzbare_stablaenge_cm',
  'nutzbare_grifflaenge_cm',
  'paracord_min_cm',
  'paracord_max_cm',
  'griffstrecke_min_cm',
  'griffstrecke_max_cm',
  'rundungsrest_cm',
  'durchmesser_mm',
  'durchmesser_herkunft',
  'volumen_cm3',
] as const;
const FELDER_STRIKER = [
  'nutzbarer_griff_cm',
  'paracord_cm',
  'griff_gesamt_cm',
  'scharfe_kanten',
  'kantenlaenge_cm',
] as const;
const FELDER_SET = [
  'stab',
  'striker',
  'schnur_cm',
  'schnurmessung',
  'freie_laenge_cm',
  'striker_verlaengerung_annahme',
  'striker_nicht_im_lieferumfang',
  'puffer_cm',
  'mindestschnur_cm',
] as const;

// Products for the comparison. Manufacturer specifications need a source; values of our own tests (`eigenerTest`)
// come ONLY from the operator's tests with ignition attempts; measurements of dimensions without ignition tests
// stand in `messungen`.
const produkte = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: './src/content/produkte' }),
  schema: z
    .object({
      name: z.string(),
      // English name, only where the name contains German words (e.g. "ab Werk"); proper names stay as they are.
      name_en: z.string().trim().min(1).optional(),
      // Optional: the name stays as the source gives it, brand and model are not split.
      hersteller: z.string().optional(),
      kategorie: z.enum(['feuerstahl', 'striker', 'set']),
      herstellerangaben: z
        .object({
          laenge_mm: z.number().positive().optional(),
          durchmesser_mm: z.number().positive().optional(),
          gewicht_g: z.number().positive().optional(),
          material: z.string().optional(),
          // Product material is free text. Its English version is required by the English page when present.
          material_en: z.string().min(1).optional(),
          quelle_url: z.url().optional(),
        })
        .default({}),
      preis_eur: z.object({ wert: z.number().positive(), stand: z.coerce.date() }).optional(),
      linkshaender: z.enum(['ja', 'nein', 'eingeschraenkt', 'ungeprueft']).default('ungeprueft'),
      kinderfreundlich: z.enum(['ja', 'nein', 'eingeschraenkt', 'ungeprueft']).default('ungeprueft'),
      // The operator's ASSESSMENT (decision of 14 December 2026) that the rod of this set is hard. It is no measurement
      // and no test result; the page always says "my assessment". Only for sets. tools/messdaten-import.py writes it
      // from a list of set names (HARTE_FEUERSTAEHLE), because it overwrites the product files completely. Read by the
      // set finder (src/lib/setfinder.ts) for the purpose "gas stove while camping". As with the other ratings, a set
      // the operator did not assess stays "ungeprueft".
      harter_feuerstahl: z.enum(['ja', 'nein', 'eingeschraenkt', 'ungeprueft']).default('ungeprueft'),
      // Own measurements of dimensions (no ignition tests), see above.
      messungen: messungen.optional(),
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
    })
    .superRefine((p, ctx) => {
      if (p.harter_feuerstahl !== 'ungeprueft' && p.kategorie !== 'set')
        ctx.addIssue({
          code: 'custom',
          path: ['harter_feuerstahl'],
          message: '"harter_feuerstahl" is an assessment of a set, not of a rod or striker',
        });
      const m = p.messungen;
      if (!m) return;
      // Each category has its own fields: a field of another category is a mistake in the data.
      const erlaubt: Record<typeof p.kategorie, readonly string[]> = {
        feuerstahl: [...FELDER_STAB, 'loch_mm', 'loch_herkunft'],
        striker: [...FELDER_STRIKER, 'loch_mm', 'loch_herkunft'],
        set: FELDER_SET,
      };
      const gemeinsam = ['tester', 'stand', 'notiz', 'notiz_en', 'herkunft_intern'];
      for (const [feld, wert] of Object.entries(m)) {
        if (wert === undefined || gemeinsam.includes(feld) || erlaubt[p.kategorie].includes(feld)) continue;
        ctx.addIssue({
          code: 'custom',
          path: ['messungen', feld],
          message: `"${feld}" does not belong to "${p.kategorie}"`,
        });
      }
      // A range runs from the smaller to the larger value.
      for (const [von, bis] of [
        ['paracord_min_cm', 'paracord_max_cm'],
        ['griffstrecke_min_cm', 'griffstrecke_max_cm'],
      ] as const) {
        const [x, y] = [m[von], m[bis]];
        if (x !== undefined && y !== undefined && x > y)
          ctx.addIssue({
            code: 'custom',
            path: ['messungen', von],
            message: `"${von}" must not be larger than "${bis}"`,
          });
      }
      // A rod has an overall length above zero, and its usable rod length does not exceed it.
      if (p.kategorie === 'feuerstahl') {
        const [gesamt, nutzbar] = [m.gesamtlaenge_cm, m.nutzbare_stablaenge_cm];
        // A negative value is already refused by `cm`; only zero is left for this message.
        if (gesamt === 0)
          ctx.addIssue({
            code: 'custom',
            path: ['messungen', 'gesamtlaenge_cm'],
            message: '"gesamtlaenge_cm" must be larger than 0',
          });
        else if (gesamt !== undefined && gesamt > 0 && nutzbar !== undefined && nutzbar > gesamt)
          ctx.addIssue({
            code: 'custom',
            path: ['messungen', 'nutzbare_stablaenge_cm'],
            message: '"nutzbare_stablaenge_cm" must not be larger than "gesamtlaenge_cm"',
          });
      }
      if (p.kategorie === 'set' && (!m.stab || !m.striker))
        ctx.addIssue({ code: 'custom', path: ['messungen'], message: 'a set needs "stab" and "striker"' });
    }),
});

// Product pages of single sets (src/layouts/Produktseite.astro, /vergleichstest/<id>/ and /en/comparison/<id>/): the
// operator's texts for a set (marked "TEXT VOM BETREIBER" in the front matter, so the "I" statements are his own) and
// what has to live outside the product files, because tools/messdaten-import.py rewrites them from the Excel file
// (the manufacturer's free-text claims with their source and retrieval date, the operator's rating). A set has a product
// page exactly when it has an entry here. Every number of the page that can be computed (places per value, the mean of
// the places, the measurements) comes from the product files at build time and is not entered here; `einschaetzung` is
// the operator's own judgement and stays his. The body of the file is the text under "Eigenschaften und Einschränkungen".
const produkttextFelder = {
  // The set (kategorie set) this page is about.
  produkt: reference('produkte'),
  // Short name for the trail of breadcrumbs and the structured data.
  name: z.string().trim().min(1),
  // The H1 of the page; `title` is the <title> (the site name is added), `description` the meta description.
  h1: z.string().trim().min(1),
  title: z.string().max(70),
  description: z.string().min(50).max(160),
  // The visible sentence under the H1; without it the page shows `description`.
  einleitung: z.string().trim().min(1).optional(),
  // Date the facts of the page were last checked ("Stand" in the footer).
  stand: z.coerce.date(),
  // The page stays out of search engines until the operator releases it. Safe default: a product text without the
  // line is not indexed. Every product text says `noindex: true` explicitly; release = `noindex: false` in BOTH files
  // (German and English).
  noindex: z.boolean().default(true),
  // The operator's own verdict ("Mein persönliches Urteil: Platz 2 von 13 gemessenen Sets"). `von` is the number of
  // measured sets at the time of the verdict; the build stops when it differs from the number of measured sets now, so
  // a new set cannot silently make the verdict wrong.
  einschaetzung: z.object({ platz: z.number().int().positive(), von: z.number().int().positive() }),
  einstieg: z.string().trim().min(1),
  // The strengths and weaknesses of the product as short points (the block "Eigenschaften und Einschränkungen"), a link
  // written as [text](address). The full text of the operator is the body of the file and stands under "In detail".
  vorteile: z.array(z.string().trim().min(1)).default([]),
  nachteile: z.array(z.string().trim().min(1)).default([]),
  fazit: z.string().trim().min(1),
  // How the operator got the sample: the only value so far; the page says "Testmuster: selbst gekauft".
  testmuster: z.enum(['selbst-gekauft']),
  // What the photo shows (the file is imported by the page itself).
  bild_alt: z.string().trim().min(10).max(250),
  // Alternatives of the operator: another set of the comparison and what he says about it.
  alternativen: z.array(z.object({ produkt: reference('produkte'), hinweis: z.string().trim().min(1) })).default([]),
  // Further reading: ids of the GERMAN articles (the English page uses their translations).
  weiterfuehrend: z.array(z.string().trim().min(1)).default([]),
  // Claims of the manufacturer that have no field in the product files, with the page they come from and the date.
  hersteller: z.object({
    quelle: quelle,
    angaben: z
      .array(
        z.object({
          merkmal: z.string().trim().min(1),
          wert: z.string().trim().min(1),
          // Optional classification of the claim right under it (for example that a number of strikes is hardly
          // comparable): the text and the German id of the article that explains it, with the anchor of the section in
          // the language of the page (the anchors differ between the German and the English article).
          einordnung: z
            .object({
              text: z.string().trim().min(1),
              artikel: z.string().trim().min(1),
              anker: z.string().trim().min(1),
            })
            .optional(),
        }),
      )
      .min(1),
  }),
};

const produkttexte = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/produkttexte' }),
  schema: z.object(produkttextFelder),
});

// The English translation of a product text: a file of its own (the address /en/comparison/<id>/ may differ from the
// German one), `original` names the German entry. Same fields, English texts; numbers, dates, sources and ids stay.
const produkttexteEn = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/produkttexte-en' }),
  schema: z.object({ ...produkttextFelder, original: z.string().trim().min(1) }),
});

export const collections = { blog, 'blog-en': blogEn, produkte, produkttexte, 'produkttexte-en': produkttexteEn };
