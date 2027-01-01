// The article on using a ferro rod in the browser, German (/blog/feuerstahl-benutzen/) and English
// (/en/blog/how-to-use-a-ferro-rod/), after the operator's orders of 28 and 29 December 2026 (.claude/rules/artikel.md):
// - Where everything lies: „Kurz gesagt“ / "In short" is the first H2, its first point leads to the safety check, its
//   second (since 1 January 2027, operator) to the H3 on the angle of the striker („Welcher Winkel passt zu deinem
//   Striker?“ / "Which angle suits your striker?"; before that it had no link), its third leads to the H2 of stage 2
//   and that of stage 3 (since 28 December 2026); the
//   labelled photo with its caption (link to the preparation graphic) stands between that section and the second H2;
//   the caption as rendered (since 29 December 2026 two paragraphs): in the visible text a space after the bold lead
//   „Ein Teil, viele Namen:“ / "One part, many names:", every line centred under the photo, also on the desktop (the
//   English page at 1280 px). The second H2 is the introduction („Der erste Versuch: Es passiert nichts“); directly
//   after it the troubleshooting („Wo hakt es?“ / "Where is it going wrong?", section#fehlersuche / #troubleshooting)
//   with its four cases; the three stage
//   lines, each the first line under its H2 and in the order 1, 2, 3; the preparation graphic (picture#vorbereitung /
//   #preparation) directly behind the line of stage 3. Since 29 December 2026 the safety check is no section of its own
//   at the top any more (no element has its old id): it is the bold first line „Sicherheitscheck vor dem ersten Funken“
//   / "Safety check before the first spark" (once in the text, as no heading) of the section „Worauf musst du bei der
//   Sicherheit achten?“ / "What do you need to watch out for regarding safety?", directly followed by its four visible
//   points (permission, fire risk, extinguishing materials, children); that section comes after the troubleshooting
//   and the stages, and the next H2 is „Feuer vollständig löschen“ / "Putting the fire out completely". Every link to
//   the safety check leads to the H2 of that section, from exactly three places: „Kurz gesagt“, the troubleshooting and
//   the checklist (none from inside the section). The wording of its points and of the steps on putting the fire out:
//   tests/unit/loeschmittel.test.ts.
// - Jump targets: every in-page link of the page (main) leads to exactly one element, the one written out here for its
//   address (no other in-page link); activated from the keyboard (Enter), each brings its target into the viewport and
//   sets the address; the jump to the section on safety brings the whole safety check, its line and its four points,
//   into view. After the direct link to the troubleshooting, the next Tab stays in that section.
// - The four troubleshooting cases by keyboard: Tab reaches each summary in turn, with a visible focus outline; Enter
//   or Space opens it (its question and its image visible, the image loaded) and closes it again.
// - Putting the fire out (operator, 30 December 2026), in the delivered HTML and Markdown version (requests): the German
//   page names neither the campaign (Smokey Bear) nor the USA anywhere but in the address of its source, which stays in
//   its list of sources; the English page keeps both, on purpose, its source with the address too. The wording in the
//   sources: tests/unit/loeschmittel.test.ts.
// Each language in one project only (projekte.ts), one page load each; what the delivered HTML holds (images, Markdown
// version): bilder.spec.ts; the sentences of orientation on the target group pages: tests/unit/zielgruppen-reihenfolge.
import { expect, test, type Page } from '@playwright/test';
import type { Sprache } from './hilfen';
import { entitaeten } from './ich-form';
import { EIN_PROJEKT } from './projekte';

/** A jump target: the element its id is on, and for a heading or section the text of its heading. */
type Ziel = { tag: 'h2' | 'h3' | 'section' | 'picture'; ueberschrift?: string };

interface Fassung {
  pfad: string;
  /** The ids of the first two H2 of the text, in order: „Kurz gesagt“ and the introduction. */
  ersteH2: [string, string];
  /** The first point of „Kurz gesagt“ begins with this and links the safety check. */
  zuerst: string;
  /**
   * The section on safety: the id of its H2 (every link to the safety check leads there), the bold line of the safety
   * check right below it, the four points of the check (each the bold start of its list item) and the id of the next H2.
   */
  sicherheit: { h2: string; zeile: string; punkte: string[]; danach: string };
  /** The id of the safety check as a section of its own until 29 December 2026: no element has it any more. */
  alterAnker: string;
  /** The id of the H2 of the checklist. */
  checkliste: string;
  /** The H2 of each stage (id) and the stage line under it, in order. */
  etappen: [string, string][];
  fehlersuche: string;
  vorbereitung: string;
  /** The id of the H3 on the angle of the striker, the target of the second point of „Kurz gesagt“ (1 January 2027). */
  winkel: string;
  /** The two buttons in the article header (Sprungknoepfe.astro since 30 December 2026): text and target. */
  direkt: [string, string][];
  /** The four cases: the text of each summary and the question of its content. */
  faelle: [string, string][];
  /** Every in-page link of the page goes to one of these, and each of these is linked. */
  ziele: Record<string, Ziel>;
}

const FASSUNGEN: Record<Sprache, Fassung> = {
  de: {
    pfad: 'blog/feuerstahl-benutzen/',
    ersteH2: ['kurz-gesagt', 'der-erste-versuch-es-passiert-nichts'],
    zuerst: 'Zuerst:',
    sicherheit: {
      h2: 'worauf-musst-du-bei-der-sicherheit-achten',
      zeile: 'Sicherheitscheck vor dem ersten Funken',
      punkte: ['Erlaubnis:', 'Brandgefahr:', 'Löschmittel:', 'Kinder:'],
      danach: 'feuer-vollständig-löschen',
    },
    alterAnker: 'sicherheitscheck-vor-dem-ersten-funken',
    checkliste: 'checkliste-die-wichtigsten-grundlagen-für-erfolgreiche-zündversuche',
    etappen: [
      ['was-ist-grundsätzlich-beim-benutzen-eines-feuerstahls-zu-beachten', 'Etappe 1: Funken erzeugen'],
      ['funken-kontrolliert-platzieren', 'Etappe 2: Zunder treffen'],
      ['den-zunder-vorbereiten', 'Etappe 3: Zunder entzünden'],
    ],
    fehlersuche: 'fehlersuche',
    vorbereitung: 'vorbereitung',
    winkel: 'welcher-winkel-passt-zu-deinem-striker',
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
      'worauf-musst-du-bei-der-sicherheit-achten': {
        tag: 'h2',
        ueberschrift: 'Worauf musst du bei der Sicherheit achten?',
      },
      'funken-kontrolliert-platzieren': { tag: 'h2', ueberschrift: 'Funken kontrolliert platzieren' },
      'den-zunder-vorbereiten': { tag: 'h2', ueberschrift: 'Den Zunder vorbereiten' },
      vorbereitung: { tag: 'picture' },
      'welcher-winkel-passt-zu-deinem-striker': { tag: 'h3', ueberschrift: 'Welcher Winkel passt zu deinem Striker?' },
    },
  },
  en: {
    pfad: 'en/blog/how-to-use-a-ferro-rod/',
    ersteH2: ['in-short', 'the-first-attempt-nothing-happens'],
    zuerst: 'First:',
    sicherheit: {
      h2: 'what-do-you-need-to-watch-out-for-regarding-safety',
      zeile: 'Safety check before the first spark',
      punkte: ['Permission:', 'Fire risk:', 'Extinguishing materials:', 'Children:'],
      danach: 'putting-the-fire-out-completely',
    },
    alterAnker: 'safety-check-before-the-first-spark',
    checkliste: 'checklist-the-key-basics-for-successful-ignition-attempts',
    etappen: [
      ['what-do-you-generally-need-to-bear-in-mind-when-using-a-ferro-rod', 'Stage 1: making sparks'],
      ['placing-sparks-with-control', 'Stage 2: hitting the tinder'],
      ['preparing-the-tinder', 'Stage 3: lighting the tinder'],
    ],
    fehlersuche: 'troubleshooting',
    vorbereitung: 'preparation',
    winkel: 'which-angle-suits-your-striker',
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
      'what-do-you-need-to-watch-out-for-regarding-safety': {
        tag: 'h2',
        ueberschrift: 'What do you need to watch out for regarding safety?',
      },
      'placing-sparks-with-control': { tag: 'h2', ueberschrift: 'Placing sparks with control' },
      'preparing-the-tinder': { tag: 'h2', ueberschrift: 'Preparing the tinder' },
      preparation: { tag: 'picture' },
      'which-angle-suits-your-striker': { tag: 'h3', ueberschrift: 'Which angle suits your striker?' },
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
    const sicherheit = id(f.sicherheit.h2)!;
    const einleitung = id(f.ersteH2[1])!;
    const fehlersuche = id(f.fehlersuche);
    const foto = main.querySelector('figure.fs-praxis-foto');
    const fotoBild = foto?.querySelector('img')?.getBoundingClientRect();
    const fotoUnterschrift = foto?.querySelector('figcaption');
    /** The lines of an element as rendered: left and right end of the boxes of its content in each line. */
    const zeilen = (el: Element) => {
      const bereich = document.createRange();
      bereich.selectNodeContents(el);
      const z: { mitte: number; links: number; rechts: number }[] = [];
      for (const k of bereich.getClientRects()) {
        if (k.width === 0) continue;
        const mitte = k.top + k.height / 2;
        const zeile = z.find((x) => Math.abs(x.mitte - mitte) < 4);
        if (zeile) {
          zeile.links = Math.min(zeile.links, k.left);
          zeile.rechts = Math.max(zeile.rechts, k.right);
        } else z.push({ mitte, links: k.left, rechts: k.right });
      }
      return z;
    };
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
    const zeile = sicherheit.nextElementSibling;
    const liste = zeile?.nextElementSibling;
    const kurzListe = id(f.ersteH2[0])?.nextElementSibling;
    const ersterPunkt = kurzListe?.querySelector(':scope > li');
    const checkliste = id(f.checkliste);
    return {
      ersteH2: h2.slice(0, 2).map((h) => h.id),
      zuerst: {
        text: text(ersterPunkt).startsWith(f.zuerst),
        links: [...(ersterPunkt?.querySelectorAll('a') ?? [])].map((a) => a.getAttribute('href')),
      },
      // the in-page links of every point of „Kurz gesagt“, in order
      kurzPunkte: [...(kurzListe?.querySelectorAll(':scope > li') ?? [])].map((li) =>
        [...li.querySelectorAll('a')].map((a) => decodeURIComponent(a.getAttribute('href') ?? '')),
      ),
      // the photo between „Kurz gesagt“ and the introduction, outside the text, its caption linking the graphic
      foto: foto
        ? {
            nachKurz: vor(id(f.ersteH2[0])!, foto),
            vorEinleitung: vor(foto, einleitung),
            imText: foto.closest('.prose') !== null,
            links: [...foto.querySelectorAll('figcaption a')].map((a) => a.getAttribute('href')),
          }
        : null,
      // the caption as rendered (its wording: bilder.spec.ts): in the visible text of its first paragraph a space right
      // after the bold lead; every line of both paragraphs centred under the photo (to 1 px), the caption below it
      unterschrift:
        fotoBild && fotoUnterschrift
          ? (() => {
              const absaetze = [...fotoUnterschrift.querySelectorAll(':scope > p')] as HTMLElement[];
              const fett = absaetze[0]?.querySelector(':scope > strong') as HTMLElement | null;
              const sichtbar = absaetze[0]?.innerText ?? '';
              const fotoMitte = (fotoBild.left + fotoBild.right) / 2;
              const versatz = absaetze.flatMap((p) => zeilen(p).map((z) => (z.links + z.rechts) / 2 - fotoMitte));
              return {
                absaetze: absaetze.length,
                fettVorn: fett !== null && sichtbar.startsWith(fett.innerText),
                nachFett: fett ? sichtbar.charAt(fett.innerText.length) : null,
                zeilen: versatz.length,
                mittig: versatz.every((v) => Math.abs(v) <= 1),
                versatz: versatz.map((v) => Math.round(v * 10) / 10),
                unterDemFoto: fotoUnterschrift.getBoundingClientRect().top >= fotoBild.bottom - 0.5,
              };
            })()
          : null,
      // the bold line of the safety check, the first element under the H2 of the section on safety; the text of the
      // line once in the main content and in no heading; no element with the old id of the safety check
      zeile: {
        text: text(zeile),
        nurFett:
          zeile?.localName === 'p' &&
          zeile.children.length === 1 &&
          zeile.firstElementChild?.localName === 'strong' &&
          text(zeile.firstElementChild) === text(zeile),
        mal: text(main).split(f.sicherheit.zeile).length - 1,
        alsUeberschrift: [...main.querySelectorAll('h1, h2, h3, h4, h5, h6, summary')].filter((h) =>
          text(h).includes(f.sicherheit.zeile),
        ).length,
        alterAnker: id(f.alterAnker) !== null,
      },
      // where the section on safety stands: after the troubleshooting and the stages, and the H2 right after it
      sicherheitLage: {
        nachFehlersuche: fehlersuche ? vor(fehlersuche, sicherheit) : false,
        nachEtappe3: vor(id(f.etappen[2][0])!, sicherheit),
        danach: h2[h2.indexOf(sicherheit) + 1]?.id ?? null,
      },
      punkte: {
        liste: liste?.localName ?? null,
        fett: [...(liste?.querySelectorAll(':scope > li') ?? [])].map((li) =>
          text(li.querySelector(':scope > strong')),
        ),
        zu: liste?.closest('details:not([open])') !== null,
        sichtbar: liste?.checkVisibility() ?? false,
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
      // every link to the safety check: in „Kurz gesagt“, in the troubleshooting, in the first paragraph under the
      // checklist; any other (also one inside the section on safety) as where it stands
      sicherheitLinks: [...main.querySelectorAll(`a[href="#${f.sicherheit.h2}"]`)].map((a) =>
        a.closest(`#${f.fehlersuche}`)
          ? 'fehlersuche'
          : a.closest('li') && a.closest('ul') === kurzListe
            ? 'kurz'
            : a.closest('p') && a.closest('p') === checkliste?.nextElementSibling
              ? 'checkliste'
              : `anderswo (unter ${unter(a)})`,
      ),
      direkt: [...main.querySelectorAll('.artikel-kopf .sprungknoepfe a')].map((a) => [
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
    `${f.pfad}: „Kurz gesagt“ first links the safety check, which stands in the section on safety; troubleshooting, stages and graphic where they belong; every jump target exists once and comes into view; the four cases by keyboard`,
    EIN_PROJEKT[sprache],
    async ({ page }) => {
      // without smooth scrolling (global.css scrolls smoothly only without a preference): each jump lands at once, so
      // the test waits for no animation; where the target lies is the same
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(f.pfad);
      await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${sprache}`));

      await test.step('where everything lies', async () => {
        const a = await aufbau(page, f);
        expect(a.ersteH2, 'the first two H2: „Kurz gesagt“, the introduction').toEqual(f.ersteH2);
        expect(a.zuerst, 'the first point of „Kurz gesagt“').toEqual({ text: true, links: [`#${f.sicherheit.h2}`] });
        // since 1 January 2027 the second point to the H3 on the angle (before that without a link); since 28 December
        // 2026 the third to the H2 of stage 2 and that of stage 3
        expect(a.kurzPunkte, 'the links of the three points of „Kurz gesagt“').toEqual([
          [`#${f.sicherheit.h2}`],
          [`#${f.winkel}`],
          [`#${f.etappen[1][0]}`, `#${f.etappen[2][0]}`],
        ]);
        expect(a.foto, 'the photo with its caption').toEqual({
          nachKurz: true,
          vorEinleitung: true,
          imText: false,
          links: [`#${f.vorbereitung}`],
        });
        // since 29 December 2026 two paragraphs, the first with a bold lead (wording: bilder.spec.ts); German at 360 px,
        // English at 1280 px (desktop), where the photo is wider than a paragraph of text may be
        const { versatz, zeilen, ...unterschrift } = a.unterschrift ?? { versatz: [], zeilen: 0 };
        expect(
          { ...unterschrift, zeilen: zeilen >= 2 },
          `the caption as rendered; its lines off the middle of the photo by ${versatz.join(', ')} px`,
        ).toEqual({
          absaetze: 2,
          fettVorn: true,
          nachFett: ' ',
          zeilen: true,
          mittig: true,
          unterDemFoto: true,
        });
        // since 29 December 2026: the safety check is the bold first line of the section on safety, no section of its own
        expect(a.zeile, 'the line of the safety check, first under the H2 of the section on safety').toEqual({
          text: f.sicherheit.zeile,
          nurFett: true,
          mal: 1,
          alsUeberschrift: 0,
          alterAnker: false,
        });
        expect(a.punkte, 'the four points of the safety check, right after its line, visible').toEqual({
          liste: 'ul',
          fett: f.sicherheit.punkte,
          zu: false,
          sichtbar: true,
        });
        expect(
          a.sicherheitLage,
          'the section on safety after the troubleshooting and the stages, before „löschen“',
        ).toEqual({ nachFehlersuche: true, nachEtappe3: true, danach: f.sicherheit.danach });
        expect(a.fehlersuche, 'the troubleshooting right after the introduction').toEqual({
          unter: f.ersteH2[1],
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
          'checkliste',
        ]);
        expect(a.direkt, 'the buttons in the article header').toEqual(f.direkt);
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
          await links.nth(reihe.at(-1)!).evaluate((a) => a.closest('.sprungknoepfe') !== null),
          'the troubleshooting is linked from the buttons under the title',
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
          // the section on safety: its line and the four points of the safety check below the heading, all in view
          if (ziele[i].ziel === f.sicherheit.h2) {
            const check = page.locator(`[id="${f.sicherheit.h2}"] + p`);
            await expect(check, 'the line of the safety check after the jump').toBeInViewport({ ratio: 1 });
            await expect(
              page.locator(`[id="${f.sicherheit.h2}"] + p + ul > li`).last(),
              'the last point of the safety check after the jump',
            ).toBeInViewport({ ratio: 1 });
          }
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

test(
  'putting the fire out: the German page and its Markdown version without Smokey Bear and the USA but in the address; the English ones keep both',
  EIN_PROJEKT.de,
  async ({ request }) => {
    const ADRESSE = 'https://smokeybear.com/campfire-safety';
    /** The name of the campaign and the country as whole words, also „Vereinigte Staaten“ and „amerikanisch“. */
    const NAME_LAND = /(?<![\p{L}\d])(?:Smokey|USA|US|Vereinigten?\s+Staaten|amerikanisch\w*)(?![\p{L}\d])/giu;
    const holen = async (pfad: string) => {
      const antwort = await request.get(pfad);
      expect(antwort.status(), pfad).toBe(200);
      return antwort.text();
    };
    /** What a reader or a machine reads, the address of the source taken out: tags, attributes and JSON-LD as text. */
    const ohneAdresse = (text: string) => entitaeten(text).split(ADRESSE).join(' ');
    for (const [sprache, html, md] of [
      ['de', FASSUNGEN.de.pfad, 'blog/feuerstahl-benutzen.md'],
      ['en', FASSUNGEN.en.pfad, 'en/blog/how-to-use-a-ferro-rod.md'],
    ] as const) {
      const seite = await holen(html);
      const markdown = await holen(md);
      // the source with its address in both
      expect(seite.includes(`href="${ADRESSE}"`), `${html}: the link to the source`).toBe(true);
      expect(markdown.includes(`](${ADRESSE})`), `${md}: the link to the source`).toBe(true);
      const funde = [...ohneAdresse(seite).matchAll(NAME_LAND), ...ohneAdresse(markdown).matchAll(NAME_LAND)].map(
        (m) => m[0],
      );
      if (sprache === 'de') expect(funde, `${html} and ${md}: name or country`).toEqual([]);
      else {
        expect(funde, `${html} and ${md}: the name kept`).toContain('Smokey');
        expect(funde, `${html} and ${md}: the country kept`).toContain('USA');
      }
    }
  },
);
