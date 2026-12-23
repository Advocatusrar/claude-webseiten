// The rule of src/lib/kurz-gesagt.ts, which decides where an article shows its title photo (operator, 18 December
// 2026: "Kurz gesagt" before the photo):
// - beginntMitKurzGesagt: the Markdown text of an article begins (after empty lines) with an H2 whose text begins with
//   "Kurz gesagt" (English "In short") and ends there at a word boundary: "Kurz gesagt: das Wichtigste" counts,
//   "In shortened form", "Kurz gesagter …" and a paragraph "Kurz gesagt: …" (as in the striker article) do not; the
//   phrase of the other language does not count either;
// - teileNachKurzGesagt: the rendered HTML is split right before the second H2 on the top level of the text, only if
//   the first element is that H2. A second H2 inside blockquote, li, details, section or pre, or in a comment, is no
//   section boundary; empty elements (br, img, hr, …) do not open one. No such second H2, or another first element:
//   undefined (the page then does not split, Ueberschriften.astro). The two parts are the whole text, nothing lost or
//   doubled.
// The real articles: the six with a title photo that begin with "Kurz gesagt" / "In short" (operator's list of
// 18 December 2026, and since 23 December 2026 the article on using a rod), and none of the others of either language. Pages rendered with the rule: titelbild-seite.test.ts; delivered pages:
// tests/e2e/bilder.spec.ts.
import { describe, expect, it } from 'vitest';
import { beginntMitKurzGesagt, KURZ_GESAGT, teileNachKurzGesagt } from '../../src/lib/kurz-gesagt';
import { sammlungAusDateien } from './sammlungen';

describe('beginntMitKurzGesagt', () => {
  it.each([
    ['de', '## Kurz gesagt\n\n- Ein Punkt.', true],
    ['de', '## Kurz gesagt', true],
    ['de', '\n\n   \n## Kurz gesagt\n- Ein Punkt.', true],
    ['de', '\r\n## Kurz gesagt\r\n\r\n- Ein Punkt.', true],
    ['de', '## Kurz gesagt: das Wichtigste', true],
    ['de', '## Kurz gesagt.', true],
    ['de', '##   Kurz gesagt', true],
    ['de', '##\tKurz gesagt', true],
    ['de', '## Kurz gesagter Überblick', false],
    ['de', '## Kurz gesagt2', false],
    ['de', '## Kurz zusammengefasst', false],
    ['de', 'Kurz gesagt: Achte beim Striker zuerst auf die Kante.', false],
    ['de', 'Die Macht des Strikers möge mit dir sein =)\n\n## Kurz gesagt', false],
    ['de', '# Kurz gesagt', false],
    ['de', '### Kurz gesagt', false],
    ['de', '##Kurz gesagt', false],
    ['de', '## In short', false],
    ['de', '', false],
    ['de', '\n  \n\n', false],
    ['en', '## In short\n\n- A point.', true],
    ['en', '\n## In short: the essentials', true],
    ['en', '## In short', true],
    ['en', '## In shortened form', false],
    ['en', '## In shorts', false],
    ['en', '## Within short reach', false],
    ['en', 'In short: when choosing a striker, look at the edge first.', false],
    ['en', '## Kurz gesagt', false],
  ] as const)('%s: %j → %s', (sprache, markdown, erwartet) => {
    expect(beginntMitKurzGesagt(markdown, sprache)).toBe(erwartet);
  });
});

/** The HTML of an article as Ueberschriften.astro hands it over: "Kurz gesagt" with a list, then the next section. */
const KURZ = '<h2 id="kurz-gesagt">Kurz gesagt</h2>\n<ul>\n<li>Erster Punkt.</li>\n<li>Zweiter Punkt.</li>\n</ul>\n';
const ZWEITER = '<h2 id="checkliste">Checkliste</h2>\n<p>Text der Checkliste.</p>\n';

/** Splits and checks that the parts are the whole text, in order. */
function geteilt(html: string, sprache: 'de' | 'en' = 'de') {
  const teile = teileNachKurzGesagt(html, sprache);
  if (teile) expect(teile.join(''), 'beide Teile zusammen sind der ganze Text').toBe(html);
  return teile;
}

describe('teileNachKurzGesagt', () => {
  it('splits right before the second H2: the first part is the section "Kurz gesagt", the second starts with the next H2', () => {
    expect(geteilt(KURZ + ZWEITER)).toEqual([KURZ, ZWEITER]);
  });

  it('splits only before the second H2, a third stays in the second part, an H3 in the first', () => {
    const erster = `${KURZ}<h3 id="unter">Unter</h3>\n<p>Mehr.</p>\n`;
    const rest = `${ZWEITER}<h2 id="dritter">Dritter</h2>\n<p>Ende.</p>\n`;
    expect(geteilt(erster + rest)).toEqual([erster, rest]);
  });

  it('English: "In short"; each language only its own phrase', () => {
    const kurz = '<h2 id="in-short">In short</h2>\n<ul>\n<li>A point.</li>\n</ul>\n';
    expect(geteilt(kurz + ZWEITER, 'en')).toEqual([kurz, ZWEITER]);
    expect(geteilt(kurz + ZWEITER, 'de')).toBeUndefined();
    expect(geteilt(KURZ + ZWEITER, 'en')).toBeUndefined();
    expect(KURZ_GESAGT).toEqual({ de: 'Kurz gesagt', en: 'In short' });
  });

  it('white space before the first H2, attributes and markup inside it, more after the phrase', () => {
    const erster = '\n  <h2 id="kurz" class="x"><strong>Kurz</strong> gesagt: das Wichtigste</h2>\n<p>Punkt.</p>\n';
    expect(geteilt(erster + ZWEITER)).toEqual([erster, ZWEITER]);
  });

  it.each([
    ['another first element', `<p>Einleitung.</p>\n${KURZ}${ZWEITER}`],
    ['a comment before the H2', `<!-- Hinweis -->\n${KURZ}${ZWEITER}`],
    ['an H3 "Kurz gesagt"', `<h3 id="k">Kurz gesagt</h3>\n<p>x</p>\n${ZWEITER}`],
    ['"Kurz gesagter …"', `<h2 id="k">Kurz gesagter Überblick</h2>\n<p>x</p>\n${ZWEITER}`],
    ['"Kurz gesagt" not at the start of the heading', `<h2 id="k">Ganz kurz gesagt</h2>\n<p>x</p>\n${ZWEITER}`],
  ])('undefined for %s', (_, html) => {
    expect(teileNachKurzGesagt(html, 'de')).toBeUndefined();
  });

  it('"In shortened form" is no "In short"', () => {
    expect(teileNachKurzGesagt(`<h2 id="s">In shortened form</h2>\n<p>x</p>\n${ZWEITER}`, 'en')).toBeUndefined();
  });

  it('undefined without a second H2 (only the section "Kurz gesagt", or more text without an H2)', () => {
    expect(teileNachKurzGesagt(KURZ, 'de')).toBeUndefined();
    expect(teileNachKurzGesagt(`${KURZ}<h3 id="u">Unter</h3>\n<p>Mehr.</p>\n`, 'de')).toBeUndefined();
  });

  it.each([
    ['blockquote', '<blockquote>\n<h2 id="z">Zitat</h2>\n<p>x</p>\n</blockquote>\n'],
    ['li', '<ul>\n<li>\n<h2 id="z">In der Liste</h2>\n</li>\n</ul>\n'],
    ['details', '<details><summary>Mehr</summary>\n<h2 id="z">Eingeklappt</h2>\n</details>\n'],
    ['section', '<section>\n<h2 id="z">Abschnitt</h2>\n</section>\n'],
    ['pre', '<pre><h2 id="z">Vorformatiert</h2></pre>\n'],
    ['a nested div', '<div class="a"><div class="b"><h2 id="z">Tief</h2></div></div>\n'],
    ['a comment', '<!-- <h2 id="z">Auskommentiert</h2> -->\n'],
  ])('an H2 inside %s is no section boundary', (_, verschachtelt) => {
    // alone: no second H2 on the top level
    expect(teileNachKurzGesagt(KURZ + verschachtelt, 'de')).toBeUndefined();
    // followed by one: the split is there, the nested H2 stays in the first part
    expect(geteilt(KURZ + verschachtelt + ZWEITER)).toEqual([KURZ + verschachtelt, ZWEITER]);
  });

  it('empty elements (br, img, hr, wbr, self-closing svg parts) do not count as open', () => {
    const erster =
      KURZ +
      '<p>Zeile<br>Zeile<br/>Wort<wbr>teil</p>\n<p><img src="/_astro/x.webp" alt="" width="10" height="10"></p>\n<hr>\n' +
      '<p><svg viewBox="0 0 1 1"><path d="M0 0"/><circle r="1" /></svg></p>\n';
    expect(geteilt(erster + ZWEITER)).toEqual([erster, ZWEITER]);
  });

  it('elements named like h2 at the start (header, hr) are not taken for an H2', () => {
    const erster = `${KURZ}<header>Kopf</header>\n<hr>\n`;
    expect(geteilt(erster + ZWEITER)).toEqual([erster, ZWEITER]);
  });
});

describe('the real articles', () => {
  /**
   * The published articles named in the outline of the change (18 December 2026): those whose title photo goes behind
   * "Kurz gesagt" / "In short" (since 23 December 2026 also the article on using a rod, which then got "Kurz gesagt" at
   * the top: operator's approval, package 10 no. 14), and the one that does not begin with it (the striker article has
   * no title photo and "Kurz gesagt:" as a paragraph after a first sentence). A new article may follow either way; it is
   * not listed here.
   */
  const FAELLE = {
    de: {
      mit: ['feuerstahl-benutzen', 'feuerstahl-mit-kindern', 'feuerstahl-worauf-achten'],
      ohne: ['striker-worauf-achten'],
    },
    en: {
      mit: ['buying-a-ferro-rod', 'ferro-rods-with-children', 'how-to-use-a-ferro-rod'],
      ohne: ['buying-a-striker'],
    },
  };
  const artikel = {
    de: sammlungAusDateien('blog').filter((a) => !a.data.draft),
    en: sammlungAusDateien('blog-en').filter((a) => !a.data.draft),
  };

  it.each(['de', 'en'] as const)(
    '%s: the articles of the list begin with the H2 and have a title photo, the others do not begin with it',
    (sprache) => {
      const { mit, ohne } = FAELLE[sprache];
      const nachId = new Map(artikel[sprache].map((a) => [a.id, a]));
      expect(
        [...mit, ...ohne].filter((id) => !nachId.has(id)),
        'veröffentlicht',
      ).toEqual([]);
      expect(mit.filter((id) => !beginntMitKurzGesagt(nachId.get(id)!.body ?? '', sprache))).toEqual([]);
      expect(
        mit.filter((id) => !nachId.get(id)!.data.titelbild),
        'mit Titelbild',
      ).toEqual([]);
      expect(ohne.filter((id) => beginntMitKurzGesagt(nachId.get(id)!.body ?? '', sprache))).toEqual([]);
    },
  );
});
