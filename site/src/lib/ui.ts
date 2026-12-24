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
  /** Alt text of the operator's drawing where it stands at the top of a page (BergZeichnung.astro). */
  zeichnungAlt: string;
  standDieserSeite: string;
  stand: string;
  /** Note for a link whose target does not exist yet, shown in brackets after the link text. */
  folgt: string;
  /** RSS feed of the articles: text of the visible link and the description in the feed. */
  feed: {
    link: string;
    beschreibung: string;
  };
  /** Texts of articles: the page, the list entries and the Markdown version (src/lib/markdown.ts). */
  artikel: {
    /** Labels of the meta line and the Markdown header, without colon. */
    stand: string;
    aktualisiert: string;
    veroeffentlicht: string;
    autor: string;
    themen: string;
    zielgruppen: string;
    art: string;
    originalseite: string;
    /**
     * Kind of the article (src/lib/artikelart.ts): with own test results (ignition tests), with own
     * measurements but no ignition tests, or a background article with neither.
     */
    mitTests: string;
    mitMessungen: string;
    grundlagen: string;
    faq: string;
    quellen: string;
    /** Around the number in the button that opens a long source list: "Alle 23 Quellen". */
    alleQuellen: { vor: string; nach: string };
    /** Between the title of a source and its date: "…, retrieved on 22 October 2026". */
    abgerufenAm: string;
    weiterlesen: string;
    /** Title of the <link rel="alternate"> to the Markdown version. */
    markdownFassung: string;
    /** "This article is also available as a [link], for example for AI assistants." */
    markdownHinweis: { vor: string; link: string; nach: string };
    /** Note on a draft page (only in `astro dev`): bold word, then the explanation. */
    entwurf: { wort: string; text: string };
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
      start: 'Start',
      vergleichstest: 'Vergleichstest',
      testmethode: 'So teste ich',
      rechner: 'Rechner',
      setFinder: 'Set-Finder',
      blog: 'Blog',
      ueberMich: 'Über mich',
      nachFeuerkurs: 'Nach dem Feuerkurs',
      unnuetzesWissen: 'Unnützes Wissen',
      kontakt: 'Kontakt',
      impressum: 'Impressum',
      datenschutz: 'Datenschutz',
      llms: 'llms.txt',
    },
    versprechen: 'Keine Werbung. Keine Tracker. Keine Cookies.',
    zeichnungAlt:
      'Gezeichnete Landschaft: Ein Mensch mit orangefarbenem Rucksack steht auf einem Felsen und blickt über bewaldete Hügel auf Berggipfel. Links eine orangefarbene Sonne und orangefarbene Funken zwischen Tannen.',
    standDieserSeite: 'Stand dieser Seite:',
    stand: 'Stand:',
    folgt: FOLGT,
    feed: {
      link: 'RSS-Feed',
      beschreibung:
        'Neue Artikel zu Feuerstahl, Striker und Schnur: Grundlagen, Sicherheit und eigene Messungen, jeweils mit Quellen und Stand-Datum.',
    },
    tabelle: 'Tabelle',
    artikel: {
      stand: 'Stand',
      aktualisiert: 'Aktualisiert',
      veroeffentlicht: 'Veröffentlicht',
      autor: 'Autor',
      themen: 'Themen',
      zielgruppen: 'Zielgruppen',
      art: 'Art',
      originalseite: 'Originalseite',
      mitTests: 'Mit eigenen Testergebnissen',
      mitMessungen: 'Mit eigenen Messungen',
      grundlagen: 'Grundlagenartikel, enthält keine eigenen Testergebnisse',
      faq: 'Häufige Fragen',
      quellen: 'Quellen',
      alleQuellen: { vor: 'Alle', nach: 'Quellen' },
      abgerufenAm: 'abgerufen am',
      weiterlesen: 'Weiterlesen',
      markdownFassung: 'Markdown-Fassung',
      markdownHinweis: {
        vor: 'Diesen Artikel gibt es auch als',
        link: 'Markdown-Fassung',
        nach: ', zum Beispiel für KI-Assistenten.',
      },
      entwurf: {
        wort: 'Entwurf:',
        text: 'Diese Seite gibt es nur auf dem Entwicklungsserver. Sie wird nicht veröffentlicht, solange im Frontmatter',
      },
    },
  },
  en: {
    zumInhalt: 'Skip to content',
    hauptnavigation: 'Main navigation',
    sprachwahl: 'Language',
    menue: 'Menu',
    fussnavigation: 'More pages',
    brotkrumen: 'Breadcrumb',
    seiten: {
      start: 'Home',
      vergleichstest: 'Comparison',
      testmethode: 'How I test',
      rechner: 'Calculators',
      setFinder: 'Set finder',
      blog: 'Blog',
      ueberMich: 'About me',
      nachFeuerkurs: 'After the fire-lighting course',
      // Never shown: the page has no English version yet (SEITEN), so no English page lists or links it.
      unnuetzesWissen: 'Useless knowledge',
      kontakt: 'Contact',
      impressum: 'Legal notice',
      datenschutz: 'Privacy',
      llms: 'llms.txt',
    },
    versprechen: 'No advertising. No trackers. No cookies.',
    zeichnungAlt:
      'Drawn landscape: a person with an orange rucksack stands on a rock and looks across wooded hills towards mountain peaks. On the left an orange sun and orange sparks between fir trees.',
    standDieserSeite: 'Page last checked:',
    stand: 'Last checked:',
    folgt: 'coming soon',
    feed: {
      link: 'RSS feed',
      beschreibung:
        'New articles on ferro rods, strikers and cord: basics, safety and my own measurements, each with sources and a last-checked date.',
    },
    tabelle: 'Table',
    artikel: {
      stand: 'Last checked',
      aktualisiert: 'Updated',
      veroeffentlicht: 'Published',
      autor: 'Author',
      themen: 'Topics',
      zielgruppen: 'Audiences',
      art: 'Type',
      originalseite: 'Web page',
      mitTests: 'With my own test results',
      mitMessungen: 'With my own measurements',
      grundlagen: 'Background article, contains no test results of my own',
      faq: 'Frequently asked questions',
      quellen: 'Sources',
      alleQuellen: { vor: 'All', nach: 'sources' },
      abgerufenAm: 'retrieved on',
      weiterlesen: 'Further reading',
      markdownFassung: 'Markdown version',
      markdownHinweis: {
        vor: 'This article is also available as a',
        link: 'Markdown version',
        nach: ', for example for AI assistants.',
      },
      entwurf: {
        wort: 'Draft:',
        text: 'This page exists only on the development server. It is not published as long as the front matter says',
      },
    },
    uebersetzungshinweis: {
      name: 'Translation',
      aussage: 'This is a translation. The German version is legally binding.',
      original: 'German version:',
    },
  },
};
