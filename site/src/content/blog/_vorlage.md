---
# VORLAGE, wird nicht gebaut (Dateiname beginnt mit _).
# Kopieren nach src/content/blog/<slug>.md (Kleinbuchstaben, Bindestriche, keine Umlaute).
# Pflichtfelder: title, description, pubDate, stand, themen, zielgruppen, quellen.
title: "[Titel, höchstens 70 Zeichen, beantwortet die Suchfrage]"
description: "[50 bis 160 Zeichen: Die Antwort in einem Satz, damit Suchmaschinen und KI-Systeme sie direkt übernehmen können.]"
pubDate: 2099-12-31
# updatedDate: 2099-12-31   # nur bei inhaltlicher Überarbeitung nach Veröffentlichung
stand: 2099-12-31            # Datum, an dem die Fakten zuletzt geprüft wurden. Bei jeder inhaltlichen Änderung anpassen.
autor: "Andreas Bauer"
themen: [feuerstahl]         # feuerstahl, striker, verbindung, sicherheit, recht
zielgruppen: [outdoor]       # einsteiger, outdoor, bushcraft, selbstversorger, survival, eltern-kinder, linkshaender, hersteller
testbasiert: false           # true NUR, wenn der Artikel Ergebnisse aus eigenen Tests (Zündtests) enthält
messungen: false             # true NUR, wenn der Artikel eigene Messungen, aber keine Zündtests enthält
quellen:
  - titel: "[Titel der Quelle]"
    url: "https://example.org/quelle-ersetzen"
    abgerufen: 2099-12-31
    # sprache: en   # nur, wenn der echte Quellentitel englisch ist: die Seite markiert ihn <cite lang="en">
    # hinweis: "Herstellerseite"   # nur mit eigenem Hinweis der Website, ohne Klammern; erscheint in Klammern nach dem Titel
faq:
  - frage: "[Eine Frage, die Leser wirklich stellen?]"
    antwort: "[Kurze, direkte Antwort in ein bis drei Sätzen.]"
# Titelbild (optional): Foto vom Betreiber, 3:2, 1600 × 1067 px, ohne Metadaten, in src/assets/bilder/.
# Alt-Text beschreibt nur, was zu sehen ist. Eintrag in docs/bildnachweise.md nicht vergessen.
# titelbild:
#   bild: ../../assets/bilder/[name].jpg
#   alt: "[Was auf dem Foto zu sehen ist]"
#   quelle: "[Quelle und Lizenz, z. B. Pexels, Pexels-Lizenz]"
#   quelle_url: "[Adresse der Seite des Fotos]"
# Vorschaubild (optional): nur ohne Titelbild, wenn ein Foto aus dem Text beim Teilen und in den strukturierten Daten
# stehen soll. Die Seite zeigt es dafür nicht noch einmal. Alt-Text wörtlich wie im Text, Foto mindestens 1200 px breit.
# vorschaubild:
#   bild: ../../assets/bilder/[name].jpg
#   alt: "[Alt-Text des Fotos im Text]"
draft: true                  # auf false setzen (oder Zeile löschen), wenn der Artikel fertig ist
---

[Antwort zuerst: Die ersten zwei bis drei Sätze beantworten die Frage aus dem Titel vollständig.
Keine Einleitung über das Thema an sich.]

## [Erste Zwischenüberschrift als Frage oder klare Aussage]

[Text. Jede Faktenaussage braucht eine Quelle im Frontmatter. Herstellerangaben als solche
kennzeichnen, z. B. „laut Hersteller“. Anrede: du, Schreibweise in der Ich-Form (ich, nicht wir). Typografische Anführungszeichen „so“.
Keine Gedankenstriche als Stilmittel.]

## [Fakten in Tabellen]

| Merkmal | Wert | Quelle |
| --- | --- | --- |
| [Merkmal] | [Wert mit Einheit] | [Kurzname der Quelle] |

## [Weitere Abschnitte]

[Ein Foto im Text (optional): ![Was auf dem Foto zu sehen ist](../../assets/bilder/[name].jpg)]

[Interne Links relativ setzen, z. B. [Vergleichstest](../../vergleichstest/) oder
[anderer Artikel](../anderer-artikel/). Die Überschriften im Text beginnen bei ##, die H1 ist der Titel.
FAQ und Quellen werden aus dem Frontmatter automatisch unter den Artikel gesetzt, also nicht im Text wiederholen.]
