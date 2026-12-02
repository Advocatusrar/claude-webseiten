// Lighthouse CI for the built website (job "Lighthouse against the image" in
// .github/workflows/ci-cd.yml, docs/ci-cd.md).
//
// The pages run against an already served site: in the CI the Docker image on port 8080,
// locally e.g. `astro preview`. LIGHTHOUSE_BASE_URL sets its address.
//
// Reports stay on the machine (upload target "filesystem", directory reports/). The CI
// uploads them as a workflow artifact. No temporary-public-storage and no LHCI server:
// no data leaves GitHub.
'use strict';

const base = (process.env.LIGHTHOUSE_BASE_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');

/** Pages to check: German start page, comparison test, one published German article, English start page. */
const PATHS = ['/', '/vergleichstest/', '/blog/feuerstahl-worauf-achten/', '/en/'];

module.exports = {
  ci: {
    collect: {
      url: PATHS.map((path) => base + path),
      numberOfRuns: 3,
      settings: {
        // Lighthouse's error reporting (Sentry) stays off. It is off anyway when stdout is
        // not a terminal, as under lhci; this makes it explicit.
        enableErrorReporting: false,
      },
    },
    assert: {
      assertions: {
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        // Performance depends on the load of the runner, so it only warns.
        'categories:performance': ['warn', { minScore: 0.9 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './reports',
    },
  },
};
