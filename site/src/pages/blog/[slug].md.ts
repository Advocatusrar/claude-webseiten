// Markdown version of every article at /blog/<id>.md, for AI agents and tools.
import type { APIRoute, GetStaticPaths } from 'astro';
import { alleArtikel, hatMarkdownFassung, type Artikel } from '../../lib/blog';
import { markdownBildAdressen } from '../../lib/bilder';
import { artikelAlsMarkdown } from '../../lib/markdown';

export const getStaticPaths = (async () => {
  const artikel = await alleArtikel();
  const ids = artikel.map((a) => a.id);
  return artikel.filter(hatMarkdownFassung).map((eintrag) => ({
    params: { slug: eintrag.id },
    props: { eintrag, ids },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) => {
  const { eintrag, ids } = props as { eintrag: Artikel; ids: string[] };
  // Images in the text link to the built WebP files (the sources in src/assets are not served).
  const bilder = await markdownBildAdressen(eintrag.body ?? '', site);
  return new Response(artikelAlsMarkdown(eintrag, ids, bilder), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
