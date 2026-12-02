// The calculators on the comparison pages with larger type on narrow screens (WCAG 1.4.4 and 1.4.10). The page does
// not scroll sideways, and no part of a calculator (element box or line of text) reaches outside the viewport or the
// inner edge (padding) of its box, nothing in it is cut off by an ancestor that clips its overflow, and of its scroll
// areas only tables (.tabelle-scroll) may scroll sideways, inside the box; what is inside them is left out. One
// definition of all this for every spec, with clipping ancestors, positioned elements and what is visually hidden on
// purpose: ueberlauf.ts, the calculator boxes as its frames. In the age table the mark of the current row ("Deine
// Auswahl", "Your selection") stays inside its cell and is never broken inside a word (a break between its words is
// fine), a stacked table (small screens) does not scroll sideways, and on a wide screen (1280 px) the mark keeps to one
// line while the wide table may scroll. Reported bug: at 200 % and 320 px "Deine Auswahl" kept to one line, stuck out
// of its cell and made the stacked table scroll by 32 px, and on the English page "Your selection" broke over 3 lines
// at 150 % and over 6 at 200 % on a wide screen. Where the checks here load no page, the mark is checked alone
// (MARKIERUNG in schriftgroesse.ts, at the end of this file). Every slider stays usable: it is at least MIN_SCHIEBER
// wide, and its number field and unit stand side by side on one line (a unit alone on a line of its own is a fault).
// Checked on /vergleichstest/ with the default font size and with both ways to get larger type (schriftgroesse.ts), in
// three states: as loaded; with the longest results, a hint after invalid input at every number field (each marked
// aria-invalid) and the note for left-handers; and with the unit "g/cm³" (the longest unit in the calculator data) on
// every slider, also on those that have no unit. From 360 px on, the default font size keeps the look from before:
// slider, number field and unit in one row.
//
// The result tiles of the lifetime calculator (dl.kacheln, each div.kachel with label dt and value dd) stay readable:
// no value and no label is spread over lines inside a word, with or without a hyphen ("6./4/3/0", "Zün/dun/gen"); a
// break between two words ("über 100") is fine. Nothing of a tile reaches outside its inner edge, no tile outside
// the list. Reported bug: with larger type at 320 px every tile was about 46 px wide, and since nothing overflowed the
// checks above did not notice. While a slider moves the tiles do not jump: at the same width and font size they stand
// in the same rows as loaded, with the longest results and with the shortest ones, whose texts are the longest
// ("unter 1" weeks, "unter 0,1" years). From 360 px on the default font size keeps the look from before: an even 2 × 2
// grid.
//
// All of this for one type size and width on one page load, the states one after the other: as loaded (calculators,
// rows, tiles), the long unit (then the units as they were), the tiles with the longest and with the shortest results,
// and last the longest texts. Every state is the same as on a page of its own: each slider is moved to its end by
// keyboard, whatever its value was before. The page-wide checks of the state as loaded at the widths and type sizes
// of schriftgroesse-alle-seiten.spec.ts (sideways scrolling, outside the viewport, cut off) are left to that spec,
// which checks the same with the same function (ueberlauf.ts); the checks against the inner edge of the boxes stay.
//
// Twice the normal size (WCAG 1.4.4 asks for 200 %): both comparison pages, /vergleichstest/ and /en/comparison/, with
// both ways to double the type (VERDOPPELUNGEN in schriftgroesse.ts) at 320 and 360 px, with the same checks as above in
// the same three states plus one more: every number field holding the widest value its slider can take. Reported bug:
// with a root font size of 200 % or a browser font size of 32 px, number field and unit (span.regler-wert,
// span.einheit) stuck out of the calculator on /vergleichstest/ at 320 px, and the page scrolled sideways by 20 px.
// Number field and unit may give way to stay inside the row, but the number field stays usable: its content box (inside
// border and padding) is at least as wide as the widest value its slider can take (rechner.json, min to max in steps,
// written as the field writes it), measured in the field's own font. So no value a user can set is cut off. Checked in
// every state that the data can produce, not with the made-up unit "g/cm³" on every slider. All states of one case on
// one page load.
//
// The stacked tables of the comparison pages (every .tabelle-stapel, those of the calculators and those of the text), on
// every page load above and in every state: where they are stacked, none of them scrolls sideways, no character of a
// caption lies outside its box or the viewport, and a caption word is broken without a hyphen only where it is wider
// than a whole line of the caption (overflow-wrap: anywhere in global.css is a last resort), at the default font size
// not at all. The same at twice the normal size at 320 and 360 px with a wider page font forced (BREITE_SCHRIFT, DejaVu
// Sans), where the page does not scroll sideways either; skipped where that font is not installed. Reported bug: only in
// the CI, whose font is wider, the stacked age table on /en/comparison/ scrolled sideways by 25 px at 320 px and 200 %
// ("(assumptions)" in bold), and with DejaVu Sans forced also the table of the fixed parameters on /vergleichstest/ by
// 14 px ("Lebensdauer-"); the check of the mark saw only the age table and only in the font of the machine.
//
// The tests set their own viewport and measure layout only, so they run in one project (SCHMAL_GROSS in projekte.ts),
// and projekt-gleich.spec.ts checks these pages, widths, type sizes and the forced font for the same layout in both.
import { expect, test, type Page } from '@playwright/test';
import {
  berechneLebensdauer,
  lebensdauerAnzeige,
  lebensdauerParameter,
  lebensdauerStandard,
  type LebensdauerEingabe,
} from '../../src/lib/rechner';
import { schriftenDesTexts } from './hero-funken';
import { SCHMAL_GROSS } from './projekte';
import {
  breitesteWerte,
  DATEN,
  DEUTSCH,
  einheitenZurueck,
  feldPlatz,
  feldWerte,
  KUERZESTE_ERGEBNISSE,
  LAENGSTE_ERGEBNISSE,
  LAENGSTE_TEXTE,
  laengsteTexte,
  langeEinheit,
  LANGE_EINHEIT_UEBERALL,
  reglerAnsEnde,
  VERGLEICHSSEITEN,
  WIE_GELADEN,
  type FeldPlatz,
  type Tasten,
} from './rechner-zustaende';
import {
  BREITE_SCHRIFT,
  BREITEN_ALLE_SEITEN,
  HOEHE,
  laden,
  MARKIERUNG,
  NORMALE_WURZEL,
  RECHNER,
  SCHRIFTEN,
  seitenschrift,
  STAPEL,
  VERDOPPELUNGEN,
  type Vergroesserung,
} from './schriftgroesse';
import { seitenlage } from './ueberlauf';
import { reihen, umbrueche, type Bruch } from './umbruch';

/**
 * Smallest usable width of a slider in CSS px: two touch targets of 44 px, the size the site gives its controls (the
 * slider is 44 px high, the number field at least 44 px; WCAG 2.5.5). Then a finger on the thumb at the lowest value
 * and one at the highest value do not overlap, so the thumb visibly travels and both ends can be reached by pointer.
 * The thumb does not grow with the font size, so the value is in px, not rem.
 */
const MIN_SCHIEBER = 2 * 44;

type Rechteck = { left: number; right: number; top: number; bottom: number; width: number };

/**
 * The mark of the current row of the age table as rendered (a hidden one has no box): its text, its box and that of its
 * cell, the top edges of the boxes of its text and the number of lines they make, its breaks inside words and its
 * characters outside its box or the viewport (umbruch.ts), and whether its table is stacked (the cells are blocks, as
 * on small screens) and how far the table area scrolls sideways. With the root font size and the width of the
 * viewport, as a control.
 */
async function markierungLage(page: Page) {
  const sichtbar = page.locator('[data-rechner] [data-markierung]:visible');
  const gemessen = await sichtbar.evaluateAll((alle) => {
    const rechteck = (k: DOMRect) => ({ left: k.left, right: k.right, top: k.top, bottom: k.bottom, width: k.width });
    return {
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
      viewport: innerWidth,
      markierungen: alle.map((m) => {
        const zelle = m.closest('td, th');
        const tabelle = m.closest('.tabelle-scroll');
        const bereich = document.createRange();
        bereich.selectNodeContents(m);
        return {
          text: (m.textContent ?? '').trim().replace(/\s+/g, ' '),
          kasten: rechteck(m.getBoundingClientRect()),
          zelle: zelle ? rechteck(zelle.getBoundingClientRect()) : null,
          oben: [...bereich.getClientRects()].filter((k) => k.width > 0).map((k) => k.top),
          gestapelt: zelle ? getComputedStyle(zelle).display === 'block' : null,
          tabelleUeberstand: tabelle ? tabelle.scrollWidth - tabelle.clientWidth : null,
        };
      }),
    };
  });
  const umbruch = await sichtbar.evaluateAll(umbrueche);
  return {
    ...gemessen,
    markierungen: gemessen.markierungen.map((m, i) => ({
      ...m,
      zeilen: reihen(m.oben.map((oben) => ({ text: '', oben }))).length,
      umbruch: umbruch[i],
    })),
  };
}

/**
 * The checks of the mark of the current row: there is one, in a table area (control), it lies inside its cell, no word
 * of it is broken across lines (a break between its words is fine), none of its characters lies outside its box or the
 * viewport, a stacked table does not scroll sideways (reported with the bug: by 32 px; a wide table may), and with
 * eineZeile it keeps to one line. wann names the state in messages.
 */
function pruefeMarkierung(m: Awaited<ReturnType<typeof markierungLage>>, wann: string, eineZeile: boolean): void {
  const bei = ` ${wann}`;
  expect(
    m.markierungen.map((x) => x.text),
    `marks of the current row${bei}`,
  ).toHaveLength(1);
  for (const x of m.markierungen) {
    expect(x.oben.length, `boxes of the text of "${x.text}"${bei}`).toBeGreaterThan(0);
    expect(x.umbruch.text, `mark measured for breaks${bei}`).toBe(x.text);
    expect(x.tabelleUeberstand, `table area of "${x.text}"${bei}`).not.toBeNull();
  }
  expect
    .soft(
      m.markierungen
        .filter((x) => !x.zelle || x.kasten.left < x.zelle.left - 0.5 || x.kasten.right > x.zelle.right + 0.5)
        .map(
          (x) =>
            `"${x.text}" ${x.kasten.left.toFixed(1)} to ${x.kasten.right.toFixed(1)} px, cell ` +
            (x.zelle ? `${x.zelle.left.toFixed(1)} to ${x.zelle.right.toFixed(1)} px` : 'missing'),
        ),
      `mark of the current row outside its cell${bei}`,
    )
    .toEqual([]);
  expect
    .soft(
      m.markierungen.flatMap((x) =>
        x.umbruch.brueche.map(
          (b) => `"${x.text}": "${b.wort}" broken after "${b.vorn}" ${b.bindestrich ? 'with' : 'without'} a hyphen`,
        ),
      ),
      `mark of the current row broken inside a word${bei}`,
    )
    .toEqual([]);
  expect
    .soft(
      m.markierungen.flatMap((x) => x.umbruch.raus.map((r) => `"${x.text}": ${r}`)),
      `characters of the mark of the current row outside its box or the viewport${bei}`,
    )
    .toEqual([]);
  expect
    .soft(
      m.markierungen.filter((x) => x.gestapelt && x.tabelleUeberstand! > 0).map((x) => `by ${x.tabelleUeberstand} px`),
      `stacked table of the mark of the current row scrolling sideways${bei}`,
    )
    .toEqual([]);
  if (eineZeile) {
    expect
      .soft(
        m.markierungen.filter((x) => x.zeilen !== 1).map((x) => `"${x.text}" on ${x.zeilen} lines`),
        `mark of the current row not on one line${bei}`,
      )
      .toEqual([]);
  }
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
 * (caption or aria-label), how many body cells it has, whether it is stacked (caption and every body cell are blocks,
 * as on small screens) and how far it scrolls sideways. For the caption of each its text, the room of a line (the
 * content box of the caption: what the caption text gets when nothing makes it narrower), its breaks inside words and
 * its characters outside its box or the viewport (umbruch.ts), and for every break without a hyphen the piece of the
 * word it falls in (stueckAm) with its width on one line in the font of the caption. With the root font size, the width
 * of the viewport, how far the page scrolls sideways and whether the media query of the small screens holds, as a
 * control.
 */
async function tabellenLage(page: Page) {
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
        return {
          name: kurz(caption?.textContent ?? bereich.getAttribute('aria-label')),
          zellen: zellen.length,
          gestapelt:
            zellen.every((z) => getComputedStyle(z).display === 'block') &&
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
 * when the media query of the small screens holds (control). If they are stacked: none of them scrolls sideways; a
 * caption word is broken without a hyphen only where the piece it falls in is wider than a whole line of the caption
 * (overflow-wrap: anywhere in global.css is a last resort), and at the default font size not at all; no character of a
 * caption lies outside its box or the viewport. wann names the state in messages.
 */
function pruefeTabellen(t: Awaited<ReturnType<typeof tabellenLage>>, wann: string): void {
  const bei = ` ${wann}`;
  expect(t.tabellen.length, `stacked table areas${bei}`).toBeGreaterThan(0);
  expect(
    t.tabellen.filter((x) => x.zellen === 0 || x.gestapelt !== t.schmal).map((x) => x.name),
    `table areas without cells or not ${t.schmal ? 'stacked' : 'side by side'} as the media query says${bei}`,
  ).toEqual([]);
  if (!t.schmal) return;
  expect(t.titel.length, `captions of stacked tables${bei}`).toBeGreaterThan(0);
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
 * Position of everything in the calculators, measured in the page: the whole page with the calculator boxes as frames
 * (ueberlauf.ts), per calculator its sliders with number field and unit, and the mark of the current row of the age
 * table (markierungLage); and the stacked tables of the page (tabellenLage).
 */
async function lage(page: Page) {
  const seite = await page.evaluate(seitenlage, { rahmen: '[data-rechner]' });
  const teile = await page.evaluate(() => {
    const rechteck = (k: DOMRect) => ({ left: k.left, right: k.right, top: k.top, bottom: k.bottom, width: k.width });
    const kurz = (text: string | null) => (text ?? '').trim().replace(/\s+/g, ' ').slice(0, 50);
    const zeilen = (knoten: Node) => {
      const bereich = document.createRange();
      bereich.selectNodeContents(knoten);
      return [...bereich.getClientRects()].filter((k) => k.width > 0).map(rechteck);
    };

    const rechner = [...document.querySelectorAll<HTMLElement>('[data-rechner]')].map((box) => {
      const regler = [...box.querySelectorAll('.regler')]
        .filter((r) => r.querySelector('input[type="range"]'))
        .map((r) => {
          const schieber = r.querySelector<HTMLInputElement>('input[type="range"]')!;
          const feld = r.querySelector<HTMLInputElement>('input[data-zahl]');
          const einheit = r.querySelector('.einheit');
          return {
            id: schieber.id,
            schieber: rechteck(schieber.getBoundingClientRect()),
            feld: feld ? rechteck(feld.getBoundingClientRect()) : null,
            einheit: kurz(einheit?.textContent ?? null),
            einheitZeilen: einheit ? zeilen(einheit) : [],
          };
        });
      return { name: box.dataset.rechner ?? '', regler };
    });

    const feld = document.querySelector('[data-rechner] input[data-zahl]');
    return { rechner, feldSchrift: feld ? parseFloat(getComputedStyle(feld).fontSize) : NaN };
  });
  return { ...teile, seite, markierung: await markierungLage(page), tabellen: await tabellenLage(page) };
}

/** Vertical middle of a lies within the height of b. */
function aufHoeheVon(a: Rechteck, b: Rechteck): boolean {
  const mitte = (a.top + a.bottom) / 2;
  return mitte >= b.top && mitte <= b.bottom;
}

/** Number field and unit of a slider do not stand side by side on one line. */
function einheitGetrennt(r: { feld: Rechteck | null; einheit: string; einheitZeilen: Rechteck[] }): string | null {
  if (!r.einheit) return null; // no unit shown
  if (!r.feld) return 'no number field';
  if (r.einheitZeilen.length !== 1) return `unit "${r.einheit}" on ${r.einheitZeilen.length} lines`;
  const e = r.einheitZeilen[0];
  if (!aufHoeheVon(e, r.feld)) {
    return `unit "${r.einheit}" ${e.top.toFixed(1)} to ${e.bottom.toFixed(1)} px high, field ${r.feld.top.toFixed(1)} to ${r.feld.bottom.toFixed(1)} px`;
  }
  if (e.left < r.feld.right - 0.5) {
    return `unit "${r.einheit}" starts at ${e.left.toFixed(1)} px, left of the field end ${r.feld.right.toFixed(1)} px`;
  }
  return null;
}

/** A scroll area that is a table scroll area (.tabelle-scroll), by its name from ueberlauf.ts. */
const TABELLE = /^<\w+[^>]* class="(?:[^"]* )?tabelle-scroll(?: [^"]*)?"/;

/**
 * The checks of the calculators at one moment: the type has the intended size and both calculators with their sliders
 * and number fields are there (control), then nothing past the inner edge of the box or the viewport, nothing cut off,
 * only tables scrolling, the mark of the current row as pruefeMarkierung checks it, the stacked tables of the page as
 * pruefeTabellen checks them, every slider usable, number field and unit side by side on one line, and no sideways
 * scrolling of the page. wann names the state in messages.
 * seitenweit false leaves out the checks schriftgroesse-alle-seiten.spec.ts makes of the same page in the same state
 * (see seitenweitGeprueft); eineZeile asks the mark to keep to one line.
 */
function pruefeRechner(
  l: Awaited<ReturnType<typeof lage>>,
  wurzel: number,
  wann: string,
  { seitenweit = true, eineZeile = false } = {},
): void {
  const bei = ` ${wann}`;
  expect(l.seite.wurzel, `root font size${bei}`).toBe(wurzel);
  expect(l.feldSchrift, `font size of the number fields${bei}`).toBeGreaterThanOrEqual(wurzel);
  expect(l.rechner.map((r) => r.name)).toEqual(['lebensdauer', 'alter']);
  expect(
    l.seite.rahmen.map((r) => r.daten.rechner),
    'calculator boxes measured as frames',
  ).toEqual(['lebensdauer', 'alter']);
  for (const r of l.rechner) {
    expect(r.regler.length, `sliders in ${r.name}`).toBeGreaterThan(0);
    for (const g of r.regler) expect(g.feld, `number field of ${g.id}`).not.toBeNull();
  }

  for (const r of l.seite.rahmen) {
    const wer = `the ${r.daten.rechner} calculator`;
    expect.soft(r.ueberRand, `parts of ${wer} past the inner edge of its box or the viewport${bei}`).toEqual([]);
    expect
      .soft(
        r.scrollbereiche.filter((b) => b.ueberstand > 0 && !TABELLE.test(b.name)).map((b) => b.name),
        `scroll areas in ${wer} that scroll sideways and are no table${bei}`,
      )
      .toEqual([]);
    if (!seitenweit) continue;
    expect.soft(r.ausserhalb, `visible parts of ${wer} outside the viewport${bei}`).toEqual([]);
    expect.soft(r.abgeschnitten, `text in ${wer} cut off by an ancestor${bei}`).toEqual([]);
    expect
      .soft(
        r.scrollbereiche.filter((b) => b.ueberstand > 0 && !b.fokussierbar).map((b) => b.name),
        `scroll areas in ${wer} that scroll but take no keyboard focus${bei}`,
      )
      .toEqual([]);
  }
  pruefeMarkierung(l.markierung, wann, eineZeile);
  pruefeTabellen(l.tabellen, wann);
  const regler = l.rechner.flatMap((r) => r.regler);
  expect
    .soft(
      regler.filter((g) => g.schieber.width < MIN_SCHIEBER).map((g) => `${g.id}: ${g.schieber.width} px`),
      `sliders narrower than ${MIN_SCHIEBER} px${bei}`,
    )
    .toEqual([]);
  expect
    .soft(
      regler.flatMap((g) => {
        const fehler = einheitGetrennt(g);
        return fehler ? [`${g.id}: ${fehler}`] : [];
      }),
      `number field and unit not side by side on one line${bei}`,
    )
    .toEqual([]);
  if (seitenweit) {
    expect.soft(l.seite.scrollWidth - l.seite.viewport, `horizontal overflow of the page in px${bei}`).toBe(0);
  }
}

/**
 * schriftgroesse-alle-seiten.spec.ts checks every page as loaded at its widths with SCHRIFTEN: no sideways scrolling,
 * nothing visible outside the viewport, no text cut off, every scroll area that scrolls in the tab order. With the
 * same function (ueberlauf.ts) and without leaving anything out, so here those checks are left out in that state.
 */
function seitenweitGeprueft(schrift: Vergroesserung, breite: number, zustand: string): boolean {
  return zustand === WIE_GELADEN && SCHRIFTEN.includes(schrift) && BREITEN_ALLE_SEITEN.includes(breite);
}

/** Labels of the result tiles in the order of the page. */
const BESCHRIFTUNGEN = ['Züge', 'Zündungen', 'Wochen', 'Jahre'];

/**
 * States of the result tiles: as loaded, and every slider at one of its ends. With the current data the longest
 * results show "64.490" (the longest word a value can have) three times and "über 100", the shortest ones "unter 1"
 * and "unter 0,1", the longest texts.
 */
const KACHEL_ZUSTAENDE: { name: string; tasten?: Tasten }[] = [
  { name: 'as loaded' },
  { name: 'with the longest results', tasten: LAENGSTE_ERGEBNISSE },
  { name: 'with the shortest results', tasten: KUERZESTE_ERGEBNISSE },
];

/**
 * Values of the four tiles with every slider at its default or at the end given by tasten. Only a control that the
 * state is reached and the tiles show it; the formula is checked by the unit tests (tests/unit/rechner.test.ts).
 */
function kachelWerte(tasten?: Tasten): string[] {
  const regler = DATEN.lebensdauer.regler;
  const e = lebensdauerStandard(DATEN);
  for (const [name, taste] of Object.entries(tasten ?? {}) as [keyof LebensdauerEingabe, 'Home' | 'End'][]) {
    e[name] = taste === 'End' ? regler[name].max : regler[name].min;
  }
  const p = lebensdauerParameter(DATEN);
  const { felder } = lebensdauerAnzeige(e, berechneLebensdauer(e, p), p);
  return [felder.zuege, felder.zuendungen, felder.wochen, felder.jahre];
}

/**
 * The result tiles in the given state: the box of the list, every tile with its inner edge (inside border and
 * padding), the boxes of label and value, and the breaks inside words of labels and values (umbruch.ts).
 */
async function kachelnIn(page: Page, zustand: { name: string; tasten?: Tasten }) {
  if (zustand.tasten) await reglerAnsEnde(page, zustand.tasten);
  const liste = page.locator('[data-rechner="lebensdauer"] dl.kacheln');
  await expect(liste.locator('.kachel dd'), `values ${zustand.name}`).toHaveText(kachelWerte(zustand.tasten));
  const lage = await liste.evaluate((dl) => {
    const kasten = (el: Element | undefined) => {
      const k = el?.getBoundingClientRect();
      return k ? { left: k.left, right: k.right, top: k.top, bottom: k.bottom, width: k.width } : null;
    };
    const kacheln = [...dl.children].map((kachel) => {
      const k = kachel.getBoundingClientRect();
      const s = getComputedStyle(kachel);
      const dt = kachel.querySelectorAll('dt');
      const dd = kachel.querySelectorAll('dd');
      return {
        art: `${kachel.tagName.toLowerCase()}.${kachel.className}`,
        teile: `${dt.length} dt, ${dd.length} dd`,
        // Soft hyphens are break points, not part of the label.
        beschriftung: (dt[0]?.textContent ?? '').replace(/\u00ad/g, '').trim(),
        kasten: kasten(kachel)!,
        innen: {
          left: k.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft),
          right: k.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight),
          top: k.top + parseFloat(s.borderTopWidth) + parseFloat(s.paddingTop),
          bottom: k.bottom - parseFloat(s.borderBottomWidth) - parseFloat(s.paddingBottom),
        },
        dt: kasten(dt[0]),
        dd: kasten(dd[0]),
        schriftDt: dt[0] ? parseFloat(getComputedStyle(dt[0]).fontSize) : NaN,
        schriftDd: dd[0] ? parseFloat(getComputedStyle(dd[0]).fontSize) : NaN,
      };
    });
    return { wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize), liste: kasten(dl)!, kacheln };
  });
  const umbruch = await liste.locator('.kachel').locator('dt, dd').evaluateAll(umbrueche);
  return { ...lage, umbruch, reihen: reihen(lage.kacheln.map((k) => ({ text: k.beschriftung, oben: k.kasten.top }))) };
}

type Kante = { left: number; right: number; top: number; bottom: number };

/** How a box reaches outside a frame, or null. */
function ausserhalb(was: string, k: Kante | null, rahmen: Kante): string | null {
  if (!k) return `${was}: missing`;
  const innen = (a: number, b: number) => a >= b - 0.5;
  if (
    innen(k.left, rahmen.left) &&
    innen(rahmen.right, k.right) &&
    innen(k.top, rahmen.top) &&
    innen(rahmen.bottom, k.bottom)
  ) {
    return null;
  }
  const f = (n: number) => n.toFixed(1);
  return (
    `${was} ${f(k.left)} to ${f(k.right)} px wide and ${f(k.top)} to ${f(k.bottom)} px high, ` +
    `room ${f(rahmen.left)} to ${f(rahmen.right)} and ${f(rahmen.top)} to ${f(rahmen.bottom)} px`
  );
}

/**
 * The checks of the result tiles in one state: the type has the intended size, also in the tiles, and the four tiles
 * are there, each with one label and one value (control); then no word of a label or value broken, nothing outside its
 * tile, no tile outside the list.
 */
function pruefeKacheln(k: Awaited<ReturnType<typeof kachelnIn>>, schrift: Vergroesserung, zustand: string): void {
  // Labels may be a bit smaller than the body text, but grow with it.
  expect(k.wurzel, 'root font size').toBe(schrift.wurzel);
  expect(k.kacheln.map((x) => x.art)).toEqual(BESCHRIFTUNGEN.map(() => 'div.kachel'));
  expect(k.kacheln.map((x) => x.teile)).toEqual(BESCHRIFTUNGEN.map(() => '1 dt, 1 dd'));
  expect(k.kacheln.map((x) => x.beschriftung)).toEqual(BESCHRIFTUNGEN);
  for (const x of k.kacheln) {
    expect(x.schriftDd, `font size of the value of "${x.beschriftung}"`).toBeGreaterThanOrEqual(schrift.wurzel);
    expect(x.schriftDt, `font size of "${x.beschriftung}"`).toBeGreaterThanOrEqual(schrift.wurzel * 0.875);
  }
  expect(k.umbruch.length, 'labels and values measured for breaks').toBe(2 * BESCHRIFTUNGEN.length);

  expect
    .soft(
      k.umbruch.flatMap((u) =>
        u.brueche.map(
          (b) => `"${u.text}": "${b.wort}" broken after "${b.vorn}" ${b.bindestrich ? 'with' : 'without'} a hyphen`,
        ),
      ),
      `values and labels broken inside a word ${zustand}`,
    )
    .toEqual([]);
  expect
    .soft(
      k.umbruch.flatMap((u) => u.raus.map((r) => `"${u.text}": ${r}`)),
      `characters outside their label or value ${zustand}`,
    )
    .toEqual([]);
  expect
    .soft(
      k.kacheln.flatMap((x) =>
        [
          ausserhalb(`label of "${x.beschriftung}"`, x.dt, x.innen),
          ausserhalb(`value of "${x.beschriftung}"`, x.dd, x.innen),
        ].filter((f) => f !== null),
      ),
      `label or value outside the inner edge of its tile ${zustand}`,
    )
    .toEqual([]);
  expect
    .soft(
      k.kacheln.map((x) => ausserhalb(`tile "${x.beschriftung}"`, x.kasten, k.liste)).filter((f) => f !== null),
      `tiles outside the list ${zustand}`,
    )
    .toEqual([]);
}

/** The default font size from 360 px on: the tiles an even 2 × 2 grid, each pair filling its row. */
function pruefeRaster(k: Awaited<ReturnType<typeof kachelnIn>>, zustand: string): void {
  expect(k.wurzel, 'root font size').toBe(NORMALE_WURZEL);
  expect(k.reihen, `rows ${zustand}`).toEqual([
    ['Züge', 'Zündungen'],
    ['Wochen', 'Jahre'],
  ]);
  const breiten = k.kacheln.map((x) => x.kasten.width);
  expect(Math.max(...breiten) - Math.min(...breiten), `widths ${breiten.join(', ')} px ${zustand}`).toBeLessThan(1);
  // Each pair fills the row: the first tile starts at the left edge of the list, the second ends at its right.
  for (const [links, rechts] of [k.kacheln.slice(0, 2), k.kacheln.slice(2)]) {
    expect(Math.abs(links.kasten.left - k.liste.left), `left edge of "${links.beschriftung}"`).toBeLessThan(1);
    expect(Math.abs(rechts.kasten.right - k.liste.right), `right edge of "${rechts.beschriftung}"`).toBeLessThan(1);
  }
}

/** The default font size from 360 px on: slider, number field and unit of every slider in one row. */
function pruefeEineZeile(l: Awaited<ReturnType<typeof lage>>): void {
  expect(l.seite.wurzel, 'root font size').toBe(NORMALE_WURZEL);
  const regler = l.rechner.flatMap((r) => r.regler);
  expect(regler.length, 'sliders').toBeGreaterThan(0);
  const nichtInEinerZeile = regler.flatMap((g) => {
    const fehler: string[] = [];
    if (!g.feld) return [`${g.id}: no number field`];
    if (!aufHoeheVon(g.feld, g.schieber) || g.feld.left < g.schieber.right - 0.5) {
      fehler.push(`${g.id}: number field not beside the slider`);
    }
    const einheit = einheitGetrennt(g);
    if (einheit) fehler.push(`${g.id}: ${einheit}`);
    return fehler;
  });
  expect(nichtInEinerZeile, 'sliders whose number field or unit left the row').toEqual([]);
}

for (const schrift of SCHRIFTEN) {
  test.describe(`Calculators on /${DEUTSCH.pfad} with ${schrift.name}`, SCHMAL_GROSS, () => {
    for (const breite of RECHNER.breiten) {
      const standard = schrift.wurzel === NORMALE_WURZEL && breite >= 360;
      // On a wide screen the mark of the current row keeps to one line.
      const eineZeile = breite === RECHNER.breit;
      test(`nothing outside the viewport or the calculator box, sliders usable, result tiles readable and steady${standard ? ', the look from before' : ''}${eineZeile ? ', the mark of the current row on one line' : ''} at ${breite} px width`, async ({
        page,
      }) => {
        await laden(page, schrift, { pfad: DEUTSCH.pfad, breite });
        const reihenJeZustand: Record<string, string[][]> = {};
        /** The result tiles in one state of KACHEL_ZUSTAENDE. */
        const kacheln = async (zustand: (typeof KACHEL_ZUSTAENDE)[number]) => {
          const k = await kachelnIn(page, zustand);
          pruefeKacheln(k, schrift, zustand.name);
          if (standard) pruefeRaster(k, zustand.name);
          reihenJeZustand[zustand.name] = k.reihen;
        };

        await test.step(WIE_GELADEN, async () => {
          const l = await lage(page);
          pruefeRechner(l, schrift.wurzel, WIE_GELADEN, {
            seitenweit: !seitenweitGeprueft(schrift, breite, WIE_GELADEN),
            eineZeile,
          });
          if (standard) pruefeEineZeile(l);
          await kacheln(KACHEL_ZUSTAENDE[0]);
        });
        await test.step(LANGE_EINHEIT_UEBERALL, async () => {
          const vorher = await langeEinheit(page);
          pruefeRechner(await lage(page), schrift.wurzel, LANGE_EINHEIT_UEBERALL, { eineZeile });
          await einheitenZurueck(page, vorher);
        });
        for (const zustand of KACHEL_ZUSTAENDE.slice(1)) {
          await test.step(`result tiles ${zustand.name}`, () => kacheln(zustand));
        }
        await test.step(LAENGSTE_TEXTE, async () => {
          await laengsteTexte(page, DEUTSCH);
          pruefeRechner(await lage(page), schrift.wurzel, LAENGSTE_TEXTE, { eineZeile });
        });

        // While a slider moves the tiles do not jump.
        const [zuerst, ...andere] = KACHEL_ZUSTAENDE.map((z) => z.name);
        for (const name of andere) {
          expect
            .soft(reihenJeZustand[name], `rows of tiles ${name}, compared with ${zuerst}`)
            .toEqual(reihenJeZustand[zuerst]);
        }
      });
    }
  });
}

/**
 * The smallest usable number field shows every value its slider can take: its content box is at least as wide as the
 * widest of them in its font (0.5 px for rounding). The field then needs that plus its border and padding.
 */
function feldZuSchmal(f: FeldPlatz): string | null {
  if (f.innen >= f.textbreite - 0.5) return null;
  const f1 = (n: number) => n.toFixed(1);
  return (
    `${f.id}: content box ${f1(f.innen)} px, "${f.breitester}" needs ${f1(f.textbreite)} px, ` +
    `so the field needs at least ${f1(f.breite - f.innen + f.textbreite)} px and is ${f1(f.breite)} px`
  );
}

for (const seite of VERGLEICHSSEITEN) {
  for (const schrift of VERDOPPELUNGEN) {
    test.describe(`Calculators on /${seite.pfad} with ${schrift.name}`, SCHMAL_GROSS, () => {
      for (const breite of RECHNER.doppelt) {
        test(`nothing outside the viewport or the calculator box, number field and unit on one line, every value readable at ${breite} px width`, async ({
          page,
        }) => {
          await laden(page, schrift, { pfad: seite.pfad, breite });
          const felder = feldWerte(seite.sprache);
          const platz = await feldPlatz(page, felder);

          // Control: every number field and its texts were measured.
          expect(platz.length, 'number fields').toBe(5);
          expect(
            platz.filter((f) => !(f.textbreite > 0)).map((f) => f.id),
            'fields without a measured text',
          ).toEqual([]);

          /** Checked per state: room for the widest value, and nothing cut off of the text in the field now. */
          const zustaende: {
            name: string;
            herstellen: () => Promise<unknown>;
            feld: 'platz' | 'platz und text' | null;
          }[] = [
            { name: WIE_GELADEN, herstellen: async () => {}, feld: 'platz und text' },
            {
              name: 'with the widest value of its slider in every number field',
              herstellen: () => breitesteWerte(page, platz),
              feld: 'platz und text',
            },
            // The fields hold values outside the range, which need not fit.
            { name: LAENGSTE_TEXTE, herstellen: () => laengsteTexte(page, seite), feld: 'platz' },
            // A made-up unit: no slider of the data has it, so only the checks that do not depend on the data.
            { name: LANGE_EINHEIT_UEBERALL, herstellen: () => langeEinheit(page), feld: null },
          ];
          for (const zustand of zustaende) {
            await test.step(zustand.name, async () => {
              await zustand.herstellen();
              pruefeRechner(await lage(page), schrift.wurzel, zustand.name);
              if (!zustand.feld) return;
              const jetzt = await feldPlatz(page, felder);
              expect
                .soft(
                  jetzt.map(feldZuSchmal).filter((f) => f !== null),
                  `number fields narrower than the widest value of their slider ${zustand.name}`,
                )
                .toEqual([]);
              if (zustand.feld === 'platz und text') {
                expect
                  .soft(
                    jetzt.filter((f) => f.ueberstand > 0).map((f) => `${f.id}: "${f.wert}" by ${f.ueberstand} px`),
                    `number fields whose text is cut off ${zustand.name}`,
                  )
                  .toEqual([]);
              }
            });
          }

          // With the type this large the age slider still works by keyboard and names its value.
          const alter = page.locator('[data-rechner="alter"] input[type="range"]');
          const hoechstes = await alter.getAttribute('max');
          await alter.focus();
          await page.keyboard.press('End');
          await expect(alter, 'age slider at its end').toHaveValue(hoechstes!);
          await expect(alter, 'age slider at its end').toHaveAttribute('aria-valuetext', `${hoechstes} ${seite.jahre}`);
        });
      }
    });
  }
}

// The mark of the current row alone where the checks above load no page (MARKIERUNG in schriftgroesse.ts): the English
// comparison page with the default font size and larger type at every width, and both comparison pages at twice the
// normal size on a wide screen, where it keeps to one line (the wide table may scroll). One page load per case, the
// viewport resized from width to width. As loaded is enough: the mark is a box of its own (inline-block) whose size
// depends on its cell and not on the age beside it, so it is the same in every row, and the other states change nothing
// in the table. On the same page loads the stacked tables of the page (pruefeTabellen).
for (const fall of MARKIERUNG) {
  const seite = VERGLEICHSSEITEN.find((s) => s.pfad === fall.pfad);
  if (!seite) throw new Error(`/${fall.pfad}: no comparison page`);
  const breit = fall.breiten.includes(RECHNER.breit);
  test.describe(`Mark of the current row on /${fall.pfad} with ${fall.schrift.name}`, SCHMAL_GROSS, () => {
    test(`inside its cell and no word broken at ${fall.breiten.join(', ')} px width${breit ? `, on one line at ${RECHNER.breit} px` : ''}, stacked tables not scrolling`, async ({
      page,
    }) => {
      for (const [i, breite] of fall.breiten.entries()) {
        await test.step(`${breite} px width`, async () => {
          if (i === 0) await laden(page, fall.schrift, { pfad: fall.pfad, breite });
          else await page.setViewportSize({ width: breite, height: HOEHE });
          const m = await markierungLage(page);
          // Control: the viewport has the width, the type the size of this case, and the mark is the one of the page.
          expect(m.viewport, 'viewport width').toBe(breite);
          expect(m.wurzel, 'root font size').toBe(fall.schrift.wurzel);
          expect(m.markierungen.map((x) => x.text)).toEqual([seite.auswahl]);
          pruefeMarkierung(m, `at ${breite} px width`, breite === RECHNER.breit);
          pruefeTabellen(await tabellenLage(page), `at ${breite} px width`);
        });
      }
    });
  });
}

/**
 * Texts of the stacked tables in the page font, whose font is checked: captions and body cells with what is inside
 * them, except the number cells (.zahl), which are set in the monospace font (--font-mono in global.css).
 */
const TABELLENTEXTE = [
  `${STAPEL} caption, ${STAPEL} caption *`,
  `${STAPEL} tbody :is(th, td):not(.zahl), ${STAPEL} tbody :is(th, td):not(.zahl) *`,
];

/**
 * Forces BREITE_SCHRIFT as the page font and returns whether it is installed: a hidden probe set in it alone is drawn
 * with it (the DevTools protocol). If so, every text of TABELLENTEXTE is drawn with it as well; a text in another
 * font means the forcing missed it, which is a fault, not a reason to skip.
 */
async function breiteSchrift(page: Page): Promise<{ installiert: boolean; probe: string[] }> {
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
    const tabellen = await schriftenDesTexts(page, TABELLENTEXTE);
    expect(tabellen.length, 'fonts of the tables').toBeGreaterThan(0);
    expect(
      tabellen.filter((n) => !inSchrift([n]).length),
      `fonts of the tables other than ${BREITE_SCHRIFT} with it forced as the page font`,
    ).toEqual([]);
  }
  return { installiert, probe };
}

// The stacked tables with a wider page font (BREITE_SCHRIFT in schriftgroesse.ts, the font of the reported bug): on
// both comparison pages with both ways to twice the normal size at the widths of the checks of twice the size, as
// pruefeTabellen checks them, and the page does not scroll sideways. The font is forced after loading and checked to
// be the one drawn (DevTools protocol); where it is not installed the test is skipped, since it would pass in the font
// of the page. One page load per page and type size, the viewport resized from width to width. With the page font the
// same tables are checked by the calculator checks above (pruefeRechner).
for (const seite of VERGLEICHSSEITEN) {
  for (const schrift of VERDOPPELUNGEN) {
    test.describe(`Stacked tables on /${seite.pfad} with ${schrift.name} in ${BREITE_SCHRIFT}`, SCHMAL_GROSS, () => {
      test(`none scrolls sideways and no caption word that fits is broken at ${RECHNER.doppelt.join(', ')} px width`, async ({
        page,
      }) => {
        for (const [i, breite] of RECHNER.doppelt.entries()) {
          await test.step(`${breite} px width`, async () => {
            if (i === 0) {
              await laden(page, schrift, { pfad: seite.pfad, breite });
              const { installiert, probe } = await breiteSchrift(page);
              test.skip(
                !installiert,
                `${BREITE_SCHRIFT} is not installed: a text set in it is drawn with ${probe.join(', ') || 'nothing'}`,
              );
            } else {
              await page.setViewportSize({ width: breite, height: HOEHE });
            }
            const t = await tabellenLage(page);
            // Control: the viewport has the width and the type the size of this case.
            expect(t.viewport, 'viewport width').toBe(breite);
            expect(t.wurzel, 'root font size').toBe(schrift.wurzel);
            const wann = `at ${breite} px width in ${BREITE_SCHRIFT}`;
            expect(t.schmal, `media query of the small screens ${wann}`).toBe(true);
            pruefeTabellen(t, wann);
            expect.soft(t.seite, `horizontal overflow of the page in px ${wann}`).toBe(0);
          });
        }
      });
    });
  }
}
