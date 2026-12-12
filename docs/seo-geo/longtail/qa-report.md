# promptwerker.de – QA-Bericht (12.12.2026)

Prüfstand: Zweig `seo-longtail-20261212`, Produktions-Build lokal (`next start -p 3127`).

| Nr. | Prüfung | Methode | Ergebnis |
|---|---|---|---|
| 1 | Build + TypeScript | `npm run build` | ✓ Exit 0, /ratgeber und 3 Artikel als SSG |
| 2 | Lint der geänderten Dateien | eslint | ✓ Exit 0 |
| 3 | Routen | curl: 3 Artikel, /ratgeber, /dennis-beichert, /leistungen/rag-systeme | ✓ 200 |
| 4 | Positivkontrolle | /ratgeber/gibt-es-nicht | ✓ 404 |
| 5 | Nicht indexierbar bis Freigabe | Meta robots | ✓ Artikel „noindex, nofollow“, Hub „noindex, follow“ |
| 6 | Nicht in der Sitemap | /sitemap.xml | ✓ 0 Ratgeber-Einträge |
| 7 | Canonical, Titel, 1× H1, Article-JSON-LD | HTML-Abruf | ✓ |
| 8 | Bio | HTML: Links zu Partimus, euprompt, LIMpact; Schema worksFor [promptwerker, partimus GmbH] | ✓ |
| 9 | Offenlegung vor dem ersten euprompt-Link (Anwalt-Auflage) | Position im HTML | ✓ Hinweis bei Zeichen 20.199, Link bei 20.705 |
| 10 | Text-Hygiene Layer A | inspect_text.py auf ratgeber.ts | ✓ 0 Treffer |
| 11 | Externe Links erreichbar | curl euprompt.de, partimus.com, limpact-hub.de, mit-frau-schmidt.de, digitalzentrum-berlin.de | ✓ 200 bzw. 301 → 200 |
| 12 | Desktop-Darstellung | Screenshot Chrome | ✓ Tabelle lesbar |
| 13 | Mobil-Darstellung | Fenster auf 390 px verkleinern | NOT_RUN: Das Verkleinern hatte keine Wirkung (Viewport blieb 1.882 px) |
| 14 | Rechtscheck | Agent `anwalt` | ✓ Auflage Offenlegung umgesetzt. Offen: Registername „partimus GmbH“ abgleichen, Prüftermin für LIMpact „in Gründung“ |
| 15 | Autorenzeile wörtlich | Vergleich mit dem Auftrag | ✓ unverändert übernommen |
| 16 | Suchvolumina | – | NOT_RUN: Semrush ohne Units |
| 17 | OCR-Code-Review | – | siehe Abschlussbericht |
