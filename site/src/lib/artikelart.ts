// Which label an article carries: with own test results (ignition tests), with own measurements
// (dimensions, weights, edges and observations in use, but no ignition tests), or a background article without either.
// One rule for the article page, the article lists and the Markdown version.

export type Artikelart = 'tests' | 'messungen' | 'grundlagen';

/** Test results beat measurements: an article with ignition tests is labelled as such. */
export function artikelart(d: { testbasiert?: boolean; messungen?: boolean }): Artikelart {
  if (d.testbasiert) return 'tests';
  if (d.messungen) return 'messungen';
  return 'grundlagen';
}
