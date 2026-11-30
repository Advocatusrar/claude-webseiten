# Feuerstahl, Striker und Verbindung: Website

Unabhängige Informationsquelle und Vergleichstest zu Feuerstahl (Ferrocerium-Stab), Striker
(Schaber) und der Verbindung zwischen beiden (Shockcord, Schnur), mit zwei Rechnern (Lebensdauer
eines Stabs, Stabgröße nach Alter). Zweisprachig: Deutsch unter `/` („Funken & Stahl“),
britisches Englisch unter `/en/` („Sparks & Steel“), Seite für Seite nach
[Spezifikation](docs/spec-englisch.md) und [Begriffsliste](docs/glossar.md).
Keine Werbung, keine Affiliate-Links, kein Tracking.

| Ordner     | Inhalt                                                                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site/`    | Website (Astro, statisch), Tests, Dockerfile – siehe [`site/README.md`](site/README.md)                                                                                          |
| `deploy/`  | Server: Docker Compose mit Traefik, Deploy- und Einrichtungsskript                                                                                                               |
| `docs/`    | [Zieldefinition](docs/zieldefinition.md), [Spezifikation Englisch](docs/spec-englisch.md), [Begriffsliste](docs/glossar.md), [CI/CD](docs/ci-cd.md) und [Server](docs/server.md) |
| `.github/` | Pipeline `workflows/ci-cd.yml`, Dependabot                                                                                                                                       |

```sh
cd site && npm install && npm run dev   # lokal entwickeln
cd site && npm run verify               # alle Prüfungen wie in der CI
```

Änderungen kommen nur per Pull Request nach `main`. Die Pipeline prüft jeden Pull
Request (Tests, Docker-Image, Browsertests, Sicherheitsscan); nach dem Merge wird das
getestete Image auf den Server deployt.
