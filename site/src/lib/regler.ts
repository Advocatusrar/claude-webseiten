// Client-side helpers for the calculators: keeps each range slider and its text
// field in sync, explains every correction next to the field and announces results
// to screen readers once the input pauses.
import { einheitenSchuetzen } from './einheiten';
import { mitEinheit, zahlEingabe, zahlFlexibel } from './format';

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
 * while its text is not used. Returns a getter for the current value of a slider, with `setze()` to fill it from code.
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

  root.querySelectorAll<HTMLInputElement>('input[type="range"][data-regler]').forEach((range) => {
    const name = range.dataset.regler ?? '';
    regler.set(name, range);
    const zahlFeld = root.querySelector<HTMLInputElement>(`input[data-zahl="${name}"]`);
    const hinweis = root.querySelector<HTMLElement>(`[data-hinweis="${name}"]`);
    const einheit = range.dataset.einheit ?? '';
    const min = Number(range.min);
    const max = Number(range.max);
    const step = Number(range.step) || 1;
    const genau = Number(range.dataset.genau) || 0;
    const feineste = genau || step;
    const text = (n: number) =>
      sprache === 'en'
        ? `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n)}${einheit ? ` ${einheit}` : ''}`
        : mitEinheit(n, einheit);
    const bereich =
      sprache === 'en' ? `Allowed range: ${text(min)} to ${text(max)}.` : `Erlaubt sind ${text(min)} bis ${text(max)}.`;

    const aktuell = () => wertVon(range);
    const uebernehme = (n: number) => {
      delete range.dataset.exakt;
      range.value = String(n);
      if (!genau) return;
      // Rounded to the precision; toFixed(9) removes floating point residue.
      const exakt = Number((Math.round(n / genau) * genau).toFixed(9));
      if (exakt >= min && exakt <= max && exakt !== Number(range.value)) range.dataset.exakt = String(exakt);
    };
    const feldText = () => (sprache === 'en' ? String(aktuell()) : zahlEingabe(aktuell()));
    const setzeValuetext = () => range.setAttribute('aria-valuetext', text(aktuell()));

    function melde(rohtext: string, ungueltig: boolean): void {
      const meldung = einheitenSchuetzen(rohtext);
      if (hinweis && hinweis.textContent !== meldung) hinweis.textContent = meldung;
      if (!zahlFeld) return;
      if (ungueltig) zahlFeld.setAttribute('aria-invalid', 'true');
      else zahlFeld.removeAttribute('aria-invalid');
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
        melde(sprache === 'en' ? `Please enter a number. ${bereich}` : `Bitte eine Zahl eingeben. ${bereich}`, true);
        return;
      }
      const n = leseZahl(zahlFeld.value);
      if (!Number.isFinite(n)) {
        melde(
          sprache === 'en'
            ? `Invalid number. ${bereich} Calculations continue with ${text(aktuell())}.`
            : `Keine gültige Zahl. ${bereich} Gerechnet wird weiter mit ${text(aktuell())}.`,
          true,
        );
        return;
      }
      if (n < min || n > max) {
        melde(
          sprache === 'en'
            ? `Outside the range. ${bereich} Calculations continue with ${text(aktuell())}.`
            : `Außerhalb des Bereichs. ${bereich} Gerechnet wird weiter mit ${text(aktuell())}.`,
          true,
        );
        return;
      }
      uebernehme(n);
      const gerastet = aktuell();
      melde(
        gerastet !== n
          ? sprache === 'en'
            ? `Calculating with ${text(gerastet)} (step ${text(feineste)}).`
            : `Gerechnet wird mit ${text(gerastet)} (Schrittweite ${zahlFlexibel(feineste)}).`
          : '',
        false,
      );
      setzeValuetext();
      beiAenderung();
    });

    // On leaving the field: limit to the range, snap to the step and say so.
    zahlFeld.addEventListener('change', () => {
      const n = leseZahl(zahlFeld.value);
      let meldung = '';
      if (!Number.isFinite(n)) {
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
              ? `Rounded to ${text(aktuell())} (step ${text(feineste)}).`
              : `Auf ${text(aktuell())} gerundet (Schrittweite ${zahlFlexibel(feineste)}).`;
      }
      zahlFeld.value = feldText();
      melde(meldung, false);
      setzeValuetext();
      beiAenderung();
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

/** The value a slider stands for: the exact one, if it holds one, else its own. */
function wertVon(range: HTMLInputElement): number {
  return Number(range.dataset.exakt ?? range.value);
}

export interface ReglerZugriff {
  (name: string): number;
  /** Fills slider and number field from code, without calling beiAenderung. */
  setze(name: string, wert: number): void;
}

/** The two values a measured rod fills in; also the data attributes of its option (data-<name>). */
const STAB_FELDER = ['nutzbare_laenge_cm', 'durchmesser_mm'] as const;

/**
 * Connects the choice of a measured rod (<select data-stab>, the first option with value "" is the reader's own rod)
 * with the sliders of the usable rod length and the diameter. Choosing a rod fills both and shows its line about the
 * handle ([data-stab-info]); choosing the own rod brings back the reader's own values. `abgleichen()` must be called
 * after every change by the reader: once one of the two values differs from the chosen rod, the choice jumps back to
 * the own rod and the line says so (its text is in data-geaendert). The line keeps its height then, so the slider
 * under the reader's finger does not move. `info()` is the text of the line, to be announced with the result.
 */
export function verbindeStabAuswahl(
  root: HTMLElement,
  regler: ReglerZugriff,
  beiAuswahl: () => void,
): { abgleichen: () => boolean; info: () => string } {
  const wahl = root.querySelector<HTMLSelectElement>('select[data-stab]');
  const info = root.querySelector<HTMLElement>('[data-stab-info]');
  if (!wahl || !info) return { abgleichen: () => false, info: () => '' };

  const stab = () => (wahl.value ? wahl.selectedOptions[0] : undefined);
  const stabWert = (option: HTMLOptionElement, name: string) => Number(option.getAttribute(`data-${name}`));
  // Choice and sliders have autocomplete="off", so the page starts with the own rod and the default values.
  const eigene = new Map<string, number>(STAB_FELDER.map((name) => [name, regler(name)]));

  wahl.addEventListener('change', () => {
    const option = stab();
    for (const name of STAB_FELDER) regler.setze(name, option ? stabWert(option, name) : eigene.get(name)!);
    const zeile = einheitenSchuetzen(option?.dataset.zeile ?? '');
    info.style.minHeight = '';
    info.textContent = zeile;
    info.hidden = !zeile;
    beiAuswahl();
  });

  return {
    /** True when this change made the choice jump back to the own rod. */
    abgleichen: () => {
      const option = stab();
      const springt = !!option && STAB_FELDER.some((name) => regler(name) !== stabWert(option, name));
      if (springt) {
        info.style.minHeight = `${info.offsetHeight}px`;
        info.textContent = info.dataset.geaendert ?? '';
        info.hidden = false;
        wahl.value = '';
      }
      if (!wahl.value) for (const name of STAB_FELDER) eigene.set(name, regler(name));
      return springt;
    },
    info: () => info.textContent ?? '',
  };
}

export function setzeText(root: HTMLElement, feld: string, rohtext: string): void {
  const text = einheitenSchuetzen(rohtext);
  root.querySelectorAll<HTMLElement>(`[data-feld="${feld}"]`).forEach((el) => {
    if (el.textContent !== text) el.textContent = text;
  });
}

/**
 * Screen reader announcement via the visually hidden role="status" element
 * [data-ansage] inside root. Only announces once the input has paused for 400 ms,
 * so holding an arrow key does not queue up long sentences. The visible result
 * updates immediately elsewhere; the announcement is cleared again after a while
 * so it is not read twice when browsing the page.
 */
export function erstelleAnsage(root: HTMLElement, verzoegerung = 400): (text: string, vorweg?: string) => void {
  const region = root.querySelector<HTMLElement>('[data-ansage]');
  let warten: ReturnType<typeof setTimeout> | undefined;
  let leeren: ReturnType<typeof setTimeout> | undefined;
  // Kept while further changes (dragging a slider) replace the waiting text, so it is not lost.
  let vorspann = '';
  return (text: string, vorweg = '') => {
    if (!region) return;
    if (vorweg) vorspann = /[.!?]$/.test(vorweg) ? vorweg : `${vorweg}.`;
    clearTimeout(warten);
    clearTimeout(leeren);
    warten = setTimeout(() => {
      region.textContent = vorspann ? `${vorspann} ${text}` : text;
      vorspann = '';
      leeren = setTimeout(() => {
        region.textContent = '';
      }, 7000);
    }, verzoegerung);
  };
}
