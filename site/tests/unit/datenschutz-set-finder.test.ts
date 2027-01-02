// The privacy policy on choices and inputs in the address (src/texte/datenschutz.md, src/texte/en/privacy.md), rendered
// with the Astro container in German and English. Since 2 January 2027 (operator, M26 26a, the inputs of the
// calculators go along to the cord calculator and to the other language, src/lib/rechner-uebergabe.ts) the paragraph on
// the calculators and the set finder says that some links pass on a choice or the reader's inputs in the address, for
// example on the switch of language, to the cord calculator or to the set finder, and that they are not sent to the
// server but can stand in the history of the browser (in the plural: inputs too, not only a choice). It replaces the two
// sentences from „Kommst du von …“ of 1 January 2027, which named only the ways to the set finder. Written out: the whole
// paragraph with its two links, and the date of the policy, unchanged „2. Januar 2027“ / "2 January 2027" (the English
// one the translation of the German, docs/glossar.md). The sentences replaced and the older date are gone.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { absoluteUrl, url } from '../../src/lib/url';
import Datenschutz from '../../src/pages/datenschutz.astro';
import Privacy from '../../src/pages/en/privacy.astro';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

type Komponente = typeof Datenschutz;

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});

/** Text of a piece of HTML: every tag dropped, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

const SEITEN = {
  de: {
    komponente: Datenschutz,
    pfad: 'datenschutz/',
    absatz:
      'Die Rechner und der Set-Finder arbeiten direkt in deinem Browser. Deine Eingaben und deine Auswahl werden weder übertragen noch gespeichert. Manche Links geben eine Auswahl oder deine Eingaben in der Adresse der Seite weiter, zum Beispiel beim Wechsel der Sprache, zum Schnur-Rechner oder zum Set-Finder. Sie werden nicht an meinen Server gesendet, können aber im Verlauf deines Browsers stehen.',
    links: [
      ['Rechner', 'rechner/'],
      ['Set-Finder', 'set-finder/'],
    ],
    stand: 'Stand dieser Datenschutzerklärung: 2. Januar 2027.',
    alt: [
      /Kommst du von „Nach dem Feuerkurs“/,
      /steht deine Auswahl in der Adresse/,
      /Sie wird nicht an meinen Server/,
      /31\. Dezember 2026/,
    ],
  },
  en: {
    komponente: Privacy,
    pfad: 'en/privacy/',
    absatz:
      'The calculators and the set finder work directly in your browser. Your inputs and your choices are neither transmitted nor stored. Some links pass on a choice or your inputs in the page address, for example when you switch language or go to the cord calculator or the set finder. They are not sent to my server, but they can appear in your browser history.',
    links: [
      ['calculators', 'en/calculators/'],
      ['set finder', 'en/set-finder/'],
    ],
    stand: 'This privacy policy was last updated on 2 January 2027.',
    alt: [
      /If you come to the set finder/,
      /your choice is part of the page address/,
      /It is not sent to my server/,
      /31 December 2026/,
    ],
  },
} as const;

describe.each(['de', 'en'] as const)('%s privacy policy: choices and inputs in the address', (sprache) => {
  const soll = SEITEN[sprache];

  it('the paragraph on the calculators and the set finder says that some links pass on a choice or the inputs in the address (2 January 2027), once, with its two links; the date of 2 January 2027; the old wording and date gone', async () => {
    const adresse = new URL(url(soll.pfad), ORIGIN);
    const html = await container.renderToString(soll.komponente as Komponente, { request: new Request(adresse) });
    const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '';
    const absaetze = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, inhalt]) => inhalt);
    const treffer = absaetze.filter((a) => text(a) === soll.absatz);
    expect(treffer, 'the paragraph, word for word').toHaveLength(1);
    expect(
      [...treffer[0].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map(([a, inhalt]) => [
        text(inhalt),
        // relative in the Markdown source: resolved against the address of the page
        new URL(tags(a, 'a')[0].href ?? '', adresse).pathname,
      ]),
      'its links',
    ).toEqual(soll.links.map(([t, p]) => [t, url(p)]));
    expect(absaetze.map(text), 'the date of the policy').toContain(soll.stand);
    const alles = text(main);
    for (const alt of soll.alt) expect(alles, 'the old wording or date').not.toMatch(alt);
  });
});
