// The numbered steps in „Feuerstahl richtig benutzen“ and its English version (operator's outline approved on 1 January
// 2027, .claude/rules/artikel.md), in the source files and the components, without a build or a browser:
// (1) the first four H2 of the body in this order: „Kurz gesagt“ / "In short", the introduction, the steps („Feuerstahl
//     benutzen: Schritt für Schritt“ / "How to use a ferro rod: step by step"), the general points („Was ist
//     grundsätzlich …“ / "What do you generally …"); the checklist gone (no H2 of it, „Checkliste“ / "checklist" nowhere
//     in the file);
// (2) the section of the steps line by line, German word for word as the operator approved it, English as translated:
//     first the line „Vor dem ersten Funken:“ / "Before the first spark:" with its link to the safety check, before step
//     1, then the operator's sentence on the course, the seven steps, the two tips; all visible (no HTML block, nothing
//     folded);
// (2a) the note on children in that line, behind the safety check (operator, 1 January 2027): „Mit Kindern:“ / "With
//     children:", once in the file; as read the sentence of its row in docs/glossar.md; its only other link, with the
//     first part of the title of the children's article of that language (blog/feuerstahl-mit-kindern, blog-en/
//     ferro-rods-with-children, published, the English one naming the German one as `original`) as its words, to the H2
//     of its learning steps, whose numbered list has the step on practising without tinder; that H2 at the same place
//     of both children's articles;
// (3) exactly seven numbered steps, numbered 1 to 7 in one list, each starting with its bold keyword; the keywords those
//     of the row of docs/glossar.md, German and English paired in their order; the heading of the steps in its row too;
// (4) both languages the same number of steps, and each step and the line on safety link the same headings (the heading
//     at the same place of the two articles, whose headings pair one to one), each target a heading of its article (but
//     the link of the note on children, (2a));
// (5) what moved or was replaced: the introduction ends with the sentence on ferrocerium („Der Feuerstahl aus
//     Ferrocerium …“ / "The ferro rod, made of ferrocerium …"), right before the steps; the line of the three stages the
//     first under the general points, right before „Etappe 1“ / "Stage 1", once; the list of stage 1 starts with the two
//     replaced items; the list on the striker keeps exactly its three other items; „Den Feuerstab möglichst nah am
//     Zunder ansetzen.“ / "Place the rod as close to the tinder as possible." stays, once, in „Funken kontrolliert
//     platzieren“ / "Placing sparks with control"; every wording the outline dropped gone from the file;
// (6) the troubleshooting (Funkenhilfe.astro) as rendered: the answer of the case „Keine oder kaum Funken“ / "No sparks or
//     hardly any" word for word, „Schritt 1“ / "step 1" its only link, to the id of the H2 of the steps in the article of
//     that language; the sentence in its row of docs/glossar.md; the words it replaced gone from the component;
// (7) Praxis.astro puts the troubleshooting between the steps and the general points and the preparation graphic behind
//     the stage line, and stops the build (throws) when the introduction, the steps and the general points are not
//     the next H2 after each other or the section on tinder does not come after them, in both languages.
// The rendered page (places, jump targets, the look of the steps on a phone): tests/e2e/feuerstahl-praxis.spec.ts; the
// angle in step 4: winkel-striker.test.ts; the names of the rod: stabnamen.test.ts; the buttons under the title:
// sprungknoepfe.spec.ts.
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Funkenhilfe from '../../src/components/feuerstahl/Funkenhilfe.astro';
import Praxis from '../../src/components/feuerstahl/Praxis.astro';
import type { Sprache } from '../e2e/hilfen';
import { entitaeten } from '../e2e/ich-form';
import { anker } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';

const INHALT = new URL('../../src/content/', import.meta.url);
const KOMPONENTEN = new URL('../../src/components/feuerstahl/', import.meta.url);
const DOCS = new URL('../../../docs/', import.meta.url);

interface Fassung {
  sammlung: 'blog' | 'blog-en';
  id: string;
  /** The first four H2 of the body, in order: „Kurz gesagt“, the introduction, the steps, the general points. */
  h2: [string, string, string, string];
  /** The non-empty lines of the section of the steps, after its H2, word for word. */
  abschnitt: string[];
  /** The bold keywords of the seven steps, without the colon. */
  stichwoerter: string[];
  /** The last line of the introduction. */
  einleitungEnde: string;
  /** The line of the three stages and the stage line right after it. */
  etappen: [string, string];
  /** The first two items of the list of stage 1. */
  etappe1: [string, string];
  /** The lead before the list on the striker and its items. */
  striker: { vor: string; punkte: string[] };
  /** The operator's item that stays, and the H2 it stands under. */
  bleibt: { punkt: string; unter: string };
  /** Wording the outline dropped, gone from the file. */
  weg: string[];
  /** The troubleshooting: the answer of the first case as read, its link and the words it replaced. */
  funken: { text: string; link: string; ersetzt: string };
  /**
   * The note on children behind the safety check: its bold lead, its text as read, the children's article it links,
   * the H2 there the link leads to and the bold start of the learning step there that it names.
   */
  kinder: {
    fett: string;
    text: string;
    artikel: { sammlung: 'blog' | 'blog-en'; id: string };
    h2: string;
    schritt: string;
  };
}

const FASSUNGEN: Record<Sprache, Fassung> = {
  de: {
    sammlung: 'blog',
    id: 'feuerstahl-benutzen',
    h2: [
      'Kurz gesagt',
      'Der erste Versuch: Es passiert nichts',
      'Feuerstahl benutzen: Schritt für Schritt',
      'Was ist grundsätzlich beim Benutzen eines Feuerstahls zu beachten?',
    ],
    abschnitt: [
      '**Vor dem ersten Funken:** [Sicherheitscheck](#worauf-musst-du-bei-der-sicherheit-achten). **Mit Kindern:** erst ohne Zunder üben, wie im Artikel [Feuerstahl mit Kindern](../feuerstahl-mit-kindern/#wie-lernt-ein-kind-das-funkenschlagen-schritt-für-schritt).',
      'Hier habe ich kurz zusammengefasst, welche Grundlagen dazu beigetragen haben, dass die Teilnehmer bei einem Kurs mit Jugendlichen, den ich mit angeleitet habe, Spaß bei ihren ersten Zündversuchen hatten.',
      '1. **Stab blank machen:** Am Feuerstahl ist das glänzende Metall zu sehen. Auf manchen neuen Stäben ist eine schwarze Schicht. Diese muss mit dem Striker erst entfernt werden. Dies lässt sich auch vielen Produktbeschreibungen entnehmen. Abseits von Zunder und Holz arbeiten, weil dabei schon Funken fliegen.',
      '2. **Zunder und Holz bereitlegen:** Trockene Watte auseinanderziehen, bis einzelne Fasern abstehen. Dünne Späne und größere Holzstücke getrennt bereitlegen. Mehr dazu steht unter [Den Zunder vorbereiten](#den-zunder-vorbereiten).',
      '3. **Hinknien:** Vor dem Zunder knien, um eine möglichst gute Position zu haben, und nah genug herangehen, damit der Funke auch ankommt. Die Hand mit dem Striker liegt dicht neben dem Zunder, die Stabspitze zeigt auf die feinen Fasern. Der Stab liegt nicht auf dem Boden auf, sondern hängt in der Luft, damit er sich besser zurückziehen lässt.',
      '4. **Striker ansetzen:** Die scharfe Kante ist nach unten zum Stab gerichtet. Den Striker möglichst weit oben am Stab ansetzen, nahe am Griff. Der [Winkel](#welcher-winkel-passt-zu-deinem-striker) passt zum Striker: mit ausgeprägtem Grat flach halten, zwischen 20° und 30°, mit 90°-Kante steiler, zwischen 60° und 70°.',
      '5. **Stab zurückziehen:** Kinder und Anfänger halten den Striker ruhig, so stößt diese Hand nicht in den Zunder. Den Stab mit Geschwindigkeit und kontrollierter Kraft zurückziehen. Wiederholen, bis der Zunder brennt.',
      '6. **Nachlegen:** Erst wenige trockene, dünne Späne locker darüberlegen. Sobald die Späne selbst brennen, größere Stücke nachlegen.',
      '7. **Löschen:** Das [Feuer vollständig löschen](#feuer-vollständig-löschen), auch wenn nur der Zunder geglimmt hat.',
      'Zwei Tipps für den Anfang:',
      '- Wenn zu wenige oder keine Funken kommen, das Ganze noch einmal im Stehen und ohne Zunder wiederholen, um es mit mehr Bewegungsfreiheit zu testen. Dafür ein Stück von Zunder und Holz weggehen.',
      '- Öfter probieren und nicht gleich beim zweiten Versuch aufhören.',
    ],
    stichwoerter: [
      'Stab blank machen',
      'Zunder und Holz bereitlegen',
      'Hinknien',
      'Striker ansetzen',
      'Stab zurückziehen',
      'Nachlegen',
      'Löschen',
    ],
    einleitungEnde:
      'Grundsätzlich ist ein Backup zum Feuerzeug eine sinnvolle Idee. Der Feuerstahl aus Ferrocerium, einer Metallmischung, die beim Schaben Funken bildet, ist genau die richtige Alternative zum Feuermachen.',
    etappen: [
      'Dein Weg hat drei Etappen: **Funken erzeugen**, **Zunder treffen** und **Zunder entzünden**.',
      '**Etappe 1: Funken erzeugen**',
    ],
    etappe1: [
      '- Bei Feuerstählen gibt es härtere und weichere Stäbe.',
      '- Die nutzbare Stablänge ist entscheidend. Da die meisten Stäbe ohne extra Griff produziert werden, geht schon ein Teil der Gesamtlänge als Griff verloren.',
    ],
    striker: {
      vor: 'Was beim Striker zu beachten ist, macht den Umgang später deutlich leichter:',
      punkte: [
        '- Die richtige Seite benutzen. Manche Striker haben nur eine scharfe Kante. Diese lässt sich vorsichtig mit dem Finger erfühlen.',
        '- Es wird oft von scharfen 90°-Kanten gesprochen. Damit ist nicht gemeint, dass der Striker im 90°-Winkel zum Stab gehalten werden soll.',
        '- Geübte: Den Striker am Stab entlangschieben, vom Körper weg.',
      ],
    },
    bleibt: { punkt: '- Den Feuerstab möglichst nah am Zunder ansetzen.', unter: 'Funken kontrolliert platzieren' },
    weg: [
      'Der Mischmetallstab aus Ferrocerium',
      'Hier findest du die ersten Grundlagen, um ein Feuer mit einem Feuerstahl zu machen',
      'Zunder und Holz legst du',
      'vor dem ersten Funken bereit',
      'Es gibt härtere und weichere Mischmetallstäbe.',
      'Auf manchen neuen Mischmetallstäben',
      'Da die meisten Ferroceriumstäbe',
      'Der Winkel richtet sich nach dem Striker',
      'Mit ausreichend Geschwindigkeit und kontrolliertem Druck schaben.',
      'Kinder und Anfänger: Den Striker ruhig halten',
      'Den Stab zurückziehen. Er liegt dabei nicht auf dem Boden auf',
      // the checklist
      'Vor dem Üben:',
      'Am Ferroceriumstab ist das glänzende Metall zu sehen.',
      'Der Winkel passt zum Striker: mit ausgeprägtem Grat flach halten, mit 90°-Kante steiler.',
      'Den Striker ruhig halten und den Stab mit Kraft und Geschwindigkeit zurückziehen.',
      'Um die erste Flamme zu entzünden',
    ],
    funken: {
      text: 'Ist dein Stab dort, wo du schabst, noch beschichtet? Entferne die Schicht an dieser Stelle wie in Schritt 1 der Anleitung oben. Ist die Spur schon blank, prüfe als Nächstes, ob die Schabkante am Stab anliegt.',
      link: 'Schritt 1',
      ersetzt: 'an dieser Stelle nach Anleitung',
    },
    kinder: {
      fett: 'Mit Kindern:',
      text: 'Mit Kindern: erst ohne Zunder üben, wie im Artikel Feuerstahl mit Kindern.',
      artikel: { sammlung: 'blog', id: 'feuerstahl-mit-kindern' },
      h2: 'Wie lernt ein Kind das Funkenschlagen Schritt für Schritt?',
      schritt: '**Ohne Zunder üben.**',
    },
  },
  en: {
    sammlung: 'blog-en',
    id: 'how-to-use-a-ferro-rod',
    h2: [
      'In short',
      'The first attempt: nothing happens',
      'How to use a ferro rod: step by step',
      'What do you generally need to bear in mind when using a ferro rod?',
    ],
    abschnitt: [
      '**Before the first spark:** [safety check](#what-do-you-need-to-watch-out-for-regarding-safety). **With children:** practise without tinder first, as in the article [Ferro rods with children](../ferro-rods-with-children/#how-does-a-child-learn-to-strike-sparks-step-by-step).',
      'Here I have briefly summarised which basics contributed to the participants enjoying their first ignition attempts on a course with young people that I helped to run.',
      '1. **Expose the metal:** The shiny metal is visible on the ferro rod. Some new rods have a black coating. You first have to remove it with the striker. Many product descriptions say so too. Do this well away from the tinder and wood, because it already makes sparks fly.',
      '2. **Get the tinder and wood ready:** Pull dry cotton wool apart until individual fibres stick out. Have thin shavings and larger pieces of wood ready, kept separate. There is more on this under [Preparing the tinder](#preparing-the-tinder).',
      '3. **Kneel down:** Kneel in front of the tinder to get the best possible position, and get close enough for the spark to reach it. The hand holding the striker is right beside the tinder, and the tip of the rod points at the fine fibres. The rod does not rest on the ground but hangs in the air, which makes it easier to pull back.',
      '4. **Place the striker:** The sharp edge faces down towards the rod. Place the striker as high up the rod as possible, close to the handle. The [angle](#which-angle-suits-your-striker) suits the striker: hold one with a pronounced burr flat, between 20° and 30°, and one with a 90° edge more steeply, between 60° and 70°.',
      '5. **Pull the rod back:** Children and beginners hold the striker still, so that this hand does not jab into the tinder. Pull the rod back with speed and controlled force. Repeat until the tinder is burning.',
      '6. **Add wood:** First lay a few dry, thin shavings loosely over it. Once the shavings themselves are burning, add larger pieces.',
      '7. **Put it out:** [Put the fire out completely](#putting-the-fire-out-completely), even if only the tinder has been smouldering.',
      'Two tips for getting started:',
      '- If too few sparks or none at all come, repeat the whole thing standing up and without tinder, to try it with more freedom of movement. Move a little way away from the tinder and wood to do this.',
      '- Keep trying and do not give up as early as the second attempt.',
    ],
    stichwoerter: [
      'Expose the metal',
      'Get the tinder and wood ready',
      'Kneel down',
      'Place the striker',
      'Pull the rod back',
      'Add wood',
      'Put it out',
    ],
    einleitungEnde:
      'Generally, a backup for your lighter is a sensible idea. The ferro rod, made of ferrocerium, a metal alloy that produces sparks when scraped, is exactly the right alternative for making fire.',
    etappen: [
      'Your path has three stages: **making sparks**, **hitting the tinder** and **lighting the tinder**.',
      '**Stage 1: making sparks**',
    ],
    etappe1: [
      '- There are harder and softer ferro rods.',
      '- The usable rod length is decisive. Since most rods are made without a separate handle, part of the overall length is already lost as a handle.',
    ],
    striker: {
      vor: 'Knowing what to look out for with the striker makes handling it much easier later on:',
      punkte: [
        '- Use the right side. Some strikers have only one sharp edge. You can carefully feel it with your finger.',
        '- People often talk about sharp 90° edges. That does not mean the striker should be held at a 90° angle to the rod.',
        '- Experienced users: push the striker along the rod, away from your body.',
      ],
    },
    bleibt: { punkt: '- Place the rod as close to the tinder as possible.', unter: 'Placing sparks with control' },
    weg: [
      'The mischmetal rod made of ferrocerium',
      'Here you will find the first basics',
      'You get the tinder and wood',
      'ready before the first spark',
      'There are harder and softer mischmetal rods.',
      'Some new mischmetal rods',
      'Since most ferrocerium rods',
      'The angle depends on the striker',
      'Scrape with enough speed and controlled pressure.',
      'Children and beginners: hold the striker still',
      'It does not rest on the ground while you do so',
      // the first wording of steps 1 and 6, replaced on 1 January 2027
      'Work away from the tinder',
      'Add more wood',
      // the checklist
      'Before practising:',
      'The shiny metal is visible on the ferrocerium rod.',
      'The angle suits the striker: hold one with a pronounced burr flat, one with a 90° edge more steeply.',
      'Hold the striker still and pull the rod back with force and speed.',
      'To light the first flame',
    ],
    funken: {
      text: 'Is your rod still coated where you scrape? Remove the coating at that spot as in step 1 of the instructions above. If the streak is already bare, check next whether the scraping edge is in contact with the rod.',
      link: 'step 1',
      ersetzt: 'at that spot following the instructions',
    },
    kinder: {
      fett: 'With children:',
      text: 'With children: practise without tinder first, as in the article Ferro rods with children.',
      artikel: { sammlung: 'blog-en', id: 'ferro-rods-with-children' },
      h2: 'How does a child learn to strike sparks step by step?',
      schritt: '**Practising without tinder.**',
    },
  },
};

/** The source of an article: raw text, the non-empty lines of its body and its headings (level, text, id) in order. */
function quelle(f: Fassung) {
  const roh = readFileSync(new URL(`${f.sammlung}/${f.id}.md`, INHALT), 'utf8');
  const eintrag = sammlungAusDateien(f.sammlung).find((e) => e.id === f.id);
  if (!eintrag) throw new Error(`src/content/${f.sammlung}/${f.id}.md: not in the collection`);
  const zeilen = (eintrag.body ?? '')
    .split(/\r?\n/)
    .map((z) => z.trimEnd())
    .filter((z) => z.trim() !== '');
  const ueberschriften = zeilen
    .map((z) => /^(#{2,6})\s+(.+)$/.exec(z))
    .filter((m) => m !== null)
    .map((m) => ({ ebene: m![1].length, text: m![2], id: anker(m![2]) }));
  return { roh, zeilen, ueberschriften };
}

/** The lines of the section under the H2 with this text, up to the next H2. */
function abschnitt(zeilen: string[], h2: string): string[] {
  const start = zeilen.indexOf(`## ${h2}`);
  expect(start, `## ${h2}`).toBeGreaterThanOrEqual(0);
  const ende = zeilen.findIndex((z, i) => i > start && /^##\s/.test(z));
  return zeilen.slice(start + 1, ende < 0 ? undefined : ende);
}

/** The target of the link of the note on children: the H2 of the learning steps in the children's article. */
const kinderZiel = (f: Fassung) => `../${f.kinder.artikel.id}/#${anker(f.kinder.h2)}`;

/** The children's article the note links: its entry and its headings, as quelle() gives them. */
function kinderArtikel(f: Fassung) {
  const { sammlung, id } = f.kinder.artikel;
  const eintrag = sammlungAusDateien(sammlung).find((e) => e.id === id);
  if (!eintrag) throw new Error(`src/content/${sammlung}/${id}.md: not in the collection`);
  const zeilen = (eintrag.body ?? '')
    .split(/\r?\n/)
    .map((z) => z.trimEnd())
    .filter((z) => z.trim() !== '');
  const ueberschriften = zeilen
    .map((z) => /^(#{2,6})\s+(.+)$/.exec(z))
    .filter((m) => m !== null)
    .map((m) => ({ ebene: m![1].length, text: m![2], id: anker(m![2]) }));
  return { eintrag, zeilen, ueberschriften };
}

/** Targets of the Markdown links of a line. */
const ziele = (zeile: string) => [...zeile.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)].map((m) => m[1]);
/** The numbered steps of a section: the lines that start with a number and a dot. */
const SCHRITT = /^(\d+)\.\s+\*\*([^*]+?):\*\*\s/;

describe.each(['de', 'en'] as const)('the numbered steps in the article on using a rod, %s', (sprache) => {
  const f = FASSUNGEN[sprache];
  const q = quelle(f);
  const schritte = () => abschnitt(q.zeilen, f.h2[2]);

  it('the first four H2: „Kurz gesagt“, introduction, steps, general points; no checklist', () => {
    expect(
      q.ueberschriften
        .filter((u) => u.ebene === 2)
        .slice(0, 4)
        .map((u) => u.text),
      'the first four H2, in order',
    ).toEqual(f.h2);
    expect(
      q.ueberschriften.filter((u) => /checklist/i.test(u.text)).map((u) => u.text),
      'a heading of a checklist',
    ).toEqual([]);
    expect(/checklist/i.test(q.roh), '„Checkliste“ / "checklist" in the file').toBe(false);
  });

  it('the section of the steps word for word: the line on safety before step 1, the operator’s sentence, seven steps, two tips; nothing folded', () => {
    const teil = schritte();
    // what the outline asks for first, then the wording
    const sicherheit = teil.findIndex((z) => z.includes('](#worauf-musst-du') || z.includes('](#what-do-you-need'));
    const erster = teil.findIndex((z) => /^1\.\s/.test(z));
    expect(sicherheit, 'the line linking the safety check: the first of the section').toBe(0);
    expect(sicherheit < erster, `the safety check (line ${sicherheit}) before step 1 (line ${erster})`).toBe(true);
    expect(
      teil.filter((z) => /<\/?[a-z]/i.test(z)),
      'HTML in the section (a folded block, for instance)',
    ).toEqual([]);
    expect(teil, 'the lines of the section').toEqual(f.abschnitt);
  });

  it('the note on children behind the safety check: as in docs/glossar.md, once; its link to the learning steps of the children’s article, which practise without tinder', () => {
    const k = f.kinder;
    const zeile = schritte()[0];
    const vorn = zeile.indexOf(`**${k.fett}**`);
    expect(
      [...zeile.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]),
      'the bold leads of the line on safety',
    ).toEqual([zeile.slice(2, zeile.indexOf('**', 2)), k.fett]);
    expect(vorn, 'the note behind the link to the safety check').toBeGreaterThan(zeile.indexOf('](#'));
    expect(q.roh.split(`**${k.fett}**`).length - 1, `„${k.fett}“ in the file`).toBe(1);
    const gelesen = zeile
      .slice(vorn)
      .replace(/\*\*/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    expect(gelesen, 'the note as read').toBe(k.text);

    // its only link out of the article: to the H2 of the learning steps of the children's article of that language
    const links = [...zeile.slice(vorn).matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({
      text: m[1],
      ziel: m[2],
    }));
    const kq = kinderArtikel(f);
    expect(links, 'the links of the note').toEqual([
      { text: kq.eintrag.data.title.split(':')[0], ziel: kinderZiel(f) },
    ]);
    expect(
      ziele(zeile).filter((z) => !z.startsWith('#')),
      'links of the line on safety out of the article',
    ).toEqual([kinderZiel(f)]);
    expect(kq.eintrag.data.draft, `${k.artikel.id}: published`).toBe(false);
    if (sprache === 'en')
      expect('original' in kq.eintrag.data ? kq.eintrag.data.original : null, `${k.artikel.id}: its original`).toBe(
        FASSUNGEN.de.kinder.artikel.id,
      );
    expect(
      kq.ueberschriften.filter((u) => u.ebene === 2 && u.text === k.h2),
      `${k.artikel.id}: „${k.h2}“, an H2 once`,
    ).toHaveLength(1);
    expect(
      kq.ueberschriften.filter((u) => u.id === anker(k.h2)),
      `${k.artikel.id}: its id once`,
    ).toHaveLength(1);
    const lernen = abschnitt(kq.zeilen, k.h2).filter((z) => /^\d+\.\s/.test(z));
    expect(
      lernen.filter((z) => z.replace(/^\d+\.\s+/, '').startsWith(`${k.schritt} `)),
      `${k.artikel.id}: the learning step „${k.schritt}“`,
    ).toHaveLength(1);

    const glossar = readFileSync(new URL('glossar.md', DOCS), 'utf8')
      .split('\n')
      .filter((z) => z.startsWith('|'))
      .map((z) =>
        z
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim()),
      );
    expect(
      glossar.filter(
        (z) =>
          z[0] === FASSUNGEN.de.kinder.text && z[1] === FASSUNGEN.en.kinder.text && /\b01\.01\.2027\b/.test(z[2] ?? ''),
      ),
      'the row of the note in docs/glossar.md',
    ).toHaveLength(1);
  });

  it('seven numbered steps, 1 to 7 in one list, each with its bold keyword; keywords and heading in docs/glossar.md', () => {
    const teil = schritte();
    const nummeriert = teil.filter((z) => /^\d+[.)]\s/.test(z));
    const erster = teil.findIndex((z) => /^\d+[.)]\s/.test(z));
    expect(nummeriert, 'the numbered lines, one after the other').toEqual(teil.slice(erster, erster + 7));
    const gelesen = nummeriert.map((z) => SCHRITT.exec(z));
    expect(
      gelesen.map((m) => Number(m?.[1])),
      'the numbers',
    ).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(
      gelesen.map((m) => m?.[2]),
      'the bold keywords',
    ).toEqual(f.stichwoerter);

    const zeilen = readFileSync(new URL('glossar.md', DOCS), 'utf8')
      .split('\n')
      .filter((z) => z.startsWith('|'))
      .map((z) =>
        z
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim()),
      );
    const stichwoerter = zeilen.filter((z) => z[0]?.endsWith('(Stichwörter der sieben Schritte)'));
    expect(stichwoerter, 'the row of the keywords').toHaveLength(1);
    const paare = [stichwoerter[0][0].replace(/\s*\([^)]*\)$/, ''), stichwoerter[0][1]].map((c) => c.split(/\s*;\s*/));
    expect(paare[sprache === 'de' ? 0 : 1], 'the keywords of the glossary').toEqual(f.stichwoerter);
    expect(
      zeilen.filter(
        (z) =>
          z[0] === `${FASSUNGEN.de.h2[2]} (Zwischenüberschrift)` &&
          z[1] === FASSUNGEN.en.h2[2] &&
          /\b01\.01\.2027\b/.test(z[2] ?? ''),
      ),
      'the row of the heading',
    ).toHaveLength(1);
  });

  it('the wording moved and replaced in place; „Den Feuerstab …“ stays; the dropped wording gone from the file', () => {
    const anleitung = q.zeilen.indexOf(`## ${f.h2[2]}`);
    expect(q.zeilen[anleitung - 1], 'the last line of the introduction').toBe(f.einleitungEnde);
    expect(q.zeilen.filter((z) => z === f.einleitungEnde)).toHaveLength(1);

    const grundlagen = abschnitt(q.zeilen, f.h2[3]);
    expect(grundlagen.slice(0, 2), 'the stages, first under the general points, before stage 1').toEqual(f.etappen);
    expect(
      q.zeilen.filter((z) => z === f.etappen[0]),
      'the line of the stages once',
    ).toHaveLength(1);
    const liste = grundlagen.findIndex((z) => z.startsWith('- '));
    expect(grundlagen.slice(liste, liste + 2), 'the first two items of stage 1').toEqual(f.etappe1);

    const vor = grundlagen.indexOf(f.striker.vor);
    expect(vor, f.striker.vor).toBeGreaterThan(liste);
    const punkte: string[] = [];
    for (let i = vor + 1; i < grundlagen.length && grundlagen[i].startsWith('- '); i++) punkte.push(grundlagen[i]);
    expect(punkte, 'the list on the striker').toEqual(f.striker.punkte);

    const bleibt = abschnitt(q.zeilen, f.bleibt.unter);
    expect(
      bleibt.filter((z) => z === f.bleibt.punkt),
      `„${f.bleibt.punkt}“ under „${f.bleibt.unter}“`,
    ).toHaveLength(1);
    expect(
      q.zeilen.filter((z) => z === f.bleibt.punkt),
      'once in the article',
    ).toHaveLength(1);

    for (const alt of f.weg) expect(q.roh, 'dropped').not.toContain(alt);
  });
});

describe('the steps of both languages', () => {
  const de = quelle(FASSUNGEN.de);
  const en = quelle(FASSUNGEN.en);

  it('the headings of both articles pair one to one (control)', () => {
    expect(
      en.ueberschriften.map((u) => u.ebene),
      'levels of the headings',
    ).toEqual(de.ueberschriften.map((u) => u.ebene));
  });

  it('the note on children links the H2 at the same place of both children’s articles', () => {
    const platz = (f: Fassung) => {
      const k = kinderArtikel(f);
      return {
        ebenen: k.ueberschriften.map((u) => u.ebene),
        platz: k.ueberschriften.findIndex((u) => u.text === f.kinder.h2),
      };
    };
    const kde = platz(FASSUNGEN.de);
    const ken = platz(FASSUNGEN.en);
    expect(ken.ebenen, 'levels of the headings of the children’s articles (control)').toEqual(kde.ebenen);
    expect(kde.platz, FASSUNGEN.de.kinder.h2).toBeGreaterThanOrEqual(0);
    expect(ken.platz, 'the place of the linked H2, English as German').toBe(kde.platz);
  });

  it('the same number of steps; each step and the line on safety link the headings at the same place of both articles, each once in its article', () => {
    /** The lines of the section that link: the line on safety and the steps, each with the places of its targets. */
    const links = (q: ReturnType<typeof quelle>, f: Fassung) => {
      const teil = abschnitt(q.zeilen, f.h2[2]);
      const zeilen = [teil[0], ...teil.filter((z) => SCHRITT.test(z))];
      return zeilen.map((z, i) =>
        ziele(z)
          // the link of the note on children, in the line on safety only (its own test above)
          .filter((ziel) => !(i === 0 && ziel === kinderZiel(f)))
          .map((ziel) => {
            expect(ziel, `${f.id}: an anchor of the article`).toMatch(/^#/);
            const treffer = q.ueberschriften.filter((u) => u.id === ziel.slice(1));
            expect(treffer, `${f.id}: ${ziel}, a heading once`).toHaveLength(1);
            return q.ueberschriften.indexOf(treffer[0]);
          }),
      );
    };
    const deLinks = links(de, FASSUNGEN.de);
    const enLinks = links(en, FASSUNGEN.en);
    expect(deLinks.length, 'the line on safety and the seven steps (German)').toBe(8);
    expect(enLinks, 'the places of the targets, English as German').toEqual(deLinks);
    expect(
      deLinks.flat().length,
      'links in the line on safety and in the steps (control: safety, tinder, angle, putting out)',
    ).toBe(4);
  });
});

/** Text of a piece of HTML: no tags, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

describe('the components', () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create();
  });

  it.each(['de', 'en'] as const)(
    'Funkenhilfe.astro (%s): the answer of the first case word for word, „Schritt 1“ / "step 1" its only link, to the H2 of the steps; its row in docs/glossar.md',
    async (sprache) => {
      const f = FASSUNGEN[sprache];
      const html = await container.renderToString(Funkenhilfe, { props: { sprache } });
      const fall = /<details\b[\s\S]*?<\/details>/.exec(html)?.[0] ?? '';
      const antwort = /<h3\b[^>]*>[\s\S]*?<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(fall)?.[1];
      expect(antwort, 'the answer of the first case').toBeDefined();
      expect(text(antwort!), 'its text').toBe(f.funken.text);
      const links = [...antwort!.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
        text: text(m[2]),
        ziel: m[1],
      }));
      expect(links, 'its links').toEqual([{ text: f.funken.link, ziel: `#${anker(f.h2[2])}` }]);
      const quelltext = readFileSync(new URL('Funkenhilfe.astro', KOMPONENTEN), 'utf8');
      expect(quelltext, 'the words it replaced').not.toContain(f.funken.ersetzt);
      const glossar = readFileSync(new URL('glossar.md', DOCS), 'utf8').split('\n');
      /** The sentence of the answer with the link. */
      const satz = (g: Fassung) => g.funken.text.split(/(?<=[.?])\s+/).find((s) => s.includes(g.funken.link))!;
      /** The sentence as a whole cell of a table row, whatever the padding of the aligned table. */
      const zelle = (g: Fassung) => new RegExp(`\\|\\s+${satz(g).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+\\|`);
      expect(
        glossar.filter((z) => zelle(FASSUNGEN.de).test(z) && zelle(FASSUNGEN.en).test(z)),
        'the row of the sentence in docs/glossar.md',
      ).toHaveLength(1);
    },
  );

  /** Synthetic article HTML: each H2 with a paragraph; under the one on tinder the stage line first. */
  const ARTIKEL_IDS: Record<Sprache, { intro: string; anleitung: string; grundlagen: string; zunder: string }> = {
    de: {
      intro: 'der-erste-versuch-es-passiert-nichts',
      anleitung: anker(FASSUNGEN.de.h2[2]),
      grundlagen: anker(FASSUNGEN.de.h2[3]),
      zunder: 'den-zunder-vorbereiten',
    },
    en: {
      intro: 'the-first-attempt-nothing-happens',
      anleitung: anker(FASSUNGEN.en.h2[2]),
      grundlagen: anker(FASSUNGEN.en.h2[3]),
      zunder: 'preparing-the-tinder',
    },
  };
  const h2 = (id: string) =>
    `<h2 id="${id}">Titel ${id}</h2>\n${id.startsWith('den-zunder') || id.startsWith('preparing') ? '<p><strong>Etappe 3</strong></p>\n' : ''}<p>Text ${id}</p>\n`;
  const rendern = (sprache: Sprache, ids: string[]) =>
    container.renderToString(Praxis, { props: { sprache }, slots: { default: ids.map(h2).join('') } });
  const FEHLER = 'Article sections for the fire starter illustrations changed';

  it.each(['de', 'en'] as const)(
    'Praxis.astro (%s): the troubleshooting right after the section of the steps, before the general points; the graphic right behind the stage line',
    async (sprache) => {
      const a = ARTIKEL_IDS[sprache];
      // the intro and the section on tinder are found by the real ids of the articles (control: their H2 in the source)
      const q = quelle(FASSUNGEN[sprache]);
      expect(
        [a.intro, a.anleitung, a.grundlagen, a.zunder].filter((id) => !q.ueberschriften.some((u) => u.id === id)),
        'ids that are no heading of the article',
      ).toEqual([]);
      const html = await rendern(sprache, [a.intro, a.anleitung, a.grundlagen, 'andere', a.zunder, 'danach']);
      const hilfe = html.indexOf('<section id="');
      const bild = html.indexOf('<picture id="');
      expect(hilfe, 'the troubleshooting').toBeGreaterThan(0);
      expect(bild, 'the preparation graphic').toBeGreaterThan(0);
      const vorHilfe = html.slice(0, hilfe);
      expect(vorHilfe.endsWith(`<p>Text ${a.anleitung}</p>\n`), 'right after the section of the steps').toBe(true);
      expect(html.indexOf(`<h2 id="${a.grundlagen}"`), 'the general points after it').toBeGreaterThan(hilfe);
      expect(
        html.slice(html.indexOf('</section>', hilfe) + '</section>'.length).startsWith(`<h2 id="${a.grundlagen}"`),
        'the general points right after it',
      ).toBe(true);
      expect(html.slice(0, bild).endsWith('<p><strong>Etappe 3</strong></p>'), 'behind the stage line').toBe(true);
    },
  );

  it.each(
    (['de', 'en'] as const).flatMap((sprache) => {
      const a = ARTIKEL_IDS[sprache];
      return [
        [sprache, 'the steps missing', [a.intro, a.grundlagen, a.zunder]],
        [sprache, 'the steps before the introduction', [a.anleitung, a.intro, a.grundlagen, a.zunder]],
        [
          sprache,
          'another H2 between the introduction and the steps',
          [a.intro, 'x', a.anleitung, a.grundlagen, a.zunder],
        ],
        [
          sprache,
          'another H2 between the steps and the general points',
          [a.intro, a.anleitung, 'x', a.grundlagen, a.zunder],
        ],
        [sprache, 'the general points before the steps', [a.intro, a.grundlagen, a.anleitung, a.zunder]],
        [sprache, 'the general points missing', [a.intro, a.anleitung, a.zunder]],
        [sprache, 'the section on tinder before the general points', [a.intro, a.anleitung, a.zunder, a.grundlagen]],
        [sprache, 'the section on tinder missing', [a.intro, a.anleitung, a.grundlagen]],
        [sprache, 'the section on tinder before the introduction', [a.zunder, a.intro, a.anleitung, a.grundlagen]],
      ] as [Sprache, string, string[]][];
    }),
  )('Praxis.astro (%s), %s: throws', async (sprache, _, ids) => {
    await expect(rendern(sprache, ids)).rejects.toThrow(FEHLER);
  });

  it('Praxis.astro: the German ids do not pass for the English page, and back', async () => {
    const { de, en } = ARTIKEL_IDS;
    await expect(rendern('en', [de.intro, de.anleitung, de.grundlagen, de.zunder])).rejects.toThrow(FEHLER);
    await expect(rendern('de', [en.intro, en.anleitung, en.grundlagen, en.zunder])).rejects.toThrow(FEHLER);
  });
});
