// The visible texts of the cord calculator (RechnerSchnur.astro, its script and the Markdown version of the article).
// German only so far: an English version adds `en` with the same fields.
import { zahlFlexibel } from './format';
import type { SchnurArt, SchnurDaten, SchnurErgebnis } from './rechner';

/** The names of the two kinds of cord, the same in every language. */
export const SCHNUR_NAMEN: Record<SchnurArt, string> = { shockcord: 'Shockcord', paracord: 'Paracord' };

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
  bereich: (min: number, max: number, einheit: string, standard: number) =>
    `${zahlFlexibel(min)} bis ${zahlFlexibel(max)} ${einheit}, Standard ${zahlFlexibel(standard)}`,
  schnurFrage: 'Schnur',
  ergebnis: 'Ergebnis',
  satz: (e: SchnurErgebnis, art: SchnurArt) => `Schneide ${zahlFlexibel(e.zuschnitt_cm)} cm ${SCHNUR_NAMEN[art]} ab.`,
  // One decimal; toFixed(6) removes floating point residue first, so exactly 44.35 is rounded up.
  schlaufe: (e: SchnurErgebnis) =>
    `Fertige Schlaufe von Loch zu Loch: ${zahlFlexibel(Math.round(Number((e.schlaufe_cm * 10).toFixed(6))) / 10)} cm`,
  ungemessen: (d: SchnurDaten) =>
    `Außerhalb von ${zahlFlexibel(d.zug.gemessener_bereich_cm.min)} bis ${zahlFlexibel(d.zug.gemessener_bereich_cm.max)} cm Gesamtlänge habe ich nicht gemessen.`,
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
  ohneLoch: (namen: string[]) => `Zur Auswahl fehlt ${namen.join(' und ')}: kein Schnurloch.`,
  /** In the Markdown version, instead of the calculator. */
  markdown: (adresse: string) =>
    `Wie lang du die Schnur zuschneidest, rechnest du auf der Artikelseite aus: [Rechner „Wie lang muss die Schnur sein?“](${adresse}).`,
};

export const SCHNUR_TEXTE = { de };
