// Synthetic products: verify the English comparison does not expose untranslated free text,
// and that manufacturer specifications and the operator's measurements stay distinct.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';

const getestet = {
  id: 'example-tested',
  data: {
    name: 'Test rod',
    hersteller: 'Example maker',
    kategorie: 'feuerstahl',
    herstellerangaben: {
      laenge_mm: 120.5,
      durchmesser_mm: 8,
      gewicht_g: 45.25,
      material: 'Deutsches Material',
      material_en: 'English material',
      quelle_url: 'https://example.invalid/specification',
    },
    linkshaender: 'eingeschraenkt',
    kinderfreundlich: 'ja',
    eigenerTest: {
      getestet_am: new Date('2026-04-03T00:00:00Z'),
      tester: 'Test Person',
      gemessen: {
        laenge_mm: 118.75,
        durchmesser_mm: 7.5,
        gewicht_g: 44.5,
        abtrag_mg_pro_zug: 1.25,
        zuege_bis_zuendung_median: 4,
      },
      bewertung: { funken: 4, handhabung: 3, handschuhe: 2, nass: 5 },
      notizen: 'Deutsche Beobachtung',
      notizen_en: 'English observation',
    },
  },
};
const ungetestet = {
  id: 'example-untested',
  data: {
    name: 'Untested striker',
    hersteller: 'Example maker',
    kategorie: 'striker',
    herstellerangaben: {},
    linkshaender: 'ungeprueft',
    kinderfreundlich: 'nein',
  },
};

afterEach(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

async function render(products: unknown[]) {
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string) => (name === 'produkte' ? products : []),
  }));
  const { default: Comparison } = await import('../../src/pages/en/comparison.astro');
  const container = await AstroContainer.create({ astroConfig: { site: 'https://www.example.org' } });
  return container.renderToString(Comparison, { request: new Request('https://www.example.org/en/comparison/') });
}

describe('English comparison: product translations', () => {
  it('refuses a German material without a nonblank English translation', async () => {
    for (const translation of [undefined, '   ']) {
      const p = structuredClone(getestet);
      p.data.herstellerangaben.material_en = translation as string;
      await expect(render([p])).rejects.toThrow(/example-tested.*material_en/);
    }
  });

  it('refuses German test notes without a nonblank English translation', async () => {
    for (const translation of [undefined, '   ']) {
      const p = structuredClone(getestet);
      p.data.eigenerTest.notizen_en = translation as string;
      await expect(render([p])).rejects.toThrow(/example-tested.*notizen_en/);
    }
  });

  it('refuses English material or notes when the German original is absent or blank', async () => {
    for (const original of [undefined, '   ']) {
      const p = structuredClone(getestet);
      p.data.herstellerangaben.material = original as string;
      await expect(render([p])).rejects.toThrow(/example-tested.*material.*material_en/);
      const q = structuredClone(getestet);
      q.data.eigenerTest.notizen = original as string;
      await expect(render([q])).rejects.toThrow(/example-tested.*notizen.*notizen_en/);
    }
  });

  it('accepts whitespace-only text on both sides without empty material or review text', async () => {
    const p = structuredClone(getestet);
    p.data.herstellerangaben.material = '   ';
    p.data.herstellerangaben.material_en = '   ';
    p.data.eigenerTest.notizen = '   ';
    p.data.eigenerTest.notizen_en = '   ';
    const html = await render([p]);
    const row = [...html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)].map((m) => m[0]).find((r) => r.includes('Test rod'))!;
    expect(row).not.toMatch(/Material\s*(?:,|<)/);
    const scripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
      (m) => {
        const x = JSON.parse(m[1]);
        return Array.isArray(x) ? x : [x];
      },
    );
    expect(scripts.find((x) => x['@type'] === 'Product').review).not.toHaveProperty('reviewBody');
  });

  it('shows translated product details, measured values and date without German free text', async () => {
    const html = await render([getestet, ungetestet]);
    const rows = [...html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)].map((m) => m[0]);
    const row = rows.find((r) => r.includes('Test rod'))!;
    const other = rows.find((r) => r.includes('Untested striker'))!;
    expect(row).toBeDefined();
    expect(other).toBeDefined();
    // Number and unit joined by a no-break space (operator decision of 22 December 2026, src/lib/einheiten.ts).
    for (const value of [
      'English material',
      'Length 120.5\u00a0mm',
      'Length 118.75\u00a0mm',
      'Material removed 1.25\u00a0mg per strike',
      'Strikes to ignition (median) 4',
      'Sparks: 4 out of 5',
      '3 April 2026',
    ])
      expect(row).toContain(value);
    expect(row).toContain('https://example.invalid/specification');
    expect(row).toContain('according to the manufacturer');
    expect(row).toContain('Limited');
    expect(row).toContain('Yes');
    expect(other).toContain('Not tested yet');
    expect(html).not.toContain('Deutsches Material');
    expect(html).not.toContain('Deutsche Beobachtung');
    const scripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
      (m) => {
        const x = JSON.parse(m[1]);
        return Array.isArray(x) ? x : [x];
      },
    );
    const product = scripts.find((x) => x['@type'] === 'Product');
    expect(product).toMatchObject({
      name: 'Test rod',
      category: 'Ferro rod',
      review: { datePublished: '2026-04-03', reviewBody: 'English observation' },
    });
    expect(scripts.filter((x) => x['@type'] === 'Product')).toHaveLength(1);
  });
});
