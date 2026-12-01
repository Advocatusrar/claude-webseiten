// When the /version.txt tests of server.spec.ts may skip. An image built without
// --build-arg GIT_COMMIT (a local docker build) has no version.txt and answers 404, which
// docs/ci-cd.md ("Version der ausgelieferten Seite", item "Lokal") calls the normal case. In
// the CI the image always gets github.sha, so there the tests stay strict and never skip.
// The decision is tested in tests/unit/version-txt-skip.test.ts.

/** The variables the decision reads (process.env in the tests). */
export type Umgebung = Partial<Record<'CI' | 'GITHUB_SHA' | 'E2E_COMMIT', string>>;

/** Expected commit: E2E_COMMIT, otherwise GITHUB_SHA (GitHub sets it in every job), otherwise ''. */
export function erwarteterCommit(env: Umgebung): string {
  return env.E2E_COMMIT || env.GITHUB_SHA || '';
}

/** CI run: CI or GITHUB_SHA set to any non-empty value (also "false" or "0", to stay strict). */
export function inCi(env: Umgebung): boolean {
  return Boolean(env.CI) || Boolean(env.GITHUB_SHA);
}

/**
 * Reason to skip a /version.txt test, or undefined when it must run strictly. It skips only
 * outside the CI, without an expected commit and when the server answers exactly 404 (no
 * version.txt in the image). Any other status, a known commit or the CI keep it strict.
 */
export function versionTxtSkipGrund(env: Umgebung, status: number): string | undefined {
  if (inCi(env) || erwarteterCommit(env) !== '' || status !== 404) return undefined;
  return (
    '/version.txt antwortet mit 404, und es ist kein Commit erwartet (weder CI noch GITHUB_SHA noch E2E_COMMIT ' +
    'gesetzt): Image ohne --build-arg GIT_COMMIT gebaut, lokal der Normalfall (docs/ci-cd.md). ' +
    'Prüfen mit einem Image mit GIT_COMMIT und E2E_COMMIT=<commit>.'
  );
}
