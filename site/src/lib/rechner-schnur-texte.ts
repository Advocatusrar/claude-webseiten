// The visible texts of the cord calculator (RechnerSchnur.astro, its script and the Markdown version of the article).
// German (`de`) and British English (`en`, docs/glossar.md) with the same fields.
import { zahl, zahlFlexibel, zahlSprache } from './format';
import type { Paracord, SchnurArt, SchnurDaten, SchnurErgebnis } from './rechner';
import type { Sprache } from './sprache';

/** The names of the two kinds of cord, as the choice shows them; the English result sentence has them in lower case. */
export const SCHNUR_NAMEN: Record<Sprache, Record<SchnurArt, string>> = {
  de: { shockcord: 'Shockcord', paracord: 'Paracord' },
  en: { shockcord: 'Shock cord', paracord: 'Paracord' },
};

/**
 * English labels of the fields. The German ones stand in src/data/rechner.json (block schnur), and so does everything
 * else about the fields.
 */
export const SCHNUR_LABELS_EN = {
  gesamtlaenge_cm: 'Overall length of the rod',
  stab_cm: 'Handle extension at the rod',
  striker_cm: 'Handle extension at the striker',
  loch_mm: 'Smallest hole in the rod and striker',
};

// One decimal; toFixed(6) removes floating point residue first, so exactly 44.35 is rounded up.
const eineStelle = (wert: number) => Math.round(Number((wert * 10).toFixed(6))) / 10;
const flexibel = (wert: number) => zahlSprache(wert, 'en');
// The measured hole always with two decimals ("3.00"), as in German.
const lochZahl = (wert: number) =>
  new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(wert);

const de = {
  titel: 'Wie lang muss die Schnur sein?',
  einleitung: 'Der Rechner sagt dir, wie lang du die Schnur zuschneidest, damit du den Stab zurückziehen kannst.',
  stabFrage: 'Welcher Stab?',
  eigenerStab: 'Eigener Stab',
  stabGeaendert: 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.',
  strikerFrage: 'Welcher Striker?',
  eigenerStriker: 'Eigener Striker',
  strikerGeaendert: 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Striker“.',
  messen:
    'Griffverlängerung (Paracordverlängerung): Miss von der Mitte des Lochs bis dorthin, wo die Schnur am kleinen Finger aus der Hand austritt.',
  // Below each field, for screen readers only; the field for the hole has no default.
  bereich: (min: number, max: number, einheit: string, standard?: number) =>
    `${zahlFlexibel(min)} bis ${zahlFlexibel(max)} ${einheit}${standard === undefined ? '' : `, Standard ${zahlFlexibel(standard)}`}`,
  schnurFrage: 'Schnur',
  ergebnis: 'Ergebnis',
  satz: (e: SchnurErgebnis, art: SchnurArt) =>
    `Schneide ${zahlFlexibel(e.zuschnitt_cm)} cm ${SCHNUR_NAMEN.de[art]} ab.`,
  schlaufe: (e: SchnurErgebnis) => `Fertige Schlaufe von Loch zu Loch: ${zahlFlexibel(eineStelle(e.schlaufe_cm))} cm`,
  ungemessen: (d: SchnurDaten) =>
    `Außerhalb von ${zahlFlexibel(d.zug.gemessener_bereich_cm.min)} bis ${zahlFlexibel(d.zug.gemessener_bereich_cm.max)} cm Gesamtlänge habe ich nicht gemessen.`,
  // Only with paracord. `loch_mm` is NaN while the field is empty.
  loch: (loch_mm: number, passt: Paracord | undefined, paracords: readonly Paracord[]) => {
    if (Number.isNaN(loch_mm)) return 'Miss das kleinste Loch, dann sagt dir der Rechner, welches Paracord passt.';
    const durch = `Durch das kleinste Loch (${zahl(loch_mm, 2)} mm) passt`;
    if (passt) {
      const bis = `Paracord bis ${zahlFlexibel(passt.mm)} mm (${passt.typ})`;
      // A hole not wider than the cord lets it through only because the cord is soft (`weich` in the data).
      return loch_mm > passt.mm ? `${durch} rechnerisch ${bis}.` : `${durch} ${bis}, weil es weich genug ist.`;
    }
    const dicken = paracords
      .map((p) => p.mm)
      .sort((a, b) => a - b)
      .map(zahlFlexibel);
    const anzahl = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf'][dicken.length] ?? dicken.length;
    return `${durch} keins der ${anzahl} Paracords (${dicken.slice(0, -1).join(', ')} und ${dicken.at(-1)} mm).`;
  },
  hinweisTitel: 'Grobe Orientierung',
  hinweis:
    'aus meinen eigenen Messungen. Fädle die Schnur erst durch beide Löcher, knote sie dann mit einem Sackstich und probiere einen Zug.',
  ohneSkript: 'Ohne JavaScript zeigt der Rechner das Ergebnis für die Startwerte.',
  soRechnet: 'So rechnet der Rechner',
  formel: (d: SchnurDaten) => [
    `Zuglänge in cm = ${zahlFlexibel(d.zug.basis_cm)} + ${String(d.zug.je_cm_gesamtlaenge).replace('.', ',')} × Gesamtlänge des Stabs in cm.`,
    'Schlaufe = Zuglänge + Griffverlängerung am Stab + Griffverlängerung am Striker + Reserve.',
    `Zuschnitt = 2 × (Schlaufe + ${zahlFlexibel(d.knoten.cm)} cm für den Knoten), auf ganze cm aufgerundet.`,
  ],
  herleitung:
    'Die Formel für die Zuglänge ist aus zwölf Stäben berechnet. Sie ergibt eine mittlere Zuglänge, einzelne Züge waren länger. Bei Shockcord gleicht die Dehnung das aus.',
  regel: (d: SchnurDaten) =>
    `Reserve: bei Paracord ${zahlFlexibel(d.reserve.paracord.cm)} cm, bei Shockcord ${d.reserve.shockcord.cm === 0 ? 'keine' : `${zahlFlexibel(d.reserve.shockcord.cm)} cm`}. Reserve und Knoten sind meine Regel.`,
  oursStriker:
    'Beim Ours Furtif XL ist der Wildo-Striker voreingestellt, die Griffverlängerung am Originalstriker habe ich nicht gemessen.',
  lochHerkunft: 'Die Lochdurchmesser meiner Sets sind aus einem Foto vermessen.',
  ohneLoch: (namen: string[]) => `Zur Auswahl fehlt ${namen.join(' und ')}: kein Schnurloch.`,
  /** In the Markdown version, instead of the calculator. */
  markdown: (adresse: string) =>
    `Wie lang du die Schnur zuschneidest, rechnest du auf der Artikelseite aus: [Rechner „Wie lang muss die Schnur sein?“](${adresse}).`,
};

const en: typeof de = {
  titel: 'How long does the cord need to be?',
  einleitung: 'The calculator tells you how long to cut the cord so that you can pull the rod back.',
  stabFrage: 'Which rod?',
  eigenerStab: 'Your own rod',
  stabGeaendert: 'Value changed: the choice is now ‘Your own rod’.',
  strikerFrage: 'Which striker?',
  eigenerStriker: 'Your own striker',
  strikerGeaendert: 'Value changed: the choice is now ‘Your own striker’.',
  messen:
    'Handle extension (paracord extension): measure from the centre of the hole to where the cord leaves your hand at the little finger.',
  bereich: (min: number, max: number, einheit: string, standard?: number) =>
    `${flexibel(min)} to ${flexibel(max)} ${einheit}${standard === undefined ? '' : `, default ${flexibel(standard)}`}`,
  schnurFrage: 'Cord',
  ergebnis: 'Result',
  satz: (e: SchnurErgebnis, art: SchnurArt) =>
    `Cut ${flexibel(e.zuschnitt_cm)} cm of ${SCHNUR_NAMEN.en[art].toLowerCase()}.`,
  schlaufe: (e: SchnurErgebnis) => `Finished loop from hole to hole: ${flexibel(eineStelle(e.schlaufe_cm))} cm`,
  ungemessen: (d: SchnurDaten) =>
    `I have not measured overall lengths outside ${flexibel(d.zug.gemessener_bereich_cm.min)} to ${flexibel(d.zug.gemessener_bereich_cm.max)} cm.`,
  loch: (loch_mm: number, passt: Paracord | undefined, paracords: readonly Paracord[]) => {
    if (Number.isNaN(loch_mm)) return 'Measure the smallest hole and the calculator will tell you which paracord fits.';
    const loch = `through the smallest hole (${lochZahl(loch_mm)} mm)`;
    if (passt) {
      // The data names a cord the German way ("550er"); in English it is the number alone.
      const bis = `up to ${flexibel(passt.mm)} mm (${passt.typ.replace(/er$/, '')})`;
      return loch_mm > passt.mm
        ? `On paper, paracord ${bis} fits ${loch}.`
        : `Paracord ${bis} fits ${loch} because it is soft enough.`;
    }
    const dicken = paracords
      .map((p) => p.mm)
      .sort((a, b) => a - b)
      .map(flexibel);
    const anzahl = ['zero', 'one', 'two', 'three', 'four', 'five'][dicken.length] ?? dicken.length;
    return `None of the ${anzahl} paracords (${dicken.slice(0, -1).join(', ')} and ${dicken.at(-1)} mm) fits ${loch}.`;
  },
  hinweisTitel: 'Rough guide',
  hinweis:
    'from my own measurements. First thread the cord through both holes, then tie it with an overhand knot and try a strike.',
  ohneSkript: 'Without JavaScript the calculator shows the result for the default values.',
  soRechnet: 'How the calculator works',
  formel: (d: SchnurDaten) => [
    `Pull length in cm = ${flexibel(d.zug.basis_cm)} + ${String(d.zug.je_cm_gesamtlaenge)} × overall length of the rod in cm.`,
    'Loop = pull length + handle extension at the rod + handle extension at the striker + reserve.',
    `Cut length = 2 × (loop + ${flexibel(d.knoten.cm)} cm for the knot), rounded up to whole cm.`,
  ],
  herleitung:
    'The formula for the pull length is calculated from twelve rods. It gives an average pull length; individual strikes were longer. With shock cord, the stretch makes up for this.',
  regel: (d: SchnurDaten) =>
    `Reserve: ${flexibel(d.reserve.paracord.cm)} cm with paracord, ${d.reserve.shockcord.cm === 0 ? 'none' : `${flexibel(d.reserve.shockcord.cm)} cm`} with shock cord. The reserve and the knot allowance are my rule.`,
  oursStriker:
    'For the Ours Furtif XL, the Wildo striker is preset. I have not measured the handle extension on the original striker.',
  lochHerkunft: 'The hole diameters of my sets were measured from a photo.',
  ohneLoch: (namen: string[]) => `Not offered as a choice: ${namen.join(' and ')} (no cord hole).`,
  markdown: (adresse: string) =>
    `You can work out how long to cut the cord on the article page: [calculator ‘How long does the cord need to be?’](${adresse}).`,
};

export const SCHNUR_TEXTE = { de, en };
