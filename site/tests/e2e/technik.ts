// The technique of striking sparks as the texts may describe it (operator's decision of 23 December 2026, site/CLAUDE.md,
// "Stil"): children and beginners hold the striker still and pull the rod back, the rod hangs in the air and does not
// rest on the ground, the sparks fly into the tinder nest; only experienced users („Geübte“ / "experienced users",
// docs/glossar.md) push the striker along the rod, away from the body. So no text names
// - the direction of the strike („Zugrichtung“ / "direction of the strike"): pulling back moves the rod towards the body,
//   and "sparks fly in the direction of the strike" could be read as "towards you";
// - pushing the striker or rod (schieben, entlanggeschoben, Schieben, also the infinitive with „zu“: wegzuschieben,
//   entlangzuschieben; push, pushed, shove, shoving) or a movement away from the body („vom Körper … weg“, "away from
//   the body"), in a text block that names the rod or the striker, unless it is for experienced users; so also no text
//   speaks of pushing the tinder away with the striker (operator's decision of 28 December 2026, site/CLAUDE.md);
// - the rod in contact with the ground (Boden, Untergrund; ground): a sentence that names the ground and the rod, or the
//   ground and a word of contact (steht, liegt, Kontakt, drücken; rests, contact, press) in a block that names the rod,
//   unless it says the opposite (a negation right before the ground: „liegt nicht auf dem Boden“, "does not rest on the
//   ground"; „nicht brennbar“ / "non-flammable" is no negation) or is for experienced users;
// - the tip of the rod right at the tinder (operator's decision of 30 December 2026, .claude/rules/artikel.md: at the
//   start of pulling back the hand with the striker lies right at the tinder, not the tip of the rod): a sentence that
//   names the tip of the rod and a word of closeness to the tinder (direkt, dicht, nah, knapp … am / ans / an den /
//   neben das / an den Rand des Zunder(s), also the Zundernest; right, close, near, just … at / to / beside / to the edge
//   of the tinder), unless it negates the tip („nicht die Stabspitze“, "not the rod tip") or the closeness („liegt nicht
//   direkt am Zunder“, "is not right at the tinder") or is for experienced users, who push the striker down the rod into
//   the tinder. In a block that names the rod the tip alone („die Spitze“, "the tip") is the tip of the rod, as in the
//   troubleshooting sentence replaced on 30 December 2026 („Setz die Spitze dicht an den Rand des Zunders …“). Aiming the
//   tip at the tinder („Richte die Stabspitze auf …“, "Point the tip of the rod at …") names no closeness and stays
//   allowed. Known limits: only a negation right before the word of closeness counts („nicht mehr so dicht am Zunder“
//   is still found), and „ins“ / "into" the tinder names no closeness.
//   The closeness counts for the tip only where it belongs to the tip: the thing named last before it among the tip, the
//   striker and the hand (at the start of the sentence the one named first after it) is the tip, or is the hand or the
//   striker named together with the tip („Die Stabspitze und der Striker liegen …“). So „Leg die Hand mit dem Striker
//   dicht neben den Zunder und richte die Stabspitze auf die feinen Fasern.“ / "Put the hand holding the striker right
//   beside the tinder and point the tip of the rod at the fine fibres." only aim the tip (decision of 30 December 2026).
//   A hand that only holds („mit der rechten Hand“, "with your right hand") is no such thing.
// For experienced users means: the sentence names them (geübt…, experienced), or its block begins with the label
// („Geübte:“, "Experienced users:"). Words, not sentences: the wording is the operator's (site/CLAUDE.md), so nothing
// here fixes how a page says it. A block is a paragraph, a list item, a table cell, a heading, a text attribute or a
// string of the JSON-LD (htmlBloecke), or a line of a Markdown file (markdownBloecke).
// The patterns are checked with synthetic sentences in tests/unit/technik.test.ts, among them every sentence the operator
// replaced on 23 December 2026 (package 10), on 28 December 2026 and on 30 December 2026 (the set-up of the ignition
// tests in src/texte/testmethodik.md, the troubleshooting case „Funken landen daneben“ in Funkenhilfe.astro), and
// tests/e2e/technik.spec.ts checks every delivered page.
import { ADRESSE } from './crawl';
import type { Sprache } from './hilfen';
import { entitaeten } from './ich-form';

/**
 * What a sentence names that the decisions rule out: the direction of the strike, pushing, the rod on the ground, the tip
 * of the rod right at the tinder.
 */
export type Art = 'zugrichtung' | 'schieben' | 'boden' | 'stabspitze';

export interface Fund {
  art: Art;
  satz: string;
}

/** Not inside a word: no letter or digit before (V) or after (N). */
const V = '(?<![\\p{L}\\p{N}])';
const N = '(?![\\p{L}\\p{N}])';
const muster = (quelle: string) => new RegExp(quelle, 'iu');

interface Muster {
  zugrichtung: RegExp;
  schieben: RegExp;
  /** The rod or the striker, in a block. */
  werkzeug: RegExp;
  /** The rod alone, in a sentence or a block. */
  stab: RegExp;
  boden: RegExp;
  kontakt: RegExp;
  /** A negation right before the ground, within the same clause. */
  verneint: RegExp;
  /** Words with "not" that do not negate the contact („nicht brennbar“), removed before `verneint`. */
  keineVerneinung: RegExp;
  geuebt: RegExp;
  /** The label a block for experienced users begins with. */
  label: RegExp;
  /** The tip of the rod. */
  spitze: RegExp;
  /** A word of closeness to the tinder: right at, close to, beside it or its edge; not right after „nicht“ / "not". */
  dichtAmZunder: RegExp;
  /**
   * The tip alone („die Spitze“, "the tip"; in English with its article, so the advice "Tip:" is none): the tip of the rod
   * in a block that names the rod.
   */
  kurzeSpitze: RegExp;
  /** A negation right before the tip („nicht die Stabspitze“). */
  nichtSpitze: RegExp;
  /**
   * The striker or the hand, the other things a word of closeness to the tinder can belong to („die Hand mit dem
   * Striker“ one of them); not a hand that only holds („mit der rechten Hand“).
   */
  hand: RegExp;
  /** What may stand between the tip and the hand or the striker named together with it: „und“, an article. */
  beiordnung: RegExp;
}

const MUSTER: Record<Sprache, Muster> = {
  de: {
    zugrichtung: muster('zugrichtung'),
    schieben: muster(
      `${V}(?:entlang|weg|vor|hin|nach|ab|an)?(?:schieb(?:en|e|st|t|end)?|geschoben|schob(?:en|st|t)?)${N}` +
        `|${V}(?:entlang|weg|vor|hin|nach|ab|an)zuschieben${N}` +
        `|${V}vom\\s+Körper${N}[^.!?;]{0,40}?${V}weg${N}`,
    ),
    werkzeug: muster(`${V}\\p{L}*(?:stab|stäb)(?!il)\\p{L}*|${V}striker\\p{L}*|feuerstahl|zündstahl|ferro`),
    stab: muster(`${V}\\p{L}*(?:stab|stäb)(?!il)\\p{L}*|feuerstahl|zündstahl|ferro`),
    boden: muster(`${V}(?:erdboden|boden|untergrund)${N}`),
    kontakt: muster(
      `${V}(?:kontakt\\p{L}*|auf(?:liegen|liegt|gelegt|legen|legt|setzen|setzt|gesetzt|stützen|stützt|drücken|drückt)` +
        `|lieg(?:t|en)|steh(?:t|en)|stell(?:t|en|e)?|gestellt|drück(?:t|en|e)?|gedrückt|stütz(?:t|en|e)?|gestützt` +
        `|berühr(?:t|en)|press(?:t|en)|gepresst)${N}`,
    ),
    verneint: muster(
      `${V}(?:nicht|nie|niemals|ohne|kein\\p{L}*)${N}[^.!?;:,]{0,40}?${V}(?:erdboden|boden|untergrund)${N}`,
    ),
    keineVerneinung: /\bnicht[\s-]+(?:brennbar|entflammbar)\p{L}*/giu,
    geuebt: muster(`${V}geübt\\p{L}*`),
    label: /^geübte?\s*:/iu,
    spitze: muster(
      `${V}stabspitze\\p{L}*|${V}spitzen?\\s+(?:des|deines|vom)\\s+(?:\\p{L}*(?:stab|stäb|stahl)\\p{L}*|ferro\\p{L}*)${N}`,
    ),
    dichtAmZunder: muster(
      `(?<!${V}(?:nicht|nie|niemals)\\s+)${V}(?:direkt|dicht|nah|nahe|knapp|unmittelbar)\\s+` +
        `(?:am|ans|beim|(?:an|neben|vor|über|bei)\\s+(?:den|dem|das|dein|deinen|deinem))\\s+` +
        `(?:rand\\s+(?:des|deines|vom)\\s+)?(?:\\p{L}+\\s+)?zunder\\p{L}*${N}`,
    ),
    kurzeSpitze: muster(`${V}spitze${N}`),
    nichtSpitze: muster(`${V}(?:nicht|nie|niemals)\\s+(?:die\\s+|der\\s+|deine\\s+)?(?:stab)?spitze`),
    hand: muster(
      `${V}hand\\s+mit\\s+(?:dem|deinem)\\s+striker\\p{L}*|${V}striker\\p{L}*` +
        `|(?<!${V}mit\\s+(?:der|deiner|einer)\\s+(?:\\p{L}+\\s+)?)${V}(?:hand|hände)${N}`,
    ),
    beiordnung: /^\s*,?\s*(?:und|sowie|oder)\s+(?:(?:der|die|das|den|dem|deine?[mnrs]?)\s+)?$/iu,
  },
  en: {
    zugrichtung: muster(
      `${V}directions?\\s+of\\s+(?:the\\s+|each\\s+|your\\s+)?(?:strikes?|pull|stroke)${N}` +
        `|${V}(?:strike|striking|pull|pulling)\\s+direction${N}`,
    ),
    schieben: muster(
      `${V}push(?:es|ed|ing)?${N}|${V}shov(?:e|es|ed|ing)${N}` +
        `|${V}away\\s+from\\s+(?:the\\s+|your\\s+|their\\s+)?bod(?:y|ies)${N}`,
    ),
    werkzeug: muster(`${V}(?:rods?|strikers?|ferro\\p{L}*|firesteels?|scrapers?)${N}`),
    stab: muster(`${V}(?:rods?|ferro\\p{L}*|firesteels?)${N}`),
    boden: muster(`${V}ground${N}`),
    kontakt: muster(
      `${V}(?:contact|touch(?:es|ed|ing)?|rest(?:s|ed|ing)?|lies|lie|lying|press(?:es|ed|ing)?|stand(?:s|ing)?|stood` +
        `|plant(?:s|ed|ing)?|brace[sd]?|bracing|place[sd]?|placing|set|sets|prop(?:s|ped)?)${N}`,
    ),
    verneint: muster(`(?:${V}(?:not|never|no|without)|n[’']t)${N}[^.!?;:,]{0,40}?${V}ground${N}`),
    keineVerneinung: /\b(?:non|not)[\s-]+(?:flammable|combustible)\b/giu,
    geuebt: muster(`${V}experienced${N}`),
    label: /^experienced(?:\s+users?)?\s*:/iu,
    spitze: muster(
      `${V}(?:rod\\s+tips?|tips?\\s+of\\s+(?:the\\s+|your\\s+)?(?:(?:ferro\\p{L}*\\s+)?(?:rod|firesteel)|ferro\\p{L}*))${N}`,
    ),
    dichtAmZunder: muster(
      `(?<!(?:${V}(?:not|never)|n[’']t)\\s+)` +
        `${V}(?:right|close|closely|near|just|directly|immediately)\\s+(?:at|to|by|beside|next\\s+to|against|above|over)` +
        `\\s+(?:the\\s+|your\\s+)?(?:edge\\s+of\\s+(?:the\\s+|your\\s+)?)?(?:\\p{L}+\\s+)?tinder${N}`,
    ),
    kurzeSpitze: muster(`(?<=${V}(?:the|its|your)\\s+)tip${N}`),
    nichtSpitze: muster(`${V}not\\s+(?:the\\s+|your\\s+)?(?:rod\\s+)?tip${N}`),
    hand: muster(
      `${V}hand\\s+(?:holding|with)\\s+(?:the\\s+|your\\s+)?striker${N}|${V}strikers?${N}` +
        `|(?<!${V}(?:with|in)\\s+(?:the|your|one|a)\\s+(?:\\p{L}+\\s+)?)${V}hands?${N}`,
    ),
    beiordnung: /^\s*,?\s*(?:and|or|as\s+well\s+as)\s+(?:(?:the|your)\s+)?$/iu,
  },
};

/** The sentences of a block: split after . ! ? before the next character that is not white space. */
const saetze = (block: string) => block.split(/(?<=[.!?])\s+(?=\S)/u).filter((s) => s.trim() !== '');

/** Every match of a pattern in a text, with where it starts and ends. */
const stellen = (muster: RegExp, text: string) =>
  [...text.matchAll(new RegExp(muster.source, `${muster.flags}g`))].map((t) => ({
    von: t.index,
    bis: t.index + t[0].length,
  }));

/**
 * Whether a word of closeness to the tinder in the sentence belongs to the tip of the rod: the thing named last before it
 * among the tip, the striker and the hand (at the start of the sentence the one named first after it) is the tip, or is
 * the hand or the striker named together with the tip („Die Stabspitze und der Striker liegen dicht am Zunder.“).
 */
function spitzeAmZunder(satz: string, m: Muster, spitze: RegExp): boolean {
  const nennungen = [
    ...stellen(spitze, satz).map((s) => ({ ...s, spitze: true })),
    ...stellen(m.hand, satz).map((s) => ({ ...s, spitze: false })),
  ].sort((a, b) => a.von - b.von);
  return stellen(m.dichtAmZunder, satz).some((nah) => {
    const davor = nennungen.filter((n) => n.bis <= nah.von);
    const bezug = davor.length > 0 ? davor[davor.length - 1] : nennungen.find((n) => n.von >= nah.bis);
    if (bezug === undefined) return false;
    if (bezug.spitze) return true;
    const vorher = davor.length > 1 ? davor[davor.length - 2] : undefined;
    return vorher?.spitze === true && m.beiordnung.test(satz.slice(vorher.bis, bezug.von));
  });
}

/** The tip of the rod in a block that names the rod: also the tip alone. */
const SPITZE_IM_STABBLOCK = Object.fromEntries(
  Object.entries(MUSTER).map(([sprache, m]) => [sprache, muster(`${m.spitze.source}|${m.kurzeSpitze.source}`)]),
) as Record<Sprache, RegExp>;

/** What the sentences of these blocks name that the decision rules out, in the language of their page. */
export function technikFunde(bloecke: readonly string[], sprache: Sprache): Fund[] {
  const m = MUSTER[sprache];
  const funde: Fund[] = [];
  for (const roh of bloecke) {
    const block = roh.replace(/\s+/g, ' ').trim();
    if (block === '') continue;
    const fuerGeuebte = m.label.test(block);
    const mitWerkzeug = m.werkzeug.test(block);
    const mitStab = m.stab.test(block);
    const spitze = mitStab ? SPITZE_IM_STABBLOCK[sprache] : m.spitze;
    for (const satz of saetze(block)) {
      const geuebt = fuerGeuebte || m.geuebt.test(satz);
      if (m.zugrichtung.test(satz)) funde.push({ art: 'zugrichtung', satz });
      if (m.schieben.test(satz) && mitWerkzeug && !geuebt) funde.push({ art: 'schieben', satz });
      if (
        m.boden.test(satz) &&
        (m.stab.test(satz) || (mitStab && m.kontakt.test(satz))) &&
        !m.verneint.test(satz.replace(m.keineVerneinung, ' ')) &&
        !geuebt
      )
        funde.push({ art: 'boden', satz });
      if (spitze.test(satz) && spitzeAmZunder(satz, m, spitze) && !m.nichtSpitze.test(satz) && !geuebt)
        funde.push({ art: 'stabspitze', satz });
    }
  }
  return funde;
}

/** Block elements: each of their tags ends a block. */
const BLOCKGRENZE =
  /<\/?(?:p|li|ul|ol|dl|dt|dd|h[1-6]|table|caption|thead|tbody|tr|td|th|figure|figcaption|blockquote|details|summary|div|section|article|aside|header|footer|nav|main|form|fieldset|legend|label|button|option|br|hr|pre|title)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
const TAG = /<\/?[a-z][^\s/>]*(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
const ATTRIBUT = /\s([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
/** Attributes whose value is text for people or machines (as in ich-form.ts): each value is a block. */
const TEXT_ATTRIBUTE = new Set([
  'alt',
  'title',
  'aria-label',
  'aria-description',
  'placeholder',
  'data-label',
  'content',
]);
const SKRIPT_ODER_STIL = /<(script|style)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>/gi;

/** All strings in a JSON value, also nested ones. */
function jsonTexte(wert: unknown): string[] {
  if (typeof wert === 'string') return [wert];
  if (Array.isArray(wert)) return wert.flatMap(jsonTexte);
  if (wert !== null && typeof wert === 'object') return Object.values(wert).flatMap(jsonTexte);
  return [];
}

/**
 * The text blocks of an HTML page: the text between block elements (inline tags such as a, strong or em removed without
 * a gap, so „<a>Titel</a>“ stays one word), each text attribute and each string of the JSON-LD. Comments, other scripts
 * and styles are left out, addresses removed.
 */
export function htmlBloecke(html: string): string[] {
  const bloecke: string[] = [];
  const ohneCode = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(SKRIPT_ODER_STIL, (_, art: string, attrs: string, inhalt: string) => {
      if (art.toLowerCase() === 'script' && /\btype\s*=\s*["']?application\/ld\+json/i.test(attrs))
        bloecke.push(...jsonTexte(JSON.parse(inhalt)));
      return '\n\n';
    })
    .replace(/<![^>]*>/g, ' ');
  for (const [tag] of ohneCode.matchAll(TAG))
    for (const [, name, doppelt, einfach, ohne] of tag.matchAll(ATTRIBUT))
      if (TEXT_ATTRIBUTE.has(name.toLowerCase())) bloecke.push(entitaeten(doppelt ?? einfach ?? ohne ?? ''));
  const text = ohneCode.replace(BLOCKGRENZE, '\n\n').replace(TAG, '');
  bloecke.push(...entitaeten(text).split(/\n\s*\n/));
  return bloecke.map((b) => b.replace(ADRESSE, ' ').replace(/\s+/g, ' ').trim()).filter((b) => b !== '');
}

/**
 * The text blocks of a Markdown file (article versions, llms.txt) or of a feed: each line, without the marks of a list,
 * heading or quote, bold or italics, link targets and addresses; each cell of a table row a block of its own; in XML the
 * text of each element.
 */
export function markdownBloecke(md: string): string[] {
  return entitaeten(
    md
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/\]\(\s*(?:<[^>\n]*>|[^)\s]+)(?:\s+"[^"]*")?\s*\)/g, ']')
      .replace(/<[^>\n]+>/g, '\n'),
  )
    .split('\n')
    .flatMap((zeile) => (/^\s*\|/.test(zeile) ? zeile.split('|') : [zeile]))
    .map((b) =>
      b
        .replace(ADRESSE, ' ')
        .replace(/^\s{0,3}(?:#{1,6}\s+|>\s*|[-*+]\s+|\d+[.)]\s+)+/, '')
        .replace(/\*\*|__|(?<![\p{L}\p{N}])[*_]|[*_](?![\p{L}\p{N}])/gu, '')
        .replace(/[[\]]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((b) => b !== '');
}
