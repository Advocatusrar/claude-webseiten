// Trusted Types: the Content-Security-Policy of the web server ends with require-trusted-types-for 'script'
// (site/docker/nginx.conf), so the browser blocks every plain string handed to a DOM sink (innerHTML,
// insertAdjacentHTML, document.write, the src of a script, eval ...) and the script that does it breaks. The pages
// with scripts must run and work under that policy: the German start page (mark in <head>, menu button, hero), the
// calculators on /rechner/, the English calculators with the menu and the German set finder (its script copies the
// result of the chosen combination from a <template>), also loaded with a choice in the fragment of its address (with
// markup as one value), which it takes over, writes back after a change and reads again when the fragment changes, and
// the German page after the fire-lighting course, whose age calculator gives the link to the set finder its choice as
// the fragment (operator, 31 December 2026); since 2 January 2027 (operator, src/lib/rechner-uebergabe.ts) the German
// calculators and the cord calculator in its article loaded with inputs in the fragment of their address (markup as one
// value), which they take over, remove from the address and, after a change, write onto the language link. astro
// preview sends no headers, so each test
// puts the policy of docker/nginx.conf on the response of its page (against the image it replaces the same value),
// records every securitypolicyviolation and uncaught error while the scripts load and while the menu button and the
// calculator fields and the dropdowns of the set finder are used, and last proves the policy is in force: an innerHTML assignment of a string throws, and
// its violation arriving also means every earlier one has (they are queued in order). The script of „Dein
// Feuerstahl-Set“ on the German start page (it runs only once the set is in view) is run under the same policy in
// funken-set.spec.ts. That the image sends this policy: server.spec.ts. The scripts do not depend on the viewport or the colour scheme, so one project, mobil-hell,
// where the menu button shows (below 48rem).
import { expect, test, type Page } from '@playwright/test';
import { ergebnisSatz, REGLER } from './altersrechner';
import { cspAusNginx } from './csp';
import { NUR_MOBIL_HELL } from './projekte';

const CSP = cspAusNginx();

/** Text of the control assignment, to tell its violation from the others. */
const KONTROLLE = 'trusted-types-kontrolle';

type MitProtokoll = Window & { cspVerstoesse?: string[] };

/** Opens and closes the menu by its button and by Escape. */
async function menue(page: Page): Promise<void> {
  const knopf = page.locator('.site-header button.menue-knopf');
  await knopf.click();
  await expect(knopf).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(knopf).toHaveAttribute('aria-expanded', 'false');
}

const LEBENSDAUER = '[data-rechner="lebensdauer"]';
const ALTER = '[data-rechner="alter"]';

/** Types a value into a text field of the rod life calculator. */
async function lebensdauer(page: Page): Promise<void> {
  await page.locator(`${LEBENSDAUER} #ld-durchmesser_mm-zahl`).fill('7.5');
}

/**
 * Waits until the rod life calculator has taken the value and made its delayed announcement (400 ms after the input,
 * src/lib/regler.ts). Called after the other inputs of the page, so the announcements run side by side.
 */
async function lebensdauerFertig(page: Page): Promise<void> {
  await expect(page.locator(`${LEBENSDAUER} #ld-durchmesser_mm`)).toHaveValue('7.5');
  await expect(page.locator(`${LEBENSDAUER} [data-ansage]`)).not.toBeEmpty();
}

/** The link to the page in the other language in the header, by its name. */
const sprachlink = (page: Page, name: string) =>
  page.locator('header').getByRole('navigation').getByRole('link', { name, exact: true }).first();

const SEITEN: { pfad: string; name: string; bedienen: (page: Page) => Promise<void> }[] = [
  { pfad: '', name: 'German start page', bedienen: menue },
  {
    pfad: 'rechner/',
    name: 'German calculators',
    bedienen: async (page) => {
      await lebensdauer(page);
      // The age calculator: slider to its end; the sentence of that age is shown and announced (no table on this page
      // since 18 December 2026).
      await page.locator(`${ALTER} #alt-alter`).press('End');
      await expect(page.locator(`${ALTER} [data-feld="satz"]`)).toHaveText(ergebnisSatz(REGLER.erwachsene.max, 'de'));
      await expect(page.locator(`${ALTER} [data-ansage]`)).not.toBeEmpty();
      await lebensdauerFertig(page);
    },
  },
  {
    pfad: 'en/calculators/',
    name: 'English calculators',
    bedienen: async (page) => {
      await lebensdauer(page);
      await menue(page);
      await lebensdauerFertig(page);
    },
  },
  {
    pfad: 'set-finder/',
    name: 'German set finder',
    bedienen: async (page) => {
      // Two dropdowns changed: the script copies the template of each combination into the result region.
      const region = page.locator('[data-setfinder] [data-ergebnis]');
      await page.locator('#sf-zweck').selectOption('camping');
      await expect(region).toHaveAttribute('data-aktuell', 'ab18|rechts|camping');
      await page.locator('#sf-alter').selectOption('5-8');
      await expect(region).toHaveAttribute('data-aktuell', '5-8|rechts|camping');
      await expect(region).toContainText('Kein gemessenes Set erfüllt diese Kriterien.');
    },
  },
  {
    pfad: 'set-finder/#alter=9-11&hand=links&zweck=%3Cimg%20src%3Dx%3E',
    name: 'German set finder with a choice in the fragment',
    bedienen: async (page) => {
      // As loaded: the values of the fragment that are options, not the markup; a change writes the whole choice
      // into the fragment (replaceState), a new fragment sets the dropdowns again (hashchange).
      const region = page.locator('[data-setfinder] [data-ergebnis]');
      await expect(region).toHaveAttribute('data-aktuell', '9-11|links|anfaenger');
      await page.locator('#sf-zweck').selectOption('camping');
      await expect(region).toHaveAttribute('data-aktuell', '9-11|links|camping');
      await expect(page).toHaveURL(/\/set-finder\/#alter=9-11&hand=links&zweck=camping$/);
      await page.evaluate(() => (location.hash = '#alter=15-17'));
      await expect(region).toHaveAttribute('data-aktuell', '15-17|links|camping');
    },
  },
  {
    pfad: 'rechner/#stab=stab-forest-fundamentals-beast-8-zoll&alter=45&hand=links&zuege_pro_zuendung=%3Cimg%20src%3Dx%3E',
    name: 'German calculators with inputs in the fragment',
    bedienen: async (page) => {
      // As loaded: the rod, the age and the hand of the fragment, not the markup; the address without it; a change goes
      // onto the language link with them.
      await expect(page.locator(`${LEBENSDAUER} #ld-stab`)).toHaveValue('stab-forest-fundamentals-beast-8-zoll');
      await expect(page.locator(`${ALTER} #alt-alter-zahl`)).toHaveValue('45');
      await expect(page.locator(ALTER).getByRole('radio', { name: 'Links', exact: true })).toBeChecked();
      await expect(page.locator(`${LEBENSDAUER} #ld-zuege_pro_zuendung-zahl`)).toHaveValue('5');
      await expect(page).toHaveURL(/\/rechner\/$/);
      await page.locator(`${LEBENSDAUER} #ld-zuendungen_pro_woche-zahl`).fill('4');
      await expect(sprachlink(page, 'EN (English)')).toHaveAttribute(
        'href',
        /\/en\/calculators\/#stab=stab-forest-fundamentals-beast-8-zoll&zuendungen_pro_woche=4&hand=links&alter=45$/,
      );
    },
  },
  {
    pfad: 'blog/verbindung-shockcord-worauf-achten/#rechner-schnur&stab=stab-ours-furtif-xl&schnur=paracord&loch_mm=%3Cscript%3E',
    name: 'German cord calculator with inputs in the fragment',
    bedienen: async (page) => {
      const r = page.locator('[data-rechner="schnur"]');
      await expect(r.locator('#sr-stab')).toHaveValue('stab-ours-furtif-xl');
      await expect(r.getByRole('radio', { name: 'Paracord', exact: true })).toBeChecked();
      // the hole the two measured parts fill, not the markup
      await expect(r.locator('#sr-loch_mm')).toHaveValue(/^\d+,\d+$/);
      await expect(page).toHaveURL(/\/verbindung-shockcord-worauf-achten\/#rechner-schnur$/);
      await r.locator('#sr-striker').selectOption('striker-sharpal-129n');
      await expect(sprachlink(page, 'EN (English)')).toHaveAttribute(
        'href',
        /\/en\/blog\/paracord-or-shock-cord\/#stab=stab-ours-furtif-xl&striker=striker-sharpal-129n&schnur=paracord$/,
      );
    },
  },
  {
    pfad: 'nach-dem-feuerkurs/',
    name: 'German page after the fire-lighting course',
    bedienen: async (page) => {
      // The age calculator: slider to its start, the left hand; the link to the set finder gets that choice.
      await page.locator(`${ALTER} #alt-alter`).press('Home');
      await page.locator(ALTER).getByRole('radio', { name: 'Links', exact: true }).press('Space');
      await expect(page.locator(`${ALTER} [data-feld="satz"]`)).toHaveText(ergebnisSatz(REGLER.kinder.min, 'de'));
      await expect(page.getByRole('main').getByRole('link', { name: 'Set-Finder', exact: true })).toHaveAttribute(
        'href',
        /\/set-finder\/#alter=5-8&hand=links$/,
      );
    },
  },
];

test.describe('Trusted Types under the policy of the web server', { tag: NUR_MOBIL_HELL }, () => {
  for (const s of SEITEN) {
    test(`${s.name}: the scripts run and are used without a violation`, async ({ page, baseURL }) => {
      // the address the browser requests: without the fragment, which it does not send
      const adresse = new URL(s.pfad.replace(/#.*$/, ''), baseURL).href;
      let mitRichtlinie = 0;
      await page.route(
        (url) => url.href === adresse,
        async (route) => {
          const antwort = await route.fetch();
          await route.fulfill({ response: antwort, headers: { ...antwort.headers(), 'content-security-policy': CSP } });
          mitRichtlinie++;
        },
      );
      await page.addInitScript(() => {
        const protokoll: string[] = [];
        (window as MitProtokoll).cspVerstoesse = protokoll;
        window.addEventListener(
          'securitypolicyviolation',
          (e) =>
            protokoll.push(`${e.effectiveDirective}: ${e.blockedURI} ${e.sample} (${e.sourceFile}:${e.lineNumber})`),
          true,
        );
      });
      const fehler: string[] = [];
      page.on('pageerror', (e) => fehler.push(e.message));

      await page.goto(s.pfad);
      expect(mitRichtlinie, `the policy was not put on ${adresse}`).toBe(1);
      // A blocked assignment usually breaks what the script does: then name what the browser blocked.
      await s.bedienen(page).catch(async (e: unknown) => {
        const verstoesse = await page.evaluate(() => (window as MitProtokoll).cspVerstoesse ?? []);
        throw new Error(`${JSON.stringify({ verstoesse, fehler }, null, 2)}\n${e instanceof Error ? e.message : e}`, {
          cause: e,
        });
      });

      const kontrolle = await page.evaluate((text) => {
        try {
          document.createElement('div').innerHTML = text;
          return 'no error';
        } catch (e) {
          return e instanceof Error ? e.name : String(e);
        }
      }, KONTROLLE);
      expect(kontrolle, 'an innerHTML assignment of a string must throw under the policy').toBe('TypeError');
      await expect
        .poll(() => page.evaluate(() => (window as MitProtokoll).cspVerstoesse ?? []))
        .toContainEqual(expect.stringContaining(KONTROLLE));
      const verstoesse = await page.evaluate(() => (window as MitProtokoll).cspVerstoesse ?? []);
      expect({ verstoesse: verstoesse.filter((v) => !v.includes(KONTROLLE)), fehler }).toEqual({
        verstoesse: [],
        fehler: [],
      });
    });
  }
});
