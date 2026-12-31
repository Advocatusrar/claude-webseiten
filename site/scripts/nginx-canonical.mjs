#!/usr/bin/env node
// Prints the entries of the nginx map $link_canonical (docker/nginx.conf), one per Markdown version of an article in
// dist/ (blog/<id>.md, en/blog/<id>.md): the HTTP header "Link: <page>; rel="canonical"" with the address of the
// article's page. The address is read from <link rel="canonical"> of the built page, so header and page always name the
// same one, with the SITE_URL and BASE_PATH of the build (adresse.mjs). The key is the path of the file in dist/, which
// is the $uri nginx serves it under. Run by the Dockerfile after the Astro build. Exit code 1 if a page or its canonical
// is missing, if the canonical is not an absolute address (http or https) or holds a character that would need escaping
// in the nginx configuration.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const ERLAUBT = /^[\w\-./:%]+$/;
const ABSOLUT = /^https?:\/\/[^/]/;

const dateien = readdirSync(DIST, { recursive: true })
  .map((datei) => String(datei).replaceAll('\\', '/'))
  .filter((datei) => datei.endsWith('.md'))
  .sort();

for (const datei of dateien) {
  const html = readFileSync(`${DIST}${datei.replace(/\.md$/, '/index.html')}`, 'utf8');
  const adresse = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  if (!adresse || !ABSOLUT.test(adresse) || !ERLAUBT.test(adresse) || !ERLAUBT.test(datei))
    throw new Error(`nginx-canonical: no usable canonical address for ${datei} (${adresse})`);
  console.log(`"/${datei}" "<${adresse}>; rel=\\"canonical\\"";`);
}
