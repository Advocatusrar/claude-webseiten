// English presentation of the shared calculator results. The calculations stay in rechner.ts.
import type { Altersgruppe, LebensdauerEingabe, LebensdauerErgebnis, LebensdauerParameter } from './rechner';

const number = (value: number, digits = 0) =>
  new Intl.NumberFormat('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
const flexible = (value: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(value);
const rounded = (value: number) => (value >= 1000 ? Math.round(value / 10) * 10 : Math.round(value));
const plural = (value: number, singular: string, pluralForm: string) => (value === 1 ? singular : pluralForm);

export function lebensdauerAnzeigeEn(
  input: LebensdauerEingabe,
  result: LebensdauerErgebnis,
  parameters: LebensdauerParameter,
  assumptions: boolean,
) {
  const weeks = result.wochen < 0.5 ? 'under 1' : number(rounded(result.wochen));
  const years =
    result.jahre <= 0
      ? number(0, 1)
      : result.jahre < 0.05
        ? 'under 0.1'
        : Math.round(result.jahre * 10) / 10 < 10
          ? number(result.jahre, 1)
          : Math.round(result.jahre) <= 100
            ? number(Math.round(result.jahre))
            : 'over 100';
  const felder = {
    zuege: number(rounded(result.zuege)),
    zuendungen: number(rounded(result.zuendungen)),
    wochen: result.nutzbar ? weeks : number(0),
    jahre: result.nutzbar ? years : number(0, 1),
    masse_g: number(result.masse_mg / 1000, 1),
    volumen_cm3: number(result.volumen_mm3 / 1000, 2),
    nutzbare_laenge_mm: flexible(result.nutzbareLaenge_mm),
  };
  const length = flexible(input.laenge_mm);
  const diameter = flexible(input.durchmesser_mm);
  let satz: string;
  if (result.nutzbar) {
    const duration =
      result.wochen < 0.5
        ? 'less than one week'
        : result.jahre < 0.05
          ? `about ${weeks} ${plural(rounded(result.wochen), 'week', 'weeks')}`
          : `about ${weeks} weeks or ${years} years`;
    const start = assumptions ? 'With the provisional assumptions, a rod' : 'A rod';
    satz =
      `${start} ${length} mm long and ${diameter} mm in diameter lasts for roughly ${felder.zuege} strikes. ` +
      `At ${flexible(input.zuege_pro_zuendung)} ${plural(input.zuege_pro_zuendung, 'strike', 'strikes')} per ignition, that is about ${felder.zuendungen} ignitions, ` +
      `or ${duration} at ${flexible(input.zuendungen_pro_woche)} ${plural(input.zuendungen_pro_woche, 'ignition', 'ignitions')} per week.`;
  } else if (result.grund === 'laenge') {
    satz = `Result: 0 strikes. After subtracting the ${flexible(parameters.griff_laenge_mm)} mm inside the handle, a ${length} mm rod has no usable length left.`;
  } else if (result.grund === 'durchmesser') {
    satz = `Result: 0 strikes. The diameter of ${diameter} mm is not greater than the remaining diameter of ${flexible(parameters.rest_durchmesser_mm)} mm, at which a rod is considered spent.`;
  } else {
    satz = 'Result: 0 strikes. Nothing can be calculated with these values. Please check the inputs.';
  }
  return { satz, felder };
}

export function spanneTextEn(range: { min: number; max?: number } | undefined, unit = 'mm'): string {
  if (!range) return 'not specified';
  if (range.max === undefined) return `at least ${flexible(range.min)} ${unit}`;
  return range.min === range.max
    ? `${flexible(range.min)} ${unit}`
    : `${flexible(range.min)} to ${flexible(range.max)} ${unit}`;
}

/** Notes of the age groups stored in German in the data file; unknown text must be translated before publication. */
export function hinweisEn(value: string | null | undefined): string {
  if (!value) return '';
  if (value === 'Ab diesem Alter darf es auch ein härterer Stab sein.')
    return 'From this age, a harder rod is also allowed.';
  throw new Error('Missing English translation for age group note');
}

/** The highest age of all groups (the last group reads "From age 18"). */
export function highestAge(groups: Altersgruppe[]): number {
  return Math.max(0, ...groups.map((group) => group.bis));
}

/** Rod length of an age group in centimetres ("at least 20 cm", "at least 9.5 cm"); the data file keeps millimetres. */
export function laengeCmTextEn(range: { min: number; max?: number } | undefined): string {
  return spanneTextEn(
    range && { min: range.min / 10, max: range.max === undefined ? undefined : range.max / 10 },
    'cm',
  );
}

export function altersAnzeigeEn(age: number, groups: Altersgruppe[]) {
  const index = groups.findIndex((group) => age >= group.von && age <= group.bis);
  const group = groups[index];
  const ageText = `${flexible(age)} ${plural(age, 'year', 'years')}`;
  if (!group)
    return {
      satz: `There is no guide value yet for ${ageText}.`,
      laenge: 'not specified',
      begruendung: '',
      handmasse: '',
      annahme: false,
      gruppeIndex: -1,
    };
  if (group.begruendung || group.handmasse) throw new Error('Missing English translation for age group details');
  const laenge = laengeCmTextEn(group.laenge_mm);
  const annahme = group.status === 'annahme';
  const regel = group.laenge_status === 'regel';
  const note = group.hinweis ? ` ${hinweisEn(group.hinweis)}` : '';
  return {
    satz:
      (regel
        ? `Guide value for ${ageText}: rod length ${laenge} (my rule).`
        : `${annahme ? 'Provisional guide value' : 'Guide value'} for ${ageText}${annahme ? ' (unverified assumption)' : ''}: rod length ${laenge}.`) +
      note,
    laenge,
    begruendung: '',
    handmasse: '',
    annahme,
    gruppeIndex: index,
  };
}
