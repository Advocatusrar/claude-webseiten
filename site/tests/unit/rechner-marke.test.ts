// The mark that puts the cord calculator into an article (src/lib/rechner-marke.ts, operator's decision of 27 December
// 2026, .claude/rules/rechner.md, "Schnur-Rechner"): the HTML comment <!-- rechner-schnur --> as a paragraph of its own
// in the Markdown, with or without spaces inside the comment. In the rendered HTML the article page splits its text
// there and the mark goes; a mark inside another element (list, quote, paragraph, details, table) or a second one stops
// the build, a comment or a void element before it does not count as open. A mark escaped in code is no mark.
// The Markdown version of the article (/blog/<id>.md, artikelAlsMarkdown) has a sentence with a link to the calculator
// on the article page (#rechner-schnur) in its place, not inside code; the text around it stays as written; the English
// version (/en/blog/<id>.md, since 28 December 2026) has the English sentence with the English page. The RSS
// feed has no article text, so no mark either. Where the page puts the calculator: rechner-schnur-seite.test.ts.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Artikel } from '../../src/lib/blog';
import { artikelAlsMarkdown } from '../../src/lib/markdown';
import {
  hatSchnurMarke,
  markdownMitErsatzFuerSchnurMarke,
  SCHNUR_ANKER,
  teileAnSchnurMarke,
} from '../../src/lib/rechner-marke';
import { absoluteUrl } from '../../src/lib/url';

const MARKE = '<!-- rechner-schnur -->';
// The address of the site depends on the environment (the CI builds with the real one), so it comes from absoluteUrl.
const SATZ = `Wie lang du die Schnur zuschneidest, rechnest du auf der Artikelseite aus: [Rechner „Wie lang muss die Schnur sein?“](${absoluteUrl('blog/synthetischer-artikel/')}#rechner-schnur).`;
const SATZ_EN = `You can work out how long to cut the cord on the article page: [calculator ‘How long does the cord need to be?’](${absoluteUrl('en/blog/synthetic-article/')}#rechner-schnur).`;

describe('the mark', () => {
  it('is the comment rechner-schnur, with or without spaces; anything else is no mark', () => {
    expect(SCHNUR_ANKER).toBe('rechner-schnur');
    for (const ja of [MARKE, '<!--rechner-schnur-->', '<!--   rechner-schnur\t-->', `Text\n\n${MARKE}\n\nText`])
      expect(hatSchnurMarke(ja), ja).toBe(true);
    for (const nein of [
      '<!-- rechner-schnurx -->',
      '<!-- Rechner-Schnur -->',
      '<!-- rechner schnur -->',
      '<!-- rechner -->',
      'rechner-schnur',
      '&lt;!-- rechner-schnur --&gt;',
      '',
    ])
      expect(hatSchnurMarke(nein), nein).toBe(false);
  });
});

describe('teileAnSchnurMarke: the rendered HTML split at the mark', () => {
  it('without a mark nothing is split; with one the two parts, the mark gone', () => {
    expect(teileAnSchnurMarke('<p>Probetext.</p>\n')).toBeUndefined();
    expect(teileAnSchnurMarke('<p>&lt;!-- rechner-schnur --&gt;</p>')).toBeUndefined();
    expect(teileAnSchnurMarke(`<p>Davor.</p>\n${MARKE}\n<p>Danach.</p>\n`)).toEqual([
      '<p>Davor.</p>\n',
      '\n<p>Danach.</p>\n',
    ]);
    expect(teileAnSchnurMarke('<p>A</p><!--rechner-schnur--><p>B</p>')).toEqual(['<p>A</p>', '<p>B</p>']);
    expect(teileAnSchnurMarke(`${MARKE}\n<p>Danach.</p>`)).toEqual(['', '\n<p>Danach.</p>']);
    expect(teileAnSchnurMarke(`<p>Davor.</p>\n${MARKE}`)).toEqual(['<p>Davor.</p>\n', '']);
  });

  it('closed elements, void elements, self-closing ones and comments before the mark leave it on the top level', () => {
    const davor = [
      '<h2 id="a">Abschnitt</h2>',
      '<p>Text<br>mit <img src="a.webp" alt="Bild"> und <a href="#x" title="a &gt; b">Link</a>.</p>',
      '<hr />',
      '<!-- <div> im Kommentar -->',
      '<div class="tabelle-scroll" tabindex="0"><table><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></div>',
      '<svg viewBox="0 0 1 1"><path d="M0 0" /></svg>',
      '<details class="aufklapp"><summary><h3>Mehr</h3></summary><p>Innen.</p></details>',
      '<ul><li>Eins</li><li>Zwei</li></ul>',
      '<blockquote><p>Zitat</p></blockquote>',
    ].join('\n');
    expect(teileAnSchnurMarke(`${davor}\n${MARKE}\n<p>Danach.</p>`)).toEqual([`${davor}\n`, '\n<p>Danach.</p>']);
  });

  it('a mark inside another element stops the build: list, quote, paragraph, details, table, div', () => {
    for (const [fall, html] of [
      ['list', `<ul>\n<li>Eins</li>\n<li>${MARKE}</li>\n</ul>`],
      ['quote', `<blockquote>\n${MARKE}\n</blockquote>`],
      ['paragraph', `<p>Text ${MARKE} Text</p>`],
      ['details', `<details><summary>Mehr</summary>${MARKE}</details>`],
      ['table', `<table><tbody><tr><td>${MARKE}</td></tr></tbody></table>`],
      ['div', `<div class="box">${MARKE}</div>`],
    ] as const)
      expect(() => teileAnSchnurMarke(html), fall).toThrow(/paragraph of its own/);
  });

  it('two marks stop the build, also in different spellings', () => {
    expect(() => teileAnSchnurMarke(`${MARKE}\n<p>A</p>\n${MARKE}`)).toThrow(/more than once/);
    expect(() => teileAnSchnurMarke(`${MARKE}<p>A</p><!--rechner-schnur-->`)).toThrow(/more than once/);
  });
});

/** A German article with the given Markdown text. */
function artikel(body: string): Artikel {
  return {
    id: 'synthetischer-artikel',
    collection: 'blog',
    body,
    data: {
      title: 'Ein synthetischer Artikel',
      description: 'Eine Beschreibung mit genug Zeichen für das Schema, damit die Seite sie zeigt.',
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor: 'Andreas Bauer',
      themen: ['verbindung'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: new Date('2026-11-30') }],
      faq: [],
      draft: false,
    },
  } as unknown as Artikel;
}

/** The text part of the Markdown version: after the description, before the sources. */
function textteil(md: string): string {
  const start = md.indexOf('\n> ');
  return md.slice(md.indexOf('\n\n', start) + 2, md.lastIndexOf('\n## Quellen')).trim();
}

describe('Markdown version of the article', () => {
  it('a sentence with a link to the calculator on the article page instead of the mark, the text around it unchanged', () => {
    const md = artikelAlsMarkdown(artikel(`## Abschnitt\n\nProbetext davor.\n\n${MARKE}\n\nProbetext danach.\n`), [
      'synthetischer-artikel',
    ]);
    expect(textteil(md)).toBe(`## Abschnitt\n\nProbetext davor.\n\n${SATZ}\n\nProbetext danach.`);
    expect(md).not.toContain('<!--');
    expect(md.split('#rechner-schnur').length - 1).toBe(1);
  });

  it('the spellings without spaces count as well; code keeps the mark as written', () => {
    const body = [
      'Probetext.',
      '<!--rechner-schnur-->',
      'So schreibst du die Marke: `<!-- rechner-schnur -->`',
      '```markdown',
      MARKE,
      '```',
      '',
    ].join('\n\n');
    const text = textteil(artikelAlsMarkdown(artikel(body), ['synthetischer-artikel']));
    expect(text).toBe(
      ['Probetext.', SATZ, 'So schreibst du die Marke: `<!-- rechner-schnur -->`', '```markdown', MARKE, '```'].join(
        '\n\n',
      ),
    );
  });

  it('without a mark the text stays exactly as written', () => {
    const body = '## Abschnitt\n\nProbetext mit [Link](https://www.example.org/x/) und <!-- anderer Kommentar -->.\n';
    expect(textteil(artikelAlsMarkdown(artikel(body), ['synthetischer-artikel']))).toBe(body.trim());
  });

  it('in English: the English sentence with the English article page instead of the mark, the text around it unchanged', () => {
    const a = artikel(`## Section\n\nSample before.\n\n${MARKE}\n\nSample after.\n`);
    const en = { ...a, id: 'synthetic-article', collection: 'blog-en' } as unknown as Artikel;
    const md = artikelAlsMarkdown(en, [], {}, 'en');
    expect(md.slice(md.indexOf('## Section'), md.indexOf('Sample after.') + 'Sample after.'.length)).toBe(
      `## Section\n\nSample before.\n\n${SATZ_EN}\n\nSample after.`,
    );
    expect(md).not.toContain('<!--');
    expect(md.split('#rechner-schnur').length - 1).toBe(1);
  });

  it('inserts the sentence literally ($ patterns of String.replace have no effect)', () => {
    expect(markdownMitErsatzFuerSchnurMarke(`A\n\n${MARKE}\n\nB`, "$& $1 $$ $' x")).toBe("A\n\n$& $1 $$ $' x\n\nB");
  });
});

describe('RSS feed', () => {
  afterEach(() => {
    vi.doUnmock('astro:content');
    vi.resetModules();
  });

  it('has the article with its description, but no article text and so no mark', async () => {
    const a = artikel(`Probetext davor.\n\n${MARKE}\n\nProbetext danach.\n`);
    vi.resetModules();
    vi.doMock('astro:content', async (original) => ({
      ...(await original<typeof import('astro:content')>()),
      getCollection: async (name: string, filter?: (e: Artikel) => unknown) =>
        name === 'blog' ? [a].filter((e) => !filter || filter(e)) : [],
    }));
    const { feedFuerSprache } = await import('../../src/lib/feed');
    const feed = await feedFuerSprache('de');
    expect(feed).toContain('<title>Ein synthetischer Artikel</title>');
    expect(feed).not.toContain('rechner-schnur');
    expect(feed).not.toContain('Probetext');
    expect(feed).not.toMatch(/&lt;!--|<!--/);
  });
});
