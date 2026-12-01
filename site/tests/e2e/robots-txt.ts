// Small robots.txt evaluator for the unit and browser tests of robots.txt, so they check what a
// crawler does with the file and not only its text. Written out here on purpose instead of using a
// package (none is approved, site/CLAUDE.md) or anything from src/: a wrong rule in the site code
// must fail the tests, not become their expectation. tests/unit/robots-txt.test.ts checks the
// evaluator itself on small examples.
//
// The file must mean the same under two readings:
// - RFC9309 (RFC 9309, "Robots Exclusion Protocol", 2022): a group is one or more user-agent lines
//   followed by rules, it ends at the next user-agent line after a rule; blank lines do not matter
//   (section 2.1). The user-agent value is compared with the product token of the crawler without
//   regard to case; all groups naming the crawler are combined, the group "*" applies only if no
//   group names it, and without a matching group nothing is blocked (2.2.1). Among the matching
//   rules the longest pattern in octets wins, on a tie allow wins, no matching rule means allowed
//   (2.2.2). "*" and a final "$" in patterns (2.2.3).
// - ALT, the older convention that simple parsers still follow: records are separated by blank
//   lines (a user-agent line after rules without a blank line in between joins the same record),
//   a user-agent value matches if it is a substring of the crawler name without regard to case
//   (as Python's urllib.robotparser does), the first matching record is used, otherwise "*", and
//   the first matching rule in file order decides.

/** Crawlers that collect content for AI training: blocked completely (operator decision 2026-12-01). */
export const KI_TRAINING_CRAWLER = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
] as const;

/** Crawlers the decision names explicitly as allowed: search engines, AI search and user fetches. */
export const ERLAUBTE_CRAWLER = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Applebot',
] as const;

/**
 * Further crawlers the decision does not name ("alle anderen Crawler dürfen alles"), some of them
 * close to a blocked token, and a made-up one.
 */
export const WEITERE_CRAWLER = [
  'Googlebot-Image',
  'Google-InspectionTool',
  'Perplexity-User',
  'meta-externalfetcher',
  'facebookexternalhit',
  'DuckDuckBot',
  'YandexBot',
  'Irgendein-Neuer-Bot',
] as const;

/** Paths every crawler decision is checked on (start page, German blog, English start page). */
export const PFADE = ['/', '/blog/', '/en/'] as const;

/** The token in its own spelling, all lower case and all upper case (without duplicates). */
export function schreibweisen(token: string): string[] {
  return [...new Set([token, token.toLowerCase(), token.toUpperCase()])];
}

export interface Lesart {
  name: string;
  /** How groups end: at a user-agent line after rules (RFC 9309) or only at blank lines. */
  gruppen: 'rfc9309' | 'leerzeilen';
  /** User-agent value equal to the crawler token, or a substring of the crawler name. */
  abgleich: 'gleich' | 'teilwort';
  /** Longest matching pattern wins (allow on a tie), or the first matching rule in file order. */
  regel: 'laengste' | 'erste';
}

export const RFC9309: Lesart = { name: 'RFC 9309', gruppen: 'rfc9309', abgleich: 'gleich', regel: 'laengste' };
export const ALT: Lesart = { name: 'ältere Lesart', gruppen: 'leerzeilen', abgleich: 'teilwort', regel: 'erste' };
export const LESARTEN = [RFC9309, ALT] as const;

export interface Regel {
  art: 'allow' | 'disallow';
  muster: string;
  /** Line number in the file, starting at 1. */
  zeile: number;
}

export interface Gruppe {
  /** User-agent values as written. */
  agents: string[];
  regeln: Regel[];
  /** Line number of the first user-agent line. */
  zeile: number;
}

export interface Robots {
  gruppen: Gruppe[];
  /** Values of all sitemap lines, in file order. */
  sitemaps: string[];
  /** Line numbers of allow or disallow lines that belong to no group (ignored by crawlers). */
  verwaist: number[];
  /** Lines that are neither blank, a comment, nor a user-agent, allow, disallow or sitemap line. */
  unbekannt: string[];
}

/** Parses robots.txt into groups, sitemaps and leftovers, by the given reading. */
export function parseRobots(text: string, lesart: Lesart = RFC9309): Robots {
  const robots: Robots = { gruppen: [], sitemaps: [], verwaist: [], unbekannt: [] };
  let aktuell: Gruppe | undefined;
  text.split(/\r\n|\r|\n/).forEach((roh, index) => {
    const nummer = index + 1;
    if (roh.trim() === '') {
      if (lesart.gruppen === 'leerzeilen') aktuell = undefined;
      return;
    }
    const zeile = roh.replace(/#.*$/, '').trim();
    if (zeile === '') return;
    const doppelpunkt = zeile.indexOf(':');
    if (doppelpunkt < 0) {
      robots.unbekannt.push(roh);
      return;
    }
    const schluessel = zeile.slice(0, doppelpunkt).trim().toLowerCase();
    const wert = zeile.slice(doppelpunkt + 1).trim();
    if (schluessel === 'user-agent') {
      if (aktuell === undefined || (lesart.gruppen === 'rfc9309' && aktuell.regeln.length > 0)) {
        aktuell = { agents: [], regeln: [], zeile: nummer };
        robots.gruppen.push(aktuell);
      }
      aktuell.agents.push(wert);
    } else if (schluessel === 'allow' || schluessel === 'disallow') {
      if (aktuell === undefined) robots.verwaist.push(nummer);
      else aktuell.regeln.push({ art: schluessel, muster: wert, zeile: nummer });
    } else if (schluessel === 'sitemap') {
      robots.sitemaps.push(wert);
    } else {
      robots.unbekannt.push(roh);
    }
  });
  return robots;
}

function nenntCrawler(agent: string, crawler: string, lesart: Lesart): boolean {
  if (agent === '*') return false;
  const a = agent.toLowerCase();
  const c = crawler.toLowerCase();
  return lesart.abgleich === 'gleich' ? a === c : a !== '' && c.includes(a);
}

/** The groups whose rules apply to the crawler (several only under RFC 9309, which combines them). */
export function gruppenFuer(robots: Robots, crawler: string, lesart: Lesart = RFC9309): Gruppe[] {
  const eigene = robots.gruppen.filter((g) => g.agents.some((a) => nenntCrawler(a, crawler, lesart)));
  const passend = eigene.length > 0 ? eigene : robots.gruppen.filter((g) => g.agents.includes('*'));
  return lesart.abgleich === 'gleich' ? passend : passend.slice(0, 1);
}

const regexText = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True if the pattern of an allow or disallow line matches the path ("*" any characters, final "$" end). */
export function musterPasst(muster: string, pfad: string): boolean {
  if (muster === '') return false;
  const amEnde = muster.endsWith('$');
  const kern = amEnde ? muster.slice(0, -1) : muster;
  return new RegExp(`^${kern.split('*').map(regexText).join('.*')}${amEnde ? '$' : ''}`).test(pfad);
}

const oktette = (s: string) => new TextEncoder().encode(s).length;

/** True if the crawler may fetch the path according to the robots.txt text, by the given reading. */
export function erlaubt(text: string, crawler: string, pfad: string, lesart: Lesart = RFC9309): boolean {
  const treffer = gruppenFuer(parseRobots(text, lesart), crawler, lesart)
    .flatMap((g) => g.regeln)
    .filter((r) => musterPasst(r.muster, pfad));
  if (treffer.length === 0) return true;
  if (lesart.regel === 'erste') return treffer[0].art === 'allow';
  const laengste = Math.max(...treffer.map((r) => oktette(r.muster)));
  return treffer.some((r) => r.art === 'allow' && oktette(r.muster) === laengste);
}

/** The values of all user-agent lines, in file order. */
export const alleAgents = (robots: Robots): string[] => robots.gruppen.flatMap((g) => g.agents);
