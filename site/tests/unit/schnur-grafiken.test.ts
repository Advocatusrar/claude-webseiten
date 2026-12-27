// The charts of the article on the connection (blog/verbindung-shockcord-worauf-achten.md, 27 December 2026) whose form
// does not fit the rule of diagramm-tabelle.test.ts (EIGENE_FORM in schnur-grafiken.ts): each against the table in the
// folded block below it, against what its alt text and the article say about it, and against the product data
// (src/content/produkte) where they hold the values. Only the source files are read.
// - schnur-pullback-laenge.svg (one stacked bar, Ödland XXL 20 cm with the Wildo striker): the four rows of the table
//   are the four lines of the legend, with the same values; pull plus both extensions is the loop; the extensions are
//   those of the product files (paracord_max_cm of the rod, paracord_cm of the striker); the parts of the bar are as
//   long as their values; the alt text names every value.
// - schnur-loecher.svg (holes at rod and striker of eleven sets and the Sharpal 129N): the rows of the table are the
//   bars of the chart, in the same order; each label „Stab / Striker“ holds the values of the two columns; every dot
//   (rod) and square (striker) stands at its value on the scale; every value is the loch_mm of the product file (the
//   set's rod and striker), with one exception the row names: the original striker of the Ours Furtif XL, which has no
//   product file. The thickest cord of each row is what the calculator says for the smaller hole (passendesParacord in
//   src/lib/rechner.ts, the cords of src/data/rechner.json), „weich genug“ exactly where the hole is not wider than that
//   cord; the counts of the alt text and the article follow from the rows.
// - schnur-pullback-verteilung.svg (a dot per pull): the value of every dot, read from its place on the scale, gives
//   the groups of the table; the alt text and the article name smallest, largest, median, and how many lay at 30 to
//   40 cm, below and above.
// - schnur-striker-vergleich.svg (Wildo and Sharpal per rod): the rows of the table are the bars, the three labels of a
//   bar its three values; the difference is that of the two means, „Länger mit“ the striker with the larger one, and
//   the bar stands on its side, as long as the difference; the alt text and the article follow from the rows.
// - schnur-werksschnur.svg (factory cord and the loop needed per set): the rows of the table are the bars, the label
//   of a bar the range „Es fehlen“; what is missing is the need minus the factory cord at both ends; the factory cord
//   is schnur_cm of the set's product file; both bars stand at their values on the scale; every pull behind the need
//   (need minus both extensions of the product files) lies in the range of all pulls; the alt text and the article
//   follow from the rows.
// - schnur-abdeckung.svg is checked with the rule of diagramm-tabelle.test.ts; here only the figures the alt text and
//   the article take from its table, and that its longest loop is the loop of schnur-pullback-laenge.svg.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import { passendesParacord, type SchnurDaten } from '../../src/lib/rechner';
import { produkteAusDateien } from './produktquellen';
import { EIGENE_FORM, SCHNUR_ARTIKEL } from './schnur-grafiken';

const D = daten.schnur as SchnurDaten;
const ARTIKEL = readFileSync(new URL(`../../src/content/blog/${SCHNUR_ARTIKEL}`, import.meta.url), 'utf8');
const ZEILEN = ARTIKEL.split(/\r?\n/);
/** The text of the article without front matter, charts and tables. */
const FLIESSTEXT = ARTIKEL.split(/^---$/m)
  .slice(2)
  .join('---')
  .split(/\r?\n/)
  .filter((z) => !/^\s*(?:\||!\[|Tabelle:)/.test(z))
  .join('\n');

const svgLesen = (datei: string) => readFileSync(new URL(`../../src/assets/bilder/${datei}`, import.meta.url), 'utf8');

/** A German number in a text: „7,30 mm“ is 7.3, „+ 3,0 cm“ 3; NaN without one. */
const zahl = (text: string) => Number(/-?\d+(?:,\d+)?/.exec(text)?.[0].replace(',', '.') ?? Number.NaN);
/** A value as the tables write it: one decimal, decimal comma. */
const eineStelle = (n: number) => n.toFixed(1).replace('.', ',');
const zweiStellen = (n: number) => n.toFixed(2).replace('.', ',');

const ENTITAETEN: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const sichtbar = (roh: string) =>
  roh
    .replace(/<[^>]*>/g, '')
    .replace(/&([a-z]+);/gi, (m, e: string) => ENTITAETEN[e.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();

/** The attributes of a tag as numbers or strings. */
function attribute(tag: string): Record<string, string> {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
}

/** Every text element of a chart in its order: class, visible text, x and y. */
function texte(svg: string) {
  return [...svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)].map((m) => {
    const a = attribute(m[1]);
    return { klasse: a.class ?? '', text: sichtbar(m[2]), x: Number(a.x), y: Number(a.y) };
  });
}

/** Every element of a kind (rect, circle, line) with its class and numeric attributes. */
function formen(svg: string, name: string) {
  return [...svg.matchAll(new RegExp(`<${name}\\b([^>]*)/?>`, 'g'))].map((m) => {
    const a = attribute(m[1]);
    const n = (k: string) => Number(a[k]);
    return { klasse: a.class ?? '', x: n('x'), y: n('y'), width: n('width'), height: n('height'), cx: n('cx') };
  });
}

/** The scale of an axis from its tick labels (text.wert with a bare number): px = a + b × value. */
function skala(svg: string): (wert: number) => number {
  const striche = texte(svg).filter((t) => t.klasse === 'wert' && /^\d+$/.test(t.text));
  expect(striche.length, 'tick labels of the axis').toBeGreaterThanOrEqual(3);
  // the first label may stand a little inwards (so that it is not cut off): the scale from the second and the last
  const [a, b] = [striche[1], striche.at(-1)!];
  const proWert = (b.x - a.x) / (zahl(b.text) - zahl(a.text));
  return (wert: number) => a.x + (wert - zahl(a.text)) * proWert;
}

interface Tabelle {
  titel: string;
  kopf: string[];
  zeilen: string[][];
}

/** The chart in the article: its alt text and the table after it (with the title of the table). */
function grafik(datei: string): { alt: string; tabelle: Tabelle; svg: string } {
  const i = ZEILEN.findIndex((z) => z.includes(`assets/bilder/${datei})`));
  expect(i, `${datei} in the article`).toBeGreaterThanOrEqual(0);
  const alt = /^!\[([^\]]*)\]/.exec(ZEILEN[i])![1];
  const zellen = (z: string) =>
    z
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((x) => x.trim());
  const start = ZEILEN.findIndex((z, j) => j > i && /^\s*\|/.test(z));
  let ende = start;
  while (ende < ZEILEN.length && /^\s*\|/.test(ZEILEN[ende])) ende++;
  const titel = ZEILEN.slice(i, start)
    .reverse()
    .find((z) => z.startsWith('Tabelle: '));
  // nothing but the folded block between the chart and its table
  expect(
    ZEILEN.slice(i + 1, start)
      .filter((z) => z.trim() !== '')
      .map((z) => z.replace(/>[^<]*</, '><')),
    `${datei}: between chart and table`,
  ).toEqual(['<details class="aufklapp">', '<summary></summary>', titel]);
  return {
    alt,
    svg: svgLesen(datei),
    tabelle: {
      titel: titel ?? '',
      kopf: zellen(ZEILEN[start]),
      zeilen: ZEILEN.slice(start + 2, ende).map(zellen),
    },
  };
}

const PRODUKTE = produkteAusDateien();
const produkt = (id: string) => PRODUKTE.find((p) => p.id === id)!;
/** The set of a row: its name, or its name followed by „, ab Werk“ or „ + …“ (a set with another striker). */
function setVon(zeile: string) {
  const sets = PRODUKTE.filter(
    (p) =>
      p.data.kategorie === 'set' &&
      (p.data.name === zeile || p.data.name.startsWith(`${zeile}, ab Werk`) || p.data.name.startsWith(`${zeile} +`)),
  );
  expect(sets, `the set of „${zeile}“`).toHaveLength(1);
  return sets[0];
}
const messung = (id: string) => produkt(id).data.messungen!;

describe('the charts of another form', () => {
  it('are each in the article, with a table after them', () => {
    for (const datei of Object.keys(EIGENE_FORM)) {
      const g = grafik(datei);
      expect(g.tabelle.zeilen.length, datei).toBeGreaterThan(0);
      expect(g.tabelle.titel, datei).not.toBe('');
    }
  });
});

describe('schnur-pullback-laenge.svg: the loop of the Ödland XXL 20 cm with the Wildo striker', () => {
  const g = grafik('schnur-pullback-laenge.svg');
  const t = texte(g.svg);
  const werte = Object.fromEntries(g.tabelle.zeilen.map((z) => [z[0], z[1]]));

  it('the rows of the table: pull, both extensions, the loop; the loop is their sum', () => {
    expect(g.tabelle.kopf).toEqual(['Teil', 'Länge']);
    expect(Object.keys(werte)).toEqual([
      'Zuglänge ohne Schnur',
      'Griffverlängerung am Stab',
      'Griffverlängerung am Striker',
      'Einfache Schlaufenlänge',
    ]);
    const [zug, stab, striker, schlaufe] = Object.values(werte).map(zahl);
    expect(eineStelle(zug + stab + striker)).toBe(eineStelle(schlaufe));
  });

  it('the extensions are those of the product files', () => {
    expect(zahl(werte['Griffverlängerung am Stab'])).toBe(messung('stab-oedland-xxl-20-cm').paracord_max_cm);
    expect(zahl(werte['Griffverlängerung am Striker'])).toBe(messung('striker-wildo-fire-flash-pro-large').paracord_cm);
  });

  it('the legend of the chart: each row of the table with its value, in the same order', () => {
    const legende = g.tabelle.zeilen.slice(0, 3).map(([teil]) => {
      const i = t.findIndex((x) => x.text === teil);
      expect(i, `legend „${teil}“`).toBeGreaterThanOrEqual(0);
      return [teil, t[i + 1].text.replace(/^\+\s*/, '')];
    });
    expect(legende).toEqual(g.tabelle.zeilen.slice(0, 3).map((z) => [z[0], z[1]]));
    // the loop: after „Schlaufe von Loch zu Loch“, and above the bar
    const i = t.findIndex((x) => x.text === 'Schlaufe von Loch zu Loch');
    expect(t[i + 1].text).toBe(werte['Einfache Schlaufenlänge']);
    expect(t.map((x) => x.text)).toContain(`${werte['Einfache Schlaufenlänge']} einfache Schlaufenlänge`);
  });

  it('the three parts of the bar are as long as their values and labelled with them', () => {
    const ganz = formen(g.svg, 'rect').filter((r) => ['f1', 'f2', 'hohl'].includes(r.klasse) && r.height > 20);
    expect(ganz.map((r) => r.klasse)).toEqual(['f1', 'f2', 'hohl']);
    const summe = Object.values(werte)
      .slice(0, 3)
      .map(zahl)
      .reduce((a, b) => a + b);
    const proCm = (ganz.at(-1)!.x + ganz.at(-1)!.width - ganz[0].x) / summe;
    Object.values(werte)
      .slice(0, 3)
      .forEach((w, n) => expect(Math.abs(ganz[n].width - zahl(w) * proCm), `part ${n + 1}: ${w}`).toBeLessThan(4));
    // the labels above the parts: the values without the decimal zero („47“, „3“, „5,5“)
    const ueber = t.filter((x) => x.klasse === 'name' && x.y < ganz[0].y).map((x) => zahl(x.text));
    expect(ueber).toEqual(Object.values(werte).slice(0, 3).map(zahl));
  });

  it('the alt text names every value, the article the loop', () => {
    for (const w of Object.values(werte)) expect(g.alt, w).toContain(w);
    expect(FLIESSTEXT).toContain(
      `Mit beiden Griffverlängerungen sind es ${werte['Einfache Schlaufenlänge']} einfache Schlaufenlänge.`,
    );
  });
});

describe('schnur-loecher.svg: the holes and the thickest cord', () => {
  const g = grafik('schnur-loecher.svg');
  const t = texte(g.svg);
  const zeilen = g.tabelle.zeilen;
  const stabMm = (z: string[]) => zahl(z[1]);
  const strikerMm = (z: string[]) => zahl(z[2]);
  const kleinstes = (z: string[]) => Math.min(...[stabMm(z), strikerMm(z)].filter((n) => !Number.isNaN(n)));
  /** The rows of the sets, without the striker that comes alone. */
  const sets = zeilen.filter((z) => !z[0].includes('(nur Striker)'));
  /** The name of the set as the product files name it. */
  const setName = (z: string[]) => z[0].replace(/\s*\(Originalstriker\)$/, '');

  it('the rows of the table are the bars of the chart, in the same order, each label the two holes', () => {
    expect(g.tabelle.kopf).toEqual(['Set', 'Loch am Stab', 'Loch am Striker', 'Dickste Schnur von 2,4, 3 und 4 mm']);
    const balken = t.flatMap((x, i) =>
      x.klasse === 'name' && t[i + 1]?.klasse === 'wert' && /\//.test(t[i + 1].text) ? [[x.text, t[i + 1].text]] : [],
    );
    const sharpal = t.findIndex((x) => x.text === 'Sharpal 129N (nur Striker)');
    expect(sharpal).toBeGreaterThan(0);
    balken.push([t[sharpal].text, t[sharpal + 1].text]);
    expect(balken).toEqual(
      zeilen.map((z) => [
        z[0].replace(' (Originalstriker)', ''),
        Number.isNaN(stabMm(z))
          ? zweiStellen(strikerMm(z))
          : `${zweiStellen(stabMm(z))} / ${zweiStellen(strikerMm(z))}`,
      ]),
    );
    for (const z of zeilen) {
      for (const zelle of [z[1], z[2]].filter((x) => x !== 'kein Stab')) expect(zelle, z[0]).toMatch(/^\d+,\d\d mm$/);
    }
    expect(sets).toHaveLength(11);
  });

  it('every dot (rod) and square (striker) stands at its value on the scale', () => {
    const px = skala(g.svg);
    const punkte = formen(g.svg, 'circle').filter((c) => c.klasse === 'f1');
    const quadrate = formen(g.svg, 'rect').filter((r) => r.klasse === 'hohl' && r.width === 14);
    // the first of each is the legend
    expect(punkte.slice(1).map((c) => c.cx)).toHaveLength(sets.length);
    expect(quadrate.slice(1)).toHaveLength(zeilen.length);
    sets.forEach((z, n) => expect(Math.abs(punkte[n + 1].cx - px(stabMm(z))), `${z[0]}: rod`).toBeLessThan(1));
    zeilen.forEach((z, n) =>
      expect(Math.abs(quadrate[n + 1].x + 7 - px(strikerMm(z))), `${z[0]}: striker`).toBeLessThan(1),
    );
    // the lines of the three cords
    const marken = t.filter((x) => x.klasse === 'name' && /^\d+(?:,\d)?$/.test(x.text));
    expect(marken.map((m) => zahl(m.text))).toEqual(D.loch.paracords.map((p) => p.mm).sort((a, b) => a - b));
    for (const m of marken) expect(Math.abs(m.x - px(zahl(m.text))), m.text).toBeLessThan(1);
  });

  it('every hole is loch_mm of the product files, but the original striker of the Ours Furtif XL, which has none', () => {
    const ohneDatei: string[] = [];
    for (const z of sets) {
      const m = setVon(setName(z)).data.messungen!;
      expect(stabMm(z), `${z[0]}: rod`).toBe(messung(m.stab!.id).loch_mm);
      if (z[0].endsWith('(Originalstriker)')) {
        ohneDatei.push(z[0]);
        expect(m.striker!.id, 'control: its set has another striker').not.toBe('striker-ours-furtif-xl');
        expect(PRODUKTE.some((p) => p.id === 'striker-ours-furtif-xl')).toBe(false);
      } else expect(strikerMm(z), `${z[0]}: striker`).toBe(messung(m.striker!.id).loch_mm);
    }
    expect(ohneDatei).toEqual(['Ours Furtif XL (Originalstriker)']);
    const sharpal = zeilen.find((z) => z[0] === 'Sharpal 129N (nur Striker)')!;
    expect([sharpal[1], strikerMm(sharpal)]).toEqual(['kein Stab', messung('striker-sharpal-129n').loch_mm]);
  });

  it('the thickest cord of each row is what the calculator says for its smaller hole, „weich genug“ where it is not wider', () => {
    for (const z of zeilen) {
      const mm = kleinstes(z);
      const p = passendesParacord(mm, D.loch.paracords);
      expect(p, `${z[0]}: ${mm} mm`).toBeDefined();
      const weich = mm <= p!.mm;
      expect(z[3], `${z[0]}: ${mm} mm`).toBe(
        `${String(p!.mm).replace('.', ',')} mm (${p!.typ})${weich ? ', weich genug' : ''}`,
      );
    }
    // control: the Wildo set is the one with „weich genug“
    expect(zeilen.filter((z) => z[3].includes('weich')).map((z) => z[0])).toEqual(['Wildo Fire-Flash Pro Large']);
  });

  it('the alt text, the chart and the article count the sets as the rows do', () => {
    const passt = (mm: number) => sets.filter((z) => kleinstes(z) > mm).length;
    const mit425 = sets.filter((z) => z[3].startsWith('3 mm') || z[3].startsWith('4 mm')).length;
    const mit550 = sets.filter((z) => z[3].startsWith('4 mm')).length;
    expect([sets.length, mit425, mit550, passt(3)]).toEqual([11, 11, 7, 10]);
    expect(g.alt).toContain(`Eine Schnur mit 3 mm passt bei allen ${sets.length} Sets`);
    expect(g.alt).toContain(`Mit 4 mm passt sie bei ${mit550}.`);
    expect(t.map((x) => x.text)).toContain(`3 mm passt bei allen ${mit425}, 4 mm bei ${mit550} Sets.`);
    expect(FLIESSTEXT).toContain(
      `Nach meinen Lochmaßen passt es bei ${passt(3)} von ${sets.length} Sets, das übliche 550er mit 4 mm nur bei ${mit550}.`,
    );
    // the smallest hole of all sets
    const kleinster = Math.min(...sets.map(kleinstes));
    expect(kleinster).toBe(messung('striker-wildo-fire-flash-pro-large').loch_mm);
    expect(FLIESSTEXT).toContain(`(kleinstes Loch: Wildo-Striker mit ${zweiStellen(kleinster)} mm)`);
  });
});

describe('schnur-pullback-verteilung.svg: every pull as a dot', () => {
  const g = grafik('schnur-pullback-verteilung.svg');
  const px = skala(g.svg);
  const [a, b] = [px(0), px(1) - px(0)];
  /** The value of every dot, from its place on the scale, to half a centimetre. */
  const zuege = formen(g.svg, 'circle')
    .map((c) => Math.round(((c.cx - a) / b) * 2) / 2)
    .sort((x, y) => x - y);
  const median = (zuege[(zuege.length - 1) / 2] + zuege[zuege.length / 2 - 0.5]) / 2;

  it('155 dots, each on a half centimetre of the scale', () => {
    expect(zuege).toHaveLength(155);
    for (const c of formen(g.svg, 'circle'))
      expect(Math.abs(((c.cx - a) / b) * 2 - Math.round(((c.cx - a) / b) * 2)), `${c.cx}`).toBeLessThan(0.05);
  });

  it('the groups of the table count the dots, the groups together all of them', () => {
    expect(g.tabelle.kopf).toEqual(['Zuglänge', 'Züge']);
    const gruppen = g.tabelle.zeilen.map(([spanne, anzahl]) => {
      const m = /^(\d+(?:,\d)?) bis (\d+(?:,\d)?) cm$/.exec(spanne);
      expect(m, spanne).not.toBeNull();
      const [von, bis] = [zahl(m![1]), zahl(m![2])];
      return { spanne, von, bis, anzahl: Number(anzahl), gezaehlt: zuege.filter((z) => z >= von && z <= bis).length };
    });
    expect(gruppen.map((x) => [x.spanne, x.anzahl])).toEqual(gruppen.map((x) => [x.spanne, x.gezaehlt]));
    expect(gruppen.reduce((s, x) => s + x.anzahl, 0)).toBe(zuege.length);
    // they follow on each other without a gap or an overlap (values are half centimetres)
    gruppen.slice(1).forEach((x, i) => expect(x.von, x.spanne).toBe(gruppen[i].bis + 0.5));
    expect([gruppen[0].von, gruppen.at(-1)!.bis]).toEqual([zuege[0], zuege.at(-1)]);
    expect(g.tabelle.titel).toContain(`${zuege.length} Züge`);
  });

  it('alt text, chart and article: smallest, largest, median, at 30 to 40 cm, below and above', () => {
    const innen = zuege.filter((z) => z >= 30 && z <= 40).length;
    const kuerzer = zuege.filter((z) => z < 30).length;
    const laenger = zuege.filter((z) => z > 40).length;
    expect([zuege[0], zuege.at(-1), median, innen, kuerzer, laenger]).toEqual([23, 48, 36, 105, 25, 25]);
    expect(g.alt).toContain(
      `von ${zuege[0]} bis ${zuege.at(-1)} cm, Median ${median} cm. ${innen} Züge lagen bei 30 bis 40 cm, ${kuerzer} waren kürzer und ${laenger} länger.`,
    );
    expect(texte(g.svg).map((x) => x.text)).toEqual(
      expect.arrayContaining([`Median ${median} cm`, `${innen} von ${zuege.length} Zügen lagen bei 30 bis 40 cm.`]),
    );
    expect(FLIESSTEXT).toContain(
      `Ohne Schnur lag der Zug zwischen ${zuege[0]} und ${zuege.at(-1)} cm, im Median bei ${median} cm. ${innen} von ${zuege.length} Zügen lagen zwischen 30 und 40 cm.`,
    );
    // the dots of the band 30 to 40 cm are those of the other colour
    const imBand = formen(g.svg, 'circle').filter((c) => c.klasse === 'f1').length;
    expect(imBand).toBe(innen);
  });
});

describe('schnur-striker-vergleich.svg: Wildo and Sharpal 129N per rod', () => {
  const g = grafik('schnur-striker-vergleich.svg');
  const t = texte(g.svg);
  const zeilen = g.tabelle.zeilen;

  it('the rows of the table are the bars, the three labels of a bar its three values', () => {
    expect(g.tabelle.kopf).toEqual(['Stab', 'Wildo-Striker', 'Sharpal 129N', 'Unterschied', 'Länger mit']);
    const balken = t.flatMap((x, i) =>
      x.klasse === 'name' && t[i + 1]?.klasse === 'wert' ? [[x.text, ...t.slice(i + 1, i + 4).map((w) => w.text)]] : [],
    );
    expect(balken).toEqual(zeilen.map((z) => [z[0], ...z.slice(1, 4).map((w) => w.replace(/ cm$/, ''))]));
    for (const z of zeilen) for (const w of z.slice(1, 4)) expect(w, z[0]).toMatch(/^\d+,\d cm$/);
    expect(zeilen).toHaveLength(12);
  });

  it('the difference is that of the two means, „Länger mit“ the striker with the larger one, its bar on that side', () => {
    // the middle line of every bar (no difference), the same for all
    const mitten = [...g.svg.matchAll(/<line class="mass" x1="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(mitten).toHaveLength(zeilen.length);
    const x0 = mitten[0];
    expect(new Set(mitten).size).toBe(1);
    // the bars (12 high; the squares of the legend are larger): the colour of the Wildo (f1) or of the Sharpal (f2)
    const balken = formen(g.svg, 'rect').filter((r) => ['f1', 'f2'].includes(r.klasse) && r.height === 12);
    expect(balken).toHaveLength(zeilen.length);
    const groesster = Math.max(...zeilen.map((z) => zahl(z[3])));
    const proCm = Math.max(...balken.map((r) => r.width)) / groesster;
    zeilen.forEach((z, n) => {
      const [w, s, u] = z.slice(1, 4).map(zahl);
      expect(eineStelle(Math.abs(w - s)), z[0]).toBe(eineStelle(u));
      expect(z[4], z[0]).toBe(w > s ? 'Wildo' : 'Sharpal');
      const r = balken[n];
      // Wildo left of the middle line, Sharpal right of it
      if (w > s) expect(r.x + r.width, `${z[0]}: on the side of the Wildo`).toBeCloseTo(x0, 1);
      else expect(r.x, `${z[0]}: on the side of the Sharpal`).toBeCloseTo(x0, 1);
      expect(r.klasse, `${z[0]}: colour`).toBe(w > s ? 'f1' : 'f2');
      expect(Math.abs(r.width - u * proCm), `${z[0]}: length of the bar`).toBeLessThan(1);
    });
  });

  it('alt text and article follow from the rows', () => {
    const wildo = zeilen.filter((z) => z[4] === 'Wildo').length;
    const sharpal = zeilen.filter((z) => z[4] === 'Sharpal').length;
    const groesste = [...zeilen].sort((x, y) => zahl(y[3]) - zahl(x[3]))[0];
    const kleinste = [...zeilen].sort((x, y) => zahl(x[3]) - zahl(y[3]))[0];
    expect([wildo, sharpal, groesste[0], groesste[3], kleinste[0], kleinste[3]]).toEqual([
      8,
      4,
      'Wildo Fire-Flash Pro Large',
      '7,2 cm',
      'Newaner XXL',
      '0,1 cm',
    ]);
    expect(g.alt).toContain(
      `an ${zeilen.length === 12 ? 'zwölf' : zeilen.length} Stäben. An acht Stäben war der Zug mit dem Wildo länger, an vier mit dem Sharpal. Der größte Unterschied sind ${groesste[3]} beim ${groesste[0]}.`,
    );
    expect(FLIESSTEXT).toContain(
      `Beim Wildo Fire-Flash lagen Wildo und Sharpal im Mittel ${groesste[3]} auseinander, beim Newaner nur ${kleinste[3]}.`,
    );
    // 12 rods, 120 pulls (five with each striker), as the subtitle says
    expect(t.map((x) => x.text).join(' ')).toContain(
      `${zeilen.length} Stäbe, ${zeilen.length * 2 * 5} Züge ohne Schnur.`,
    );
  });
});

describe('schnur-werksschnur.svg: what the factory cord lacks', () => {
  const g = grafik('schnur-werksschnur.svg');
  const t = texte(g.svg);
  const zeilen = g.tabelle.zeilen;
  const [werk, kurz, lang] = [1, 2, 3].map((i) => (z: string[]) => zahl(z[i]));

  it('the rows of the table are the bars, each label the range „Es fehlen“', () => {
    expect(g.tabelle.kopf).toEqual([
      'Set',
      'Werksschnur',
      'Nötig beim kürzesten Zug',
      'Nötig beim längsten Zug',
      'Es fehlen',
    ]);
    const balken = t.flatMap((x, i) =>
      x.klasse === 'name' && t[i + 1]?.klasse === 'wert' ? [[x.text, t[i + 1].text]] : [],
    );
    expect(balken).toEqual(zeilen.map((z) => [z[0], z[4].replace(/ cm$/, '')]));
    expect(zeilen).toHaveLength(8);
  });

  it('what is missing is the need minus the factory cord, at both ends; no pull is covered', () => {
    for (const z of zeilen) {
      expect(z[4], z[0]).toBe(`${eineStelle(kurz(z) - werk(z))} bis ${eineStelle(lang(z) - werk(z))} cm`);
      expect(werk(z), z[0]).toBeLessThan(kurz(z));
      expect(kurz(z), z[0]).toBeLessThanOrEqual(lang(z));
    }
    expect(t.map((x) => x.text)).toContain(`Keiner der ${zeilen.length * 5} Züge ist abgedeckt.`);
    expect(FLIESSTEXT).toContain(
      `deckt die Werksschnur keinen einzigen der ${zeilen.length * 5} Züge mit dem Originalstriker ab`,
    );
  });

  it('the factory cord is schnur_cm of the set, each set with its own striker; the pull behind the need lies in the range of all pulls', () => {
    for (const z of zeilen) {
      const set = setVon(z[0]);
      const m = set.data.messungen!;
      expect(werk(z), z[0]).toBe(m.schnur_cm);
      // the original striker: the striker file of the same name as the rod
      expect(m.striker!.id.replace(/^striker-/, ''), z[0]).toBe(
        m.stab!.id.replace(/^stab-/, '').replace(/-ohne-holzgriff$/, ''),
      );
      const griffe = messung(m.stab!.id).paracord_max_cm! + messung(m.striker!.id).paracord_cm!;
      for (const noetig of [kurz(z), lang(z)]) {
        const zug = noetig - griffe;
        expect(zug, `${z[0]}: pull behind ${noetig} cm`).toBeGreaterThanOrEqual(23);
        expect(zug, `${z[0]}: pull behind ${noetig} cm`).toBeLessThanOrEqual(48);
      }
    }
  });

  it('both bars of a set stand at their values on the scale', () => {
    const px = skala(g.svg);
    const werkBalken = formen(g.svg, 'rect').filter((r) => r.klasse === 'f1' && r.height === 14 && r.width > 14);
    const zonen = formen(g.svg, 'rect').filter((r) => r.klasse === 'zone' && r.width > 14);
    expect([werkBalken.length, zonen.length]).toEqual([zeilen.length, zeilen.length]);
    zeilen.forEach((z, n) => {
      expect(Math.abs(werkBalken[n].x + werkBalken[n].width - px(werk(z))), `${z[0]}: factory cord`).toBeLessThan(1);
      expect(Math.abs(zonen[n].x - px(kurz(z))), `${z[0]}: shortest need`).toBeLessThan(1);
      expect(Math.abs(zonen[n].x + zonen[n].width - px(lang(z))), `${z[0]}: longest need`).toBeLessThan(1);
    });
  });

  it('alt text and article follow from the rows', () => {
    const erste = zeilen[0];
    const letzte = zeilen.at(-1)!;
    expect(g.alt).toContain(`an ${zeilen.length === 8 ? 'acht' : zeilen.length} Sets mit Originalstriker`);
    expect(g.alt).toContain(
      `Es fehlen ${erste[4].replace(/ cm$/, '')} cm beim ${erste[0]} und ${letzte[4]} beim ${letzte[0]}.`,
    );
    // the Beast has the longest factory cord
    expect(Math.max(...zeilen.map(werk))).toBe(werk(erste));
    expect(FLIESSTEXT).toContain(
      `beim Beast mit der längsten Werksschnur (${erste[1]}) ${eineStelle(kurz(erste) - werk(erste))} cm zum kürzesten und ${eineStelle(lang(erste) - werk(erste))} cm zum längsten Zug. Beim ${letzte[0]} fehlen ${letzte[4]}.`,
    );
  });
});

describe('schnur-abdeckung.svg: the figures the alt text and the article take from its table', () => {
  const zeilen = (() => {
    const i = ZEILEN.findIndex((z) => z.includes('assets/bilder/schnur-abdeckung.svg)'));
    const start = ZEILEN.findIndex((z, j) => j > i && /^\s*\|/.test(z));
    const liste: string[][] = [];
    for (let j = start + 2; /^\s*\|/.test(ZEILEN[j] ?? ''); j++)
      liste.push(
        ZEILEN[j]
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((x) => x.trim()),
      );
    return liste;
  })();
  const alt = /!\[([^\]]*)\]\(\.\.\/\.\.\/assets\/bilder\/schnur-abdeckung\.svg\)/.exec(ARTIKEL)![1];
  const zuege = (laenge: string) => zeilen.find((z) => z[0] === laenge)![1].replace(/ von 155$/, '');

  it('alt text and article name the covered pulls of the table', () => {
    expect(alt).toContain(
      `Mit 35 cm sind es ${zuege('35 cm')} von 155 Zügen, mit 45 cm ${zuege('45 cm')}, mit 50 cm ${zuege('50 cm')}, mit 55,5 cm alle.`,
    );
    expect(zuege('55,5 cm')).toBe('155');
    expect(FLIESSTEXT).toContain(
      `Mit 50 cm einfacher Schlaufenlänge wären ${zuege('50 cm')} von 155 Zügen abgedeckt, mit 55,5 cm alle.`,
    );
  });

  it('its longest loop is the loop of the pull with the largest need (schnur-pullback-laenge.svg)', () => {
    const schlaufe = grafik('schnur-pullback-laenge.svg').tabelle.zeilen.find(
      (z) => z[0] === 'Einfache Schlaufenlänge',
    )!;
    expect(zeilen.at(-1)![0]).toBe(schlaufe[1]);
    // one loop shorter does not cover that pull
    expect(Number(zuege(zeilen.at(-2)![0]))).toBeLessThan(155);
  });
});
