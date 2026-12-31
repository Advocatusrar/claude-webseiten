// The stacked tables of a page (STAPEL in schriftgroesse.ts: the tables marked for small screens, those of the
// calculators and those Markdown gets in Ueberschriften.astro) as laid out, and the checks on them, shared by the
// calculator checks (rechner-schriftgroesse.spec.ts) and the checks of every page with stacked tables
// (tabellen-schriftgroesse.spec.ts). Where they are stacked, none of them scrolls sideways, no character of a caption
// lies outside its box or the viewport, and a caption word is broken without a hyphen only where it is wider than a
// whole line of the caption (overflow-wrap: anywhere in global.css is a last resort), at the default font size not at
// all. And forcing a wider page font (BREITE_SCHRIFT) on them, checked to be the font drawn. Tables in a collapsible
// block (details, closed as delivered: those of the calculators) are laid out only once it is open (allesAufklappen).
import { expect, type Page } from '@playwright/test';
import { schriftenDesTexts } from './hero-funken';
import { BREITE_SCHRIFT, NORMALE_WURZEL, seitenschrift, STAPEL } from './schriftgroesse';
import { umbrueche, type Bruch } from './umbruch';

/**
 * Opens every closed collapsible block of the page (details; on the calculators pages formula, parameters and the age
 * table, closed as delivered) as a click on its summary would, so that what is inside is laid out and can be measured.
 * On a page without such blocks nothing changes.
 */
export async function allesAufklappen(page: Page): Promise<void> {
  await page.evaluate(() => {
    for (const d of document.querySelectorAll<HTMLDetailsElement>('details:not([open])')) d.open = true;
  });
  await expect(page.locator('details:not([open])'), 'closed collapsible blocks').toHaveCount(0);
}

/** The captions of the stacked table areas. */
const TITEL = `${STAPEL} caption .caption-text`;

/** A hyphen in the text, after which a line may break anyway (hyphen-minus, hyphen). */
const BINDESTRICH = /[-‐]/;

/**
 * The piece of a word a break falls in: the word cut at its hyphens (a hyphen stays with the piece before it), since
 * after a hyphen a line may break anyway. "Lebensdauer-Rechners," broken after "Lebensdau" gives "Lebensdauer-".
 */
function stueckAm(b: Bruch): string {
  let anfang = b.vorn.length;
  while (anfang > 0 && !BINDESTRICH.test(b.wort[anfang - 1])) anfang--;
  let ende = b.vorn.length;
  while (ende < b.wort.length && !BINDESTRICH.test(b.wort[ende])) ende++;
  return b.wort.slice(anfang, ende + 1);
}

/**
 * Every stacked table area of the page (STAPEL: those of the calculators and those of the text) as laid out: its name
 * (caption or aria-label), how many body cells it has, whether it has a caption, whether it is stacked (caption and
 * every body cell are blocks, as on small screens; a body cell without content is not shown there at all since M36 of
 * package 2, 31 December 2026, so it counts as stacked when it is not shown) and how far it scrolls sideways. For the caption of each its text,
 * the room of a line (the content box of the caption: what the caption text gets when nothing makes it narrower), its
 * breaks inside words and its characters outside its box or the viewport (umbruch.ts), and for every break without a
 * hyphen the piece of the word it falls in (stueckAm) with its width on one line in the font of the caption. With the
 * root font size, the width of the viewport, how far the page scrolls sideways and whether the media query of the
 * small screens holds, as a control.
 */
export async function tabellenLage(page: Page) {
  const gemessen = await page.evaluate((stapel) => {
    const kurz = (text: string | null | undefined) => (text ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
    return {
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
      viewport: innerWidth,
      seite: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      schmal: matchMedia('(max-width: 40rem)').matches,
      tabellen: [...document.querySelectorAll<HTMLElement>(stapel)].map((bereich) => {
        const caption = bereich.querySelector('caption');
        const zellen = [...bereich.querySelectorAll('tbody th, tbody td')];
        const leer = (z: Element) => (z.textContent ?? '').trim() === '' && z.children.length === 0;
        return {
          name: kurz(caption?.textContent ?? bereich.getAttribute('aria-label')),
          zellen: zellen.length,
          caption: caption !== null,
          gestapelt:
            zellen.every(
              (z) => getComputedStyle(z).display === 'block' || (leer(z) && getComputedStyle(z).display === 'none'),
            ) &&
            (!caption || getComputedStyle(caption).display === 'block'),
          ueberstand: bereich.scrollWidth - bereich.clientWidth,
        };
      }),
    };
  }, STAPEL);
  const titel = page.locator(TITEL);
  const umbruch = await titel.evaluateAll(umbrueche);
  const zeile = await titel.evaluateAll((alle) =>
    alle.map((el) => {
      const caption = el.closest('caption')!;
      const s = getComputedStyle(caption);
      return caption.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    }),
  );
  const stuecke = umbruch.flatMap((u, i) =>
    u.brueche.filter((b) => !b.bindestrich).map((b) => ({ i, wort: b.wort, vorn: b.vorn, stueck: stueckAm(b) })),
  );
  // Each piece set on one line in a hidden probe inside its caption text, so it has the font of the caption.
  const breiten =
    stuecke.length === 0
      ? []
      : await titel.evaluateAll(
          (alle, liste) =>
            liste.map(({ i, stueck }) => {
              const probe = document.createElement('span');
              probe.textContent = stueck;
              probe.style.cssText = 'position: absolute; white-space: nowrap; visibility: hidden';
              alle[i].append(probe);
              const breite = probe.getBoundingClientRect().width;
              probe.remove();
              return breite;
            }),
          stuecke,
        );
  return {
    ...gemessen,
    titel: umbruch.map((u, i) => ({
      text: u.text,
      zeile: zeile[i],
      raus: u.raus,
      ohneBindestrich: stuecke.flatMap((s, j) => (s.i === i ? [{ ...s, breite: breiten[j] }] : [])),
    })),
  };
}

/**
 * The checks of the stacked table areas at one moment: there are some, each has body cells, and each is stacked exactly
 * when the media query of the small screens holds (control). If they are stacked: every caption is measured, and with
 * mitTitel (the calculators pages, whose calculator tables have one) there is at least one (control); none of them
 * scrolls sideways; a caption word is broken without a hyphen only where the piece it falls in is wider than a whole
 * line of the caption (overflow-wrap: anywhere in global.css is a last resort), and at the default font size not at
 * all; no character of a caption lies outside its box or the viewport. wann names the state in messages. A table from
 * Markdown has a caption only where the text gives it one (site/CLAUDE.md), so other pages pass mitTitel false.
 */
export function pruefeTabellen(
  t: Awaited<ReturnType<typeof tabellenLage>>,
  wann: string,
  { mitTitel = true } = {},
): void {
  const bei = ` ${wann}`;
  expect(t.tabellen.length, `stacked table areas${bei}`).toBeGreaterThan(0);
  expect(
    t.tabellen.filter((x) => x.zellen === 0 || x.gestapelt !== t.schmal).map((x) => x.name),
    `table areas without cells or not ${t.schmal ? 'stacked' : 'side by side'} as the media query says${bei}`,
  ).toEqual([]);
  if (!t.schmal) return;
  expect(t.titel.length, `captions of stacked tables measured${bei}`).toBe(t.tabellen.filter((x) => x.caption).length);
  if (mitTitel) expect(t.titel.length, `captions of stacked tables${bei}`).toBeGreaterThan(0);
  expect
    .soft(
      t.tabellen.filter((x) => x.ueberstand > 0).map((x) => `"${x.name}" by ${x.ueberstand} px`),
      `stacked tables scrolling sideways${bei}`,
    )
    .toEqual([]);
  const f = (n: number) => n.toFixed(1);
  expect
    .soft(
      t.titel.flatMap((c) =>
        c.ohneBindestrich
          .filter((b) => b.breite <= c.zeile + 0.5)
          .map((b) => `"${b.wort}" after "${b.vorn}": "${b.stueck}" is ${f(b.breite)} px, a line ${f(c.zeile)} px`),
      ),
      `caption words broken without a hyphen although they fit on a line${bei}`,
    )
    .toEqual([]);
  if (t.wurzel === NORMALE_WURZEL) {
    expect
      .soft(
        t.titel.flatMap((c) => c.ohneBindestrich.map((b) => `"${b.wort}" after "${b.vorn}" in "${c.text}"`)),
        `caption words broken without a hyphen at the default font size${bei}`,
      )
      .toEqual([]);
  }
  expect
    .soft(
      t.titel.flatMap((c) => c.raus.map((r) => `"${c.text.slice(0, 40)}": ${r}`)),
      `characters of a caption outside its box or the viewport${bei}`,
    )
    .toEqual([]);
}

/**
 * Texts of the stacked tables in the page font, whose font is checked: body cells and captions with what is inside
 * them, except the number cells (.zahl), which are set in the monospace font (--font-mono in global.css). Every
 * stacked table has body cells; captions only where the page gives them (see pruefeTabellen).
 */
const ZELLENTEXTE = `${STAPEL} tbody :is(th, td):not(.zahl), ${STAPEL} tbody :is(th, td):not(.zahl) *`;
const CAPTIONTEXTE = `${STAPEL} caption, ${STAPEL} caption *`;

/**
 * Forces BREITE_SCHRIFT as the page font and returns whether it is installed: a hidden probe set in it alone is drawn
 * with it (the DevTools protocol). If so, every text of the body cells and captions (ZELLENTEXTE, CAPTIONTEXTE), or
 * of the selectors of texte where given (a check of a few texts, faster than all of the tables), is drawn with it as
 * well; a text in another font means the forcing missed it, which is a fault, not a reason to skip.
 */
export async function breiteSchrift(page: Page, texte?: string[]): Promise<{ installiert: boolean; probe: string[] }> {
  await page.evaluate((schrift) => {
    const probe = document.createElement('span');
    probe.id = 'schriftprobe';
    probe.textContent = 'Lebensdauer (assumptions)';
    probe.style.cssText = `position: absolute; top: 0; left: 0; visibility: hidden; font-family: '${schrift}'`;
    document.body.append(probe);
  }, BREITE_SCHRIFT);
  await seitenschrift(page, BREITE_SCHRIFT);
  const inSchrift = (namen: string[]) => namen.filter((n) => n.startsWith(`${BREITE_SCHRIFT} (`));
  const probe = await schriftenDesTexts(page, ['#schriftprobe']);
  await page.locator('#schriftprobe').evaluate((el) => el.remove());
  const installiert = probe.length > 0 && inSchrift(probe).length === probe.length;
  if (installiert) {
    const mitCaption = texte === undefined && (await page.locator(CAPTIONTEXTE).count()) > 0;
    const tabellen = await schriftenDesTexts(page, texte ?? (mitCaption ? [CAPTIONTEXTE, ZELLENTEXTE] : [ZELLENTEXTE]));
    expect(tabellen.length, 'fonts of the tables').toBeGreaterThan(0);
    expect(
      tabellen.filter((n) => !inSchrift([n]).length),
      `fonts of the tables other than ${BREITE_SCHRIFT} with it forced as the page font`,
    ).toEqual([]);
  }
  return { installiert, probe };
}
