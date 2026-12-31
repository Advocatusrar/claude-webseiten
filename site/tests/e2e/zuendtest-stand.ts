// Sentences that report the state of the ignition tests, which the site no longer says anywhere: the operator's
// decision of 17 December 2026 (answer 5 to the outline of package 2, "Zündtests nirgends als Stand erwähnen", and the
// follow-up of the same day: no sentence on the site reports the state of the ignition tests, llms.txt included). Shared
// by the guard over the rendered pages and their branches (tests/unit/zuendtest-stand.test.ts) and the check of every
// delivered text (tests/e2e/messdaten.spec.ts, the crawl of the site).
//
// - ZUENDTEST_STAND: a sentence that says ignition tests or test results are not published (yet), that there are none
//   yet, that they are being prepared, or that something follows with (or once there are) the first of them ("Inhalte für
//   Hersteller folgen mit den ersten Testergebnissen.", until the follow-up decision of 17 December 2026 on the empty
//   Hersteller page), in German or English, within one sentence (no full stop, question or exclamation mark, semicolon
//   or bracket between the words). Not found, and allowed: that something is no test result
//   ("Es sind keine Testergebnisse.", "They are not test results.", "nicht als Testergebnis"), the label of a background
//   article (until 30 December 2026 "enthält keine eigenen Testergebnisse", "contains no test results of my own"), the
//   sentence of llms.txt on that label ("weder eigene Messwerte noch eigene Testergebnisse", since 30 December 2026,
//   before with "Messungen"), and the state line of llms.txt with tested products ("eigene Testergebnisse zu 1 Produkt
//   veröffentlicht"). "veröffentlicht" / "published" only in lower case, so that the date line of an article
//   ("Veröffentlicht", "Published") after a label does not count.
// - OHNE_ZUENDTESTS: "ohne Zündtests" / "without ignition tests" as a status of the measurements; only for the comparison
//   pages and the set finder: the test method describes its section "Messungen ohne Zündtest" with these words.
// - ALTE_SAETZE: the sentences of this kind that stood on main at c85bc06 (before the decisions), as a control that the
//   patterns find each of them.

/** Ignition tests or test results, German and English (no generic "Tests": "mit den ersten Tests" is not checked). */
const DE = String.raw`(?:Zündtests?|Testergebnis\w*)`;
const EN = String.raw`(?:ignition\s+tests?|test\s+results?)`;
/** Within one sentence: no full stop, question or exclamation mark, semicolon or bracket. */
const SATZ = '[^.!?;()]';

/** A sentence saying that ignition tests or test results are not published (yet), there are none yet, or they are being prepared. */
export const ZUENDTEST_STAND: RegExp[] = [
  // "Zündtests habe ich noch nicht veröffentlicht", "Testergebnisse habe ich keine veröffentlicht", "nicht veröffentlicht
  // … Testergebnisse"
  new RegExp(String.raw`\b${DE}\b${SATZ}*\b(?:nicht|keine)\s+veröffentlicht`, 'i'),
  new RegExp(String.raw`\bnicht\s+veröffentlicht\b${SATZ}*\b${DE}`, 'i'),
  // "noch keine eigenen Testergebnisse veröffentlicht", "keine Zündtests veröffentlicht"
  new RegExp(String.raw`\b[Kk]eine\b${SATZ}{0,40}\b${DE}\b${SATZ}{0,80}\bveröffentlicht`),
  // "noch keine Testergebnisse", "bisher keine Zündtests"
  new RegExp(String.raw`\b(?:noch|bisher|bislang)\s+keine\b${SATZ}{0,40}\b${DE}`, 'i'),
  // "Testergebnisse gibt es noch nicht"
  new RegExp(String.raw`\bTestergebnis\w*\b${SATZ}{0,60}\bnoch\s+nicht\b`, 'i'),
  // "Die ersten Testergebnisse werden gerade erarbeitet", "Zündtests sind in Vorbereitung"
  new RegExp(String.raw`\b${DE}\b${SATZ}{0,60}\b(?:erarbeitet|in\s+Arbeit|in\s+Vorbereitung|vorbereitet)\b`, 'i'),
  // "I have not yet published any ignition tests", "ignition tests … not yet been published"
  new RegExp(String.raw`\b${EN}\b${SATZ}*\bnot\s+(?:yet\s+)?(?:been\s+)?published`, 'i'),
  new RegExp(String.raw`\bnot\s+(?:yet\s+)?(?:been\s+)?published\b${SATZ}*\b${EN}`, 'i'),
  // "no test results of my own published", "no ignition tests yet"
  new RegExp(String.raw`\b[Nn]o\s+(?:own\s+)?${EN}\b${SATZ}{0,80}\bpublished`),
  new RegExp(String.raw`\b[Nn]o\s+(?:own\s+)?${EN}\b${SATZ}{0,40}\byet\b`),
  // "The first test results are being prepared", "ignition tests in progress"
  new RegExp(
    String.raw`\b${EN}\b${SATZ}{0,60}\b(?:being\s+(?:prepared|worked\s+on)|in\s+(?:preparation|progress)|under\s+way)\b`,
    'i',
  ),
  // Something follows with or once there are the first ones: "Inhalte für Hersteller folgen mit den ersten
  // Testergebnissen.", "sobald die ersten Zündtests vorliegen", "will follow with the first test results", "once the
  // first ignition tests are done". Not "mit den ersten Tests" / "with the first tests" (generic "Tests", see DE).
  new RegExp(String.raw`\b(?:mit|sobald)\s+(?:den\s+|die\s+|meinen\s+|meine\s+)?ersten\s+(?:eigenen\s+)?${DE}`, 'i'),
  new RegExp(String.raw`\b(?:with|once)\s+(?:the\s+|my\s+)?first\s+(?:own\s+)?${EN}`, 'i'),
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
  {
    wo: 'state line of llms.txt without tested products',
    muster: 'stand',
    satz: 'Stand 2026-12-17: noch keine eigenen Testergebnisse veröffentlicht; ein Artikel enthält meine Messungen („Mit eigenen Messungen“).',
  },
  {
    wo: 'status box without products',
    muster: 'stand',
    satz: 'Die ersten Testergebnisse werden gerade erarbeitet. Hier steht, wie ich teste.',
  },
  {
    wo: 'status box without products',
    muster: 'stand',
    satz: 'The first test results are being prepared. Here is how I test.',
  },
  {
    wo: 'empty Hersteller page (src/lib/labels.ts, ZIELGRUPPEN.hersteller.leer)',
    muster: 'stand',
    satz: 'Inhalte für Hersteller folgen mit den ersten Testergebnissen.',
  },
  {
    wo: 'empty Hersteller page (src/lib/labels.ts, ZIELGRUPPEN_EN.hersteller.leer)',
    muster: 'stand',
    satz: 'Content for manufacturers will follow with the first test results.',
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
