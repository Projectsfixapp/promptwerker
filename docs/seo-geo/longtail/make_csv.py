"""Erzeugt question-research.csv und page-map.csv fuer beide Marken.
Score laut Auftrag: E 25 %, S 25 %, F 25 %, M 15 %, T 10 %; je 0-5; Summe Gewicht*Wert/5."""
import csv, os, sys

W = (25, 25, 25, 15, 10)
COLS = ["brand", "question_id", "question", "cluster", "intent", "evidence_status", "evidence_source",
        "evidence_date", "market", "volume_estimate", "volume_source", "serp_urls", "serp_gap",
        "existing_url", "target_url", "decision", "reason", "score", "status"]
D = "2026-12-12"
NOVOL = ("n/a", "keine: Semrush 0 API-Units; keine erfundenen Volumina")
GSC_GK = "GSC geilstekerze.de URL-Praefix, 3 Monate bis 12.12.2026"
GSC_PW = "GSC sc-domain:promptwerker.de, 12 Monate bis 12.12.2026"
SERP = "google.de hl=de gl=de, angemeldeter Chrome (personalisiert), Stichprobe 12.12.2026"
NOSERP = "nicht erhoben"


def score(r):
    return round(sum(w * v / 5 for w, v in zip(W, r)))


def row(brand, qid, q, cluster, intent, ev_status, ev_src, serp_urls, serp_gap, existing, target,
        decision, reason, r, status):
    vol, vsrc = NOVOL
    return dict(zip(COLS, [brand, qid, q, cluster, intent, ev_status, ev_src, D if ev_src else "", "DE",
                           vol, vsrc, serp_urls, serp_gap, existing, target, decision,
                           f"E/S/F/M/T={'/'.join(map(str, r))}; {reason}", score(r), status]))


GK = "geilstekerze"
B = "/blogs/ratgeber/"
L = "/pages/lexikon-"
gk = [
 # CREATE
 ("G01", "Was schenkt man einem Mann zum Valentinstag, wenn es lustig sein soll?", "Valentinstag/Partner", "Kaufberatung+Transaktion",
  "SERP beobachtet", SERP, "etsy.com; de.pinterest.com; radbag.de; amazon.de; deinschmuckgeschenk.com",
  "nur Shops/Pinterest, keine Auswahlhilfe nach Beziehungsphase; kein AIO", "", B + "valentinstag-geschenk-fuer-ihn-lustig",
  "CREATE", "Bestseller-Kollektion valentinstag vorhanden (Preise 22,99 live geprueft); Saison 14.02.2027", (3, 5, 5, 4, 5),
  "DRAFTED: Shopify-Artikel 625205641556 unveroeffentlicht"),
 ("G02", "Welche Geschenke eignen sich fuer Menschen mit schwarzem Humor?", "Ton/Humor", "Kaufberatung",
  "SERP beobachtet", SERP, "amazon.de; edition-xxl.de; etsy.com; mein-statement.de; geschenkefund.de",
  "Produktlisten ohne Hinweis, wann schwarzer Humor kippt", "", B + "geschenke-schwarzer-humor",
  "CREATE", "Kollektion diss-spruche (32 Produkte) und passende Einzelmotive; Produkte vor Text live pruefen", (3, 4, 5, 4, 1),
  "PLANNED Gruppe 1"),
 ("G03", "Was schenkt man der Erzieherin zum Abschied aus der Kita?", "Empfaenger/Dankeschoen", "Kaufberatung",
  "SERP beobachtet", SERP, "wunderwunsch.de; bebonnie.de; de.pinterest.com; urbia.de; kitafreuden.de",
  "Shops und Forum; keine Hilfe zu Gruppengeschenk/Budget/Text", "/collections/kerze-dankeschoen-erzieherin-lehrerin",
  B + "geschenk-erzieherin-abschied", "CREATE", "Kollektion mit Wunschtext vorhanden (10 Produkte); Saison Juni/Juli, Entwurf bis April", (3, 4, 5, 4, 3),
  "PLANNED Gruppe 1"),
 # UPDATE
 ("G04", "Wie entsorgt man Kerzenwachs richtig?", "Produktwissen/Pflege", "Information",
  "GSC belegt: 12.066 Impressionen, 36 Klicks", GSC_GK, NOSERP, "Seite rankt, Snippet holt kaum Klicks",
  L + "wachs-entsorgen", L + "wachs-entsorgen", "UPDATE", "Title/Description und Kurzantwort neu; keine neue URL", (5, 2, 2, 4, 2),
  "PILOT: Update-Paket als Datei"),
 ("G05", "Warum zuendet man fuer Verstorbene eine Kerze an?", "Produktwissen/Anlass", "Information",
  "GSC belegt: 10.226 Impressionen, 68 Klicks", GSC_GK, NOSERP, "Seite rankt, CTR unter 1 %",
  L + "kerze-fuer-verstorbene", L + "kerze-fuer-verstorbene", "UPDATE", "Snippet neu, Trauer-Ton; Verweis auf passende Kerzen nur dezent", (5, 2, 3, 4, 2),
  "PILOT: Update-Paket als Datei"),
 ("G06", "Wie bekommt man Kerzenruss von der Wand?", "Produktwissen/Pflege", "Information",
  "GSC belegt: 7.221 Impressionen, 99 Klicks, Pos 11,3; Wand-Queries Pos 20-30", GSC_GK + "; " + SERP,
  "toom.de; ratgeber.blauarbeit.de; myhomebook.de; amatis-gruppe.de; ferberpainting.com (AIO vorhanden)",
  "Wand-Teilfrage (Putz, Ueberstreichen) auf eigener Seite zu duenn", L + "russ-entfernen", L + "russ-entfernen",
  "UPDATE", "Abschnitt Wand/Decke/Putz + PAA-Fragen ergaenzen", (5, 3, 2, 4, 2), "PILOT: Update-Paket als Datei"),
 ("G07", "Sind Duftkerzen gefaehrlich fuer Hunde?", "Produktwissen/Sicherheit", "Information",
  "Bestand rankt; Einzelwert nicht festgehalten", "Shopify-Inventar", NOSERP, "nicht erhoben",
  L + "duftkerzen-hunde", L + "duftkerzen-hunde", "UPDATE",
  "Ueberschneidung mit /pages/haustierfreundliche-duftkerzen-spruchkerzen-von-geilstekerze pruefen; Gesundheitsaussagen nur mit Quelle", (2, 2, 3, 3, 1),
  "BACKLOG Gruppe 2"),
 ("G08", "Sind Duftkerzen schaedlich fuer Katzen?", "Produktwissen/Sicherheit", "Information",
  "Bestand rankt; Einzelwert nicht festgehalten", "Shopify-Inventar", NOSERP, "nicht erhoben",
  L + "duftkerzen-katzen", L + "duftkerzen-katzen", "UPDATE", "wie G07; gemeinsam pruefen", (2, 2, 3, 3, 1), "BACKLOG Gruppe 2"),
 ("G09", "Wie lange sind Duftkerzen haltbar?", "Produktwissen/Pflege", "Information",
  "Bestand rankt; Einzelwert nicht festgehalten", "Shopify-Inventar", NOSERP, "nicht erhoben",
  L + "haltbarkeit-lagerung", L + "haltbarkeit-lagerung", "UPDATE", "Kurzantwort zuerst, Snippet", (2, 2, 4, 3, 1), "BACKLOG Gruppe 2"),
 ("G10", "Sind Kerzen vegan?", "Produktwissen/Material", "Information+Kaufberatung",
  "GSC belegt: Pos ca. 21", GSC_GK, NOSERP, "nicht erhoben", L + "kerzen-vegan", L + "kerzen-vegan", "UPDATE",
  "Vegan-Aussage ist Werbeaussage: nur mit Beleg, Anwalt vor Live", (3, 3, 4, 2, 1), "BLOCKED: Anwalt-Pruefung"),
 ("G11", "Wo kann ich eine Duftkerze mit eigenem Text personalisieren lassen?", "Personalisierung", "Transaktion",
  "GSC belegt: Queries Pos 32-38, Kollektion Pos ca. 22; SERP beobachtet", GSC_GK + "; " + SERP,
  "himmelsfluesterer.de; geilstekerze.de; wanapix.de; yankeecandle.de; makeyour.com",
  "transaktional; Kollektion hat nur 2 Produkte und duenne Beschreibung", "/collections/personalisierbare-spruchkerzen-dein-foto-dein-text",
  "/collections/personalisierbare-spruchkerzen-dein-foto-dein-text", "UPDATE", "Kollektion statt Ratgeber-Duplikat staerken (Beschreibung, FAQ, Ablauf)", (4, 3, 5, 4, 2),
  "PILOT: Update-Paket als Datei"),
 ("G12", "Was schenkt man der Mama zur Geburt?", "Anlass/Geburt", "Kaufberatung",
  "GSC belegt: Artikel Pos ca. 27", GSC_GK, NOSERP, "nicht erhoben", B + "geschenk-zur-geburt-fuer-die-mama",
  B + "geschenk-zur-geburt-fuer-die-mama", "UPDATE", "Kurzantwort, Auswahl, Produkte live pruefen", (3, 3, 4, 4, 2), "PILOT: Update-Paket als Datei"),
 ("G13", "Was schenkt man zum Muttertag mit Spruch?", "Anlass/Muttertag", "Kaufberatung+Transaktion",
  "GSC belegt: Kollektion Pos ca. 19", GSC_GK, NOSERP, "nicht erhoben", "/collections/muttertag; " + B + "geschenk-fuer-mama-mit-spruch",
  "/collections/muttertag", "UPDATE", "Saison Mai 2027: Kollektionstext + Verlinkung bis Maerz", (3, 2, 5, 3, 4), "BACKLOG Gruppe 1"),
 ("G14", "Was ist ein originelles Wichtelgeschenk unter 25 Euro?", "Budget/Wichteln", "Kaufberatung",
  "Seed aus Auftrag; Artikel vorhanden", "Auftrag-Seed; Shopify-Inventar", NOSERP, "eigene Seite vorhanden",
  B + "wichtelgeschenk-bis-25-euro", B + "wichtelgeschenk-bis-25-euro", "UPDATE",
  "Faktenfehler: Artikel nennt Versand 4,90 EUR, Versandprofil sagt 4,99 EUR (frei ab 49 EUR)", (3, 1, 5, 4, 3), "PILOT: Korrektur als Datei (U1: 32 Artikel 4,90 statt 4,99)"),
 # MERGE
 ("G15", "Was tun bei Tunnelbildung in der Kerze?", "Produktwissen/Pflege", "Information",
  "Bestand doppelt", "Shopify-Inventar", NOSERP, "zwei eigene Seiten gleicher Intention",
  L + "tunnelbildung", B + "kerze-richtig-abbrennen", "MERGE", "Lexikon als Kurzdefinition behalten, Tiefe im Ratgeber; gegenseitig verlinken, nichts loeschen", (2, 1, 3, 3, 1), "BACKLOG Gruppe 2"),
 ("G16", "Warum sind Duftkerzen so teuer?", "Kaufentscheidung/Preis", "Information",
  "Bestand doppelt", "Shopify-Inventar", NOSERP, "zwei eigene Seiten gleicher Intention",
  L + "duftkerzen-teuer", B + "was-kostet-eine-handgemachte-duftkerze", "MERGE", "Kannibalisierung vermeiden: ein Hauptziel, Verlinkung", (2, 1, 4, 3, 1), "BACKLOG Gruppe 2"),
 ("G17", "Was schenkt man einer Kollegin als Dankeschoen?", "Empfaenger/Kollegen", "Kaufberatung",
  "SERP beobachtet", SERP, "amazon.de; naschlabor.de; de.pinterest.com; spuersinn24.de; lieblingsmanufaktur.de",
  "Shops; Bedarf deckt bestehender Kollegen-Artikel", B + "duftkerze-mit-spruch-geschenk-kollegen",
  B + "duftkerze-mit-spruch-geschenk-kollegen", "MERGE", "als Abschnitt 'Dankeschoen' ergaenzen, keine neue URL", (3, 2, 5, 3, 1), "BACKLOG Gruppe 1"),
 ("G18", "Welche Sprueche passen auf ein personalisiertes Geschenk fuer die beste Freundin?", "Personalisierung/Sprueche", "Information",
  "Seed aus Auftrag", "Auftrag-Seed", NOSERP, "eigene Spruchsammlung vorhanden",
  B + "was-schreibt-man-auf-eine-kerze", B + "was-schreibt-man-auf-eine-kerze", "MERGE", "Abschnitt beste Freundin ergaenzen", (2, 2, 5, 4, 1), "BACKLOG Gruppe 2"),
 ("G19", "Wie personalisiert man eine Duftkerze mit eigenem Spruch?", "Personalisierung", "Information+Transaktion",
  "Seed aus Auftrag", "Auftrag-Seed", NOSERP, "Guide vorhanden",
  B + "personalisierte-duftkerzen-mit-spruch-kaufen", "/collections/personalisierbare-spruchkerzen-dein-foto-dein-text",
  "MERGE", "Ablauf-Schritte in Kollektion (G11) uebernehmen, Guide verlinkt dorthin", (3, 2, 5, 4, 1), "BACKLOG Gruppe 1"),
 # HOLD
 ("G20", "Kann man Kerzen mit Firmenlogo bestellen?", "B2B/Firmengeschenk", "Anbieterentscheidung",
  "GSC belegt: Logo-Queries Pos 34-45; SERP beobachtet", GSC_GK + "; " + SERP,
  "geilstekerze.de; giftcampaign.de; highflyers.de; source-werbeartikel.com",
  "Werbeartikel-Anbieter; eigene Kollektion firmengeschenke hat 1 Produkt", "/collections/firmengeschenke", "/collections/firmengeschenke",
  "UPDATE", "Kollektionstext personalisiert sagt Logo im Editor zu; vor Ausbau Editor pruefen, Mengenangebot mit Dennis klaeren", (4, 3, 4, 2, 2), "BACKLOG Gruppe 1 (Editor pruefen)"),
 ("G21", "Was sind romantische kleine Geschenke fuer den Partner?", "Partner/romantisch", "Kaufberatung",
  "Seed aus Auftrag; SERP abgefragt, Treffer nicht auswertbar", "Auftrag-Seed; " + SERP, "nicht auswertbar (Layout)", "unbekannt",
  B + "geschenk-zum-jahrestag", "", "HOLD", "Blocker: SERP nicht beobachtet -> laut Auftrag kein CREATE", (1, 0, 4, 3, 3), "HOLD"),
 ("G22", "Was schenkt man einer Frau, die schon alles hat?", "Kaufentscheidung", "Kaufberatung",
  "Seed aus Auftrag; SERP abgefragt, Treffer nicht auswertbar", "Auftrag-Seed; " + SERP, "nicht auswertbar (Layout)", "unbekannt",
  B + "beste-duftkerzen-mit-lustigem-spruch-frauen", "", "HOLD", "Blocker: SERP nicht beobachtet; Gegenstueck zu Maenner-Artikel moeglich", (1, 0, 4, 3, 1), "HOLD"),
 ("G23", "Was schenkt man zum 30. Geburtstag, wenn es lustig sein soll?", "Anlass/Geburtstag", "Kaufberatung",
  "Hypothese", "", NOSERP, "nicht erhoben", "", "", "HOLD", "Blocker: keine Evidenz erhoben", (1, 0, 4, 2, 1), "HOLD"),
 ("G24", "Helfen Kerzen gegen Muecken?", "Produktwissen/Sicherheit", "Information",
  "GSC belegt: Pos ca. 13,8", GSC_GK, NOSERP, "nicht erhoben", L + "kerzen-gegen-muecken", L + "kerzen-gegen-muecken",
  "HOLD", "Blocker: Wirkaussage beruehrt Biozid-Recht; Anwalt vor jeder Aenderung", (3, 2, 2, 2, 3), "HOLD"),
 ("G25", "Gibt es grosse Duftkerzen mit Spruch (XXL)?", "Sortiment", "Transaktion",
  "GSC belegt: Pos 17-22", GSC_GK, NOSERP, "nicht erhoben", "unbekannt", "", "HOLD",
  "Blocker: XXL-Sortiment nicht verifiziert; ohne Produktwahrheit keine Seite", (3, 2, 2, 2, 1), "HOLD"),
]
# REJECT: gut abgedeckt
rej = [
 ("G26", "Was schenkt man der besten Freundin zum Geburtstag, wenn es lustig sein soll?", "Empfaenger/Freundin", "duftkerzen-witzgeschenk-beste-freundin"),
 ("G27", "Was schenkt man einer Kollegin zum Abschied?", "Empfaenger/Kollegen", "abschiedsgeschenk-kollegin"),
 ("G28", "Welche lustigen Geschenke eignen sich zum Ruhestand?", "Anlass/Ruhestand", "geschenk-zum-ruhestand"),
 ("G29", "Was schenkt man zum Einzug, wenn es nicht langweilig sein soll?", "Anlass/Einzug", "geschenk-zum-einzug"),
 ("G30", "Wie findet man den passenden Duft fuer eine Duftkerze als Geschenk?", "Produktwissen/Duft", "duftkerze-verschenken-welcher-duft"),
 ("G31", "Was schenkt man Maennern, die alles haben?", "Kaufentscheidung", "geschenke-fuer-maenner-die-alles-haben"),
 ("G32", "Sojawachs oder Paraffin: was ist besser?", "Produktwissen/Material", "sojawachs-oder-paraffin"),
 ("G33", "Wie brennt man eine Kerze richtig ab?", "Produktwissen/Pflege", "kerze-richtig-abbrennen"),
 ("G34", "Was schenkt man dem Chef?", "Empfaenger/Chef", "geschenk-fuer-den-chef"),
 ("G35", "Was schenkt man zum Jahrestag?", "Partner/Jahrestag", "geschenk-zum-jahrestag"),
 ("G36", "Welches Geschenk kommt kurzfristig noch rechtzeitig an?", "Kaufentscheidung/Zeit", "last-minute-geschenk"),
 ("G37", "Was schreibt man auf eine Kerze?", "Personalisierung/Sprueche", "was-schreibt-man-auf-eine-kerze"),
 ("G38", "Was schenkt man Hunde- und Katzenbesitzern?", "Empfaenger/Tierhalter", "geschenk-fuer-hundebesitzer"),
]
for qid, q, cl, h in rej:
    seed = qid in ("G26", "G27", "G28", "G29", "G30")
    gk.append((qid, q, cl, "Kaufberatung", "Seed aus Auftrag; Bestand deckt ab" if seed else "Bestand deckt ab",
               "Auftrag-Seed; Shopify-Inventar" if seed else "Shopify-Inventar", NOSERP, "eigene passende Seite live",
               B + h, B + h, "REJECT", "Intention bereits durch bestehende URL erfuellt; keine Wortreihenfolge-Duplikate", (2, 1, 5, 3, 1), "REJECTED"))
gk.append(("G39", "Was bedeutet 'geil'?", "Marke/Sprache", "Information", "GSC belegt: 16.108 Impressionen, 17 Klicks", GSC_GK,
           NOSERP, "Seite rankt, kaum Kaufnaehe", "/pages/geil-bedeutung", "/pages/geil-bedeutung", "REJECT",
           "keine neue Seite; hoechstens Snippet-Test, Kaufabsicht gering", (5, 1, 1, 3, 1), "REJECTED"))
gk.append(("G40", "Wie erstelle ich eine Wunschliste online?", "Tool/Wunschliste", "Information", "GSC belegt: Pos 21-44", GSC_GK,
           NOSERP, "Angebotsfit gering", B + "wunschliste-erstellen-geschenke-ohne-stress", B + "wunschliste-erstellen-geschenke-ohne-stress",
           "REJECT", "kein Ausbau: geringer Angebotsfit", (3, 1, 1, 2, 2), "REJECTED"))

PW = "promptwerker"
R = "/ratgeber/"
LS = "/leistungen/"


def s(n):
    return SERP_PW[n]


SERP_PW = {
 1: ("mittelstand-digital.de; skillbyte.de; mindsmachines.ai; proalpha.com; vertriebskiste.de", "AIO vorhanden; Foerder-/Beratungsseiten"),
 2: ("ebf.com; punku.ai; terranovaai.de; it-p.de; kiagentenberatung.de", "AIO vorhanden; Anbieterlisten"),
 3: ("cloud.google.com; ibm.com; redhat.com; salesforce.com; kevinwelter.com", "kein AIO; generische Anbieterseiten, kein Rechte-/Freigabe-Fokus"),
 4: ("cloudgermany.de; amber.de; alpenblickdrei.com; nevercodealone.de; brwr.ai", "kein AIO; Anbieterseiten"),
 5: ("souveraign.de; isarai.de; u-know.ai; dsgpt.de; my-scale.de", "AIO vorhanden; Anbieterseiten, Mischformen kaum erklaert"),
 6: ("gomoco.de; it-haus.com; weloveapps.de; hardwarewartung.com; jarvis-solutions.de", "AIO vorhanden"),
 7: ("ai-powered-business-transformation.computerwoche.de; skillsoft.com; weber-ai.com; digirift.com; bta-weiterbildung.de", "AIO vorhanden; PAA 'Ist eine KI-Schulung Pflicht?'"),
 8: ("cohere.com; franklin-partners.de; ai-champions.de; sectorlens.de; business.adobe.com", "AIO vorhanden"),
 9: ("redner.org; keynotespeakers.eu; keynotespeaker.one; speakersacademy.com; bilal-zafar.de", "AIO vorhanden; Agenturen"),
 10: ("mindmelt.de; hubertusporschen.com; frank-astor.com; ki-beratung-deutschland.de; keynotespeaker.one", "kein AIO; Einzelspeaker, kaum Preisfaktoren"),
 11: ("ihk.de; bundesnetzagentur.de; ihk.de; gvw.com; haufe-akademie.de", "AIO vorhanden; Behoerden/IHK dominieren"),
 12: ("ihk.de; haufe-akademie.de; bmds.bund.de; bundesnetzagentur.de; artificialintelligenceact.eu", "AIO vorhanden; Behoerden dominieren"),
 13: ("ihk.de; haufe-akademie.de; tuvsud.com; quadriga-hochschule.com; landkreis-limburg-weilburg.de", "kein AIO; Seminaranbieter"),
 14: ("gerald-lembke.de; hubertusporschen.com; whataboutwork.de; ki-workshops-castenetto.de; stummeyer.de", "kein AIO; Einzelspeaker"),
 15: ("ihk-muenchen.de; ihk.de; proliance.ai; lfd.niedersachsen.de; e-recht24.de", "AIO vorhanden; Behoerden/IHK"),
 16: ("iese.fraunhofer.de; ibm.com; weber-ai.com; may-ia.fr; aws.amazon.com", "AIO vorhanden; Forschung/Konzerne"),
 17: ("salesfive.com; springerprofessional.de; haufe-akademie.de; haufe.de; digital.iao.fraunhofer.de", "AIO vorhanden"),
 18: ("akademie-ki.com; future-processing.com; ibm.com; haufe-akademie.de; sap.com", "AIO vorhanden"),
}

pw = []


def P(qid, q, cl, intent, ev, src, serpn, existing, target, dec, reason, r, status, gap=None):
    urls, g = (SERP_PW[serpn] if serpn else (NOSERP, "nicht erhoben"))
    pw.append((qid, q, cl, intent, ev, src, urls, gap or g, existing, target, dec, reason, r, status))


SEED = "Auftrag-Seed"
P("P01", "Was ist ein agentischer KI-Mitarbeiter?", "Agentische KI", "Information", "Seed + SERP beobachtet", SEED + "; " + SERP, 3,
  "", R + "agentischer-ki-mitarbeiter", "CREATE", "Kernpositionierung Dennis; Frau Schmidt als offengelegtes Eigenbeispiel", (2, 4, 5, 4, 3), "DRAFTED: noindex, Zweig seo-longtail-20261212")
P("P02", "Was kostet ein KI-Vortrag, und was sollte er bringen?", "Keynotes", "Anbieterentscheidung", "SERP beobachtet; GSC 'ki vortrag buchen' Pos 4 (3 Impr.)", SERP + "; " + GSC_PW, 10,
  LS + "schulungen-fachvortraege; /dennis-beichert", R + "ki-vortrag-unternehmen", "CREATE", "Dennis-Zusatz Keynotes; Preisfaktoren ohne erfundene Honorare", (2, 4, 5, 3, 3), "DRAFTED: noindex, Zweig seo-longtail-20261212")
P("P03", "Was ist der Unterschied zwischen On-Premises-KI und Cloud-KI?", "Souveraene Infrastruktur", "Information+Vergleich", "Seed + SERP beobachtet", SEED + "; " + SERP, 5,
  "", R + "on-premises-oder-cloud-ki", "CREATE", "Dennis-Zusatz euprompt/Partimus mit Offenlegung; 4 Betriebsformen statt Dichotomie", (2, 3, 5, 4, 3), "DRAFTED: noindex, Zweig seo-longtail-20261212")
# UPDATE
P("P04", "Wo kann ich einen KI-Keynote-Speaker buchen?", "Keynotes", "Anbieterentscheidung", "SERP beobachtet; GSC 'ki vortrag buchen'", SERP + "; " + GSC_PW, 9,
  "/dennis-beichert", "/dennis-beichert", "UPDATE", "Bio um Partimus/euprompt/LIMpact ergaenzt, worksFor-Schema", (2, 2, 5, 4, 3), "BUILT: Zweig seo-longtail-20261212, nicht deployed")
P("P05", "Was bringt ein KI-Workshop fuer Fuehrungskraefte?", "Schulungen", "Anbieterentscheidung", "SERP beobachtet", SERP, 13,
  LS + "workshop-roadmap", LS + "workshop-roadmap", "UPDATE", "kein AIO; Kurzantwort + Ablauf + Link Ratgeber", (2, 3, 5, 3, 2), "BACKLOG Gruppe 1")
P("P06", "Wie fuehre ich KI in einem mittelstaendischen Unternehmen ein?", "Einfuehrung", "Information", "Seed + SERP beobachtet", SEED + "; " + SERP, 1,
  LS + "implementierung-loesungen", LS + "implementierung-loesungen", "UPDATE", "Zweig geo27-website enthaelt bereits Ueberarbeitung; Fallbeispiele unbelegt -> nicht live", (2, 2, 5, 3, 2), "BACKLOG Gruppe 1")
P("P07", "Wie funktioniert ein RAG-System mit Unternehmenswissen?", "RAG/Wissen", "Information", "Seed + SERP + GSC 'rag-system mittelstand' Pos ca. 84", SEED + "; " + SERP + "; " + GSC_PW, 16,
  LS + "rag-systeme", LS + "rag-systeme", "UPDATE", "Funktionsweise-Abschnitt + Kurzantwort", (2, 2, 5, 3, 2), "BACKLOG Gruppe 1")
P("P08", "Welche Voraussetzungen braucht ein Unternehmen fuer eine KI-Transformation?", "Strategie", "Information", "Seed + SERP beobachtet", SEED + "; " + SERP, 17,
  LS + "strategie-roadmap", LS + "strategie-roadmap", "UPDATE", "Checkliste Voraussetzungen", (2, 2, 5, 3, 2), "BACKLOG Gruppe 2")
P("P09", "Was kostet eine Beratung zur Workflow-Automatisierung?", "Automatisierung", "Anbieterentscheidung", "GSC 'workflow automatisierung beratung' 81 Impr., Pos ca. 78", GSC_PW, None,
  LS + "workflow-automatisierung", LS + "workflow-automatisierung", "UPDATE", "staerkste GSC-Query; Ablauf/Preisfaktoren ohne erfundene Zahlen", (3, 0, 5, 3, 2), "BACKLOG Gruppe 1")
P("P10", "Wie bindet man KI an ein bestehendes CRM an?", "Integration", "Anbieterentscheidung", "GSC 'crm anbinden' (Impressionen vorhanden)", GSC_PW, None,
  LS + "crm-anbindung", LS + "crm-anbindung", "UPDATE", "Kurzantwort + Systeme nur soweit belegt", (2, 0, 5, 3, 2), "BACKLOG Gruppe 2")
# MERGE
M = [
 ("P11", "Was ist der Unterschied zwischen einem KI-Agenten und einem Chatbot?", "Agentische KI", SEED, None, R + "agentischer-ki-mitarbeiter", "als Tabelle im Artikel P01 enthalten"),
 ("P12", "Welche Geschaeftsprozesse lassen sich mit KI-Agenten automatisieren?", "Agentische KI", SEED + "; " + SERP, 2, R + "agentischer-ki-mitarbeiter", "Abschnitt geeignete Aufgaben in P01"),
 ("P13", "Wie kann ein Unternehmen KI mit internen Daten nutzen?", "RAG/Wissen", SEED + "; " + SERP, 4, LS + "rag-systeme", "Teil von P07"),
 ("P14", "Wann lohnt sich eine eigene KI-Infrastruktur fuer Unternehmen?", "Souveraene Infrastruktur", SEED + "; " + SERP, 6, R + "on-premises-oder-cloud-ki", "Abschnitt in P03"),
 ("P15", "Wie bereite ich meine Mitarbeiter auf den Einsatz von KI vor?", "Schulungen", SEED + "; " + SERP, 7, LS + "schulungen-fachvortraege", "auf Schulungsseite; Pflichtfrage siehe P23"),
 ("P16", "Wie sollte ein KI-Vortrag fuer die Mitarbeiterversammlung aussehen?", "Keynotes", SERP, 14, R + "ki-vortrag-unternehmen", "Formattabelle in P02"),
 ("P17", "Wie entwickelt man eine KI-Strategie fuer Unternehmen?", "Strategie", SERP, 18, LS + "strategie-roadmap", "zusammen mit P08"),
 ("P18", "Was ist souveraene KI?", "Souveraene Infrastruktur", "Hypothese", None, R + "on-premises-oder-cloud-ki", "Begriff im Artikel P03 erklaeren"),
 ("P19", "Ist lokale KI datenschutzfreundlicher als Cloud-KI?", "Souveraene Infrastruktur", "Hypothese", None, R + "on-premises-oder-cloud-ki", "Abschnitt Datenhoheit P03, ohne DSGVO-Garantie"),
 ("P20", "Welche Rechte und Freigaben braucht ein KI-Agent?", "Agentische KI", "Hypothese; PAA-nah", None, R + "agentischer-ki-mitarbeiter", "Freigabe-Stufen in P01"),
 ("P21", "Was ist ein Inhouse-KI-Training?", "Schulungen", "Hypothese", None, LS + "schulungen-fachvortraege", "Abschnitt auf Schulungsseite"),
 ("P22", "Welche Themen eignen sich fuer eine KI-Keynote?", "Keynotes", "Hypothese", None, "/dennis-beichert", "Vortragstitel stehen auf Speaker-Seite"),
 ("P34", "Gibt es Beispiele fuer agentische KI im Unternehmen?", "Agentische KI", "PAA aus SERP 3", 3, R + "agentischer-ki-mitarbeiter", "Beispielabschnitt P01"),
 ("P35", "Wie identifiziert man KI-Anwendungsfaelle im Unternehmen?", "Einfuehrung", "PAA aus SERP 4", 4, LS + "use-cases", "auf Use-Case-Seite"),
]
for qid, q, cl, src, sn, tgt, why in M:
    P(qid, q, cl, "Information", "SERP beobachtet" if sn else ("Seed" if src == SEED else src), src if src not in ("Hypothese",) else "", sn,
      tgt, tgt, "MERGE", why + "; keine eigene URL", (2, 1, 5, 3, 1), "MERGED in Ziel-URL" if tgt.startswith(R) else "BACKLOG")
# HOLD
H = [
 ("P23", "Ist eine KI-Schulung fuer Mitarbeiter Pflicht?", "Schulungen", SERP, 11, "Art. 4 AI Act laut Fachquellen durch Digital Omnibus (EU) 2026/1744 zum 27.07.2026 geaendert; EUR-Lex nicht geprueft -> Primaerquelle + Anwalt", (4, 2, 5, 3, 4)),
 ("P24", "Was muss eine KI-Schulung nach AI Act beinhalten?", "Schulungen", SERP, 12, "wie P23; Behoerden dominieren", (3, 1, 5, 3, 4)),
 ("P25", "Wie kann ein Unternehmen KI datenschutzgerecht einsetzen?", "Datenschutz", SEED + "; " + SERP, 15, "Rechtsaussagen nur mit Primaerquelle + Anwalt; IHK/LfD dominieren", (3, 1, 4, 3, 2)),
 ("P26", "Wie messe ich den ROI eines KI-Projekts?", "Wirtschaftlichkeit", SEED + "; " + SERP, 8, "keine eigenen belegten Projektzahlen; Rechenbeispiel nur hypothetisch", (2, 2, 4, 1, 2)),
 ("P27", "Was kostet ein RAG-System?", "RAG/Wissen", "PAA aus SERP 16", 16, "keine belegten Preisangaben von Dennis", (2, 2, 5, 1, 2)),
 ("P28", "Was kostet ein KI-Mitarbeiter?", "Agentische KI", "PAA aus SERP 14", 14, "keine freigegebenen Preise", (2, 2, 5, 1, 2)),
 ("P29", "Wie viel kostet eine KI-Schulung?", "Schulungen", "PAA aus SERP 13", 13, "keine freigegebenen Preise", (2, 2, 5, 1, 2)),
 ("P30", "Brauche ich einen AVV fuer KI-Tools?", "Datenschutz", "GSC 'avv ki' (Impressionen vorhanden)", None, "Rechtsfrage: Anwalt", (2, 0, 4, 2, 2)),
 ("P31", "Kann ich ChatGPT datenschutzkonform im Unternehmen einsetzen?", "Datenschutz", "PAA aus SERP 15", 15, "Rechtsfrage: Anwalt; keine DSGVO-Garantie", (2, 1, 4, 2, 2)),
 ("P32", "Welche Foerderprogramme gibt es fuer KI im Mittelstand?", "Einfuehrung", "PAA aus SERP 1", 1, "Foerderstand nicht verifiziert", (2, 2, 3, 1, 3)),
 ("P33", "Gibt es ein KI-Netzwerk fuer Unternehmen in Limburg?", "Netzwerk", "Dennis-Zusatz LIMpact", None, "Verein in Gruendung; Partnernetzwerke KI Bundesverband/AI Frankfurt Rhein-Main unbelegt -> Dennis fragen", (1, 0, 4, 2, 2)),
 ("P36", "Was kostet ein Voicebot fuer Unternehmen?", "Voice-Agenten", "Hypothese", None, "keine freigegebenen Preise; Seite /leistungen/voice-agenten existiert", (1, 0, 5, 1, 1)),
]
for qid, q, cl, src, sn, why, r in H:
    P(qid, q, cl, "Information", src, src if src != "Hypothese" else "", sn, "", "", "HOLD", "Blocker: " + why, r, "HOLD")
# REJECT
for qid, q, cl, why in [
 ("P37", "Welche KI-Tools sind 2027 die besten?", "Tools", "Listicle ohne Angebotsfit, schnell veraltet"),
 ("P38", "Wie schreibe ich gute ChatGPT-Prompts?", "Tools", "Privatnutzer-Intention, kein Lead-Bezug"),
 ("P39", "Welche KI-Aktien lohnen sich?", "Finanzen", "PAA aus SERP 6; Finanzberatung, kein Angebot"),
 ("P40", "Wie wird man AI Engineer?", "Karriere", "PAA aus SERP 17; Karriere-Intention, kein Angebot"),
]:
    P(qid, q, cl, "Information", "Hypothese/PAA", "", None, "", "", "REJECT", why, (1, 0, 0, 1, 1), "REJECTED")


def write(path, brand, data):
    tmp = path + ".tmp"
    with open(tmp, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COLS)
        w.writeheader()
        for t in data:
            w.writerow(row(brand, *t))
    os.replace(tmp, path)


def pagemap(path, brand, data):
    tmp = path + ".tmp"
    with open(tmp, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["brand", "target_url", "primary_question_id", "merged_question_ids", "decision", "status"])
        targets = {}
        for t in data:
            if t[10] in ("REJECT", "HOLD"):
                continue
            targets.setdefault(t[9], []).append(t)
        for tgt, ts in targets.items():
            prim = next((t for t in ts if t[10] in ("CREATE", "UPDATE")), ts[0])
            merged = [t[0] for t in ts if t is not prim]
            w.writerow([brand, tgt, prim[0], " ".join(merged), prim[10], prim[13]])
    os.replace(tmp, path)


gk_dir, pw_dir = sys.argv[1], sys.argv[2]
assert len(gk) == 40 and len({t[0] for t in gk}) == 40, len(gk)
assert len(pw) == 40 and len({t[0] for t in pw}) == 40, len(pw)
for d, b, data in ((gk_dir, GK, gk), (pw_dir, PW, pw)):
    write(os.path.join(d, "question-research.csv"), b, data)
    pagemap(os.path.join(d, "page-map.csv"), b, data)
    from collections import Counter
    print(b, dict(Counter(t[10] for t in data)), "max", max(score(t[12]) for t in data))
