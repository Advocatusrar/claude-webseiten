// Browser tests in shards (073f6b1) with Playwright itself: the placeholder step, the blob reporter
// and merge-reports run on a trivial test, without a browser, in a temporary workspace. The steps
// run in bash like in pipeline-shards.test.ts (helpers in pipeline-shards.ts).
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type ExprContext } from './pipeline-hilfen';
import {
  BASE,
  ROOT,
  shards,
  spawnBudget,
  stepContext,
  text,
  warningsIn,
  withOf,
  type YamlMap,
} from './pipeline-workflow';
import {
  appended,
  describeStepRun,
  download,
  FAKE_ZIP,
  filesIn,
  htmlUpload,
  mergeStep,
  NO_REPORT_FILES,
  placeholdersOf,
  placeholderStep,
  reportCheck,
  runStepIn,
  STEP_TIMEOUT,
  testStep,
  uploadedDir,
  workingDirectory,
  writeFiles,
  type Files,
  type StepRun,
} from './pipeline-shards';

describe('browser tests in shards: placeholder, blob reporter and merge-reports with Playwright itself (073f6b1)', () => {
  // Playwright runs a trivial test without a browser in a temporary workspace: the steps of
  // the workflow (placeholder, tests, check, merge) run in bash, npx is a stub that starts the
  // installed Playwright.
  const MODULES = join(ROOT, 'site', 'node_modules');
  const CLI = join(MODULES, '@playwright', 'test', 'cli.js');
  const NPX_STUB = [
    '#!/bin/sh',
    '# Stands in for npx: only "npx playwright ..." is modelled, with the installed Playwright.',
    'if [ "$1" != playwright ]; then echo "npx stub: not modelled: $*" >&2; exit 127; fi',
    'shift',
    'exec "$STUB_NODE" "$STUB_PLAYWRIGHT_CLI" "$@"',
    '',
  ].join('\n');
  // package.json as in site/: Playwright puts blob-report and playwright-report next to it.
  const PACKAGE: Files = { 'package.json': Buffer.from('{ "private": true }\n') };
  // The test writes down what blob-report holds while the tests run (null: no directory).
  const SEEN = 'seen-during-run.json';
  const PROJECT: Files = {
    ...PACKAGE,
    'playwright.config.cjs': Buffer.from("module.exports = { testDir: '.', testMatch: /trivial\\.check\\.cjs$/ };\n"),
    'trivial.check.cjs': Buffer.from(
      [
        "const { test } = require('@playwright/test');",
        "const fs = require('fs');",
        "const path = require('path');",
        "test('passes', () => {",
        "  const dir = path.join(__dirname, 'blob-report');",
        `  fs.writeFileSync(path.join(__dirname, '${SEEN}'), JSON.stringify(fs.existsSync(dir) ? fs.readdirSync(dir) : null));`,
        '});',
        '',
      ].join('\n'),
    ),
  };
  // Steps per test at most: placeholder and tests of shard 1, the placeholders of the other
  // shards, then the check and the merge.
  const LIMIT = spawnBudget(shards().length + 3, STEP_TIMEOUT);

  function withPlaywright(workspace: string, jobName: string, step: YamlMap, ctx: ExprContext): StepRun {
    const tools = mkdtempSync(join(tmpdir(), 'npx-stub-'));
    try {
      writeFileSync(join(tools, 'npx'), NPX_STUB, { mode: 0o755 });
      return runStepIn(workspace, jobName, step, ctx, {
        path: `${tools}:${process.env.PATH ?? '/usr/bin:/bin'}`,
        env: { STUB_NODE: process.execPath, STUB_PLAYWRIGHT_CLI: CLI, NODE_PATH: MODULES },
      });
    } finally {
      rmSync(tools, { recursive: true, force: true });
    }
  }

  /**
   * Shard 1 with its tests: placeholder step, then the test step; the files its upload takes
   * and what blob-report held while the tests ran.
   */
  type ShardRun = { placeholder: StepRun; tests: StepRun; files: Files; seen: unknown };
  let shardRun: ShardRun | undefined;
  function shardWithTests(): ShardRun {
    if (shardRun) return shardRun;
    const shard = shards()[0];
    const workspace = mkdtempSync(join(tmpdir(), `e2e-shard-${shard}-tests-`));
    try {
      writeFiles(join(workspace, workingDirectory('e2e', testStep())), PROJECT);
      const matrix = { matrix: { shard } };
      const placeholder = runStepIn(
        workspace,
        'e2e',
        placeholderStep(),
        stepContext(BASE, 'e2e', placeholderStep(), matrix),
      );
      const tests = withPlaywright(workspace, 'e2e', testStep(), stepContext(BASE, 'e2e', testStep(), matrix));
      const seenFile = join(workspace, workingDirectory('e2e', testStep()), SEEN);
      const seen: unknown = existsSync(seenFile) ? JSON.parse(readFileSync(seenFile, 'utf8')) : '(not written)';
      shardRun = { placeholder, tests, files: filesIn(join(workspace, uploadedDir())), seen };
      return shardRun;
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }

  /** e2e-result on what the download left: the check, then the merge step (always, to compare). */
  function checkAndMerge(artifacts: Files[] | undefined): { check: StepRun; merge: StepRun; html: boolean } {
    const workspace = mkdtempSync(join(tmpdir(), 'e2e-result-merge-'));
    try {
      writeFiles(join(workspace, workingDirectory('e2e-result', mergeStep())), PACKAGE);
      download(workspace, artifacts);
      const inputs = { needs: { e2e: { result: 'failure' } } };
      const check = runStepIn(
        workspace,
        'e2e-result',
        reportCheck(),
        stepContext(BASE, 'e2e-result', reportCheck(), inputs),
      );
      const merge = withPlaywright(
        workspace,
        'e2e-result',
        mergeStep(),
        stepContext(BASE, 'e2e-result', mergeStep(), inputs),
      );
      const report = join(workspace, text(withOf(htmlUpload(), 'html upload').path, 'html upload path'), 'index.html');
      return { check, merge, html: existsSync(report) };
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }

  it(
    'a shard that ran its tests uploads only its blob report: the blob reporter replaced the placeholder',
    () => {
      const { placeholder, tests, files } = shardWithTests();
      expect(placeholder.status, describeStepRun(placeholder)).toBe(0);
      expect(tests.status, describeStepRun(tests)).toBe(0);
      expect(tests.stdout).toMatch(/\b1 passed\b/);
      const names = Object.keys(files);
      expect(names, describeStepRun(tests)).toHaveLength(1);
      expect(names[0]).toMatch(/\.zip$/);
    },
    LIMIT,
  );

  it(
    'while the tests run the placeholder is still in blob-report: the blob reporter empties it only at the end of the run',
    () => {
      // So a run that breaks off before its end still leaves the placeholder for the upload.
      const { tests, seen } = shardWithTests();
      expect(tests.status, describeStepRun(tests)).toBe(0);
      expect(seen).toEqual([`placeholder-shard-${shards()[0]}.txt`]);
    },
    LIMIT,
  );

  it(
    'merge-reports reads that report next to the placeholders of the other shards and writes the HTML report, the check lets it through',
    () => {
      const run = checkAndMerge([shardWithTests().files, ...placeholdersOf(shards().slice(1))]);
      expect(warningsIn(run.check.stdout), describeStepRun(run.check)).toEqual([]);
      expect(appended(run.check)).toEqual({});
      expect(run.merge.status, describeStepRun(run.merge)).toBe(0);
      expect(run.html).toBe(true);
    },
    LIMIT,
  );

  it(
    'with only placeholders merge-reports stops with "No report files found", so the check has to skip it, and does',
    () => {
      const run = checkAndMerge(placeholdersOf(shards()));
      expect(run.merge.status, describeStepRun(run.merge)).not.toBe(0);
      expect(`${run.merge.stdout}\n${run.merge.stderr}`).toContain(NO_REPORT_FILES);
      expect(run.html).toBe(false);
      expect(appended(run.check)).toEqual({ NO_REPORTS: 'true' });
    },
    LIMIT,
  );

  it.each([
    ['nothing arrived, not even the directory', (): Files[] | undefined => undefined],
    ['a .zip only in a subdirectory', (): Files[] | undefined => [{ 'blob-report-1/report-1.zip': FAKE_ZIP }]],
    ['.zip only inside a file name', (): Files[] | undefined => [{ 'report-1.zip.txt': FAKE_ZIP }]],
  ])(
    'the check agrees with merge-reports on what counts as a report: %s is none',
    (_name, artifacts) => {
      const run = checkAndMerge(artifacts());
      expect(run.merge.status, describeStepRun(run.merge)).not.toBe(0);
      expect(appended(run.check)).toEqual({ NO_REPORTS: 'true' });
    },
    LIMIT,
  );
});
