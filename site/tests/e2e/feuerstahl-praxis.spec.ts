// The article on using a ferro rod in the browser, German (/blog/feuerstahl-benutzen/) and English
// (/en/blog/how-to-use-a-ferro-rod/), after the operator's order of 28 December 2026 (.claude/rules/artikel.md):
// - Where everything lies: „Kurz gesagt“ / "In short" is the first H2, its first point leads to the safety check, its
//   second has no link, its third leads to the H2 of stage 2 and that of stage 3 (since 28 December 2026); the
//   labelled photo with its caption (link to the preparation graphic) stands between that section and the second H2,
//   which is the safety check „Sicherheitscheck vor dem ersten Funken“ / "Safety check before the first spark" with its
//   four visible points (permission, fire risk, extinguishing materials, children), before the first instruction on the
//   movement and before the troubleshooting; then the introduction („Der erste Versuch: Es passiert nichts“), directly
//   after it the troubleshooting („Wo hakt es?“ / "Where is it going wrong?", section#fehlersuche / #troubleshooting)
//   with its four cases; the three stage lines, each the first line under its H2 and in the order 1, 2, 3; the
//   preparation graphic (picture#vorbereitung / #preparation) directly behind the line of stage 3. The safety check is
//   linked from exactly four places: „Kurz gesagt“, the troubleshooting, the section on safety and the checklist.
// - Jump targets: every in-page link of the page (main) leads to exactly one element, the one written out here for its
//   address (no other in-page link); activated from the keyboard (Enter), each brings its target into the viewport and
//   sets the address. After the direct link to the troubleshooting, the next Tab stays in that section.
// - The four troubleshooting cases by keyboard: Tab reaches each summary in turn, with a visible focus outline; Enter
//   or Space opens it (its question and its image visible, the image loaded) and closes it again.
// Each language in one project only (projekte.ts), one page load each; what the delivered HTML holds (images, Markdown
// version): bilder.spec.ts; the sentences of orientation on the target group pages: tests/unit/zielgruppen-reihenfolge.
import { expect, test, type Page } from '@playwright/test';
import type { Sprache } from './hilfen';
import { EIN_PROJEKT } from './projekte';

/** A jump target: the element its id is on, and for a heading or section the text of its heading. */
type Ziel = { tag: 'h2' | 'section' | 'picture'; ueberschrift?: string };

interface Fassung {
  pfad: string;
  /** The ids of the first three H2 of the text, in order: „Kurz gesagt“, the safety check, the introduction. */
  ersteH2: [string, string, string];
  /** The first point of „Kurz gesagt“ begins with this and links the safety check. */
  zuerst: string;
  /** The four points of the safety check, each the bold start of its list item. */
  punkte: string[];
  /** The id of the H2 of the section on safety, and that of the checklist. */
  sicherheitAbschnitt: string;
  checkliste: string;
  /** The H2 of each stage (id) and the stage line under it, in order. */
  etappen: [string, string][];
  fehlersuche: string;
  vorbereitung: string;
  /** The direct links in the article header: text and target. */
  direkt: [string, string][];
  /** The four cases: the text of each summary and the question of its content. */
  faelle: [string, string][];
  /** Every in-page link of the page goes to one of these, and each of these is linked. */
  ziele: Record<string, Ziel>;
}

const FASSUNGEN: Record<Sprache, Fassung> = {
  de: {
    pfad: 'blog/feuerstahl-benutzen/',
    ersteH2: ['kurz-gesagt', 'sicherheitscheck-vor-dem-ersten-funken', 'der-erste-versuch-es-passiert-nichts'],
    zuerst: 'Zuerst:',
    punkte: ['Erlaubnis:', 'Brandgefahr:', 'Löschmittel:', 'Kinder:'],
    sicherheitAbschnitt: 'worauf-musst-du-bei-der-sicherheit-achten',
    checkliste: 'checkliste-die-wichtigsten-grundlagen-für-erfolgreiche-zündversuche',
    etappen: [
      ['was-ist-grundsätzlich-beim-benutzen-eines-feuerstahls-zu-beachten', 'Etappe 1: Funken erzeugen'],
      ['funken-kontrolliert-platzieren', 'Etappe 2: Zunder treffen'],
      ['den-zunder-vorbereiten', 'Etappe 3: Zunder entzünden'],
    ],
    fehlersuche: 'fehlersuche',
    vorbereitung: 'vorbereitung',
    direkt: [
      ['Zur Checkliste', 'checkliste-die-wichtigsten-grundlagen-für-erfolgreiche-zündversuche'],
      ['Zur Fehlersuche', 'fehlersuche'],
    ],
    faelle: [
      ['Keine oder kaum Funken', 'Siehst du eine blanke Spur?'],
      ['Funken landen daneben', 'Wohin zeigt die Stabspitze?'],
      ['Treffer, aber keine Flamme', 'Treffen die Funken lose Fasern?'],
      ['Die Flamme geht aus', 'Brennt nur der Zunder?'],
    ],
    ziele: {
      'checkliste-die-wichtigsten-grundlagen-für-erfolgreiche-zündversuche': {
        tag: 'h2',
        ueberschrift: 'Checkliste: Die wichtigsten Grundlagen für erfolgreiche Zündversuche',
      },
      fehlersuche: { tag: 'section', ueberschrift: 'Wo hakt es?' },
      'sicherheitscheck-vor-dem-ersten-funken': { tag: 'h2', ueberschrift: 'Sicherheitscheck vor dem ersten Funken' },
      'funken-kontrolliert-platzieren': { tag: 'h2', ueberschrift: 'Funken kontrolliert platzieren' },
      'den-zunder-vorbereiten': { tag: 'h2', ueberschrift: 'Den Zunder vorbereiten' },
      vorbereitung: { tag: 'picture' },
    },
  },
  en: {
    pfad: 'en/blog/how-to-use-a-ferro-rod/',
    ersteH2: ['in-short', 'safety-check-before-the-first-spark', 'the-first-attempt-nothing-happens'],
    zuerst: 'First:',
    punkte: ['Permission:', 'Fire risk:', 'Extinguishing materials:', 'Children:'],
    sicherheitAbschnitt: 'what-do-you-need-to-watch-out-for-regarding-safety',
    checkliste: 'checklist-the-key-basics-for-successful-ignition-attempts',
    etappen: [
      ['what-do-you-generally-need-to-bear-in-mind-when-using-a-ferro-rod', 'Stage 1: making sparks'],
      ['placing-sparks-with-control', 'Stage 2: hitting the tinder'],
      ['preparing-the-tinder', 'Stage 3: lighting the tinder'],
    ],
    fehlersuche: 'troubleshooting',
    vorbereitung: 'preparation',
    direkt: [
      ['To the checklist', 'checklist-the-key-basics-for-successful-ignition-attempts'],
      ['To troubleshooting', 'troubleshooting'],
    ],
    faelle: [
      ['No sparks or hardly any', 'Can you see a bare streak?'],
      ['Sparks land beside the tinder', 'Where is the tip of the rod pointing?'],
      ['A hit, but no flame', 'Are the sparks hitting loose fibres?'],
      ['The flame goes out', 'Is only the tinder burning?'],
    ],
    ziele: {
      'checklist-the-key-basics-for-successful-ignition-attempts': {
        tag: 'h2',
        ueberschrift: 'Checklist: the key basics for successful ignition attempts',
      },
      troubleshooting: { tag: 'section', ueberschrift: 'Where is it going wrong?' },
      'safety-check-before-the-first-spark': { tag: 'h2', ueberschrift: 'Safety check before the first spark' },
      'placing-sparks-with-control': { tag: 'h2', ueberschrift: 'Placing sparks with control' },
      'preparing-the-tinder': { tag: 'h2', ueberschrift: 'Preparing the tinder' },
      preparation: { tag: 'picture' },
    },
  },
};

/** Where things lie in the text, read in one pass over the DOM. */
async function aufbau(page: Page, f: Fassung) {
  return page.locator('main').evaluate((main, f) => {
    const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const vor = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    const id = (x: string) => document.getElementById(x);
    const h2 = [...main.querySelectorAll('.prose > h2')];
    const sicherheit = id(f.ersteH2[1])!;
    const fehlersuche = id(f.fehlersuche);
    const foto = main.querySelector('figure.fs-praxis-foto');
    /** The H2 of the text a node comes after. */
    const unter = (n: Node) => h2.filter((h) => vor(h, n)).at(-1)?.id ?? null;
    const etappen = f.etappen.map(([h, zeile]) => {
      const ueberschrift = id(h);
      const p = ueberschrift?.nextElementSibling;
      return {
        h2: h,
        zeile: text(p),
        soll: zeile,
        nurFett: p?.localName === 'p' && p.children.length === 1 && p.firstElementChild?.localName === 'strong',
        fettGanz: text(p?.firstElementChild) === text(p),
      };
    });
    const vorbereitung = id(f.vorbereitung);
    const liste = sicherheit.nextElementSibling;
    const kurzListe = id(f.ersteH2[0])?.nextElementSibling;
    const ersterPunkt = kurzListe?.querySelector(':scope > li');
    const checkliste = id(f.checkliste);
    return {
      ersteH2: h2.slice(0, 3).map((h) => h.id),
      zuerst: {
        text: text(ersterPunkt).startsWith(f.zuerst),
        links: [...(ersterPunkt?.querySelectorAll('a') ?? [])].map((a) => a.getAttribute('href')),
      },
      // the in-page links of every point of „Kurz gesagt“, in order
      kurzPunkte: [...(kurzListe?.querySelectorAll(':scope > li') ?? [])].map((li) =>
        [...li.querySelectorAll('a')].map((a) => decodeURIComponent(a.getAttribute('href') ?? '')),
      ),
      // the photo between „Kurz gesagt“ and the safety check, outside the text, its caption linking the graphic
      foto: foto
        ? {
            nachKurz: vor(id(f.ersteH2[0])!, foto),
            vorSicherheit: vor(foto, sicherheit),
            imText: foto.closest('.prose') !== null,
            links: [...foto.querySelectorAll('figcaption a')].map((a) => a.getAttribute('href')),
          }
        : null,
      punkte: {
        liste: liste?.localName ?? null,
        fett: [...(liste?.querySelectorAll(':scope > li') ?? [])].map((li) =>
          text(li.querySelector(':scope > strong')),
        ),
        zu: liste?.closest('details:not([open])') !== null,
        sichtbar: liste?.checkVisibility() ?? false,
      },
      // the safety check before the first instruction on the movement (stage 1) and before the troubleshooting
      sicherheitVor: {
        etappe1: vor(sicherheit, id(f.etappen[0][0])!),
        fehlersuche: fehlersuche ? vor(sicherheit, fehlersuche) : false,
      },
      fehlersuche: fehlersuche
        ? {
            unter: unter(fehlersuche),
            vorEtappe1: vor(fehlersuche, id(f.etappen[0][0])!),
            faelle: fehlersuche.querySelectorAll('details').length,
          }
        : null,
      etappen,
      etappenReihe: f.etappen.every(([h], i) => i === 0 || vor(id(f.etappen[i - 1][0])!, id(h)!)),
      vorbereitung: vorbereitung
        ? {
            tag: vorbereitung.localName,
            direktNachEtappe3: vorbereitung.previousElementSibling === id(f.etappen[2][0])?.nextElementSibling,
          }
        : null,
      // every link to the safety check: in „Kurz gesagt“, in the troubleshooting, in the section on safety, in the
      // first paragraph under the checklist
      sicherheitLinks: [...main.querySelectorAll(`a[href="#${f.ersteH2[1]}"]`)].map((a) =>
        a.closest(`#${f.fehlersuche}`)
          ? 'fehlersuche'
          : a.closest('li') && a.closest('ul') === kurzListe
            ? 'kurz'
            : a.closest('p') && a.closest('p') === checkliste?.nextElementSibling
              ? 'checkliste'
              : unter(a) === f.sicherheitAbschnitt
                ? 'sicherheit'
                : `anderswo (unter ${unter(a)})`,
      ),
      direkt: [...main.querySelectorAll('.artikel-kopf .praxis-links a')].map((a) => [
        text(a),
        decodeURIComponent((a.getAttribute('href') ?? '').replace(/^#/, '')),
      ]),
    };
  }, f);
}

/** Whether the page has stopped scrolling: the same position two frames later. */
const ruhig = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<boolean>((fertig) => {
        const y = scrollY;
        requestAnimationFrame(() => requestAnimationFrame(() => fertig(scrollY === y)));
      }),
  );

/** Whether the element with this id (for a picture its image) lies in the viewport. */
const imBild = (page: Page, ziel: string) =>
  page.evaluate((ziel) => {
    const el = document.getElementById(ziel);
    const kasten = (el?.localName === 'picture' ? el.querySelector('img') : el)?.getBoundingClientRect();
    return kasten !== undefined && kasten.height > 0 && kasten.top >= -1 && kasten.top < innerHeight;
  }, ziel);

for (const sprache of ['de', 'en'] as const) {
  const f = FASSUNGEN[sprache];
  test(
    `${f.pfad}: the safety check first, troubleshooting, stages and graphic where they belong; every jump target exists once and comes into view; the four cases by keyboard`,
    EIN_PROJEKT[sprache],
    async ({ page }) => {
      // without smooth scrolling (global.css scrolls smoothly only without a preference): each jump lands at once, so
      // the test waits for no animation; where the target lies is the same
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(f.pfad);
      await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${sprache}`));

      await test.step('where everything lies', async () => {
        const a = await aufbau(page, f);
        expect(a.ersteH2, 'the first three H2: „Kurz gesagt“, the safety check, the introduction').toEqual(f.ersteH2);
        expect(a.zuerst, 'the first point of „Kurz gesagt“').toEqual({ text: true, links: [`#${f.ersteH2[1]}`] });
        // since 28 December 2026: the second point without a link, the third to the H2 of stage 2 and that of stage 3
        expect(a.kurzPunkte, 'the links of the three points of „Kurz gesagt“').toEqual([
          [`#${f.ersteH2[1]}`],
          [],
          [`#${f.etappen[1][0]}`, `#${f.etappen[2][0]}`],
        ]);
        expect(a.foto, 'the photo with its caption').toEqual({
          nachKurz: true,
          vorSicherheit: true,
          imText: false,
          links: [`#${f.vorbereitung}`],
        });
        expect(a.punkte, 'the four points of the safety check, visible').toEqual({
          liste: 'ul',
          fett: f.punkte,
          zu: false,
          sichtbar: true,
        });
        expect(a.sicherheitVor, 'the safety check before stage 1 and the troubleshooting').toEqual({
          etappe1: true,
          fehlersuche: true,
        });
        expect(a.fehlersuche, 'the troubleshooting right after the introduction').toEqual({
          unter: f.ersteH2[2],
          vorEtappe1: true,
          faelle: 4,
        });
        expect(
          a.etappen.map((e) => [e.h2, e.zeile, e.nurFett && e.fettGanz]),
          'the stage line, in bold, first under its H2',
        ).toEqual(f.etappen.map(([h, zeile]) => [h, zeile, true]));
        expect(a.etappenReihe, 'the stages in the order 1, 2, 3').toBe(true);
        expect(a.vorbereitung, 'the preparation graphic right behind the line of stage 3').toEqual({
          tag: 'picture',
          direktNachEtappe3: true,
        });
        expect(a.sicherheitLinks, 'where the safety check is linked from').toEqual([
          'kurz',
          'fehlersuche',
          'sicherheit',
          'checkliste',
        ]);
        expect(a.direkt, 'direct links in the article header').toEqual(f.direkt);
      });

      await test.step('every jump target exists once, as written out, and comes into view from the keyboard', async () => {
        const links = page.locator('main a[href^="#"]');
        const ziele = await links.evaluateAll((as) =>
          as.map((a) => {
            const ziel = decodeURIComponent((a.getAttribute('href') ?? '').slice(1));
            const treffer = [...document.querySelectorAll('[id]')].filter((el) => el.id === ziel);
            const el = treffer[0];
            const ueberschrift = el?.localName === 'section' ? el.querySelector('h2') : el;
            return {
              ziel,
              anzahl: treffer.length,
              tag: el?.localName ?? null,
              ueberschrift: el?.localName === 'picture' ? undefined : (ueberschrift?.textContent ?? '').trim(),
            };
          }),
        );
        expect(new Set(ziele.map((z) => z.ziel)), 'the targets linked on the page').toEqual(
          new Set(Object.keys(f.ziele)),
        );
        for (const z of ziele) {
          expect(z.anzahl, `#${z.ziel}: elements with this id`).toBe(1);
          expect({ tag: z.tag, ueberschrift: z.ueberschrift }, `#${z.ziel}`).toEqual(f.ziele[z.ziel]);
        }
        // each link from the keyboard; the direct link to the troubleshooting last, the cases follow from there
        const reihe = [...ziele.keys()].sort(
          (i, j) => Number(ziele[i].ziel === f.fehlersuche) - Number(ziele[j].ziel === f.fehlersuche),
        );
        expect(
          await links.nth(reihe.at(-1)!).evaluate((a) => a.closest('.praxis-links') !== null),
          'the troubleshooting is linked from the direct links',
        ).toBe(true);
        for (const i of reihe) {
          const link = links.nth(i);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
          // as from the keyboard: the focus brings the link into view, then Enter
          await link.focus();
          await expect.poll(() => ruhig(page), `link to #${ziele[i].ziel}: scrolled into view`).toBe(true);
          await expect(link).toBeInViewport();
          await page.keyboard.press('Enter');
          await expect
            .poll(() => page.evaluate(() => decodeURIComponent(location.hash)), `#${ziele[i].ziel}: address`)
            .toBe(`#${ziele[i].ziel}`);
          await expect.poll(() => imBild(page, ziele[i].ziel), `#${ziele[i].ziel} in the viewport`).toBe(true);
        }
        // the last jump was the direct link to the troubleshooting: the next Tab stays in that section
        await page.keyboard.press('Tab');
        expect(
          await page.evaluate((id) => document.activeElement?.closest(`#${id}`) !== null, f.fehlersuche),
          'focus after the jump to the troubleshooting',
        ).toBe(true);
      });

      await test.step('the four cases open and close by keyboard', async () => {
        const faelle = page.locator(`#${f.fehlersuche} details`);
        await expect(faelle).toHaveCount(4);
        for (const [i, [fall, frage]] of f.faelle.entries()) {
          const detail = faelle.nth(i);
          const summary = detail.locator('summary');
          // Tab from where the focus is (the link in the lead, then the summary before) to this case
          await page.keyboard.press('Tab');
          await expect(summary, `case ${i + 1}: focused`).toBeFocused();
          expect((await summary.innerText()).replace(/\s+/g, ' ').trim(), `case ${i + 1}: text`).toContain(fall);
          const umriss = await summary.evaluate((s) => {
            const c = getComputedStyle(s);
            return { stil: c.outlineStyle, breite: parseFloat(c.outlineWidth) };
          });
          expect(umriss.stil, `case ${i + 1}: focus outline`).not.toBe('none');
          expect(umriss.breite, `case ${i + 1}: focus outline`).toBeGreaterThan(0);
          const auf = i % 2 === 0 ? 'Enter' : 'Space';
          const zu = i % 2 === 0 ? 'Space' : 'Enter';
          await expect(detail, `case ${i + 1}: closed at first`).not.toHaveAttribute('open');
          await page.keyboard.press(auf);
          await expect(detail, `case ${i + 1}: open with ${auf}`).toHaveAttribute('open', '');
          await expect(detail.locator('h3'), `case ${i + 1}: its question`).toHaveText(frage);
          await expect(detail.locator('h3')).toBeVisible();
          const bild = detail.locator('img');
          await expect(bild).toBeVisible();
          await expect
            .poll(() => bild.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
              message: `case ${i + 1}: image loaded`,
            })
            .toBe(true);
          await page.keyboard.press(zu);
          await expect(detail, `case ${i + 1}: closed with ${zu}`).not.toHaveAttribute('open');
          await expect(detail.locator('h3')).toBeHidden();
          await expect(summary, `case ${i + 1}: focus stays`).toBeFocused();
        }
      });
    },
  );
}
