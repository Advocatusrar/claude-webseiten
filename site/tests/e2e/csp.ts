// The Content-Security-Policy of the production web server (site/docker/nginx.conf), for browser tests that need it
// on a server that does not send it (astro preview), and its directives for checking the header the image sends.
import { readFileSync } from 'node:fs';

/** The value of the one `add_header Content-Security-Policy "…"` in docker/nginx.conf. */
export function cspAusNginx(): string {
  const conf = readFileSync(new URL('../../docker/nginx.conf', import.meta.url), 'utf8');
  const treffer = [...conf.matchAll(/^\s*add_header\s+Content-Security-Policy\s+"([^"]+)"/gim)];
  if (treffer.length !== 1)
    throw new Error(`docker/nginx.conf: expected one add_header Content-Security-Policy, found ${treffer.length}`);
  return treffer[0][1];
}

/**
 * Directives of a policy by name (lower case), each with its value as written ('' for a directive without one). As in
 * the browser, the first of two directives with the same name counts.
 */
export function direktiven(csp: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const teil of csp.split(';')) {
    const [name, ...werte] = teil.trim().split(/\s+/);
    if (name && !map.has(name.toLowerCase())) map.set(name.toLowerCase(), werte.join(' '));
  }
  return map;
}
