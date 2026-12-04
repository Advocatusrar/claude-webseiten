// Is an article a draft? One answer for everything that must agree with the blog collection:
// vite-bilder.mjs (images of drafts stay out of the build) and scripts/check-site.mjs (a draft leaves no trace in dist).
//
// The collection (src/content.config.ts) reads the front matter with parseFrontmatter from astro/markdown
// (the glob loader does the same) and validates `draft: z.boolean().default(false)`. So an article is published exactly
// when `draft` is missing or false after that parser; everything the parser reads as true (`"draft": true`,
// `draft : true`, `draft: !!bool true`, a BOM or blank lines before the opening ---) is a draft, and a key spelled
// `Draft` is an unknown key that the collection ignores. Any other value ("true", yes, null) the schema refuses, and the
// build stops anyway; here it counts as a draft, the safe side. The same for a front matter the parser cannot read.
import { parseFrontmatter } from 'astro/markdown';

/**
 * The front matter of a Markdown file as the collection reads it, or null if the parser fails.
 * @param {string} text content of the .md file
 * @returns {Record<string, unknown> | null}
 */
export function frontmatterVon(text) {
  try {
    return parseFrontmatter(text).frontmatter;
  } catch {
    return null;
  }
}

/**
 * True if the collection treats the article as a draft, or cannot be sure it does not.
 * @param {Record<string, unknown> | null} frontmatter from frontmatterVon
 * @returns {boolean}
 */
export function istEntwurf(frontmatter) {
  if (frontmatter === null) return true;
  return !(frontmatter.draft === undefined || frontmatter.draft === false);
}
