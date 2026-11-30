// Target groups: "Einsteiger" and "Hersteller" exist in addition to all previous groups, each
// with its display name. Runs in "npm test" (pre-push hook); the browser tests in
// tests/e2e/zielgruppen.spec.ts check the pages, the order and the indexing.
import { describe, expect, it } from 'vitest';
import { ZIELGRUPPEN, ZIELGRUPPEN_IDS } from '../../src/lib/labels';

const BISHER = {
  outdoor: 'Outdoor',
  bushcraft: 'Bushcraft',
  selbstversorger: 'Selbstversorger',
  survival: 'Survival',
  'eltern-kinder': 'Eltern und Kinder',
  linkshaender: 'Linkshänder',
};
const NEU = { einsteiger: 'Einsteiger', hersteller: 'Hersteller' };
const ERWARTET: Record<string, string> = { ...BISHER, ...NEU };

describe('ZIELGRUPPEN', () => {
  it('has Einsteiger and Hersteller in addition to all previous groups, each once', () => {
    // sorted comparison: a missing, extra or repeated group fails
    expect([...ZIELGRUPPEN_IDS].sort()).toEqual(Object.keys(ERWARTET).sort());
  });

  it.each(Object.entries(ERWARTET))('%s is shown as "%s" with a description', (id, name) => {
    const info = (ZIELGRUPPEN as Record<string, { name: string; text: string } | undefined>)[id];
    expect(info?.name).toBe(name);
    expect(info?.text.trim().length).toBeGreaterThan(0);
  });
});
