// Client-side helpers for the calculators: keeps each range slider and its text
// field in sync, explains every correction next to the field and announces results
// to screen readers once the input pauses.
import { einheitenSchuetzen } from './einheiten';
import { mitEinheit, zahlEingabe, zahlFlexibel } from './format';

/** How long typing has to pause before a hint about a value that may still be unfinished shows. */
const TIPPPAUSE_MS = 800;
/** After a finger has lifted, its "mousedown" follows within this time or not at all. */
const NACH_DEM_FINGER_MS = 400;

// A tap or click elsewhere leaves a number field already on "mousedown". A hint that changes its height then moves the
// target away before "mouseup", and the press is lost: hint texts wait until the press is over. The same goes for
// everything else that may change its height when a field is left: other lines and the result (see zeigeAn).
// A finger sends "mousedown" and "mouseup" only once it has lifted, but its press starts when it touches the page: a
// hint due while it rests there (see meldeNachPause) would move the target as well.
let gedrueckt = false;
let fingerWeg: ReturnType<typeof setTimeout> | undefined;
// Set while a number field reports its value on being left, to tell that change from one by a slider.
let feldVerlassen = false;
// The slider under the present press, if any.
let gedrueckterSchieber: HTMLInputElement | undefined;
const aufgeschoben = new Map<HTMLElement, () => void>();

export function nachDemDruck(element: HTMLElement, aendern: () => void): void {
  if (gedrueckt) {
    aufgeschoben.set(element, aendern);
    return;
  }
  aufgeschoben.delete(element);
  aendern();
}

/**
 * A visible change that a recalculation brings: after the press if one has just left a number field, since a corrected
 * value may make the result shorter or longer. Else at once, so a dragged slider shows its result while it moves; a
 * change still waiting for the element is dropped then, so it cannot overwrite the newer one. At once also if the press
 * holds a slider and the element comes after it: it does not push the slider down, and that press may last.
 */
export function zeigeAn(element: HTMLElement, aendern: () => void): void {
  const dahinter =
    gedrueckterSchieber && gedrueckterSchieber.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING;
  if (feldVerlassen && !dahinter) {
    nachDemDruck(element, aendern);
    return;
  }
  aufgeschoben.delete(element);
  aendern();
}

function finger(e: PointerEvent): void {
  if (e.pointerType === 'mouse') return;
  clearTimeout(fingerWeg);
  if (e.type === 'pointerdown') gedrueckt = true;
  else fingerWeg = setTimeout(losgelassen, NACH_DEM_FINGER_MS);
}

function drueckt(e: MouseEvent): void {
  // Not a <select>: it opens on the press, and its list may swallow the "mouseup".
  if (e.button !== 0 || e.target instanceof HTMLSelectElement) return;
  clearTimeout(fingerWeg);
  gedrueckt = true;
  gedrueckterSchieber = e.target instanceof HTMLInputElement && e.target.type === 'range' ? e.target : undefined;
}

function losgelassen(): void {
  if (!gedrueckt) return;
  gedrueckt = false;
  gedrueckterSchieber = undefined;
  // In a task of its own: the "click" follows "mouseup" within the same one.
  setTimeout(() => {
    if (gedrueckt) return;
    aufgeschoben.forEach((aendern) => aendern());
    aufgeschoben.clear();
  });
}

/** Adding the same listener again has no effect, so every calculator may call this. */
function beobachteDruck(): void {
  window.addEventListener('pointerdown', finger, true);
  window.addEventListener('pointerup', finger, true);
  window.addEventListener('mousedown', drueckt, true);
  // A drag, a cancelled pointer and a context menu end a press without "mouseup"; a key ends it before it leaves a field.
  for (const art of ['mouseup', 'pointercancel', 'dragstart', 'contextmenu', 'keydown'])
    window.addEventListener(art, losgelassen, true);
  // The window itself, no capture: the "blur" of a field must not count.
  window.addEventListener('blur', losgelassen);
}

/** Reads "7,5" or "7.5" (spaces ignored). Returns NaN for anything else. */
export function leseZahl(text: string): number {
  const t = text.replace(/\s+/g, '').replace(',', '.');
  return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t) ? Number(t) : Number.NaN;
}

/**
 * Connects every <input type="range" data-regler="name"> inside root with its text
 * field <input data-zahl="name"> (type="text", inputmode="decimal", accepts a decimal
 * comma) and calls beiAenderung on every change of the value used for calculating.
 * A hint element [data-hinweis="name"] next to the field says when a value is invalid,
 * limited to the allowed range or rounded to the step; the field gets aria-invalid
 * while its text is not used. While typing, what may only be the start of a value (nothing yet, a lone decimal
 * separator, a number outside the range such as "1" on the way to "12") is said after a short pause, so the hint does
 * not flash and move the page. A press that leaves the field changes the hint only once it is over (see nachDemDruck).
 * The field is corrected and, if that changes the value used, beiAenderung is called at once all the same: what it shows
 * goes through setzeText or zeigeAn, which wait for the end of that press.
 * Returns a getter for the current value of a slider, with `setze()` to fill it from code.
 *
 * A number field with data-leer may be empty: its value is then NaN, without a hint.
 *
 * With data-genau (finer than the step) typed and filled values keep that precision, although the slider itself moves
 * in steps: the exact value is then held in data-exakt and calculated with, until the reader moves the slider.
 */
export function verbindeRegler(
  root: HTMLElement,
  beiAenderung: () => void,
  sprache: 'de' | 'en' = 'de',
): ReglerZugriff {
  const regler = new Map<string, HTMLInputElement>();
  const setzer = new Map<string, (n: number) => void>();
  beobachteDruck();

  // A number field without a slider (input[data-zahl][data-min]) gets a slider that is not in the page: it holds
  // range, step and value, so both kinds of field behave alike.
  [
    ...root.querySelectorAll<HTMLInputElement>('input[type="range"][data-regler]'),
    ...Array.from(root.querySelectorAll<HTMLInputElement>('input[data-zahl][data-min]'), ohneSchieber),
  ].forEach((range) => {
    const name = range.dataset.regler ?? '';
    regler.set(name, range);
    const zahlFeld = root.querySelector<HTMLInputElement>(`input[data-zahl="${name}"]`);
    const hinweis = root.querySelector<HTMLElement>(`[data-hinweis="${name}"]`);
    const einheit = range.dataset.einheit ?? '';
    const min = Number(range.min);
    const max = Number(range.max);
    const step = Number(range.step) || 1;
    const genau = Number(range.dataset.genau) || 0;
    const leerErlaubt = range.dataset.leer !== undefined;
    const feineste = genau || step;
    const zahlEn = (n: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n);
    const text = (n: number) =>
      sprache === 'en' ? `${zahlEn(n)}${einheit ? ` ${einheit}` : ''}` : mitEinheit(n, einheit);
    const bereich =
      sprache === 'en' ? `Allowed range: ${text(min)} to ${text(max)}.` : `Erlaubt sind ${text(min)} bis ${text(max)}.`;
    // Only the short units read right everywhere: "mit 30 Jahre" (German "mit" takes the dative) and "step 1 years" do not.
    const kurz = einheit === 'mm' || einheit === 'cm';
    const mitWert = (n: number) => (kurz ? text(n) : `dem Wert ${zahlFlexibel(n)}`);
    const schrittEn = kurz ? text(feineste) : zahlEn(feineste);

    const aktuell = () => wertVon(range);
    const uebernehme = (n: number) => {
      delete range.dataset.exakt;
      // A slider cannot be empty: the missing value of an optional field is held beside it.
      if (leerErlaubt && Number.isNaN(n)) {
        range.dataset.exakt = 'NaN';
        return;
      }
      range.value = String(n);
      if (!genau) return;
      // Rounded to the precision; toFixed(9) removes floating point residue.
      const exakt = Number((Math.round(n / genau) * genau).toFixed(9));
      if (exakt >= min && exakt <= max && exakt !== Number(range.value)) range.dataset.exakt = String(exakt);
    };
    const feldText = () => {
      if (Number.isNaN(aktuell())) return '';
      return sprache === 'en' ? String(aktuell()) : zahlEingabe(aktuell());
    };
    // "Calculations continue with …" after a value that is not used; nothing to say for an empty optional field.
    const weiter = () => {
      if (Number.isNaN(aktuell())) return '';
      return sprache === 'en'
        ? ` Calculations continue with ${text(aktuell())}.`
        : ` Gerechnet wird weiter mit ${mitWert(aktuell())}.`;
    };
    const setzeValuetext = () => range.setAttribute('aria-valuetext', text(aktuell()));

    let wartend: ReturnType<typeof setTimeout> | undefined;
    // Every message replaces one that is still waiting for the typing pause or for the end of a press. With `erneut` the
    // text node is replaced even if the words are the same: only a change of the DOM is announced again.
    function melde(rohtext: string, ungueltig: boolean, erneut = false): void {
      clearTimeout(wartend);
      const meldung = einheitenSchuetzen(rohtext);
      if (hinweis)
        nachDemDruck(hinweis, () => {
          if (erneut || hinweis.textContent !== meldung) hinweis.textContent = meldung;
        });
      if (!zahlFeld) return;
      if (ungueltig) zahlFeld.setAttribute('aria-invalid', 'true');
      else zahlFeld.removeAttribute('aria-invalid');
    }

    // Until then the field and its hint stay as they are; a valid value or leaving the field cancels this.
    function meldeNachPause(rohtext: string): void {
      clearTimeout(wartend);
      wartend = setTimeout(() => melde(rohtext, true), TIPPPAUSE_MS);
    }

    setzer.set(name, (n) => {
      uebernehme(n);
      if (zahlFeld) zahlFeld.value = feldText();
      melde('', false);
      setzeValuetext();
    });

    range.addEventListener('input', () => {
      delete range.dataset.exakt;
      if (zahlFeld) zahlFeld.value = feldText();
      melde('', false);
      setzeValuetext();
      beiAenderung();
    });

    setzeValuetext();
    if (!zahlFeld) return;

    // While typing: use valid values at once (snapped to the step), explain the rest.
    zahlFeld.addEventListener('input', () => {
      if (zahlFeld.value.trim() === '') {
        if (leerErlaubt) {
          uebernehme(Number.NaN);
          melde('', false);
          beiAenderung();
          return;
        }
        meldeNachPause(sprache === 'en' ? `Please enter a number. ${bereich}` : `Bitte eine Zahl eingeben. ${bereich}`);
        return;
      }
      const n = leseZahl(zahlFeld.value);
      if (!Number.isFinite(n)) {
        const meldung =
          sprache === 'en' ? `Invalid number. ${bereich}${weiter()}` : `Keine gültige Zahl. ${bereich}${weiter()}`;
        // A lone separator is the start of ",5".
        if (/^[,.]$/.test(zahlFeld.value.trim())) meldeNachPause(meldung);
        else melde(meldung, true);
        return;
      }
      if (n < min || n > max) {
        meldeNachPause(
          sprache === 'en'
            ? `Outside the range. ${bereich}${weiter()}`
            : `Außerhalb des Bereichs. ${bereich}${weiter()}`,
        );
        return;
      }
      uebernehme(n);
      const gerastet = aktuell();
      melde(
        gerastet !== n
          ? sprache === 'en'
            ? `Calculating with ${text(gerastet)} (step ${schrittEn}).`
            : `Gerechnet wird mit ${mitWert(gerastet)} (Schrittweite ${zahlFlexibel(feineste)}).`
          : '',
        false,
      );
      setzeValuetext();
      beiAenderung();
    });

    // On leaving the field: limit to the range, snap to the step and say so.
    zahlFeld.addEventListener('change', () => {
      const vorher = aktuell();
      const n = leseZahl(zahlFeld.value);
      let meldung = '';
      if (leerErlaubt && zahlFeld.value.trim() === '') {
        uebernehme(Number.NaN);
      } else if (!Number.isFinite(n)) {
        if (Number.isNaN(aktuell())) meldung = sprache === 'en' ? 'Invalid number.' : 'Keine gültige Zahl.';
        else
          meldung =
            sprache === 'en'
              ? `Invalid number, reset to ${text(aktuell())}.`
              : `Keine gültige Zahl, zurückgesetzt auf ${text(aktuell())}.`;
      } else {
        const begrenzt = Math.min(max, Math.max(min, n));
        uebernehme(begrenzt);
        if (begrenzt !== n)
          meldung =
            sprache === 'en'
              ? `Limited to ${text(aktuell())}. ${bereich}`
              : `Auf ${text(aktuell())} begrenzt. ${bereich}`;
        else if (aktuell() !== n)
          meldung =
            sprache === 'en'
              ? `Rounded to ${text(aktuell())} (step ${schrittEn}).`
              : `Auf ${text(aktuell())} gerundet (Schrittweite ${zahlFlexibel(feineste)}).`;
      }
      zahlFeld.value = feldText();
      // A correction is said again, also when the same one is still shown from the time before.
      melde(meldung, false, meldung !== '');
      setzeValuetext();
      // Typing has already shown and announced a value that stays the same. Object.is: NaN is an empty field.
      if (Object.is(aktuell(), vorher)) return;
      feldVerlassen = true;
      try {
        beiAenderung();
      } finally {
        feldVerlassen = false;
      }
    });

    // Keep both fields equal if the browser restored form state (back button).
    zahlFeld.value = feldText();
  });

  const wert = (name: string) => {
    const range = regler.get(name);
    return range ? wertVon(range) : Number.NaN;
  };
  return Object.assign(wert, { setze: (name: string, n: number) => setzer.get(name)?.(n) });
}

function ohneSchieber(feld: HTMLInputElement): HTMLInputElement {
  const range = document.createElement('input');
  range.type = 'range';
  range.min = feld.dataset.min ?? '';
  range.max = feld.dataset.max ?? '';
  range.step = feld.dataset.step ?? '';
  range.value = String(leseZahl(feld.defaultValue));
  if (feld.dataset.leer !== undefined) {
    range.dataset.leer = '';
    if (!feld.defaultValue) range.dataset.exakt = 'NaN';
  }
  range.dataset.regler = feld.dataset.zahl;
  range.dataset.einheit = feld.dataset.einheit;
  return range;
}

/** The value a slider stands for: the exact one, if it holds one, else its own. */
function wertVon(range: HTMLInputElement): number {
  return Number(range.dataset.exakt ?? range.value);
}

export interface ReglerZugriff {
  (name: string): number;
  /** Fills slider and number field from code, without calling beiAenderung. */
  setze(name: string, wert: number): void;
}

/** A choice of a measured part: its <select>, the line below it and the fields it fills (data-<name> of its options). */
export interface Teil {
  wahl: string;
  info: string;
  felder: readonly string[];
}

/** The rod of the lifetime calculator. */
const STAB: Teil = {
  wahl: 'select[data-stab]',
  info: '[data-stab-info]',
  felder: ['nutzbare_laenge_cm', 'durchmesser_mm'],
};

/**
 * Connects the choice of a measured rod (<select data-stab>, the first option with value "" is the reader's own rod)
 * with the sliders of the usable rod length and the diameter. Choosing a rod fills both and shows its line about the
 * handle ([data-stab-info]); choosing the own rod brings back the reader's own values. `abgleichen()` must be called
 * after every change by the reader: once one of the two values differs from the chosen rod, the choice jumps back to
 * the own rod and the line says so (its text is in data-geaendert). A line that is shown changes at once while a slider
 * is dragged or a value is typed, and does not shrink then, so the slider under the reader's finger does not move up
 * (words that wrap to more lines still move it down). When a press leaves a number field, and always for a hidden line,
 * the line changes only once the press is over (see zeigeAn), else the target of the press moves; if that press goes on
 * to drag a slider, a visible line changes with the first move, as in any drag. `info()` is the text of the line, to be
 * announced with the result, also while the line still waits.
 * Without `teil` it is the rod of the lifetime calculator; the cord calculator passes its rod and its striker.
 */
export function verbindeStabAuswahl(
  root: HTMLElement,
  regler: ReglerZugriff,
  beiAuswahl: () => void,
  teil: Teil = STAB,
): { abgleichen: () => boolean; info: () => string } {
  const wahl = root.querySelector<HTMLSelectElement>(teil.wahl);
  const info = root.querySelector<HTMLElement>(teil.info);
  if (!wahl || !info) return { abgleichen: () => false, info: () => '' };

  const stab = () => (wahl.value ? wahl.selectedOptions[0] : undefined);
  const stabWert = (option: HTMLOptionElement, name: string) => Number(option.getAttribute(`data-${name}`));
  // Choice and sliders have autocomplete="off", so the page starts with the own rod and the default values.
  const eigene = new Map<string, number>(teil.felder.map((name) => [name, regler(name)]));

  // The text of the line; the element itself may be changed later (see nachDemDruck).
  let text = '';

  wahl.addEventListener('change', () => {
    const option = stab();
    for (const name of teil.felder) regler.setze(name, option ? stabWert(option, name) : eigene.get(name)!);
    const zeile = einheitenSchuetzen(option?.dataset.zeile ?? '');
    text = zeile;
    nachDemDruck(info, () => {
      info.style.minHeight = '';
      info.textContent = zeile;
      info.hidden = !zeile;
    });
    beiAuswahl();
  });

  return {
    /** True when this change made the choice jump back to the own rod. */
    abgleichen: () => {
      const option = stab();
      const springt = !!option && teil.felder.some((name) => regler(name) !== stabWert(option, name));
      if (springt) {
        text = info.dataset.geaendert ?? '';
        wahl.value = '';
      }
      // Also a line still waiting since the press left a number field: a slider dragged in that press shows it.
      if (springt || aufgeschoben.has(info)) {
        const zeile = text;
        const schreibe = () => {
          info.style.minHeight = `${info.offsetHeight}px`;
          info.textContent = zeile;
          info.hidden = !zeile;
        };
        if (info.hidden) nachDemDruck(info, schreibe);
        else zeigeAn(info, schreibe);
      }
      if (!wahl.value) for (const name of teil.felder) eigene.set(name, regler(name));
      return springt;
    },
    info: () => text,
  };
}

export function setzeText(root: HTMLElement, feld: string, rohtext: string): void {
  const text = einheitenSchuetzen(rohtext);
  root.querySelectorAll<HTMLElement>(`[data-feld="${feld}"]`).forEach((el) => {
    zeigeAn(el, () => {
      if (el.textContent !== text) el.textContent = text;
    });
  });
}

/** What is read before a result: a text, or a function that gives it when it is read. */
export type Vorweg = string | (() => string);

// Set while values that came with the address are taken over (ohneAnsage).
let still = false;

/** Runs `tun` without an announcement: a page that opens with values brought along is read like any other page. */
export function ohneAnsage(tun: () => void): void {
  still = true;
  try {
    tun();
  } finally {
    still = false;
  }
}

/**
 * Screen reader announcement via the visually hidden role="status" element
 * [data-ansage] inside root. Only announces once the input has paused for 400 ms,
 * so holding an arrow key does not queue up long sentences. The visible result
 * updates immediately elsewhere; the announcement is cleared again after a while
 * so it is not read twice when browsing the page. `vorweg` is read before the text. Given as a function, it is asked
 * only then: a choice made in the meantime may have overtaken it.
 */
export function erstelleAnsage(root: HTMLElement, verzoegerung = 400): (text: string, vorweg?: Vorweg) => void {
  const region = root.querySelector<HTMLElement>('[data-ansage]');
  let warten: ReturnType<typeof setTimeout> | undefined;
  let leeren: ReturnType<typeof setTimeout> | undefined;
  // Kept while further changes (dragging a slider) replace the waiting text, so it is not lost.
  let vorspann: Vorweg = '';
  return (text: string, vorweg: Vorweg = '') => {
    if (!region || still) return;
    if (vorweg) vorspann = vorweg;
    clearTimeout(warten);
    clearTimeout(leeren);
    warten = setTimeout(() => {
      const zuerst = typeof vorspann === 'function' ? vorspann() : vorspann;
      vorspann = '';
      region.textContent = zuerst ? `${zuerst}${/[.!?]$/.test(zuerst) ? '' : '.'} ${text}` : text;
      leeren = setTimeout(() => {
        region.textContent = '';
      }, 7000);
    }, verzoegerung);
  };
}
