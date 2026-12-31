// Calculation logic for both calculators. Used by the server rendering
// (components' frontmatter) and by the client scripts, so the formula exists once.
import { zahl, zahlFlexibel } from './format';

// ---------------------------------------------------------------------------
// Types for src/data/rechner.json (loose on purpose: optional fields such as
// begruendung, quelle, quellen or handmasse may be added at any time).
// ---------------------------------------------------------------------------

export type Status = 'annahme' | 'quelle' | 'gemessen' | 'regel' | (string & {});

export interface Parameter {
  label: string;
  einheit?: string;
  /** A single value or, where only a range is known, `{ min, max }`. */
  wert: number | Spanne | null;
  status?: Status;
  quelle?: unknown;
  quellen?: unknown;
  hinweis?: string | null;
  begruendung?: string | null;
  [feld: string]: unknown;
}

export interface Regler {
  label: string;
  einheit?: string;
  min: number;
  max: number;
  step: number;
  /** Finer precision than `step` that typed values and the values of a measured rod keep (length and diameter). */
  genau?: number;
  default: number;
}

export interface Spanne {
  min: number;
  /** Left out: no upper limit ("ab 200 mm"). */
  max?: number;
}

export interface Altersgruppe {
  von: number;
  bis: number;
  /** Minimum overall length of the rod (`max` left out: "ab 200 mm"). */
  laenge_mm: Spanne;
  /**
   * Origin of the rod length where it differs from the group's `status`: `regel` is the operator's rule (decision of
   * 18 December 2026: at least 20 cm for ages 5 to 8, 15 cm for 9 to 11, 12 cm for 12 to 14, 9.5 cm for 15 to 17 and
   * 7.5 cm from 18), not an assumption. The group needs no `status` of its own then.
   */
  laenge_status?: Status;
  status?: Status;
  /** Note on the group, shown in its result (for 15 to 17: the operator's assessment that a harder rod is also allowed from this age). */
  hinweis?: string | null;
  begruendung?: string | null;
  quelle?: unknown;
  quellen?: unknown;
  handmasse?: unknown;
  [feld: string]: unknown;
}

export interface RechnerDaten {
  stand?: string;
  lebensdauer: {
    parameter: Record<string, Parameter>;
    regler: Record<string, Regler>;
  };
  stablaenge_nach_alter: {
    /** Date of the operator's rule for the rod lengths (line "Stand: ..."). */
    stand?: string;
    /** Two age ranges: `kinder` on "Nach dem Feuerkurs" (the groups below 18), `erwachsene` on /rechner/ (from 18). */
    regler: { kinder: Regler; erwachsene: Regler } & Record<string, Regler>;
    altersgruppen: Altersgruppe[];
  };
}

// ---------------------------------------------------------------------------
// Status, sources and extra fields
// ---------------------------------------------------------------------------

export function statusText(status: Status | undefined | null): string {
  switch (status) {
    case 'annahme':
      return 'Annahme';
    case 'quelle':
      return 'Quelle';
    case 'gemessen':
      return 'Eigene Messung';
    case 'regel':
      return 'Meine Regel';
    default:
      return status ? String(status) : 'Ohne Angabe';
  }
}

/** True for a group whose rod length is the operator's rule (`laenge_status: regel`), not an assumption. */
export function laengeIstRegel(gruppe: { laenge_status?: Status | null }): boolean {
  return gruppe.laenge_status === 'regel';
}

export function istAnnahme(eintrag: { status?: Status | null }): boolean {
  return eintrag.status === 'annahme';
}

/** How many of the entries are still assumptions: 'alle', 'einige' or 'keine'. */
export function anteilAnnahmen(eintraege: { status?: Status | null }[]): 'alle' | 'einige' | 'keine' {
  const anzahl = eintraege.filter((e) => istAnnahme(e)).length;
  if (anzahl === 0) return 'keine';
  return anzahl === eintraege.length ? 'alle' : 'einige';
}

export interface QuelleAnzeige {
  titel: string;
  url?: string;
  abgerufen?: string;
}

function text(wert: unknown): string | undefined {
  if (typeof wert === 'string' && wert.trim()) return wert.trim();
  if (typeof wert === 'number') return String(wert);
  return undefined;
}

function hostname(adresse: string): string {
  try {
    return new URL(adresse).hostname.replace(/^www\./, '');
  } catch {
    return adresse;
  }
}

/** Normalises "quelle"/"quellen" (null, URL string, text, object or array) to a list. */
export function quellenAus(...werte: unknown[]): QuelleAnzeige[] {
  const liste: QuelleAnzeige[] = [];
  const add = (q: unknown): void => {
    if (q == null || q === '') return;
    if (Array.isArray(q)) {
      q.forEach(add);
      return;
    }
    if (typeof q === 'string') {
      const s = q.trim();
      if (/^https?:\/\//i.test(s)) liste.push({ titel: hostname(s), url: s });
      else if (s) liste.push({ titel: s });
      return;
    }
    if (typeof q === 'object') {
      const o = q as Record<string, unknown>;
      const adresse = text(o.url ?? o.link ?? o.href);
      const titel = text(o.titel ?? o.title ?? o.name) ?? (adresse ? hostname(adresse) : undefined);
      if (!titel) return;
      const gueltigeUrl = adresse && /^https?:\/\//i.test(adresse) ? adresse : undefined;
      liste.push({ titel, url: gueltigeUrl, abgerufen: text(o.abgerufen ?? o.abgerufen_am ?? o.datum) });
    }
  };
  werte.forEach(add);
  return liste;
}

const SCHLUESSEL: Record<string, string> = {
  handlaenge_cm: 'Handlänge (cm)',
  handlaenge_mm: 'Handlänge (mm)',
  handbreite_cm: 'Handbreite (cm)',
  handbreite_mm: 'Handbreite (mm)',
  laenge_mm: 'Länge (mm)',
  durchmesser_mm: 'Durchmesser (mm)',
  min: 'von',
  max: 'bis',
  quelle: 'Quelle',
  hinweis: 'Hinweis',
  begruendung: 'Begründung',
  status: 'Status',
  wert: 'Wert',
  einheit: 'Einheit',
};

function schluesselName(schluessel: string): string {
  if (SCHLUESSEL[schluessel]) return SCHLUESSEL[schluessel];
  const einheit = schluessel.match(/_(mm|cm|m|g|kg|mg)$/);
  const name = (einheit ? schluessel.slice(0, -einheit[0].length) : schluessel).replace(/_/g, ' ');
  const gross = name.charAt(0).toUpperCase() + name.slice(1);
  return einheit ? `${gross} (${einheit[1]})` : gross;
}

/** Readable text for an optional extra field of unknown shape (e.g. "handmasse"). */
export function beschreibeWert(wert: unknown): string {
  if (wert == null) return '';
  if (typeof wert === 'string') return wert;
  if (typeof wert === 'number') return zahlFlexibel(wert);
  if (typeof wert === 'boolean') return wert ? 'ja' : 'nein';
  if (Array.isArray(wert)) return wert.map(beschreibeWert).filter(Boolean).join('; ');
  if (typeof wert === 'object') {
    const o = wert as Record<string, unknown>;
    if (
      typeof o.min === 'number' &&
      (typeof o.max === 'number' || o.max === undefined) &&
      Object.keys(o).every((k) => ['min', 'max', 'einheit'].includes(k))
    ) {
      const einheit = typeof o.einheit === 'string' && o.einheit ? ` ${o.einheit}` : '';
      if (o.max === undefined) return `ab ${zahlFlexibel(o.min)}${einheit}`;
      return o.min === o.max
        ? `${zahlFlexibel(o.min)}${einheit}`
        : `${zahlFlexibel(o.min)} bis ${zahlFlexibel(o.max)}${einheit}`;
    }
    return Object.entries(o)
      .filter(([, v]) => v != null && v !== '')
      .map(([k, v]) => `${schluesselName(k)}: ${beschreibeWert(v)}`)
      .join('; ');
  }
  return String(wert);
}

// ---------------------------------------------------------------------------
// Calculator 1: how long does a ferro rod last?
// ---------------------------------------------------------------------------

export interface LebensdauerParameter {
  dichte_g_cm3: number;
  /** Material removed per strike; both ends are equal once there is a single value. */
  abtrag_mg_pro_zug: Bereich;
  rest_durchmesser_mm: number;
}

/** A range of the calculation: smaller and larger end. */
export interface Bereich {
  min: number;
  max: number;
}

export interface LebensdauerEingabe {
  /** Usable rod length: the part left for scraping, not the overall length. */
  nutzbare_laenge_cm: number;
  durchmesser_mm: number;
  zuege_pro_zuendung: number;
  zuendungen_pro_woche: number;
}

export interface LebensdauerErgebnis {
  nutzbar: boolean;
  grund: 'laenge' | 'durchmesser' | 'eingabe' | null;
  volumen_mm3: number;
  masse_mg: number;
  zuege: Bereich;
  zuendungen: Bereich;
  wochen: Bereich;
  jahre: Bereich;
}

export const WOCHEN_PRO_JAHR = 365.25 / 7;

function num(wert: unknown): number {
  const n = typeof wert === 'number' ? wert : Number(wert);
  return Number.isFinite(n) ? n : 0;
}

/** A parameter value as a range: `6` and `{ min: 6, max: 6 }` are the same. */
function alsBereich(wert: number | Spanne | null | undefined): Bereich {
  if (wert != null && typeof wert === 'object') return { min: num(wert.min), max: num(wert.max ?? wert.min) };
  return { min: num(wert), max: num(wert) };
}

export function lebensdauerParameter(daten: RechnerDaten): LebensdauerParameter {
  const p = daten.lebensdauer.parameter;
  return {
    dichte_g_cm3: num(p.dichte_g_cm3?.wert),
    abtrag_mg_pro_zug: alsBereich(p.abtrag_mg_pro_zug?.wert),
    rest_durchmesser_mm: num(p.rest_durchmesser_mm?.wert),
  };
}

export function lebensdauerStandard(daten: RechnerDaten): LebensdauerEingabe {
  const r = daten.lebensdauer.regler;
  return {
    nutzbare_laenge_cm: num(r.nutzbare_laenge_cm?.default),
    durchmesser_mm: num(r.durchmesser_mm?.default),
    zuege_pro_zuendung: num(r.zuege_pro_zuendung?.default),
    zuendungen_pro_woche: num(r.zuendungen_pro_woche?.default),
  };
}

/**
 * Rough estimate, assumes the rod wears evenly over its usable length L [mm]:
 * usable volume V = pi/4 * (d^2 - d_rest^2) * L             [mm^3]
 * mass m = V / 1000 [cm^3] * density [g/cm^3] * 1000        [mg]
 * strikes = m / wear per strike; ignitions = strikes / strikes per ignition;
 * weeks = ignitions / ignitions per week; years = weeks / (365.25 / 7)
 * With a range for the wear, the larger wear gives the smaller end of every result.
 */
export function berechneLebensdauer(e: LebensdauerEingabe, p: LebensdauerParameter): LebensdauerErgebnis {
  const laenge_mm = e.nutzbare_laenge_cm * 10;
  const nichts = { min: 0, max: 0 };
  const leer = (grund: LebensdauerErgebnis['grund']): LebensdauerErgebnis => ({
    nutzbar: false,
    grund,
    volumen_mm3: 0,
    masse_mg: 0,
    zuege: nichts,
    zuendungen: nichts,
    wochen: nichts,
    jahre: nichts,
  });
  if (!(laenge_mm > 0)) return leer('laenge');
  if (!(e.durchmesser_mm > p.rest_durchmesser_mm)) return leer('durchmesser');
  const abtrag = p.abtrag_mg_pro_zug;
  if (!(abtrag.min > 0 && abtrag.max > 0 && p.dichte_g_cm3 > 0)) return leer('eingabe');
  if (!(e.zuege_pro_zuendung > 0 && e.zuendungen_pro_woche > 0)) return leer('eingabe');
  const volumen = (Math.PI / 4) * (e.durchmesser_mm ** 2 - p.rest_durchmesser_mm ** 2) * laenge_mm;
  const masse = (volumen / 1000) * p.dichte_g_cm3 * 1000;
  const jeBereich = (b: Bereich, teiler: number): Bereich => ({ min: b.min / teiler, max: b.max / teiler });
  const zuege = { min: masse / abtrag.max, max: masse / abtrag.min };
  const zuendungen = jeBereich(zuege, e.zuege_pro_zuendung);
  const wochen = jeBereich(zuendungen, e.zuendungen_pro_woche);
  return {
    nutzbar: true,
    grund: null,
    volumen_mm3: volumen,
    masse_mg: masse,
    zuege,
    zuendungen,
    wochen,
    jahre: jeBereich(wochen, WOCHEN_PRO_JAHR),
  };
}

/**
 * Rounding of strikes, ignitions and weeks, so that a rough estimate does not look exact: hundreds from 1000, tens
 * from 100, whole numbers below.
 */
export function sinnvollGerundet(n: number): number {
  if (n >= 1000) return Math.round(n / 100) * 100;
  return n >= 100 ? Math.round(n / 10) * 10 : Math.round(n);
}

/** Years: half years below 10, whole years from there. */
export function jahreGerundet(jahre: number): number {
  return jahre < 10 ? Math.round(jahre * 2) / 2 : Math.round(jahre);
}

/** Below half a week the rounded value would be 0, which reads like the error case. */
export const WENIGER_ALS_EINE_WOCHE = 0.5;
/** Above this, the years are no longer counted. */
export const HOECHSTE_JAHRE = 100;

/** The duration is shown in weeks while its smaller end is below one year, else both ends in years. */
export function dauerInWochen(erg: Pick<LebensdauerErgebnis, 'wochen'>): boolean {
  return erg.wochen.min < WOCHEN_PRO_JAHR;
}

/** "1.700 bis 4.200", or the one value when both ends read the same. */
function alsSpanne(b: Bereich, text: (n: number) => string): string {
  const [von, bis] = [text(b.min), text(b.max)];
  return von === bis ? von : `${von} bis ${bis}`;
}

const anzahlText = (n: number) => zahl(sinnvollGerundet(n));
/** Weeks: "unter 1", "bis zu 2" where only the smaller end rounds to 0, else a range. */
const wochenSpanne = (b: Bereich) => {
  if (b.max < WENIGER_ALS_EINE_WOCHE) return 'unter 1';
  return b.min < WENIGER_ALS_EINE_WOCHE ? `bis zu ${anzahlText(b.max)}` : alsSpanne(b, anzahlText);
};
const jahreText = (n: number) =>
  jahreGerundet(n) > HOECHSTE_JAHRE ? `über ${zahl(HOECHSTE_JAHRE)}` : zahlFlexibel(jahreGerundet(n));

export interface LebensdauerAnzeige {
  satz: string;
  felder: {
    zuege: string;
    zuendungen: string;
    dauer: string;
    masse_g: string;
    volumen_cm3: string;
  };
}

/** Rounded, German-formatted ranges plus the summary sentence. */
export function lebensdauerAnzeige(
  e: LebensdauerEingabe,
  erg: LebensdauerErgebnis,
  p: LebensdauerParameter,
): LebensdauerAnzeige {
  const zuege = alsSpanne(erg.zuege, anzahlText);
  let dauer = zahl(0);
  if (erg.nutzbar) {
    const inWochen = dauerInWochen(erg);
    const spanne = inWochen ? wochenSpanne(erg.wochen) : alsSpanne(erg.jahre, jahreText);
    const einzahl = /^(\D* )?1$/.test(spanne);
    const einheit = inWochen ? (einzahl ? 'Woche' : 'Wochen') : einzahl ? 'Jahr' : 'Jahre';
    dauer = `${spanne} ${einheit}`;
  }
  const felder = {
    zuege,
    // Strikes and ignitions use the same rounding, so they agree at 1 strike per ignition.
    zuendungen: alsSpanne(erg.zuendungen, anzahlText),
    dauer,
    masse_g: zahl(erg.masse_mg / 1000, 1),
    volumen_cm3: zahl(erg.volumen_mm3 / 1000, 2),
  };
  let satz: string;
  if (erg.nutzbar) {
    satz = `Der Stab reicht für etwa ${zuege} Züge, bei deiner Nutzung also für ${dauer}.`;
  } else if (erg.grund === 'laenge') {
    satz = 'Ergebnis: 0 Züge. Ohne nutzbare Stablänge gibt es nichts abzuschaben.';
  } else if (erg.grund === 'durchmesser') {
    satz =
      `Ergebnis: 0 Züge. Der Durchmesser von ${zahlFlexibel(e.durchmesser_mm)} mm liegt nicht über dem Rest-Durchmesser von ` +
      `${zahlFlexibel(p.rest_durchmesser_mm)} mm, ab dem ein Stab als verbraucht gilt.`;
  } else {
    satz = 'Ergebnis: 0 Züge. Mit diesen Werten lässt sich nichts berechnen. Bitte prüfe die Eingaben.';
  }
  return { satz, felder };
}

// ---------------------------------------------------------------------------
// Calculator 2: rod size by age
// ---------------------------------------------------------------------------

export function findeAltersgruppe(alter: number, gruppen: Altersgruppe[]): Altersgruppe | undefined {
  return gruppen.find((g) => alter >= g.von && alter <= g.bis);
}

export function spanneText(s: Spanne | undefined, einheit = 'mm'): string {
  if (!s) return 'keine Angabe';
  if (s.max === undefined) return `ab ${zahlFlexibel(s.min)} ${einheit}`;
  return s.min === s.max
    ? `${zahlFlexibel(s.min)} ${einheit}`
    : `${zahlFlexibel(s.min)} bis ${zahlFlexibel(s.max)} ${einheit}`;
}

/** Rod length of an age group in centimetres ("ab 20 cm", "ab 9,5 cm"); the data file keeps millimetres. */
export function laengeCmText(s: Spanne | undefined): string {
  return spanneText(s && { min: s.min / 10, max: s.max === undefined ? undefined : s.max / 10 }, 'cm');
}

export function altersgruppeText(g: Altersgruppe, hoechstesAlter: number): string {
  return g.bis >= hoechstesAlter ? `ab ${g.von} Jahren` : `${g.von} bis ${g.bis} Jahre`;
}

/** The highest age of all groups (the last group reads "ab 18 Jahren"). */
export function hoechstesAlter(gruppen: Altersgruppe[]): number {
  return Math.max(0, ...gruppen.map((g) => g.bis));
}

/** Id of an age group as the set finder offers it: "9-11", for the last group "ab18". */
export function altersgruppeId(g: Altersgruppe, gruppen: Altersgruppe[]): string {
  return g.bis >= hoechstesAlter(gruppen) ? `ab${g.von}` : `${g.von}-${g.bis}`;
}

/**
 * The groups an age range shows: the ones that overlap the slider range (`kinder`: 5 to 17, `erwachsene`: from 18).
 * `gruppeIndex` of the result of `altersAnzeige()` counts in the full list of the data.
 */
export function gruppenImBereich(gruppen: Altersgruppe[], regler: Pick<Regler, 'min' | 'max'>): Altersgruppe[] {
  return gruppen.filter((g) => g.bis >= regler.min && g.von <= regler.max);
}

export interface AltersAnzeige {
  satz: string;
  laenge: string;
  begruendung: string;
  handmasse: string;
  annahme: boolean;
  gruppeIndex: number;
}

export function altersAnzeige(alter: number, gruppen: Altersgruppe[]): AltersAnzeige {
  const gruppe = findeAltersgruppe(alter, gruppen);
  const jahre = `${zahlFlexibel(alter)} ${alter === 1 ? 'Jahr' : 'Jahre'}`;
  if (!gruppe) {
    return {
      satz: `Für ${jahre} liegt noch kein Richtwert vor.`,
      laenge: 'keine Angabe',
      begruendung: '',
      handmasse: '',
      annahme: false,
      gruppeIndex: -1,
    };
  }
  const laenge = laengeCmText(gruppe.laenge_mm);
  // As long as a group is an assumption, its values are no recommendation.
  const annahme = istAnnahme(gruppe);
  const regel = laengeIstRegel(gruppe);
  const hinweis = gruppe.hinweis ? ` ${gruppe.hinweis}` : '';
  return {
    // A rule group says the rod length is my rule.
    satz:
      (regel
        ? `Richtwert für ${jahre}: Stablänge ${laenge} (meine Regel).`
        : annahme
          ? `Vorläufiger Richtwert für ${jahre} (Annahme, nicht belegt): Stablänge ${laenge}.`
          : `Richtwert für ${jahre}: Stablänge ${laenge}.`) + hinweis,
    laenge,
    begruendung: beschreibeWert(gruppe.begruendung),
    handmasse: beschreibeWert(gruppe.handmasse),
    annahme,
    gruppeIndex: gruppen.indexOf(gruppe),
  };
}

// ---------------------------------------------------------------------------
// Calculator 3: how long to cut the cord (articles with the mark <!-- rechner-schnur -->)
// ---------------------------------------------------------------------------

export type SchnurArt = 'shockcord' | 'paracord';

/** Block `schnur` of src/data/rechner.json. */
export interface SchnurDaten {
  stand: string;
  zug: { basis_cm: number; je_cm_gesamtlaenge: number; gemessener_bereich_cm: { min: number; max: number } };
  knoten: { cm: number; status: Status };
  reserve: Record<SchnurArt, { cm: number; status: Status }>;
  regler: Record<'gesamtlaenge_cm' | 'stab_cm' | 'striker_cm', Regler>;
  /** The check for paracord: the field for the smallest hole (empty as delivered) and the thickness of the cords. */
  loch: { regler: Omit<Regler, 'default'>; paracords: Paracord[] };
}

export interface Paracord {
  typ: string;
  /** Thickness of the cord. */
  mm: number;
  status: Status;
  /** Soft enough to go through a hole from this diameter on, even one not wider than the cord. */
  weich?: { ab_mm: number; status: Status };
}

export interface SchnurEingabe {
  /** Overall length of the rod. */
  gesamtlaenge_cm: number;
  /** Handle extension at the rod and at the striker: from the centre of the hole to where the cord leaves the hand. */
  stab_cm: number;
  striker_cm: number;
  art: SchnurArt;
}

export interface SchnurErgebnis {
  zug_cm: number;
  /** Finished loop from hole to hole. */
  schlaufe_cm: number;
  /** Length to cut: twice the loop plus the knot, rounded up to whole cm. */
  zuschnitt_cm: number;
  /** False outside the overall lengths that were measured. */
  gemessen: boolean;
}

/**
 * pull = base + factor * overall length of the rod (from the operator's own measurements)
 * loop = pull + extension at the rod + extension at the striker + reserve (paracord only, it does not stretch)
 * cut = 2 * (loop + knot), rounded up to whole cm
 */
export function berechneSchnur(e: SchnurEingabe, d: SchnurDaten): SchnurErgebnis {
  const zug = d.zug.basis_cm + d.zug.je_cm_gesamtlaenge * e.gesamtlaenge_cm;
  const schlaufe = zug + e.stab_cm + e.striker_cm + d.reserve[e.art].cm;
  const bereich = d.zug.gemessener_bereich_cm;
  return {
    zug_cm: zug,
    schlaufe_cm: schlaufe,
    // toFixed(6) removes floating point residue, so an exact whole number is not rounded up to the next one.
    zuschnitt_cm: Math.ceil(Number((2 * (schlaufe + d.knoten.cm)).toFixed(6))),
    gemessen: e.gesamtlaenge_cm >= bereich.min && e.gesamtlaenge_cm <= bereich.max,
  };
}

/**
 * The thickest paracord that goes through a hole of this diameter: a hole wider than the cord lets it through, and a
 * soft cord (`weich`) also goes through from its own smallest hole on.
 */
export function passendesParacord(loch_mm: number, paracords: readonly Paracord[]): Paracord | undefined {
  return paracords
    .filter((p) => p.mm < loch_mm || (p.weich !== undefined && loch_mm >= p.weich.ab_mm))
    .sort((a, b) => b.mm - a.mm)[0];
}
