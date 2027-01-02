// Takes the inputs of the calculators along to another page (operator, 2 January 2027): the chosen rod from the lifetime
// calculator to the cord calculator, and all inputs of a page to the page in the other language. They travel in the
// fragment of the address, like the choice of the set finder (src/lib/finder-fragment.ts): "#stab=…&alter=45&hand=links"
// on the language link, "#rechner-schnur&stab=…" on the link to the cord calculator (`a[data-schnur-link]`). Only what
// differs from the start values is in it, numbers with a decimal point. Without JavaScript, and as long as nothing
// differs, both links stay as delivered.
// The target page takes the values over through the events of the fields, so ranges, decimal separator and the hole of
// the cord calculator behave as after an input by hand, and then removes them from its address: reload starts with the
// defaults. Values from the address are only compared with the options or checked as a number within the range of the
// field; they never become markup or a selector. Nothing is stored, and a fragment is not sent to the server; it can
// stand in the history of the browser (src/texte/datenschutz.md, src/texte/en/privacy.md).
import { setzeFragment } from './finder-fragment';
import { leseZahl, ohneAnsage } from './regler';

/** Names of the radio groups in the address. A select is "stab" or "striker", a number field has its `data-zahl`. */
const GRUPPEN: Record<string, string> = { haendigkeit: 'hand', 'sr-art': 'schnur' };

interface Eingabe {
  /** Its name in the address. */
  name: string;
  /** The value to take along; undefined if it is the one the page shows by itself. */
  abweichend: () => string | undefined;
  /** Takes a value from the address over, or ignores it. */
  setze: (wert: string) => void;
}

/** The inputs of a calculator in the order in which they must be set: a chosen part fills other fields. */
function eingaben(root: HTMLElement): Eingabe[] {
  const teile = [...root.querySelectorAll<HTMLSelectElement>('select[data-stab], select[data-striker]')];
  /** What the chosen parts preset for this input: the striker of a rod, the measured values of a part. */
  const vorgaben = (name: string) =>
    teile.map((teil) => teil.selectedOptions[0]?.dataset[name]).filter((wert) => wert !== undefined);

  const auswahlen = teile.map((teil): Eingabe => {
    const name = teil.dataset.stab === undefined ? 'striker' : 'stab';
    return {
      name,
      abweichend: () => (teil.value === (vorgaben(name)[0] ?? '') ? undefined : teil.value),
      setze: (wert) => {
        if (![...teil.options].some((o) => o.value === wert)) return;
        teil.value = wert;
        teil.dispatchEvent(new Event('change'));
      },
    };
  });

  const gruppen = Object.entries(GRUPPEN).flatMap(([gruppe, name]): Eingabe[] => {
    const knoepfe = [...root.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${gruppe}"]`)];
    if (!knoepfe.length) return [];
    return [
      {
        name,
        abweichend: () => knoepfe.find((k) => k.checked && !k.defaultChecked)?.value,
        setze: (wert) => {
          const knopf = knoepfe.find((k) => k.value === wert);
          if (!knopf) return;
          knopf.checked = true;
          knopf.dispatchEvent(new Event('change'));
        },
      },
    ];
  });

  const zahlen = [...root.querySelectorAll<HTMLInputElement>('input[data-zahl]')].map((feld): Eingabe => {
    const name = feld.dataset.zahl ?? '';
    // The range stands on the slider, or on the field itself if it has none.
    const schieber = root.querySelector<HTMLInputElement>(`input[data-regler="${name}"]`);
    const min = Number(schieber?.min ?? feld.dataset.min);
    const max = Number(schieber?.max ?? feld.dataset.max);
    const darfLeer = feld.dataset.leer !== undefined;
    const gueltig = (text: string) => {
      const n = leseZahl(text);
      return text.trim() === '' ? darfLeer : n >= min && n <= max;
    };
    /** Filled by the chosen parts: the field for the hole only by two measured ones, with the smaller hole. */
    const gefuellt = () => {
      const werte = vorgaben(name).map(Number);
      return werte.length > 0 && (!darfLeer || werte.length === teile.length) ? Math.min(...werte) : undefined;
    };
    return {
      name,
      abweichend: () => {
        const n = leseZahl(feld.value);
        if (!gueltig(feld.value) || Object.is(n, gefuellt() ?? leseZahl(feld.defaultValue))) return undefined;
        return Number.isNaN(n) ? '' : String(n);
      },
      setze: (wert) => {
        // Another length than that of the chosen part would throw the choice out again.
        if (!gueltig(wert) || (!darfLeer && gefuellt() !== undefined)) return;
        feld.value = wert;
        feld.dispatchEvent(new Event('input'));
        feld.dispatchEvent(new Event('change'));
      },
    };
  });

  return [...auswahlen, ...gruppen, ...zahlen];
}

const alleRechner = () => [...document.querySelectorAll<HTMLElement>('[data-rechner]')];

/**
 * The values in the address of the page, which is cleaned at once: if they follow the anchor of a calculator, the jump
 * to it is done here (the browser does not know "rechner-schnur&stab=…"), else no fragment is left; the history gets no
 * new entry. A fragment without "name=" of an input on this page, such as an anchor, is none of these and stays.
 */
function ausAdresse(): URLSearchParams {
  const teile = location.hash.replace(/^#/, '').split('&');
  const werte = new URLSearchParams(teile.filter((teil) => teil.includes('=')).join('&'));
  const rechner = alleRechner();
  if (!rechner.flatMap(eingaben).some(({ name }) => werte.has(name))) return new URLSearchParams();
  const anker = rechner.map((root) => root.getAttribute('aria-labelledby')).find((id) => id === teile[0]);
  if (anker) location.replace(`#${anker}`);
  else history.replaceState(history.state, '', `${location.pathname}${location.search}`);
  return werte;
}

/** Puts the inputs of all calculators of the page on its language link, the chosen rod on its link to the cord calculator. */
function schreibe(): void {
  const werte = new URLSearchParams();
  for (const { name, abweichend } of alleRechner().flatMap(eingaben)) {
    const wert = abweichend();
    if (wert !== undefined) werte.set(name, wert);
  }
  const text = werte.toString();
  setzeFragment(
    document.querySelectorAll<HTMLAnchorElement>('.sprachwahl a[hreflang]:not([aria-current])'),
    text ? `#${text}` : '',
  );
  // A rod without a hole for a cord is no option there: the cord calculator ignores it.
  const stab = werte.get('stab');
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-schnur-link]'))
    setzeFragment([link], `${link.hash.split('&')[0]}${stab ? `&${new URLSearchParams({ stab })}` : ''}`);
}

// Read once, by the first calculator of the page: another one on it takes its values from here.
let mitgebracht: URLSearchParams | undefined;

/**
 * Called by every calculator once its own listeners are connected: takes over the values that came in the address and
 * keeps the links up to date. The listeners on the calculator itself run after those of its fields.
 */
export function verbindeUebergabe(root: HTMLElement): void {
  const werte = (mitgebracht ??= ausAdresse());
  ohneAnsage(() => {
    for (const { name, setze } of eingaben(root)) {
      const wert = werte.get(name);
      if (wert !== null) setze(wert);
    }
  });
  schreibe();
  root.addEventListener('input', schreibe);
  root.addEventListener('change', schreibe);
}
