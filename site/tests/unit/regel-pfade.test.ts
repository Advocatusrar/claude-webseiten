// The heads of the rule files in .claude/rules. Claude Code loads a rule only while an agent works on a file one of its
// `paths:` patterns matches. On 30 December 2026 the article rule did not load for the buttons under the title
// (src/lib/sprungknoepfe.ts, Sprungknoepfe.astro) and the components in src/components/feuerstahl/, though its text tells
// whoever changes them what to keep in step. Checked here:
// - every rule file with a head of `paths:` gives at least one pattern, so a head the parser cannot read is not skipped;
// - every pattern of every head still matches a file (braces expanded, each alternative on its own), so a renamed or
//   deleted file does not quietly stop a rule from loading;
// - those files load the article rule, and the other files changed in that step load the rule for their area.
// - since 31 December 2026 also src/lib/autor.ts (the link of the author's name, M44) loads the article rule.
// Whether a rule's text names a file is not checked: shortening a rule would break that for no good reason (decision of
// 30 December 2026).
import { globSync, readdirSync, readFileSync } from 'node:fs';
import { join, matchesGlob } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const RULES = '.claude/rules';
const FEUERSTAHL = 'site/src/components/feuerstahl';

const ruleFiles = () => readdirSync(join(ROOT, RULES)).filter((n) => n.endsWith('.md'));
const ruleText = (name: string) => readFileSync(join(ROOT, RULES, name), 'utf8');

/** Every rule file with a head of `paths:`, with its patterns as written (relative to the repository root). */
function rulesWithPaths(): Map<string, string[]> {
  const rules = new Map<string, string[]>();
  for (const name of ruleFiles()) {
    const head = /^---\n([\s\S]*?)\n---\n/.exec(ruleText(name))?.[1];
    if (!head || !/^paths:\s*$/m.test(head)) continue;
    const patterns = [...head.matchAll(/^\s+-\s+(['"]?)(.+?)\1\s*$/gm)].map((m) => m[2]);
    rules.set(name, patterns);
  }
  return rules;
}

/** A pattern with its braces expanded: 'a/{b,c}.ts' gives 'a/b.ts' and 'a/c.ts'. */
function expand(pattern: string): string[] {
  const m = /\{([^{}]*)\}/.exec(pattern);
  if (!m) return [pattern];
  const before = pattern.slice(0, m.index);
  const after = pattern.slice(m.index + m[0].length);
  return m[1].split(',').flatMap((alt) => expand(before + alt + after));
}

/** The rule files a file (relative to the repository root) loads. */
const loadedRules = (rules: Map<string, string[]>, file: string): string[] =>
  [...rules].filter(([, patterns]) => patterns.some((p) => matchesGlob(file, p))).map(([name]) => name);

/** The files whose rule did not load on 30 December 2026: the buttons under the title and every file of the components. */
const ARTIKEL = [
  'site/src/lib/sprungknoepfe.ts',
  'site/src/components/Sprungknoepfe.astro',
  ...readdirSync(join(ROOT, FEUERSTAHL)).map((n) => `${FEUERSTAHL}/${n}`),
];

/**
 * The other files added or changed on 30 December 2026 (the Ödland hint, the verdict on the Beast 8 page, the test
 * protocol, the label above background articles) and the rule for their area.
 */
const ANDERE: [file: string, rule: string][] = [
  ['site/src/lib/set-hinweise.ts', 'vergleichstest.md'],
  ['site/src/components/Messdaten.astro', 'vergleichstest.md'],
  ['site/src/texte/testmethodik.md', 'vergleichstest.md'],
  ['site/src/texte/en/testmethodik.md', 'vergleichstest.md'],
  ['site/src/layouts/Produktseite.astro', 'produkte.md'],
  ['site/src/components/FunkenSet.astro', 'startseite.md'],
  ['site/src/lib/ui.ts', 'englisch.md'],
  // added on 31 December 2026 (M44 of package 2): who links the author's name in the article header
  ['site/src/lib/autor.ts', 'artikel.md'],
];

describe('heads of the rule files (.claude/rules)', () => {
  const rules = rulesWithPaths();

  it('every rule file with a head of paths: gives at least one pattern', () => {
    const withHead = ruleFiles().filter((name) => /^paths:/m.test(ruleText(name)));
    expect(withHead.length).toBeGreaterThan(0);
    expect(withHead.filter((name) => (rules.get(name)?.length ?? 0) === 0)).toEqual([]);
  });

  it('every pattern matches at least one file, each alternative of its braces on its own', () => {
    const unmatched = [...rules].flatMap(([rule, patterns]) =>
      patterns.flatMap((pattern) =>
        expand(pattern)
          .filter((alt) => globSync(alt, { cwd: ROOT }).length === 0)
          .map((alt) => `${rule}: ${alt} (from ${pattern})`),
      ),
    );
    expect(unmatched).toEqual([]);
  });

  it('the components read from src/components/feuerstahl/ include Praxis, Funkenhilfe and PraxisFoto', () => {
    for (const name of ['Praxis.astro', 'Funkenhilfe.astro', 'PraxisFoto.astro'])
      expect(ARTIKEL).toContain(`${FEUERSTAHL}/${name}`);
  });

  it.each([...ARTIKEL.map((file): [string, string] => [file, 'artikel.md']), ...ANDERE])(
    '%s exists and loads %s',
    (file, rule) => {
      expect(globSync(file, { cwd: ROOT }), file).toEqual([file]);
      expect(loadedRules(rules, file)).toContain(rule);
    },
  );
});
