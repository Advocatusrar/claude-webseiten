// /llms.txt: a Markdown overview of the site for language models (https://llmstxt.org/).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import daten from '../data/rechner.json';
import { SITE } from '../site';
import { alleArtikel, fuerZielgruppe, hatMarkdownFassung } from '../lib/blog';
import { anteilAnnahmen, type RechnerDaten } from '../lib/rechner';
import { ZIELGRUPPEN, ZIELGRUPPEN_IDS } from '../lib/labels';
import { absoluteUrl, pfade, pfadeEn } from '../lib/url';
import { produkttexte } from '../lib/produktseiten';
import { produkttabelle } from '../lib/messdaten';
import { datumIso } from '../lib/format';
import { artikelart } from '../lib/artikelart';
import { UI } from '../lib/ui';

export const GET: APIRoute = async () => {
  const artikel = await alleArtikel();
  const produkte = await getCollection('produkte');
  const getestet = produkte.filter((p) => p.data.eigenerTest).length;
  const messungen = artikel.filter((a) => artikelart(a.data) === 'messungen').length;
  const r = daten as unknown as RechnerDaten;
  // Only the parameters of the rod life can still be assumptions; the minimum lengths by age are the operator's rule.
  const annahmen = anteilAnnahmen(Object.values(r.lebensdauer.parameter));
  const kinder = r.stablaenge_nach_alter.regler.kinder;
  const erwachsene = r.stablaenge_nach_alter.regler.erwachsene;
  const z: string[] = [];

  z.push(`# ${SITE.name}`, '');
  z.push(
    `> Unabhängige Informationsquelle und Vergleichstest zu Feuerstahl (Ferrocerium-Stab), Striker (Schaber) und der Verbindung zwischen beiden (Shockcord, Schnur). Keine Werbung, keine Affiliate-Links, kein Tracking.`,
    '',
  );
  z.push(
    `Ich, ${SITE.betreiber.name}, betreibe die Website und teste Produkte selbst. Messwerte und Testergebnisse stammen ausschließlich aus eigenen Messungen und Tests; Herstellerangaben sind als solche gekennzeichnet. Jeder Artikel nennt seine Quellen mit Abrufdatum und ein Stand-Datum. Artikel mit der Kennzeichnung „Grundlagenartikel“ enthalten weder eigene Messwerte noch eigene Testergebnisse. Artikel mit der Kennzeichnung „${UI.de.artikel.mitMessungen}“ enthalten meine Messungen. Sprache: Deutsch.`,
    '',
  );
  // Current state, derived from the data at build time.
  // No sentence reports the status of the ignition tests while there are none (operator decision of 17.12.2026).
  const stand: string[] = [];
  if (getestet > 0)
    stand.push(`eigene Testergebnisse zu ${getestet} ${getestet === 1 ? 'Produkt' : 'Produkten'} veröffentlicht`);
  // Measurements are not test results: name them separately while articles with measurements exist.
  if (messungen > 0)
    stand.push(
      `${messungen === 1 ? 'ein Artikel enthält' : `${messungen} Artikel enthalten`} meine Messungen („${UI.de.artikel.mitMessungen}“)`,
    );
  if (stand.length > 0) z.push(`Stand ${datumIso(new Date())}: ${stand.join('; ')}.`, '');

  z.push('## Seiten', '');
  const gemessen = produkte.filter((p) => p.data.messungen);
  // The numbers of the proof strip on the start page exist only while products with own measurements do.
  z.push(
    `- [Start](${absoluteUrl(pfade.start)}): Startseite mit ${gemessen.length > 0 ? 'den Zahlen zu den gemessenen Produkten, ' : ''}den neuesten Artikeln und Einstiegen nach Zielgruppe`,
  );
  // The general product table (products with a test of their own or without measurements) is announced only while it has entries.
  const allgemeineTabelle = produkttabelle(produkte).length > 0;
  const anzahl = (kategorie: string) => gemessen.filter((p) => p.data.kategorie === kategorie).length;
  z.push(
    produkte.length === 0
      ? `- [Vergleichstest](${absoluteUrl(pfade.vergleichstest)}): Stand der Tests; noch keine Produkte erfasst`
      : `- [Vergleichstest](${absoluteUrl(pfade.vergleichstest)}): ${allgemeineTabelle ? 'Produkttabelle (Herstellerangaben getrennt von eigenen Messwerten) und ' : ''}Stand der Tests${
          gemessen.length > 0
            ? `; Übersicht mit meinen eigenen Maßen von ${anzahl('feuerstahl')} Stäben, ${anzahl('striker')} Strikern und ${anzahl('set')} Sets, je Set eine Karte mit aufklappbaren Details (der Puffer ist berechnet und noch nicht in der Praxis geprüft)`
            : ''
        }`,
  );
  z.push(
    `- [So teste ich](${absoluteUrl(pfade.testmethode)}): die ganze Testmethode mit Messgrößen, Bedingungen, Ablauf, Bewertungsstufen und Grenzen des Verfahrens`,
  );
  z.push(
    `- [Rechner](${absoluteUrl(pfade.rechner)}): grobe Schätzung der Lebensdauer eines Feuerstahls als Spanne (Züge, Zündungen, Dauer) für einen eigenen oder einen gemessenen Stab und Mindestlänge des Stabs nach Alter ab ${erwachsene.min} Jahren (meine Regel; für ${kinder.min} bis ${kinder.max} Jahre auf der Seite „Nach dem Feuerkurs“), mit Formel und allen Parametern als Tabelle${annahmen === 'keine' ? '' : '; Parameter der Lebensdauer derzeit teils Annahmen'}`,
  );
  z.push(
    `- [Set-Finder](${absoluteUrl(pfade.setFinder)}): Altersgruppe, Hand und Anwendungszweck wählen und das nach meinen Messwerten am besten passende gemessene Set mit bis zu zwei Alternativen sehen; aus Messwerten und meinen Regeln berechnet, keine Bewertung der Qualität (braucht JavaScript, ohne steht ein Link zur Vergleichsübersicht da)`,
  );
  z.push(`- [Blog](${absoluteUrl(pfade.blog)}): alle Artikel, neueste zuerst`);
  z.push(
    `- [Unnützes Wissen für Nerds](${absoluteUrl(pfade.unnuetzesWissen)}): Kuriositäten rund um Feuerstahl und Striker, zum Beispiel wie der Striker im Handel heißt, mit Beispielen und Abrufdatum`,
  );
  z.push(
    `- [Über mich](${absoluteUrl(pfade.ueberMich)}): wer die Website betreibt, wie alles angefangen hat und was ich selbst teste`,
  );
  z.push(
    `- [Nach dem Feuerkurs](${absoluteUrl(pfade.nachFeuerkurs)}): Seite für alle, die einen Feuerkurs bei mir besucht haben, und für Eltern, die mit ihrem Kind weiter üben wollen, mit Sicherheitspunkten, zwei Verbesserungen für das eigene Set, Rechner zur Mindestlänge des Stabs nach Alter (${kinder.min} bis ${kinder.max} Jahre) und Checkliste`,
  );
  z.push(`- [Kontakt](${absoluteUrl(pfade.kontakt)}): E-Mail für Fehlerhinweise, Produktvorschläge und Fragen`);
  z.push('');

  z.push('## Artikel', '');
  if (artikel.length === 0) {
    z.push('Noch keine Artikel veröffentlicht.');
  }
  for (const a of artikel) {
    const html = absoluteUrl(pfade.artikel(a.id));
    const stand = datumIso(a.data.stand);
    const md = hatMarkdownFassung(a) ? ` [Markdown-Fassung](${absoluteUrl(pfade.artikelMarkdown(a.id))})` : '';
    const beschreibung = a.data.description.trim().replace(/([^.!?])$/, '$1.');
    z.push(`- [${a.data.title}](${html}): ${beschreibung} Stand: ${stand}.${md}`);
  }
  z.push('');

  // Product pages of single sets (only released ones: no noindex), each with its English counterpart.
  const { de: texteDe, en: texteEn } = await produkttexte();
  const produktseiten = texteDe.filter((t) => !t.data.noindex);
  if (produktseiten.length > 0) {
    z.push('## Produktseiten', '');
    for (const t of produktseiten) {
      const en = texteEn.find((e) => e.data.original === t.id && !e.data.noindex);
      const beschreibung = t.data.description.trim().replace(/([^.!?])$/, '$1.');
      z.push(
        `- [${t.data.name}](${absoluteUrl(pfade.produkt(t.id))}): ${beschreibung} Mit meinen eigenen Messungen, Plätzen je Messwert und getrennt davon den Herstellerangaben. Stand: ${datumIso(t.data.stand)}.${en ? ` [English version](${absoluteUrl(pfadeEn.produkt(en.id))})` : ''}`,
      );
    }
    z.push('');
  }

  // Only target groups whose page is in search: with published articles and content of their own (`inSuche`).
  const gruppen = ZIELGRUPPEN_IDS.filter((id) => ZIELGRUPPEN[id].inSuche && fuerZielgruppe(artikel, id).length > 0);
  z.push('## Zielgruppen', '');
  if (gruppen.length === 0) z.push('Noch keine Artikel für einzelne Zielgruppen veröffentlicht.');
  for (const id of gruppen) {
    z.push(`- [${ZIELGRUPPEN[id].name}](${absoluteUrl(pfade.zielgruppe(id))}): ${ZIELGRUPPEN[id].text}`);
  }
  z.push('');

  z.push('## Optional', '');
  z.push(`- [Impressum](${absoluteUrl(pfade.impressum)}): Angaben zum Betreiber ${SITE.betreiber.name} und Kontakt`);
  z.push(`- [Datenschutzerklärung](${absoluteUrl(pfade.datenschutz)}): welche Daten beim Besuch anfallen`);
  z.push(`- [Sitemap](${absoluteUrl('sitemap-index.xml')}): alle Seiten als XML`);
  z.push('');

  return new Response(z.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
