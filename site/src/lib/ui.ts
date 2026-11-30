// Interface texts of the shared components (header, footer, navigation, breadcrumbs, dates,
// notes) per language. Page texts stay in the pages. English follows docs/glossar.md.
import type { SeitenName, Sprache } from './sprache';
import { FOLGT } from './verweise';

export interface UiTexte {
  zumInhalt: string;
  hauptnavigation: string;
  sprachwahl: string;
  rechtliches: string;
  brotkrumen: string;
  /** Names of the pages in navigation, footer and breadcrumbs. */
  seiten: Record<SeitenName, string>;
  versprechen: string;
  standDieserSeite: string;
  stand: string;
  /** Note for a link whose target does not exist yet, shown in brackets after the link text. */
  folgt: string;
}

export const UI: Record<Sprache, UiTexte> = {
  de: {
    zumInhalt: 'Zum Inhalt',
    hauptnavigation: 'Hauptnavigation',
    sprachwahl: 'Sprache',
    rechtliches: 'Rechtliches',
    brotkrumen: 'Brotkrumen',
    seiten: {
      start: 'Basecamp',
      vergleichstest: 'Vergleichstest',
      rechner: 'Rechner',
      blog: 'Blog',
      kontakt: 'Kontakt',
      impressum: 'Impressum',
      datenschutz: 'Datenschutz',
      llms: 'llms.txt',
    },
    versprechen: 'Keine Werbung. Keine Tracker. Keine Cookies.',
    standDieserSeite: 'Stand dieser Seite:',
    stand: 'Stand:',
    folgt: FOLGT,
  },
  en: {
    zumInhalt: 'Skip to content',
    hauptnavigation: 'Main navigation',
    sprachwahl: 'Language',
    rechtliches: 'Legal',
    brotkrumen: 'Breadcrumb',
    seiten: {
      start: 'Basecamp',
      vergleichstest: 'Comparison',
      rechner: 'Calculators',
      blog: 'Blog',
      kontakt: 'Contact',
      impressum: 'Legal notice',
      datenschutz: 'Privacy',
      llms: 'llms.txt',
    },
    versprechen: 'No advertising. No trackers. No cookies.',
    standDieserSeite: 'Page last checked:',
    stand: 'Last checked:',
    folgt: 'coming soon',
  },
};
