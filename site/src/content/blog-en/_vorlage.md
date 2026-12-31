---
# TEMPLATE, not built (the file name starts with _).
# An English article is the translation of a PUBLISHED German article (docs/spec-englisch.md).
# Copy to src/content/blog-en/<english-slug>.md (lower case, hyphens, no umlauts); the slug becomes
# the address /en/blog/<english-slug>/, the Markdown version /en/blog/<english-slug>.md.
# Required fields: title, description, pubDate, stand, themen, zielgruppen, quellen, original.
# Everything except `original`, `themen`, `zielgruppen` and the dates is the English translation of the
# German front matter (docs/glossar.md, docs/spec-englisch.md); sources keep title, URL and date. A source title stays
# as the original writes it, also a German one. The site's own label in brackets after a title ("(Herstellerseite)")
# is translated per docs/glossar.md ("Klammerzusätze an Quellentiteln"); with `sprache` it goes into `hinweis`.
title: "[Title, at most 70 characters, answers the search question]"
description: "[50 to 160 characters: the answer in one sentence, as in the German article.]"
original: "[slug of the German article in src/content/blog, e.g. feuerstahl-mit-kindern; it must be published]"
pubDate: 2099-12-31          # publication date of the English version; a draft keeps 2099-12-31
# updatedDate: 2099-12-31    # as in the German original (only if it has one)
stand: 2099-12-31            # as in the German original (date the facts were last checked)
autor: "Andreas Bauer"
themen: [feuerstahl]         # the German ids, as in the original (English names come from src/lib/labels.ts)
zielgruppen: [outdoor]       # the German ids, as in the original
testbasiert: false           # as in the original
messungen: false             # as in the original
quellen:
  - titel: "[Title of the source, unchanged from the original]"
    url: "https://example.org/replace-source"
    abgerufen: 2099-12-31
    # sprache: de   # only for a German title: the page marks it <cite lang="de">
    # hinweis: "manufacturer page"
    #   # only with `sprache`: the site's own label, translated, without brackets. The page shows it in brackets
    #   # after the title, outside <cite>. Without `sprache`, a label stays in brackets at the end of `titel`.
faq:
  - frage: "[A question readers really ask?]"
    antwort: "[Short, direct answer in one to three sentences.]"
# titelbild:
#   bild: ../../assets/bilder/[name].jpg   # the same photo as the original
#   alt: "[What the photo shows, in English]"
# vorschaubild:                            # only if the original has it
#   bild: ../../assets/bilder/[name].jpg   # the same photo as the original
#   alt: "[Alt text of that photo in the English text]"
draft: true                  # set to false (or delete the line) once the translation is complete and checked
---

[Answer first, as in the German original.]

## [Heading]

[Text. British English, "you", the operator's "I". Internal links relative, e.g. [comparison](../../comparison/)
or [another article](../another-english-article/); a link to an English article that does not exist yet
shows "(coming soon)". No links to German pages. A table caption is a paragraph before the table that
starts with `Table:`.]
