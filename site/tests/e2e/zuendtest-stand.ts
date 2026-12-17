// Sentences that report the state of the ignition tests, which the site no longer says anywhere: the operator's
// decision of 17 December 2026 (answer 5 to the outline of package 2, "Zündtests nirgends als Stand erwähnen"). Shared by
// the guard over the rendered pages and their branches (tests/unit/zuendtest-stand.test.ts) and the check of every
// delivered text (tests/e2e/messdaten.spec.ts, the crawl of the site).
//
// - ZUENDTEST_STAND: a sentence that says ignition tests are not published (yet), in German or English, in any order of
//   the words within one sentence (no full stop, semicolon or bracket between them).
// - OHNE_ZUENDTESTS: "ohne Zündtests" / "without ignition tests" as a status of the measurements; only for the comparison
//   pages and the set finder: the test method describes its section "Messungen ohne Zündtest" with these words.
// - ALTE_SAETZE: the sentences of this kind that stood on main at c85bc06 (before the decision), as a control that the
//   patterns find each of them.

/** A sentence saying that ignition tests are not published (yet). */
export const ZUENDTEST_STAND: RegExp[] = [
  /\bZündtests?\b[^.!?;()]*\bnicht\s+veröffentlicht/i,
  /\bnicht\s+veröffentlicht\b[^.!?;()]*\bZündtests?\b/i,
  /\bignition\s+tests?\b[^.!?;()]*\bnot\s+(?:yet\s+)?(?:been\s+)?published/i,
  /\bnot\s+(?:yet\s+)?(?:been\s+)?published\b[^.!?;()]*\bignition\s+tests?\b/i,
];

/** The measurements described as made without ignition tests. */
export const OHNE_ZUENDTESTS = /\bohne\s+Zündtests?\b|\bwithout\s+ignition\s+tests?\b/i;

/** The sentences on main at c85bc06 that reported the state of the ignition tests, with the pattern that must find them. */
export const ALTE_SAETZE: { satz: string; wo: string; muster: 'stand' | 'ohne' }[] = [
  { wo: 'status box', muster: 'stand', satz: 'Zündtests habe ich noch nicht veröffentlicht.' },
  { wo: 'status box', muster: 'stand', satz: 'I have not yet published any ignition tests.' },
  {
    wo: 'status box with a tested product',
    muster: 'ohne',
    satz: 'Von weiteren habe ich nur Maße gemessen, ohne Zündtests.',
  },
  {
    wo: 'status box with a tested product',
    muster: 'ohne',
    satz: 'For others I have only measured dimensions, without ignition tests.',
  },
  {
    wo: 'introduction of the table',
    muster: 'stand',
    satz: 'Zündtests habe ich dazu noch nicht veröffentlicht, deshalb bewerte ich die Qualität der Sets hier nicht.',
  },
  {
    wo: 'introduction of the table',
    muster: 'stand',
    satz: 'I have not yet published any ignition tests for them, so I do not rate the quality of the sets here.',
  },
  { wo: 'set finder', muster: 'stand', satz: 'I have not published ignition tests yet.' },
  {
    wo: 'llms.txt',
    muster: 'stand',
    satz: 'je Set aufklappbar (Zündtests noch nicht veröffentlicht; Puffer und Mindestschnur sind berechnet)',
  },
  {
    wo: 'test method',
    muster: 'stand',
    satz: 'Es sind keine Testergebnisse: Zündtests zu diesen Produkten habe ich noch nicht veröffentlicht.',
  },
  {
    wo: 'test method',
    muster: 'stand',
    satz: 'They are not test results: I have not yet published ignition tests for these products.',
  },
];

/** Every place in `text` that reports the state of the ignition tests, with some text around it. */
export function zuendtestStand(text: string, auchOhne = false): string[] {
  const muster = auchOhne ? [...ZUENDTEST_STAND, OHNE_ZUENDTESTS] : ZUENDTEST_STAND;
  return muster.flatMap((m) => {
    const t = new RegExp(m.source, m.flags.includes('g') ? m.flags : `${m.flags}g`);
    return [...text.matchAll(t)].map((x) => text.slice(Math.max(0, x.index - 40), x.index + x[0].length + 20));
  });
}
