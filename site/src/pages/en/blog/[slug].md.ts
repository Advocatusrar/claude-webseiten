// Markdown version of every English article at /en/blog/<id>.md, for AI agents and tools.
import type { APIRoute, GetStaticPaths } from 'astro';
import { alleArtikelEn, hatMarkdownFassung, type ArtikelEn } from '../../../lib/blog';
import { weitereSeiten } from '../../../lib/artikelpaare';
import { markdownBildAdressen } from '../../../lib/bilder';
import { artikelAlsMarkdown } from '../../../lib/markdown';
import type { WeitereSeiten } from '../../../lib/sprache';

export const getStaticPaths = (async () => {
  const weitere = await weitereSeiten();
  return (await alleArtikelEn()).filter(hatMarkdownFassung).map((eintrag) => ({
    params: { slug: eintrag.id },
    props: { eintrag, weitere },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) => {
  const { eintrag, weitere } = props as { eintrag: ArtikelEn; weitere: WeitereSeiten };
  // Images in the text link to the built WebP files (the sources in src/assets are not served).
  const bilder = await markdownBildAdressen(eintrag.body ?? '', site);
  return new Response(artikelAlsMarkdown(eintrag, [], bilder, 'en', weitere), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
