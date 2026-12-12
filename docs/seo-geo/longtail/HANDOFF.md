# Übergabe Long-Tail SEO/GEO (Auftrag 12.12.2026) – Stand 17:56

Auftrag: `C:\Users\Dell\.claude\uploads\d7eb5cb3-4c52-4f5c-9b6b-e22e6090df67\55fad854-Claude-Code-SEO-GEO-geilstekerze-promptwerker.md`
Dennis-Zusätze im Lauf: promptwerker pushen für **Keynotes, Schulungen, KI in Unternehmen**; Links auf **euprompt.de + partimus.com**; Bio mit **Partimus-Job**; **LIMpact** (KI-Netzwerk Limburg) + Partnernetzwerke **KI Bundesverband, AI Frankfurt Rhein-Main** → Status dieser zwei UNBELEGT, Dennis fragen (Mitglied? Partner? geplant?) bevor sie auf die Seite kommen.
Reviewer-Flag: codex. OCR-Review am Ende: JA (Dennis).

## Erledigt (gemessen)
- Phase A Baseline:
  - geilstekerze GSC (URL-Präfix) 3 Mon.: 2.370 Klicks / 216.000 Impr / CTR 1,1 % / Pos 7,3. 44 Ratgeber + 19 News + 119 Pages (Lexikon `/pages/lexikon-*` ~50 Seiten) + 118 Kollektionen, 1.165 aktive Produkte. MAIN-Theme 211254280532 (18/20 Themes).
  - promptwerker GSC (sc-domain) 12 Mon.: 15 Klicks / 652 Impr; 3 Mon. 9 / 327, Pos 54,7. Nur Leistungs-Queries (workflow automatisierung beratung Pos 78, rag-system mittelstand 84, crm anbinden, avv ki), „ki vortrag buchen“ Pos 4.
  - Semrush: 0 API-Units → keine Volumina. SERP-Stichproben google.de im angemeldeten Chrome = PERSONALISIERT (gk Pos 1–2 in Chrome vs. GSC Pos 35) → nur Stichprobe.
- Kernbefund geilstekerze: Nachfrage-Fragen fast alle schon abgedeckt (Lexikon/Ratgeber, Pos 5–9), CTR oft <1 % (wachs-entsorgen 12.066 Impr/36 Kl., kerze-fuer-verstorbene 10.226/68, geil-bedeutung 16.108/17). Hebel = Snippets/Updates, nicht neue Seiten. Lücken: personalisierte Duftkerze (Pos 32–38, Kollektion Pos 22, nur 2 Produkte), Logo-/Werbekerzen (Pos 34–45), Ruß an Wand (Pos 20–30), Geburt Mama (Artikel Pos 27), Muttertag (Pos 19).
- Bestandsfehler: Live-Artikel `wichtelgeschenk-bis-25-euro` nennt Versand 4,90 €, Versandprofil sagt **4,99 €** (frei ab 49 €).
- Rechtsstand: AI Act Art. 4 laut Fachquellen durch Digital Omnibus (EU) 2026/1744 zum 27.07.2026 umformuliert, Pflicht bleibt → KI-Schulungs-Seite HOLD bis EUR-Lex + Anwalt.
- promptwerker gebaut: Worktree `C:\Users\Dell\pw-longtail-wt`, Zweig `seo-longtail-20261212`, Commit `cc45446` (Basis origin/main e66910a), NICHT gepusht/deployed.
  - `/ratgeber` Hub + `/ratgeber/agentischer-ki-mitarbeiter`, `/ki-vortrag-unternehmen`, `/on-premises-oder-cloud-ki` (euprompt+Partimus-Link mit Offenlegung). Alle `freigegeben:false` → noindex, nicht in Sitemap.
  - `/dennis-beichert`: Partimus-Satz (Bio v2), euprompt-Link, LIMpact-Absatz, Schema worksFor partimus GmbH.
  - Geprüft: build grün, eslint 0, Prod-Server :3127 Routen 200, Fantasie-URL 404, robots noindex, Canonical, 1×H1, Article-Schema, Sitemap 0 Ratgeber. Hygiene 0. Desktop-Screenshot ok. Mobil NOT_RUN (Resize wirkungslos).
- geilstekerze gebaut: unveröffentlichter Artikel **gid://shopify/Article/625205641556** `valentinstag-geschenk-fuer-ihn-lustig` (Blog ratgeber, isPublished false); öffentlich 404 gemessen (Kontrolle 200). Inhalt-Kopie `C:\Users\Dell\geilstekerze-analysis\docs\seo-geo\longtail\content\` (NICHT committet: Repo auf fremdem Zweig feature/information-gain mit fremden Änderungen). Kein Artikelbild gesetzt (fehlt, QA-Punkt).

## 40-Fragen-Entscheidungen (zu schreiben in question-research.csv je Marke)
geilstekerze: CREATE 3 (G21 Valentinstag ihn = DRAFTED, G24 schwarzer Humor, G26 Erzieherin Abschied) · UPDATE 11 (wachs-entsorgen, verstorbene, russ-entfernen Wand, hunde, katzen, haltbarkeit, vegan, personalisierte Kollektion, geburt-mama, muttertag, wichtel 4,99) · MERGE 5 (tunnelbildung vs kerze-richtig-abbrennen, teuer lexikon vs was-kostet, dankeschön→kollegen-artikel, sprüche→was-schreibt-man, personalisieren→kollektion) · HOLD 6 (logo-kerzen Angebot klären, romantisch partner + frau-die-alles-hat SERP nicht beobachtet, 30. Geburtstag nicht beobachtet, citronella Biozid, XXL Sortiment) · REJECT 15 (gut abgedeckt).
promptwerker: CREATE 3 (agentischer KI-Mitarbeiter, KI-Vortrag Kosten, On-Prem vs Cloud = alle DRAFTED) · UPDATE 7 (dennis-beichert = erledigt, workshop-roadmap, implementierung (Zweig geo27-website existiert), rag-systeme, strategie-roadmap, workflow-automatisierung, crm-anbindung) · MERGE 14 · HOLD 12 (Schulungspflicht AI Act, RAG-Kosten, Datenschutz, ROI, AVV, Voicebot, KI-Mitarbeiter-Kosten, Schulungskosten, ChatGPT DSGVO, Förderprogramm, LIMpact-Netzwerk, MaaS/GPU-Cloud) · REJECT 4.

## Offen (Reihenfolge)
1. Docs schreiben: baseline.md, question-research.csv (je 40), page-map.csv, qa-report.md, release-plan.md, monitoring.md – promptwerker in `docs/seo-geo/longtail/` (Worktree), geilstekerze in `geilstekerze-analysis/docs/seo-geo/longtail/`.
2. geilstekerze Update-Pakete (nur Dateien, kein Live-Edit): Snippets wachs-entsorgen/verstorbene/hunde/haltbarkeit, Ruß-Wand-Abschnitt, Kollektion personalisiert, Geburt-Mama, Wichtel 4,99.
3. Dennis fragen: KI Bundesverband / AI Frankfurt Rhein-Main Status; Logo-Druck-Angebot; redaktionelle Freigabe der 3 PW-Artikel + Valentinstag-Entwurf; Artikelbild.
4. Anwalt-Agent: On-Prem-Artikel (Offenlegung Partimus), Valentinstag (Humor/UWG unkritisch?), Bio.
5. OCR-Review über cc45446 (Dennis: ja). Codex-Reviewer aktiv.
6. Kein Push/Deploy/Publish ohne Dennis' explizites Ja. Prod-Server :3127 (Task bliul74jj) läuft lokal – beenden, wenn nicht mehr gebraucht.

## Nachtrag 12.12. 18:30 (nach compact)
- Docs fertig beide Marken: baseline, question-research.csv (40/40, Generator make_csv.py), page-map.csv, qa-report, release-plan, monitoring. geilstekerze-Docs in geilstekerze-analysis/docs/seo-geo/longtail/ (NICHT committet, fremder Zweig).
- Entscheidungen final: gk CREATE 3 / UPDATE 12 / MERGE 5 / HOLD 5 / REJECT 15 (G20 Logo -> UPDATE: Kollektionstext sagt Logo im Editor zu). PW CREATE 3 / UPDATE 7 / MERGE 14 / HOLD 12 / REJECT 4.
- gk Update-Pakete U1-U6 in content/update-pakete.md. U1 = 32 Artikel 4,90 statt 4,99 Versand (3 Quellen bestaetigt) -> Dennis-Ja noetig.
- Anwalt: Offenlegung Partimus vor euprompt-Link -> umgesetzt (82587b1). Offen: Registername partimus GmbH, LIMpact-Pruefdatum, Belege 80 h/vegan/Manufaktur fuer Valentinstag.
- OCR: delegate-Regeln + Reviewer-Subagent (ocr unter AppData/Roaming/npm/ocr).
