// SEITEN from src/lib/sprache.ts, the table of the named pages and their path per language, for tests whose expectation
// depends on which pages exist in English: the buttons of the English hero (hero-knoepfe.ts) and the entries of the
// main navigation (nav-schriftgroesse.spec.ts). The page and the header ask the same table (seitenPfad), so the
// expectation follows by itself when a page gets its English path there or loses it. Loaded through Vite like in
// sprachen.spec.ts (src/lib/url.ts needs import.meta.env), once per worker and only when a test asks for it (about
// 0.1 s). A cached promise and not a worker fixture: a worker fixture would move the specs using it behind the others in
// the order of the shards (playwright.config.ts).
import { fileURLToPath } from 'node:url';
import type * as SpracheModul from '../../src/lib/sprache';

export type Seiten = (typeof SpracheModul)['SEITEN'];
export type SeitenName = SpracheModul.SeitenName;

let seiten: Promise<Seiten> | undefined;

/** SEITEN from src/lib/sprache.ts, loaded through Vite once per worker. */
export function seitenTabelle(): Promise<Seiten> {
  seiten ??= (async () => {
    const { createViteServer } = await import('vitest/node');
    const server = await createViteServer({
      configFile: false,
      root: fileURLToPath(new URL('../../', import.meta.url)),
      logLevel: 'silent',
      appType: 'custom',
      server: { middlewareMode: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true, include: [] },
    });
    try {
      return ((await server.ssrLoadModule('/src/lib/sprache.ts')) as typeof SpracheModul).SEITEN;
    } finally {
      await server.close();
    }
  })();
  return seiten;
}
