// The announcement for screen readers of the calculators (erstelleAnsage in src/lib/regler.ts): a moment after the last
// change the live region gets the result, and seven seconds later it is emptied again. Since 22 December 2026 the
// lifetime calculator passes a text to be read before the result (the line of the chosen rod, or that the choice
// jumped back to „Eigener Stab“): it ends with a full stop and is not lost when further changes follow quickly (dragging
// a slider), but read once, before the result that is announced at last. The age calculator calls it with the sentence
// alone, and its announcement is the sentence, word for word, as before. In the browser: tests/e2e/rechner.spec.ts.
// Since 28 December 2026 the text before the result may be a function, asked only when the announcement is read: a
// choice made in the meantime (another rod quickly chosen with the arrow keys, or „Eigener Stab“, which has no line)
// overtakes the line of the rod chosen before, which is then not read. In the browser: tests/e2e/regler-hinweis.spec.ts.
// Since 2 January 2027 values brought in the address are taken over inside ohneAnsage (src/lib/rechner-uebergabe.ts):
// what is asked for inside it is not announced, neither then nor later, and no text before a result is kept from it;
// after it, and also after it ended with an error, announcements are as before. On the real markup:
// rechner-uebergabe.test.ts; in the browser: tests/e2e/rechner-uebergabe.spec.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { erstelleAnsage, ohneAnsage } from '../../src/lib/regler';

/** A calculator box with a live region, without a DOM: erstelleAnsage only looks the region up and sets its text. */
function box() {
  const region = { textContent: '' };
  const root = { querySelector: (s: string) => (s === '[data-ansage]' ? region : null) } as unknown as HTMLElement;
  return { region, ansage: erstelleAnsage(root) };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('announcement of the calculators', () => {
  it('the sentence alone, as the age calculator gives it: after 400 ms word for word, emptied 7 s later', () => {
    const { region, ansage } = box();
    ansage('Richtwert für 30 Jahre: Stablänge ab 7,5 cm (meine Regel).');
    vi.advanceTimersByTime(399);
    expect(region.textContent).toBe('');
    vi.advanceTimersByTime(1);
    expect(region.textContent).toBe('Richtwert für 30 Jahre: Stablänge ab 7,5 cm (meine Regel).');
    vi.advanceTimersByTime(6999);
    expect(region.textContent).toBe('Richtwert für 30 Jahre: Stablänge ab 7,5 cm (meine Regel).');
    vi.advanceTimersByTime(1);
    expect(region.textContent).toBe('');
  });

  it('only the last of several quick changes is announced', () => {
    const { region, ansage } = box();
    ansage('Eins.');
    vi.advanceTimersByTime(200);
    ansage('Zwei.');
    vi.advanceTimersByTime(399);
    expect(region.textContent).toBe('');
    vi.advanceTimersByTime(1);
    expect(region.textContent).toBe('Zwei.');
  });

  it('the line of the rod comes first, with a full stop added; one that ends with one keeps it', () => {
    const { region, ansage } = box();
    ansage(
      'Der Stab reicht für etwa 1.700 bis 4.200 Züge.',
      'Nutzbare Grifflänge 4 cm, Paracordverlängerung am Stab 6,5 cm',
    );
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe(
      'Nutzbare Grifflänge 4 cm, Paracordverlängerung am Stab 6,5 cm. Der Stab reicht für etwa 1.700 bis 4.200 Züge.',
    );
    ansage('Ergebnis.', 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“. Ergebnis.');
    ansage('Result.', 'Value changed: the choice is now ‘Your own rod’.');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Value changed: the choice is now ‘Your own rod’. Result.');
  });

  it('the text before the result is not lost when quick changes without one follow, and is read only once', () => {
    const { region, ansage } = box();
    ansage('Ergebnis 1.', 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.');
    vi.advanceTimersByTime(100);
    ansage('Ergebnis 2.', '');
    vi.advanceTimersByTime(100);
    ansage('Ergebnis 3.');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“. Ergebnis 3.');
    // the next change without a text before it: the result alone
    ansage('Ergebnis 4.', '');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Ergebnis 4.');
    // a newer text before the result replaces the older one
    ansage('Ergebnis 5.', 'Zeile A');
    ansage('Ergebnis 6.', 'Zeile B');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Zeile B. Ergebnis 6.');
  });

  it('a text before the result given as a function is asked once, when the announcement is read: what it says then is read', () => {
    const { region, ansage } = box();
    let zeile = 'Nutzbare Grifflänge 6,4 cm, Paracordverlängerung am Stab 5 cm';
    let gefragt = 0;
    const info = () => {
      gefragt += 1;
      return zeile;
    };
    ansage('Ergebnis 1.', info);
    vi.advanceTimersByTime(100);
    // „Eigener Stab“ chosen at once after: it has no line
    zeile = '';
    ansage('Ergebnis 2.', info);
    vi.advanceTimersByTime(399);
    expect([region.textContent, gefragt], 'nothing read yet, the function not asked').toEqual(['', 0]);
    vi.advanceTimersByTime(1);
    expect([region.textContent, gefragt], 'the result alone, the function asked once').toEqual(['Ergebnis 2.', 1]);
    // another rod chosen at once after one: its line, with a full stop added
    zeile = 'Nutzbare Grifflänge 4 cm';
    ansage('Ergebnis 3.', info);
    zeile = 'Nutzbare Grifflänge 8,6 cm, Paracordverlängerung am Stab 2 cm';
    ansage('Ergebnis 4.', info);
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Nutzbare Grifflänge 8,6 cm, Paracordverlängerung am Stab 2 cm. Ergebnis 4.');
    expect(gefragt, 'asked once more').toBe(2);
  });

  it('a function before the result is kept while quick changes without one follow (a dragged slider), and read once', () => {
    const { region, ansage } = box();
    ansage('Ergebnis 1.', () => 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.');
    vi.advanceTimersByTime(100);
    ansage('Ergebnis 2.', '');
    vi.advanceTimersByTime(100);
    ansage('Ergebnis 3.');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“. Ergebnis 3.');
    ansage('Ergebnis 4.', '');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Ergebnis 4.');
  });

  it('a box without a live region announces nothing and does not fail', () => {
    const root = { querySelector: () => null } as unknown as HTMLElement;
    const ansage = erstelleAnsage(root);
    expect(() => {
      ansage('Text.', 'Zeile');
      vi.advanceTimersByTime(10000);
    }).not.toThrow();
  });

  it('inside ohneAnsage nothing is announced and no text before a result is kept; afterwards as before, also after an error inside', () => {
    const { region, ansage } = box();
    ohneAnsage(() => ansage('Mitgebracht.', 'Zeile des Stabs'));
    // at the time it would be announced, and long after (an announcement is emptied after 7 s)
    vi.advanceTimersByTime(400);
    expect(region.textContent, 'after 400 ms').toBe('');
    vi.advanceTimersByTime(9600);
    expect(region.textContent, 'after 10 s').toBe('');
    ansage('Danach.');
    vi.advanceTimersByTime(400);
    expect(region.textContent, 'no line kept from inside').toBe('Danach.');
    expect(() =>
      ohneAnsage(() => {
        throw new Error('Feld');
      }),
    ).toThrow('Feld');
    ansage('Nach dem Fehler.');
    vi.advanceTimersByTime(400);
    expect(region.textContent).toBe('Nach dem Fehler.');
  });
});
