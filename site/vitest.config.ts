/// <reference types="vitest/config" />
// Unit tests for the logic in src/lib. getViteConfig gives the tests the same
// environment as the site build (import.meta.env.BASE_URL, SITE).
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    // One worker per core; the default for `vitest run` leaves one core idle. Measured on 26 December 2026 on
    // 4 cores: 4 instead of 3 workers, about 29 instead of 34 s.
    maxWorkers: '100%',
  },
});
