// The announcement for screen readers of the calculators (erstelleAnsage in src/lib/regler.ts): a moment after the last
// change the live region gets the result, and seven seconds later it is emptied again. Since 22 December 2026 the
// lifetime calculator passes a text to be read before the result (the line of the chosen rod, or that the choice
// jumped back to „Eigener Stab“): it ends with a full stop and is not lost when further changes follow quickly (dragging
// a slider), but read once, before the result that is announced at last. The age calculator calls it with the sentence
// alone, and its announcement is the sentence, word for word, as before. In the browser: tests/e2e/rechner.spec.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { erstelleAnsage } from '../../src/lib/regler';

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

  it('a box without a live region announces nothing and does not fail', () => {
    const root = { querySelector: () => null } as unknown as HTMLElement;
    const ansage = erstelleAnsage(root);
    expect(() => {
      ansage('Text.', 'Zeile');
      vi.advanceTimersByTime(10000);
    }).not.toThrow();
  });
});
