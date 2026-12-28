// First-person rule (decision 4 in docs/zieldefinition.md, "Stil" in site/CLAUDE.md): the whole
// site speaks as the operator ("ich", "mein", "mir"), never as "wir", "uns", "unser…" or
// "Redaktion"; the English pages never as "we", "us", "our…" or "editorial team"
// (docs/spec-englisch.md, item 9). Patterns and text extraction shared by tests/e2e/ich-form.spec.ts (every delivered
// page) and tests/unit/ich-form.test.ts (the patterns with synthetic data). Pure functions only:
// vitest imports this file, so it must not load Playwright (crawl.ts does).

/**
 * "wir", "uns", every form of "unser" (unser, unsere, unserem, unseren, unserer, unseres, unserm,
 * unsern, unsre, unsrem, unsren, unsrer, unsres, unsrige …, unsereins, unsererseits, unseretwegen,
 * unsertwegen …) and "Redaktion" (also Redaktionen and compounds such as Redaktionsteam), each as a
 * whole word in any case. Words that only start with these letters stay allowed: Wirkung, wird,
 * Bewirtung, unsicher, unseriös, redaktionell.
 */
export const NICHT_ICH_FORM = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      'wir',
      'uns',
      'unse?r(?:e?[mnrs]|e)?',
      'unsrig\\p{L}*',
      'unsere(?:ins|iner|rseits|twegen|twillen)',
      'unsert(?:wegen|willen|halben)',
      'redaktion(?:en|s\\p{L}+)?',
    ].join('|') +
    ')(?![\\p{L}\\p{N}])',
  'giu',
);

/** Absolute address, as ADRESSE in crawl.ts (not imported from there, see above). */
const ADRESSE = /https?:\/\/[^\s)<>"'\]„“”‚‘’»«›‹]+/g;

/** Soft hyphen and zero-width characters: they hide a word from the pattern, not from readers. */
const UNSICHTBAR = /[\u00ad\u200b-\u200d\u2060\ufeff]/g;

/** Every forbidden word in a text, with a little context for the failure message. */
export function fundstellen(text: string): string[] {
  const t = text.replace(UNSICHTBAR, '').replace(/\s+/g, ' ');
  return [...t.matchAll(NICHT_ICH_FORM)].map((m) => {
    const von = Math.max(0, m.index - 40);
    return `„${m[0]}“ in „${t.slice(von, m.index + m[0].length + 40).trim()}“`;
  });
}

/**
 * The same rule for the English pages (docs/spec-englisch.md, item 9: first person of the operator,
 * readers addressed as "you"): "we" (also in we're, we've, we'll), "us", "our", "ours", "ourselves"
 * and "editorial team" (also staff, office, board; with a space or hyphen), each as a whole word in
 * any case. Words that only contain these letters stay allowed: your, yours, hours, four, user,
 * focus, status, web, week, editorial, editor.
 */
export const NICHT_ICH_FORM_EN = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    ['we', 'us', 'our', 'ours', 'ourselves', 'editorial[\\s-]+(?:team|staff|office|board)s?'].join('|') +
    ')(?![\\p{L}\\p{N}])',
  'giu',
);

/**
 * Product names and source titles that contain a word of the English rule as part of the name, not as the operator
 * speaking: names and titles of sources stay as they are written (site/CLAUDE.md). Each is exempt only as the whole
 * name or title, in exactly this spelling and as whole words; the same word anywhere else, also "Ours" alone, before
 * another name or with only part of the title, stays checked. Anything else needs a new entry with its reason.
 */
export const NAMEN_EN: readonly { text: string; grund: string }[] = [
  { text: 'Ours Furtif XL', grund: 'Produktname eines Feuerstahls (buying-a-striker, 6. Dezember 2026)' },
  {
    text: 'Ours Furtif, Feuerstahl-XL-Set mit Juteleine',
    grund:
      'Deutscher Produkttitel des Herstellers Ours Furtif, Quelle eines Beispiels auf useless-knowledge (src/data/unnuetzes-wissen.ts, 28. Dezember 2026)',
  },
];

const regexText = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The names of NAMEN_EN, each as whole words (any white space between them). */
const NAMEN_EN_MUSTER = NAMEN_EN.map(
  ({ text }) =>
    new RegExp(`(?<![\\p{L}\\p{N}])${text.split(/\s+/).map(regexText).join('\\s+')}(?![\\p{L}\\p{N}])`, 'gu'),
);

/**
 * Every forbidden word of the English rule in a text, with context. "US" in capitals is the
 * abbreviation of the United States (US standard, US dollar), not "us", and stays allowed, as do
 * the product names of NAMEN_EN.
 */
export function fundstellenEn(text: string): string[] {
  const t = NAMEN_EN_MUSTER.reduce(
    (s, muster) => s.replace(muster, ' '),
    text.replace(UNSICHTBAR, '').replace(/\s+/g, ' '),
  );
  return [...t.matchAll(NICHT_ICH_FORM_EN)]
    .filter((m) => m[0] !== 'US')
    .map((m) => {
      const von = Math.max(0, m.index - 40);
      return `„${m[0]}“ in „${t.slice(von, m.index + m[0].length + 40).trim()}“`;
    });
}

const BENANNT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '\u00ad' };

/** Decodes character references, so that "W&#105;r" or "Redak&shy;tion" cannot slip through. */
export function entitaeten(s: string): string {
  return s.replace(
    /&(?:#(\d+)|#x([0-9a-f]+)|([a-z][a-z0-9]*));/gi,
    (roh: string, dez: string | undefined, hex: string | undefined, name: string | undefined) =>
      dez !== undefined
        ? String.fromCodePoint(Number(dez))
        : hex !== undefined
          ? String.fromCodePoint(parseInt(hex, 16))
          : (BENANNT[(name ?? '').toLowerCase()] ?? roh),
  );
}

/** A piece of text and where it stands (for the failure message). */
export interface Textstelle {
  wo: string;
  text: string;
}

/**
 * Attributes whose value is text for people or machines: tooltips, screen readers, the column
 * names of stacked tables (data-label, shown via CSS on small screens), link previews and search
 * snippets (meta content). Technical attributes such as id, href, src, class, for, name or
 * aria-labelledby are not text: the anchor #so-testen-wir is one of them and may stay.
 */
const TEXT_ATTRIBUTE = new Set([
  'alt',
  'title',
  'aria-label',
  'aria-description',
  'aria-roledescription',
  'aria-valuetext',
  'aria-placeholder',
  'placeholder',
  'label',
  'data-label',
  'content',
]);

const TAG = /<\/?[a-z][^\s/>]*(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
const ATTRIBUT = /\s([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
const SKRIPT_ODER_STIL = /<(script|style)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>/gi;

/** All strings in a JSON value, also nested ones. */
function jsonTexte(wert: unknown): string[] {
  if (typeof wert === 'string') return [wert];
  if (Array.isArray(wert)) return wert.flatMap(jsonTexte);
  if (wert !== null && typeof wert === 'object') return Object.values(wert).flatMap(jsonTexte);
  return [];
}

/**
 * The texts of an HTML page: the text between the tags (also <title> and hidden elements, since
 * scripts show them later), text attributes and the strings of the JSON-LD. Left out are tags with
 * their technical attributes, comments, scripts other than JSON-LD and styles. Addresses are
 * removed everywhere, they are no text.
 */
export function htmlTextstellen(html: string): Textstelle[] {
  const stellen: Textstelle[] = [];
  const ohneAdressen = (s: string) => s.replace(ADRESSE, ' ');
  const ohneCode = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(SKRIPT_ODER_STIL, (_, art: string, attrs: string, inhalt: string) => {
      if (art.toLowerCase() === 'script' && /\btype\s*=\s*["']?application\/ld\+json/i.test(attrs)) {
        for (const t of jsonTexte(JSON.parse(inhalt))) stellen.push({ wo: 'JSON-LD', text: ohneAdressen(t) });
      }
      return ' ';
    });
  const text = ohneCode.replace(/<![^>]*>/g, ' ').replace(TAG, (tag: string) => {
    for (const [, name, doppelt, einfach, ohne] of tag.matchAll(ATTRIBUT)) {
      if (TEXT_ATTRIBUTE.has(name.toLowerCase()))
        stellen.push({ wo: `Attribut ${name}`, text: ohneAdressen(entitaeten(doppelt ?? einfach ?? ohne ?? '')) });
    }
    return ' ';
  });
  stellen.unshift({ wo: 'Text', text: ohneAdressen(entitaeten(text)) });
  return stellen;
}

/**
 * The text of a Markdown file (article versions, llms.txt): link targets, reference definitions,
 * autolinks and addresses removed, link texts and everything else kept.
 */
export function markdownText(md: string): string {
  return entitaeten(
    md
      .replace(/(\]\(\s*)(<[^>\n]*>|[^)\s]+)/g, '$1')
      .replace(/^(\s{0,3}\[[^\]\n]+\]:\s*)(<[^>\n]*>|\S+)/gm, '$1')
      .replace(/<(?:https?|mailto):[^>\s]*>/gi, ' ')
      .replace(ADRESSE, ' '),
  );
}
