# promptwerker.de – Release-Plan

Nichts geht ohne Dennis' ausdrückliches Ja live. Zweig `seo-longtail-20261212`, nicht gepusht.

## Schritte nach Freigabe

1. Dennis gibt die 3 Ratgeber redaktionell frei, mit ihm als Autor.
2. In `web/src/lib/ratgeber.ts` je freigegebenem Artikel `freigegeben: true` setzen. Damit sind die Seiten indexierbar, stehen in der Sitemap, und der Hub `/ratgeber` füllt sich.
3. Kontrolle vor dem Deploy:
   - build
   - lint
   - Routen gegen den Produktions-Server mit Positivkontrolle
4. Push und Deploy auf Server 1 nach dem dortigen Ablauf (Feedback-Regeln vor jedem Push lesen: beide Testläufe, Caddyfile nie mitdeployen).
5. Danach:
   - URLs in GSC einreichen
   - Sitemap prüfen
   - Footer-Link `/ratgeber` und Querverweise setzen (Schulungsseite → KI-Vortrag-Artikel, Speaker-Seite → Artikel)
   - `llms.txt`-Abschnitt ergänzen

## Bio `/dennis-beichert`

Ist im selben Zweig gebaut: Partimus-Satz, euprompt, LIMpact, worksFor. Sie geht mit dem Deploy live, ein eigenes Ja dafür ist nötig.

KI Bundesverband und AI Frankfurt Rhein-Main fehlen bewusst: Ihr Status ist unbelegt.

## Rollback

- Code: Image- und Commit-Stand vor dem Deploy bleibt; zurück per Redeploy des vorherigen Commits.
- Inhalt: `freigegeben: false` → noindex und raus aus der Sitemap, ohne die Seiten zu löschen.

## Danach (Gruppen)

- Gruppe 1: P05 workshop-roadmap, P06 implementierung (Zweig geo27-website abgleichen), P07 rag-systeme, P09 workflow-automatisierung
- Gruppe 2: P08 strategie, P10 crm
- HOLD-Themen erst nach Blocker-Klärung (P23/P24 Schulungspflicht: EUR-Lex + Anwalt)
