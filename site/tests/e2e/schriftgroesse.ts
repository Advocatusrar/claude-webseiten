// Two ways to get larger type, shared by the browser tests of the start page hero: the browser setting for the font
// size (24 px instead of 16 px; this also changes what rem means in media queries, so 40rem is 960 px) and a root
// font size of 150 % set on the page (media queries keep 16 px per rem). Both give a root font size of 24 px.
import type { Page } from '@playwright/test';

export type Vergroesserung = {
  name: string;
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
    einstellen: async (page) => {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: GROSSE_WURZEL } });
    },
  },
  {
    name: 'root font size 150 %',
    einstellen: async () => {},
    nachLaden: async (page) => {
      await page.addStyleTag({ content: 'html { font-size: 150% }' });
    },
  },
];
