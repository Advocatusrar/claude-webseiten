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

/** Text stored in the German data file is translated explicitly; unknown text must be translated before publication. */
export function aufsichtEn(value: string | undefined): string {
  if (!value) return 'not specified';
  if (value === 'Nur mit einem Erwachsenen, der direkt daneben sitzt.')
    return 'Only with an adult sitting directly beside them.';
  if (
    value ===
    'Bei Minderjährigen entscheiden die Eltern über die Aufsicht, mehr dazu im Artikel „Feuerstahl mit Kindern“.'
  )
    return 'For minors, their parents decide on supervision. More on this in the article ‘Ferro rods with children’.';
  throw new Error('Missing English translation for supervision text');
}

/** Notes of the age groups stored in German in the data file; unknown text must be translated before publication. */
export function hinweisEn(value: string | null | undefined): string {
  if (!value) return '';
  if (value === 'Platzhalter. Wird ersetzt, sobald ich eigene Erfahrungswerte habe.')
    return 'Placeholder. I will replace this when I have my own experience.';
  if (value === 'Stab mit mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren.')
    return 'A rod at least 20 cm long overall, suitable for children from age 5.';
  if (value === 'Stab mit mindestens 7,5 cm Gesamtlänge.') return 'A rod at least 7.5 cm long overall.';
  throw new Error('Missing English translation for age group note');
}

export function altersAnzeigeEn(age: number, groups: Altersgruppe[]) {
  const index = groups.findIndex((group) => age >= group.von && age <= group.bis);
  const group = groups[index];
  const ageText = `${flexible(age)} ${plural(age, 'year', 'years')}`;
  if (!group)
    return {
      satz: `There is no guide value yet for ${ageText}.`,
      laenge: 'not specified',
      durchmesser: 'not specified',
      aufsicht: 'not specified',
      aufsichtTitel: 'Supervision',
      begruendung: '',
      handmasse: '',
      status: '',
      annahme: false,
      gruppeIndex: -1,
    };
  if (group.begruendung || group.handmasse) throw new Error('Missing English translation for age group details');
  const laenge = spanneTextEn(group.laenge_mm);
  const durchmesser = spanneTextEn(group.durchmesser_mm);
  const annahme = group.status === 'annahme';
  const regel = group.laenge_status === 'regel';
  const status: Record<string, string> = {
    annahme: 'Assumption',
    quelle: 'Source',
    gemessen: 'My own measurement',
    regel: 'My rule',
  };
  return {
    satz: regel
      ? `Guide value for ${ageText}: rod length ${laenge} (my rule). ${
          annahme
            ? `Provisional guide value for the diameter (unverified assumption): ${durchmesser}.`
            : `Guide value for the diameter: ${durchmesser}.`
        }`
      : `${annahme ? 'Provisional guide value' : 'Guide value'} for ${ageText}${annahme ? ' (unverified assumption)' : ''}: rod length ${laenge}, diameter ${durchmesser}.`,
    laenge,
    durchmesser,
    aufsicht: aufsichtEn(group.aufsicht),
    aufsichtTitel:
      annahme && group.aufsicht_status !== 'verweis' ? 'Supervision (unverified assumption)' : 'Supervision',
    begruendung: '',
    handmasse: '',
    status: regel
      ? `Length: ${status.regel.toLowerCase()}; diameter: ${group.status ? (status[group.status] ?? group.status).toLowerCase() : 'not specified'}`
      : group.status
        ? (status[group.status] ?? group.status)
        : 'Not specified',
    annahme,
    gruppeIndex: index,
  };
}
