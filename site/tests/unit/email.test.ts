// Operator decision: no clickable e-mail anywhere (makes harvesting harder), the address stays
// readable as plain text. Here: the Markdown wrapper Ueberschriften.astro unwraps mailto links
// (Markdown makes them from a bare address) and leaves every other link alone; the contact page
// shows the address as text, or a hint while src/site.ts still holds a placeholder.
// Rendered with the Astro container API; the built pages are checked in tests/e2e/email.spec.ts.
// Synthetic addresses only (example.invalid), no real personal data.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { istPlatzhalter } from '../../src/site';
import Ueberschriften from '../../src/components/Ueberschriften.astro';

const ADRESSE = 'post@example.invalid';
const MAILTO = /mailto(?::|&#0*58;|&#x0*3a;|&colon;|%3a)/i;

/** The anchors (<a ...>…</a>) in a piece of HTML. */
const anker = (html: string) => [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)].map((m) => m[0]);

async function ueberschriften(html: string, props: Record<string, unknown> = { ab: 2 }) {
  const container = await AstroContainer.create();
  return container.renderToString(Ueberschriften, {
    props,
    slots: { default: html },
    request: new Request('https://www.example.org/impressum/'),
  });
}

describe('istPlatzhalter', () => {
  it('recognises values in square brackets as placeholders', () => {
    for (const wert of ['[E-Mail-Adresse]', ' [kontakt@…] ', '[]']) expect(istPlatzhalter(wert), wert).toBe(true);
  });

  it('takes real addresses and partly bracketed values as real', () => {
    for (const wert of [ADRESSE, '', 'a[b]c', '[x] y', 'x [y]']) expect(istPlatzhalter(wert), wert).toBe(false);
  });
});

describe('Ueberschriften: no mailto links in rendered Markdown', () => {
  it('passes plain HTML through (sanity check for the slot rendering)', async () => {
    const html = await ueberschriften('<p>Hallo <em>Welt</em></p>');
    expect(html).toContain('<p>Hallo <em>Welt</em></p>');
  });

  it('unwraps a GFM autolinked address to its plain text', async () => {
    const html = await ueberschriften(`<p>E-Mail: <a href="mailto:${ADRESSE}">${ADRESSE}</a></p>`);
    expect(html).toContain(`<p>E-Mail: ${ADRESSE}</p>`);
    expect(html).not.toMatch(MAILTO);
    expect(anker(html)).toEqual([]);
  });

  it('unwraps every mailto link: several per paragraph, extra attributes, upper case, markup inside', async () => {
    const html = await ueberschriften(
      [
        `<p>Erst <a href="mailto:${ADRESSE}">${ADRESSE}</a>, dann <a href="mailto:b@example.invalid?subject=Hallo">b@example.invalid</a>.</p>`,
        `<p><a class="x" title="Mail" href="MAILTO:${ADRESSE}" rel="nofollow">schreib uns</a></p>`,
        `<p><A HREF="mailto:${ADRESSE}"><code>${ADRESSE}</code></A></p>`,
      ].join('\n'),
    );
    expect(html).not.toMatch(MAILTO);
    expect(anker(html)).toEqual([]);
    expect(html).toContain(`<p>Erst ${ADRESSE}, dann b@example.invalid.</p>`);
    expect(html).toContain('<p>schreib uns</p>');
    expect(html).toContain(`<p><code>${ADRESSE}</code></p>`);
  });

  // Markdown processors write href="…", but raw HTML in a text may quote differently.
  const SCHREIBWEISEN: [string, (ziel: string) => string][] = [
    ['single quotes', (ziel) => `<a href='${ziel}'>`],
    ['no quotes', (ziel) => `<a href=${ziel}>`],
    ['spaces around =', (ziel) => `<a href = "${ziel}">`],
    ['">" in a title before href', (ziel) => `<a title="a>b" href="${ziel}">`],
    ['">" in a title after href', (ziel) => `<a href="${ziel}" title="a>b">`],
  ];

  it.each(SCHREIBWEISEN)('unwraps a mailto link written with %s', async (_, tag) => {
    const html = await ueberschriften(`<p>${tag(`mailto:${ADRESSE}`)}${ADRESSE}</a></p>`);
    expect(html).toContain(`<p>${ADRESSE}</p>`);
    expect(anker(html)).toEqual([]);
  });

  it('unwraps a mailto link with an entity-encoded scheme (&#109;ailto:)', async () => {
    const html = await ueberschriften(`<p><a href="&#109;ailto:${ADRESSE}">${ADRESSE}</a></p>`);
    expect(html).toContain(`<p>${ADRESSE}</p>`);
    expect(anker(html)).toEqual([]);
  });

  it.each(SCHREIBWEISEN)('keeps a web link written with %s', async (_, tag) => {
    const link = `${tag('https://www.example.org/a/')}Quelle</a>`;
    const html = await ueberschriften(`<p>${link}</p>`);
    expect(html).toContain(`<p>${link}</p>`);
  });

  it('keeps a web link with an entity-encoded scheme or "mailto" only in another attribute', async () => {
    const links = [
      '<a href="&#104;ttps://www.example.org/b/">B</a>',
      '<a title="mailto:x" href="https://www.example.org/c/">C</a>',
      `<a href="https://www.example.org/d/" title="a>b mailto:${ADRESSE}">D</a>`,
    ];
    const html = await ueberschriften(`<p>${links.join(' ')}</p>`);
    for (const link of links) expect(html, link).toContain(link);
  });

  it('keeps external, internal, anchor and autolinked web links as links, with their attributes', async () => {
    const links = [
      '<a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj">EUR-Lex</a>',
      '<a href="../kontakt/">Kontakt</a>',
      '<a href="#rechner">Rechner</a>',
      '<a href="https://www.example.org/">https://www.example.org/</a>',
      '<a href="https://www.example.org/?q=mailto:x" title="mailto im Titel">Suche</a>',
      '<a data-href="mailto:x" href="https://www.example.org/a/">Daten</a>',
    ];
    const html = await ueberschriften(`<p>${links.join(' und ')}</p>`);
    for (const link of links) expect(html, link).toContain(link);
    expect(anker(html)).toHaveLength(links.length);
  });

  it('unwraps only the mailto link next to a web link in the same paragraph', async () => {
    const html = await ueberschriften(
      `<p>Schreib an <a href="mailto:${ADRESSE}">${ADRESSE}</a>. Den Wortlaut findest du bei <a href="https://eur-lex.europa.eu/">EUR-Lex</a>.</p>`,
    );
    expect(html).toContain(
      `<p>Schreib an ${ADRESSE}. Den Wortlaut findest du bei <a href="https://eur-lex.europa.eu/">EUR-Lex</a>.</p>`,
    );
  });

  it('also unwraps mailto links in article texts (with the article list)', async () => {
    const html = await ueberschriften(
      `<p><a href="mailto:${ADRESSE}">${ADRESSE}</a> und <a href="https://www.drk.de/">DRK</a></p>`,
      { ab: 2, artikel: ['feuerstahl-mit-kindern'] },
    );
    expect(html).not.toMatch(MAILTO);
    expect(html).toContain(`<p>${ADRESSE} und <a href="https://www.drk.de/">DRK</a></p>`);
  });
});

describe('Kontakt page', () => {
  afterEach(() => {
    vi.doUnmock('../../src/site');
    vi.resetModules();
  });

  async function kontakt(email: string): Promise<string> {
    vi.resetModules();
    vi.doMock('../../src/site', async (original) => {
      const echt = await original<typeof import('../../src/site')>();
      return { ...echt, SITE: { ...echt.SITE, betreiber: { ...echt.SITE.betreiber, email } } };
    });
    const { default: Kontakt } = await import('../../src/pages/kontakt.astro');
    const container = await AstroContainer.create({ astroConfig: { site: 'https://www.example.org' } });
    const html = await container.renderToString(Kontakt, {
      request: new Request('https://www.example.org/kontakt/'),
    });
    return html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
  }

  it('shows a real address as plain text, not as a link or button', async () => {
    const main = await kontakt(ADRESSE);
    expect(main).toMatch(new RegExp(`>${ADRESSE.replace(/\./g, '\\.')}<`));
    expect(main).not.toMatch(MAILTO);
    expect(anker(main).filter((a) => a.includes(ADRESSE))).toEqual([]);
    expect(main).not.toMatch(/<button\b/i);
    expect(main).not.toContain('Die Adresse trage ich hier ein');
  });

  it('shows the hint instead of a placeholder address', async () => {
    const platzhalter = '[E-Mail-Adresse]';
    expect(istPlatzhalter(platzhalter)).toBe(true);
    const main = await kontakt(platzhalter);
    expect(main).toContain('Die Adresse trage ich hier ein, bevor die Seite offiziell startet.');
    expect(main).not.toContain(platzhalter);
    expect(main).not.toContain('E-Mail-Adresse');
    expect(main).not.toMatch(MAILTO);
  });
});

describe('English contact page', () => {
  afterEach(() => {
    vi.doUnmock('../../src/site');
    vi.resetModules();
  });

  async function contact(email: string): Promise<string> {
    vi.resetModules();
    vi.doMock('../../src/site', async (original) => {
      const echt = await original<typeof import('../../src/site')>();
      return { ...echt, SITE: { ...echt.SITE, betreiber: { ...echt.SITE.betreiber, email } } };
    });
    const { default: Contact } = await import('../../src/pages/en/contact.astro');
    const container = await AstroContainer.create({ astroConfig: { site: 'https://www.example.org' } });
    const html = await container.renderToString(Contact, {
      request: new Request('https://www.example.org/en/contact/'),
    });
    return html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
  }

  it('shows the placeholder hint without exposing an address or mailto link', async () => {
    const main = await contact('[E-Mail-Adresse]');
    expect(main).toContain('I will add the address here before the site officially launches.');
    expect(main).not.toContain('[E-Mail-Adresse]');
    expect(main).not.toMatch(MAILTO);
    expect(main).toContain('ferro rod, striker or tether');
    expect(main).toContain('privacy policy');
  });

  it('shows a real address as plain text, without a mailto link or button', async () => {
    const main = await contact(ADRESSE);
    expect(main).toContain(`>${ADRESSE}<`);
    expect(main).not.toMatch(MAILTO);
    expect(anker(main).filter((a) => a.includes(ADRESSE))).toEqual([]);
    expect(main).not.toMatch(/<button\b/i);
    expect(main).not.toContain('I will add the address here');
  });
});
