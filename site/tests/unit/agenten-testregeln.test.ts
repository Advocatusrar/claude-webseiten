// Rules for the browser tests in the instructions of the agents (.claude/agents and the skill
// orchestrator), unified in 073f6b1: for global styles, layout components, playwright.config.ts
// or other page or test configuration the specs are chosen generously, at least with
// seiten.spec.ts; server.spec.ts runs locally only against a built image, otherwise the report
// says „server.spec.ts nur in der CI“. Since 26.12.2026 the orchestrator names the specs, and even
// a generous choice is never the whole suite and runs locally for about five minutes at most; the
// CI checks the rest, the report says so, and nobody waits for long runs with sleep. The files are
// prose, so the test checks the pieces every file must name and that what they name exists, not
// the sentences around them.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
/** The text with line breaks and indentation collapsed, so wrapped phrases match. */
const flat = (path: string): string => read(path).replace(/\s+/g, ' ');

/** Agent and skill files that tell an agent to run browser tests. */
function runnersOfBrowserTests(): string[] {
  const agents = readdirSync(join(ROOT, '.claude/agents'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => `.claude/agents/${name}`);
  const skills = readdirSync(join(ROOT, '.claude/skills'))
    .map((name) => `.claude/skills/${name}/SKILL.md`)
    .filter((path) => existsSync(join(ROOT, path)));
  return [...agents, ...skills].filter((path) => flat(path).includes('npx playwright test'));
}

/** The files 073f6b1 unified; each of them runs browser tests. */
const UNIFIED = [
  '.claude/skills/orchestrator/SKILL.md',
  '.claude/agents/builder.md',
  '.claude/agents/builder-schwer.md',
  '.claude/agents/kleinkram.md',
  '.claude/agents/tester.md',
  '.claude/agents/tester-check.md',
];

/** When the specs are chosen generously, and the spec that is always among them. */
const GENEROUS = [
  '`src/layouts/`',
  '`SiteHeader`',
  '`SiteFooter`',
  '`playwright.config.ts`',
  'sonstiger Seiten- oder Test-Konfiguration',
  'großzügig',
  'mindestens mit `seiten.spec.ts`',
];

/** When server.spec.ts needs a built image, how to run it, and what the report says without Docker. */
const SERVER = [
  'Docker, nginx, Headern oder Caching',
  '`server.spec.ts` lokal nur gegen ein gebautes Image',
  '`--build-arg GIT_COMMIT=…`',
  '`E2E_BASE_URL`',
  '`E2E_COMMIT`',
  'siehe `docs/ci-cd.md`',
  'ohne Docker',
  '„server.spec.ts nur in der CI“',
];

/** How far the local browser tests go, and who checks the rest (decision of 26.12.2026). */
const LOCAL_LIMIT = [
  'nie die ganze Suite',
  'lokal höchstens rund fünf Minuten',
  'was darüber hinausgeht, prüft die CI',
  'der Bericht sagt das ausdrücklich',
  '(Entscheidung vom 26.12.2026)',
  'lange Läufe',
  'mit `sleep`',
];

/** Who names the specs: the agents are told so, the orchestrator is told to do it. */
const SPECS_FROM_ORCHESTRATOR: Record<string, string> = {
  agent: 'Die Specs nennt der Orchestrator; fehlt eine betroffene, ergänzt du sie.',
  skill: 'Der Orchestrator nennt Worker und Testagent die Specs.',
};

const files = runnersOfBrowserTests();

describe('browser test rules of the agents (073f6b1)', () => {
  it('every unified file runs browser tests, so none of them drops out of the checks below', () => {
    expect(files).toEqual(expect.arrayContaining(UNIFIED));
  });

  it.each(files)('%s: generous spec choice, at least seiten.spec.ts, for the same kinds of change', (path) => {
    const content = flat(path);
    expect(GENEROUS.filter((piece) => !content.includes(piece))).toEqual([]);
  });

  it.each(files)('%s: server.spec.ts only against a built image, otherwise „server.spec.ts nur in der CI“', (path) => {
    const content = flat(path);
    expect(SERVER.filter((piece) => !content.includes(piece))).toEqual([]);
  });

  it.each(files)(
    '%s: never the whole suite, about five minutes locally at most, the CI checks the rest (26.12.2026)',
    (path) => {
      const content = flat(path);
      expect(LOCAL_LIMIT.filter((piece) => !content.includes(piece))).toEqual([]);
    },
  );

  it.each(files)('%s: the orchestrator names the specs (26.12.2026)', (path) => {
    const kind = path.startsWith('.claude/agents/') ? 'agent' : 'skill';
    expect(flat(path)).toContain(SPECS_FROM_ORCHESTRATOR[kind]);
  });

  it('what the rules name exists: the specs, the layout components and playwright.config.ts', () => {
    for (const spec of ['seiten.spec.ts', 'server.spec.ts']) {
      expect(existsSync(join(ROOT, 'site/tests/e2e', spec)), spec).toBe(true);
    }
    expect(statSync(join(ROOT, 'site/src/layouts')).isDirectory()).toBe(true);
    expect(readdirSync(join(ROOT, 'site/src/layouts')).length).toBeGreaterThan(0);
    for (const component of ['SiteHeader', 'SiteFooter']) {
      expect(existsSync(join(ROOT, 'site/src/components', `${component}.astro`)), component).toBe(true);
    }
    expect(existsSync(join(ROOT, 'site/playwright.config.ts'))).toBe(true);
  });

  it('the route for server.spec.ts works as the rules say: GIT_COMMIT in the image, E2E_BASE_URL and E2E_COMMIT in the tests', () => {
    expect(read('site/Dockerfile')).toMatch(/^ARG GIT_COMMIT\b/m);
    // Without E2E_BASE_URL server.spec.ts skips itself: a local run without an image passes
    // without testing anything, which is why the report has to say it ran only in the CI.
    expect(read('site/tests/e2e/server.spec.ts')).toMatch(/test\.skip\(\s*!process\.env\.E2E_BASE_URL\b/);
    const e2e = readdirSync(join(ROOT, 'site/tests/e2e')).filter((name) => name.endsWith('.ts'));
    expect(e2e.some((name) => /\benv\.E2E_COMMIT\b/.test(read(`site/tests/e2e/${name}`)))).toBe(true);
    // docs/ci-cd.md, which the rules point to, describes the same route and has the section it refers to.
    const docs = read('docs/ci-cd.md');
    for (const piece of ['`server.spec.ts`', '--build-arg GIT_COMMIT=', '`E2E_BASE_URL`', '`E2E_COMMIT`']) {
      expect(docs.replace(/\s+/g, ' '), piece).toContain(piece);
    }
    expect(docs).toMatch(/^## Version der ausgelieferten Seite\b/m);
    expect(docs.replace(/\s+/g, ' ')).toContain('Ohne Docker lokal läuft `server.spec.ts` nur in der CI');
  });
});
