// Spellings of `draft` in the front matter of an article, and how the blog collection takes each one: draft, published,
// or refused (the build stops). Shared by tests/unit/entwurf.test.ts (entwurf.mjs against the collection, case by case),
// tests/unit/vite-bilder.test.ts (images of the published ones stay in the build) and tests/unit/check-site-entwurf.test.ts
// (check-site (f) watches the drafts), so all three see the same cases. The expectation of each case follows YAML 1.2 and
// the schema `draft: z.boolean().default(false)`; entwurf.test.ts checks it against Astro's own parser and the real schema.
import { parseFrontmatter } from 'astro/markdown';
import { collections } from '../../src/content.config';

export type Sammlung = 'entwurf' | 'veroeffentlicht' | 'abgelehnt';

export interface Schreibweise {
  /** File name without .md and slug of the article: lowercase, hyphens. */
  id: string;
  /** What the case is, for the test name. */
  fall: string;
  /** The whole Markdown file, with the given text after the front matter. */
  text: (rumpf: string) => string;
  /** How the blog collection takes it. */
  sammlung: Sammlung;
}

/** An article as the template writes it: a comment line, a title, the given front matter lines, then the text. */
export function artikel(zeilen: string[], rumpf = '', nl = '\n'): string {
  return [
    '---',
    '# ENTWURF: draft bleibt true, bis unter quellen eine echte Quelle steht.',
    'title: "Ein Testartikel"',
    ...zeilen,
    '---',
    '',
    rumpf,
    '',
  ].join(nl);
}

const kopf =
  (zeilen: string[], nl = '\n') =>
  (rumpf: string) =>
    artikel(zeilen, rumpf, nl);

const toml = (draft: boolean) => (rumpf: string) =>
  `+++\ntitle = "Ein Testartikel"\ndraft = ${draft}\n+++\n\n${rumpf}\n`;

export const SCHREIBWEISEN: Schreibweise[] = [
  // drafts
  { id: 'draft-true', fall: 'draft: true', text: kopf(['draft: true']), sammlung: 'entwurf' },
  { id: 'draft-true-gross', fall: 'draft: True', text: kopf(['draft: True']), sammlung: 'entwurf' },
  { id: 'draft-true-versal', fall: 'draft: TRUE', text: kopf(['draft: TRUE']), sammlung: 'entwurf' },
  {
    id: 'draft-true-kommentar',
    fall: 'draft: true with a comment',
    text: kopf(['draft: true                  # auf false setzen, wenn fertig']),
    sammlung: 'entwurf',
  },
  {
    id: 'draft-true-leerraum',
    fall: 'draft: true with spaces and a tab',
    text: kopf(['draft:\t true  ']),
    sammlung: 'entwurf',
  },
  {
    id: 'draft-true-zuerst',
    fall: 'draft: true before other keys',
    text: kopf(['draft: true', 'themen: [striker]']),
    sammlung: 'entwurf',
  },
  {
    id: 'draft-true-crlf',
    fall: 'draft: true, Windows line ends',
    text: kopf(['draft: true'], '\r\n'),
    sammlung: 'entwurf',
  },
  {
    id: 'draft-true-kommentar-crlf',
    fall: 'draft: true with a comment, Windows line ends',
    text: kopf(['draft: true # fertig?'], '\r\n'),
    sammlung: 'entwurf',
  },
  {
    id: 'schluessel-doppelte-anfuehrung',
    fall: '"draft": true (quoted key)',
    text: kopf(['"draft": true']),
    sammlung: 'entwurf',
  },
  {
    id: 'schluessel-einfache-anfuehrung',
    fall: "'draft': true (quoted key)",
    text: kopf(["'draft': true"]),
    sammlung: 'entwurf',
  },
  {
    id: 'leerzeichen-vor-doppelpunkt',
    fall: 'draft : true (space before the colon)',
    text: kopf(['draft : true']),
    sammlung: 'entwurf',
  },
  { id: 'bool-tag', fall: 'draft: !!bool true', text: kopf(['draft: !!bool true']), sammlung: 'entwurf' },
  {
    id: 'bom',
    fall: 'BOM before the opening ---',
    text: (rumpf) => `﻿${artikel(['draft: true'], rumpf)}`,
    sammlung: 'entwurf',
  },
  {
    id: 'leerzeile-vorne',
    fall: 'blank line before the opening ---',
    text: (rumpf) => `\n${artikel(['draft: true'], rumpf)}`,
    sammlung: 'entwurf',
  },
  {
    id: 'zaun-mit-leerzeichen',
    fall: 'opening "--- " with a space behind it',
    text: (rumpf) => artikel(['draft: true'], rumpf).replace(/^---/, '--- '),
    sammlung: 'entwurf',
  },
  { id: 'toml-true', fall: 'TOML front matter (+++), draft = true', text: toml(true), sammlung: 'entwurf' },
  // published
  { id: 'draft-false', fall: 'draft: false', text: kopf(['draft: false']), sammlung: 'veroeffentlicht' },
  { id: 'draft-false-gross', fall: 'draft: False', text: kopf(['draft: False']), sammlung: 'veroeffentlicht' },
  {
    id: 'draft-false-crlf',
    fall: 'draft: false, Windows line ends',
    text: kopf(['draft: false'], '\r\n'),
    sammlung: 'veroeffentlicht',
  },
  { id: 'ohne-draft', fall: 'no draft line', text: kopf(['themen: [striker]']), sammlung: 'veroeffentlicht' },
  {
    id: 'kommentar-nennt-draft',
    fall: 'a comment that names draft: true',
    text: kopf(['# draft: true setzen, falls der Artikel zurückgezogen wird']),
    sammlung: 'veroeffentlicht',
  },
  {
    id: 'draft-verschachtelt',
    fall: 'draft: true further in, under another key',
    text: kopf(['titelbild:', '  draft: true', '  alt: Ein Foto.']),
    sammlung: 'veroeffentlicht',
  },
  {
    id: 'draft-im-text',
    fall: '"draft: true" in the text, not in the front matter',
    text: (rumpf) => artikel([], `So sieht es im Kopf aus:\n\ndraft: true\n\n${rumpf}`),
    sammlung: 'veroeffentlicht',
  },
  {
    id: 'schluessel-gross',
    fall: 'Draft: true (another key, the collection ignores it)',
    text: kopf(['Draft: true']),
    sammlung: 'veroeffentlicht',
  },
  {
    id: 'schluessel-versal',
    fall: 'DRAFT: TRUE (another key, the collection ignores it)',
    text: kopf(['DRAFT: TRUE']),
    sammlung: 'veroeffentlicht',
  },
  { id: 'toml-false', fall: 'TOML front matter (+++), draft = false', text: toml(false), sammlung: 'veroeffentlicht' },
  // refused by the schema or the parser: the build stops; entwurf.mjs takes them as drafts (the safe side)
  { id: 'wert-text-true', fall: 'draft: "true"', text: kopf(['draft: "true"']), sammlung: 'abgelehnt' },
  { id: 'wert-text-true-einfach', fall: "draft: 'true'", text: kopf(["draft: 'true'"]), sammlung: 'abgelehnt' },
  { id: 'wert-text-false', fall: 'draft: "false"', text: kopf(['draft: "false"']), sammlung: 'abgelehnt' },
  { id: 'wert-yes', fall: 'draft: yes', text: kopf(['draft: yes']), sammlung: 'abgelehnt' },
  { id: 'wert-null', fall: 'draft: null', text: kopf(['draft: null']), sammlung: 'abgelehnt' },
  { id: 'wert-leer', fall: 'draft: (no value)', text: kopf(['draft:']), sammlung: 'abgelehnt' },
  { id: 'wert-zahl', fall: 'draft: 0', text: kopf(['draft: 0']), sammlung: 'abgelehnt' },
  {
    id: 'yaml-offene-anfuehrung',
    fall: 'broken YAML: a quote that is not closed',
    text: kopf(['description: "nicht geschlossen', 'draft: false']),
    sammlung: 'abgelehnt',
  },
  {
    id: 'yaml-doppelter-schluessel',
    fall: 'broken YAML: draft twice',
    text: kopf(['draft: false', 'draft: false']),
    sammlung: 'abgelehnt',
  },
  {
    id: 'yaml-tab-einrueckung',
    fall: 'broken YAML: indented with a tab',
    text: kopf(['titelbild:', '\tbild: ../../assets/bilder/titel.jpg', 'draft: false']),
    sammlung: 'abgelehnt',
  },
];

/** The draft field of the blog collection, as src/content.config.ts defines it. */
const schema = collections.blog.schema;
if (!schema || typeof schema === 'function')
  throw new Error('The blog schema is no longer a Zod object: adapt tests/unit/entwurf-schreibweisen.ts.');
const DRAFT_FELD = schema.pick({ draft: true });

/** How the blog collection takes an article: Astro's front matter parser (the glob loader's) and the draft field. */
export function sammlung(text: string): Sammlung {
  let daten: unknown;
  try {
    daten = parseFrontmatter(text).frontmatter;
  } catch {
    return 'abgelehnt';
  }
  const ergebnis = DRAFT_FELD.safeParse(daten);
  if (!ergebnis.success) return 'abgelehnt';
  return ergebnis.data.draft ? 'entwurf' : 'veroeffentlicht';
}
