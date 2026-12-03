// Interface texts of the shared components (header, footer, navigation, breadcrumbs, dates,
// notes) per language. Page texts stay in the pages. English follows docs/glossar.md.
import type { SeitenName, Sprache } from './sprache';
import { FOLGT } from './verweise';

export interface UiTexte {
  zumInhalt: string;
  hauptnavigation: string;
  sprachwahl: string;
  /** Visible label of the button that opens and closes the main navigation on small screens. */
  menue: string;
  /** Accessible name of the navigation in the footer. */
  fussnavigation: string;
  brotkrumen: string;
  /** Names of the pages in navigation, footer and breadcrumbs. */
  seiten: Record<SeitenName, string>;
  versprechen: string;
  standDieserSeite: string;
  stand: string;
  /** Note for a link whose target does not exist yet, shown in brackets after the link text. */
  folgt: string;
  /** RSS feed of the articles: text of the visible link and the description in the feed. */
  feed: {
    link: string;
    beschreibung: string;
  };
  /**
   * Word for "table": starts the caption paragraph in Markdown ("Tabelle: …") and names the scroll
   * region of a table in screen readers ("Tabelle: Überschrift", "Tabelle 2").
   */
  tabelle: string;
  /**
   * Note at the top of a translated text that the original is the binding version. Only languages
   * that are translations have one (Uebersetzungshinweis.astro).
   */
  uebersetzungshinweis?: {
    /** Accessible name of the note. */
    name: string;
    /** Bold statement. */
    aussage: string;
    /** Introduces the link to the original. */
    original: string;
  };
}

export const UI: Record<Sprache, UiTexte> = {
  de: {
    zumInhalt: 'Zum Inhalt',
    hauptnavigation: 'Hauptnavigation',
    sprachwahl: 'Sprache',
    menue: 'Menü',
    fussnavigation: 'Weitere Seiten',
    brotkrumen: 'Brotkrumen',
    seiten: {
      start: 'Basecamp',
      vergleichstest: 'Vergleichstest',
      rechner: 'Rechner',
      blog: 'Blog',
      ueberMich: 'Über mich',
      kontakt: 'Kontakt',
      impressum: 'Impressum',
      datenschutz: 'Datenschutz',
      llms: 'llms.txt',
    },
    versprechen: 'Keine Werbung. Keine Tracker. Keine Cookies.',
    standDieserSeite: 'Stand dieser Seite:',
    stand: 'Stand:',
    folgt: FOLGT,
    feed: {
      link: 'RSS-Feed',
      beschreibung:
        'Neue Artikel zu Feuerstahl, Striker und Shockcord: Grundlagen, Sicherheit und Tests, jeweils mit Quellen und Stand-Datum.',
    },
    tabelle: 'Tabelle',
  },
  en: {
    zumInhalt: 'Skip to content',
    hauptnavigation: 'Main navigation',
    sprachwahl: 'Language',
    menue: 'Menu',
    fussnavigation: 'More pages',
    brotkrumen: 'Breadcrumb',
    seiten: {
      start: 'Basecamp',
      vergleichstest: 'Comparison',
      rechner: 'Calculators',
      blog: 'Blog',
      ueberMich: 'About me',
      kontakt: 'Contact',
      impressum: 'Legal notice',
      datenschutz: 'Privacy',
      llms: 'llms.txt',
    },
    versprechen: 'No advertising. No trackers. No cookies.',
    standDieserSeite: 'Page last checked:',
    stand: 'Last checked:',
    folgt: 'coming soon',
    feed: {
      link: 'RSS feed',
      beschreibung:
        'New articles on ferro rods, strikers and shock cord: basics, safety and tests, each with sources and a last-checked date.',
    },
    tabelle: 'Table',
    uebersetzungshinweis: {
      name: 'Translation',
      aussage: 'This is a translation. The German version is legally binding.',
      original: 'German version:',
    },
  },
};
