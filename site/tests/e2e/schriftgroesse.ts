// Ways to get larger type, shared by the browser tests for larger type (hero, navigation, calculators, every page): the
// browser setting for the font size (24 px instead of 16 px; this also changes what rem means in media queries, so 40rem
// is 960 px) and a root font size of 150 % set on the page (media queries keep 16 px per rem). Both give a root font
// size of 24 px. And both again at twice the normal size: a browser font size of 32 px (as with 200 % text zoom) and a
// root font size of 200 %, both a root font size of 32 px. SCHRIFTEN adds the default font size to the first two.
import type { Page } from '@playwright/test';

export type Vergroesserung = {
  name: string;
  /** The root font size in px it gives. */
  wurzel: number;
  /** Before the page is loaded. */
  einstellen: (page: Page) => Promise<void>;
  /** After the page is loaded. */
  nachLaden?: (page: Page) => Promise<void>;
};

/** Root font size in px with either of the two. */
export const GROSSE_WURZEL = 24;

export const VERGROESSERUNGEN: Vergroesserung[] = [
  {
    name: 'browser font size 24 px',
    wurzel: GROSSE_WURZEL,
    einstellen: async (page) => {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: GROSSE_WURZEL } });
    },
  },
  {
    name: 'root font size 150 %',
    wurzel: GROSSE_WURZEL,
    einstellen: async () => {},
    nachLaden: async (page) => {
      await page.addStyleTag({ content: 'html { font-size: 150% }' });
    },
  },
];

/** Root font size in px without any enlargement. */
export const NORMALE_WURZEL = 16;

/** The default font size and both ways to get larger type. */
export const SCHRIFTEN: Vergroesserung[] = [
  { name: 'the default font size', wurzel: NORMALE_WURZEL, einstellen: async () => {} },
  ...VERGROESSERUNGEN,
];

/** Root font size in px at twice the normal size. */
export const DOPPELTE_WURZEL = 32;

/** The same two ways at twice the normal size. */
export const VERDOPPELUNGEN: Vergroesserung[] = [
  {
    name: 'browser font size 32 px (200 % text zoom)',
    wurzel: DOPPELTE_WURZEL,
    einstellen: async (page) => {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: DOPPELTE_WURZEL } });
    },
  },
  {
    name: 'root font size 200 %',
    wurzel: DOPPELTE_WURZEL,
    einstellen: async () => {},
    nachLaden: async (page) => {
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
    },
  },
];
