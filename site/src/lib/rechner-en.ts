// English presentation of the shared calculator results. The calculations stay in rechner.ts.
import {
  dauerInWochen,
  HOECHSTE_JAHRE,
  jahreGerundet,
  sinnvollGerundet,
  WENIGER_ALS_EINE_WOCHE,
  type Altersgruppe,
  type Bereich,
  type LebensdauerEingabe,
  type LebensdauerErgebnis,
  type LebensdauerParameter,
} from './rechner';

const number = (value: number, digits = 0) =>
  new Intl.NumberFormat('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
const flexible = (value: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(value);
const plural = (value: number, singular: string, pluralForm: string) => (value === 1 ? singular : pluralForm);

const range = (value: Bereich, text: (n: number) => string) => {
  const [from, to] = [text(value.min), text(value.max)];
  return from === to ? from : `${from} to ${to}`;
};
const count = (value: number) => number(sinnvollGerundet(value));
const weeks = (value: Bereich) => {
  if (value.max < WENIGER_ALS_EINE_WOCHE) return 'under 1';
  return value.min < WENIGER_ALS_EINE_WOCHE ? `up to ${count(value.max)}` : range(value, count);
};
const years = (value: number) =>
  jahreGerundet(value) > HOECHSTE_JAHRE ? `over ${HOECHSTE_JAHRE}` : flexible(jahreGerundet(value));

export function lebensdauerAnzeigeEn(
  input: LebensdauerEingabe,
  result: LebensdauerErgebnis,
  parameters: LebensdauerParameter,
) {
  const strikes = range(result.zuege, count);
  let duration = number(0);
  if (result.nutzbar) {
    const inWeeks = dauerInWochen(result);
    const span = inWeeks ? weeks(result.wochen) : range(result.jahre, years);
    const singular = /^(\D* )?1$/.test(span);
    const unit = inWeeks ? (singular ? 'week' : 'weeks') : singular ? 'year' : 'years';
    duration = `${span} ${unit}`;
  }
  const felder = {
    zuege: strikes,
    zuendungen: range(result.zuendungen, count),
    dauer: duration,
    masse_g: number(result.masse_mg / 1000, 1),
    volumen_cm3: number(result.volumen_mm3 / 1000, 2),
  };
  let satz: string;
  if (result.nutzbar) {
    satz = `The rod will last for about ${strikes} strikes, or ${duration} with your use.`;
  } else if (result.grund === 'laenge') {
    satz = 'Result: 0 strikes. Without any usable rod length there is nothing to scrape off.';
  } else if (result.grund === 'durchmesser') {
    satz = `Result: 0 strikes. The diameter of ${flexible(input.durchmesser_mm)} mm is not greater than the remaining diameter of ${flexible(parameters.rest_durchmesser_mm)} mm, at which a rod is considered spent.`;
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
  if (value === 'Nach meiner Einschätzung darf es ab diesem Alter auch ein härterer Stab sein.')
    return 'In my assessment, a harder rod is also allowed from this age.';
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
