/* Ratgeber-Artikel unter /ratgeber/[slug].

   Jeder Artikel beantwortet genau eine recherchierte Kundenfrage
   (Belege: docs/seo-geo/longtail/question-research.csv). Regeln:
   - Nur Aussagen, die belegt sind (eigene Seiten, verlinkte Quellen,
     lib/speaker.ts). Keine Preise, Kundenzahlen oder Fallstudien ohne Beleg.
   - `freigegeben: false` heißt Entwurf: Die Seite rendert, ist aber
     noindex, fehlt in Sitemap und Hub. Erst Dennis' redaktionelle Freigabe
     setzt das Feld auf true (siehe docs/seo-geo/longtail/release-plan.md).
   - `stand` nur ändern, wenn sich der Inhalt wirklich ändert. */

export type RatgeberTabelle = {
  kopf: string[];
  zeilen: string[][];
  hinweis?: string;
};

export type RatgeberLink = { label: string; href: string };

export type RatgeberAbschnitt = {
  id: string;
  titel: string;
  absaetze?: string[];
  liste?: string[];
  tabelle?: RatgeberTabelle;
  links?: RatgeberLink[];
};

export type RatgeberArtikel = {
  slug: string;
  frage: string; // H1, wörtlich die recherchierte Frage
  titel: string; // <title>, ohne Markensuffix
  beschreibung: string; // Meta-Beschreibung
  eyebrow: string;
  stand: string; // ISO-Datum der letzten inhaltlichen Änderung
  freigegeben: boolean;
  kurzantwort: string[];
  abschnitte: RatgeberAbschnitt[];
  offenlegung?: string[];
  quellen?: RatgeberLink[];
  cta: { titel: string; text: string; label: string; href: string };
  weiter: RatgeberLink[];
};

export const autorZeile =
  "Dennis Beichert – KI-Experte für Unternehmenstransformation, souveräne KI-Infrastruktur und agentische KI Mitarbeiter, Unternehmer, Speaker und Sachbuchautor.";

export const ratgeber: RatgeberArtikel[] = [
  {
    slug: "agentischer-ki-mitarbeiter",
    frage: "Was ist ein agentischer KI-Mitarbeiter?",
    titel: "Was ist ein agentischer KI-Mitarbeiter? Unterschied zum Chatbot",
    beschreibung:
      "Ein agentischer KI-Mitarbeiter erledigt eine Aufgabe im Betrieb selbstständig, vom Auftrag bis zum Ergebnis. Was ihn vom Chatbot unterscheidet und welche Aufgaben passen.",
    eyebrow: "KI im Unternehmen",
    stand: "2026-12-12",
    freigegeben: false,
    kurzantwort: [
      "Ein agentischer KI-Mitarbeiter ist ein KI-System, das eine klar umrissene Aufgabe in deinem Betrieb selbstständig erledigt. Er nimmt einen Auftrag an, holt sich Informationen aus angebundenen Systemen, führt Schritte aus, etwa einen Termin eintragen, ein Ticket anlegen oder eine Antwort entwerfen, und meldet das Ergebnis.",
      "Ein klassischer Chatbot beantwortet Fragen im Gespräch. Ein KI-Mitarbeiter handelt in deinen Systemen. Die Grenze ist allerdings fließend: Viele Chatbots können heute auch Werkzeuge aufrufen und haben damit schon Agentenfunktionen.",
    ],
    abschnitte: [
      {
        id: "unterschied-chatbot",
        titel: "KI-Agent oder Chatbot: der Unterschied auf einen Blick",
        absaetze: [
          "Entscheidend ist, was das System darf. Die Tabelle zeigt typische Ausprägungen, viele Produkte liegen in der Praxis dazwischen.",
        ],
        tabelle: {
          kopf: ["Merkmal", "Klassischer Chatbot", "Agentischer KI-Mitarbeiter"],
          zeilen: [
            ["Ziel", "Frage beantworten", "Aufgabe bis zum Ergebnis erledigen"],
            ["Handeln", "Antwortet im Chatfenster", "Führt Schritte in anderen Systemen aus (Kalender, CRM, E-Mail, Ticketsystem)"],
            ["Ablauf", "Eine Frage, eine Antwort", "Plant mehrere Schritte und prüft Zwischenergebnisse"],
            ["Wissen", "Meist nur das Gespräch", "Greift auf Firmenwissen und frühere Vorgänge zu"],
            ["Kontrolle", "Inhalt der Antwort", "Rechte, Freigaben und Protokoll jeder Aktion"],
          ],
          hinweis: "Typische Ausprägungen, keine feste Norm.",
        },
        links: [
          {
            label: "Ergänzend: Chatbots vs. KI-Agenten aus Sicht des Mittelstand-Digital Zentrums Berlin",
            href: "https://digitalzentrum-berlin.de/chatbots-vs-ki-agenten-wann-lohnt-sich-welche-loesung-fuer-den-mittelstand",
          },
        ],
      },
      {
        id: "geeignete-aufgaben",
        titel: "Welche Aufgaben sich für einen KI-Mitarbeiter eignen",
        absaetze: [
          "Gut geeignet sind Aufgaben, die oft vorkommen, digital vorliegen und klaren Regeln folgen, bei denen ein Fehler aber noch korrigierbar ist. Vier Fragen helfen bei der Auswahl: Kommt die Aufgabe jede Woche vor? Liegen die nötigen Informationen digital vor? Gibt es eine Regel, nach der ein Mensch heute entscheidet? Lässt sich ein Fehler rückgängig machen, bevor Schaden entsteht?",
          "Beispiele, die sich in vielen Betrieben bewährt haben:",
        ],
        liste: [
          "Anrufe annehmen, Anliegen aufnehmen und Rückrufe oder Termine eintragen",
          "Eingehende Anfragen vorsortieren und an die richtige Stelle weiterleiten",
          "Angebote oder Antworten aus Vorlagen vorbereiten, die ein Mensch freigibt",
          "Informationen recherchieren, zusammenfassen und im CRM ablegen",
          "Wiederkehrende Auswertungen erstellen und Auffälligkeiten melden",
        ],
      },
      {
        id: "ungeeignete-aufgaben",
        titel: "Wofür ein KI-Mitarbeiter nicht allein zuständig sein sollte",
        liste: [
          "Endgültige Entscheidungen über Menschen, etwa Bewerbungen oder Kündigungen",
          "Zahlungen und Vertragsabschlüsse ohne menschliche Freigabe",
          "Rechtliche oder medizinische Bewertungen",
          "Alles, wofür niemand im Betrieb die Verantwortung übernehmen kann",
        ],
      },
      {
        id: "rechte-freigaben",
        titel: "Rechte, Freigaben und Kontrolle",
        absaetze: [
          "Ein KI-Mitarbeiter bekommt so wenig Rechte wie möglich. Bewährt hat sich eine Stufenleiter: erst nur lesen, dann Entwürfe vorbereiten, dann Aktionen mit Freigabe ausführen und erst zuletzt, für eng begrenzte Fälle, ohne Freigabe handeln.",
          "Jede Aktion wird protokolliert, und Stichproben gehören zum Alltag. Aus eigener Erfahrung: Ein Agent hat schon gemeldet, Änderungen seien veröffentlicht, obwohl sich auf dem Server nichts getan hatte. Seitdem gilt bei mir: Ein Status wird gemessen, nicht geglaubt.",
          "Lege außerdem einen Notfallweg fest. Wenn der KI-Mitarbeiter nicht weiterkommt oder ein Kunde einen Menschen sprechen will, muss klar sein, wer übernimmt.",
        ],
      },
      {
        id: "vor-dem-start",
        titel: "Was du vor dem Start klären solltest",
        liste: [
          "Zuständigkeit: Wer im Betrieb verantwortet die Aufgabe und gibt frei?",
          "Daten: Welche Daten darf das System sehen, und wo werden sie verarbeitet?",
          "Messgröße: Woran erkennst du nach vier Wochen, ob es sich lohnt?",
          "Rechtsrahmen: Datenschutz und EU-KI-Verordnung vorab prüfen lassen. Dieser Ratgeber ist keine Rechtsberatung.",
        ],
        links: [
          { label: "DSGVO und AI Act bei KI-Projekten", href: "/leistungen/dsgvo-ai-act" },
        ],
      },
      {
        id: "praxis",
        titel: "Ein Beispiel aus der eigenen Praxis",
        absaetze: [
          "Mit Frau Schmidt habe ich eine eigene KI-Mitarbeiterin gebaut, die im Geschäftsalltag Aufgaben selbstständig erledigt, unter anderem am Telefon. Meinen Online-Shop betreibe ich mit einem Team aus KI-Agenten. Was dabei gut funktioniert und was schiefgeht, erzähle ich auch in meinen Vorträgen.",
        ],
        links: [
          { label: "Frau Schmidt ansehen", href: "https://mit-frau-schmidt.de/" },
          { label: "Keynote „Der neue Kollege aus dem Valley“", href: "/dennis-beichert#keynotes" },
        ],
      },
    ],
    offenlegung: [
      "Frau Schmidt ist mein eigenes Produkt. promptwerker setzt KI-Mitarbeiter für Unternehmen um.",
    ],
    cta: {
      titel: "Welche Aufgabe in deinem Betrieb passt?",
      text: "Im kostenlosen Analysegespräch schauen wir gemeinsam, welche Aufgabe sich für einen ersten KI-Mitarbeiter eignet und was du vorher klären musst.",
      label: "Kostenloses Analysegespräch buchen",
      href: "/?kontakt=1",
    },
    weiter: [
      { label: "KI-Lösungen implementieren", href: "/leistungen/implementierung-loesungen" },
      { label: "Voice-Agenten fürs Telefon", href: "/leistungen/voice-agenten" },
      { label: "On-Premises-KI oder Cloud-KI?", href: "/ratgeber/on-premises-oder-cloud-ki" },
    ],
  },
  {
    slug: "ki-vortrag-unternehmen",
    frage: "Was kostet ein KI-Vortrag, und was sollte er bringen?",
    titel: "Was kostet ein KI-Vortrag? Formate, Ablauf und Auswahl",
    beschreibung:
      "Was den Preis eines KI-Vortrags bestimmt, welches Format zu deinem Anlass passt und woran du einen guten KI-Speaker für Mitarbeiterversammlung oder Firmenevent erkennst.",
    eyebrow: "Keynotes",
    stand: "2026-12-12",
    freigegeben: false,
    kurzantwort: [
      "Einen Einheitspreis für KI-Vorträge gibt es nicht. Das Honorar hängt vor allem von Format und Dauer, vom Aufwand für den Zuschnitt auf dein Publikum, von Ort und Anreise und davon ab, ob der Vortrag aufgezeichnet und weiterverwendet werden soll.",
      "Seriös ist ein festes Angebot nach einem kurzen Briefing, ohne spätere Nachforderungen. Genauso arbeite ich: erst Gespräch über Publikum und Ziel, dann ein Festpreis.",
    ],
    abschnitte: [
      {
        id: "preisfaktoren",
        titel: "Was den Preis eines KI-Vortrags bestimmt",
        liste: [
          "Format und Dauer: kurzer Impuls, Keynote oder Keynote mit Fragerunde",
          "Zuschnitt: Beispiele aus deiner Branche brauchen mehr Vorbereitung als ein Standardvortrag",
          "Ort und Anreise: vor Ort, online oder hybrid",
          "Live-Demo: technische Abstimmung vorab, etwa für einen Live-Anruf bei einer KI-Telefonassistentin",
          "Aufzeichnung: ob und wie der Mitschnitt intern oder öffentlich genutzt wird",
        ],
      },
      {
        id: "formate",
        titel: "Welches Format zu welchem Anlass passt",
        tabelle: {
          kopf: ["Format", "Dauer", "Passt zu"],
          zeilen: [
            ["Impuls mit Panel", "etwa 20 Minuten", "Podiumsrunde, Verbandsforum, Tagung mit mehreren Beiträgen"],
            ["Keynote", "30 bis 60 Minuten", "Jahresauftakt, Kick-off, Mitarbeiterversammlung, Konferenz-Opener"],
            ["Keynote mit Fragerunde", "45 bis 60 Minuten plus Fragen", "Führungskräftetagung, Strategietag"],
            ["Schulung oder Workshop", "mehrere Stunden", "Teams, die KI-Werkzeuge praktisch lernen sollen"],
          ],
          hinweis: "Die Dauern entsprechen den Formaten auf der Speaker-Seite von Dennis Beichert.",
        },
        links: [
          { label: "Schulungen und Fachvorträge für Teams", href: "/leistungen/schulungen-fachvortraege" },
        ],
      },
      {
        id: "was-ein-guter-vortrag-bringt",
        titel: "Was ein guter KI-Vortrag deinem Publikum bringen sollte",
        liste: [
          "Klarheit: Das Publikum weiß danach, was KI im eigenen Alltag heute verlässlich kann und was nicht.",
          "Einen ersten Schritt: konkrete Einstiege, die ohne großes Projekt und ohne IT-Abteilung starten.",
          "Die richtigen Fragen zu Daten, Kosten und Kontrolle, bevor jemand ein Angebot unterschreibt.",
        ],
      },
      {
        id: "speaker-auswaehlen",
        titel: "Woran du einen passenden KI-Speaker erkennst",
        absaetze: ["Diese Fragen helfen im Vorgespräch:"],
        liste: [
          "Baut und betreibt der Speaker selbst KI-Systeme, oder erzählt er aus zweiter Hand?",
          "Spricht er offen über Grenzen und Fehlschläge, nicht nur über Erfolge?",
          "Passt er Beispiele an deine Branche und dein Publikum an?",
          "Kommt der Vortrag ohne Verkaufsfolien für eigene Produkte aus?",
          "Kann er Fragen zu Datenschutz und Datenhoheit verständlich beantworten?",
        ],
      },
      {
        id: "themen",
        titel: "Meine Vortragsthemen",
        absaetze: [
          "Ich halte Vorträge aus der Sicht eines Anwenders: Ich betreibe eigene KI-Agenten, eigene Server und einen Online-Shop, der mit KI arbeitet. Die Themen im Überblick:",
        ],
        liste: [
          "Geschichten aus dem Kaninchenbau: was beim Bau echter KI-Systeme funktioniert und was schiefgeht",
          "Der neue Kollege aus dem Valley: welche Arbeit KI-Agenten übernehmen und was beim Menschen bleibt",
          "KI im Mittelstand: weniger Hype, mehr Handwerk",
          "Der Online-Shop, der mit KI arbeitet",
          "Wem gehört deine KI? Datenhoheit und europäische Infrastruktur",
        ],
        links: [{ label: "Alle Vorträge mit Formaten und Inhalten", href: "/dennis-beichert#keynotes" }],
      },
    ],
    offenlegung: ["Dieser Ratgeber kommt von promptwerker. Dennis Beichert hält selbst KI-Vorträge."],
    cta: {
      titel: "Vortrag für deine Veranstaltung anfragen",
      text: "Schick Datum, Ort, Format und Wunschthema. Nach einem kurzen Briefing bekommst du ein festes Angebot.",
      label: "Vortrag anfragen",
      href: "/dennis-beichert#anfrage",
    },
    weiter: [
      { label: "Dennis Beichert als Speaker", href: "/dennis-beichert" },
      { label: "Workshop: KI-Roadmap", href: "/leistungen/workshop-roadmap" },
      { label: "Was ist ein agentischer KI-Mitarbeiter?", href: "/ratgeber/agentischer-ki-mitarbeiter" },
    ],
  },
  {
    slug: "on-premises-oder-cloud-ki",
    frage: "On-Premises-KI oder Cloud-KI: Was passt zu deinem Unternehmen?",
    titel: "On-Premises-KI oder Cloud-KI? Unterschiede und Entscheidungshilfe",
    beschreibung:
      "Cloud-KI, KI in einem deutschen Rechenzentrum oder auf eigenen Servern: Unterschiede bei Datenhoheit, Aufwand und Kosten sowie Fragen, mit denen du die passende Betriebsform findest.",
    eyebrow: "Souveräne KI-Infrastruktur",
    stand: "2026-12-12",
    freigegeben: false,
    kurzantwort: [
      "Bei Cloud-KI läuft das Sprachmodell beim Anbieter, du nutzt es über das Internet. Das startet schnell und braucht keine eigene Hardware, aber deine Daten verlassen das Haus und du bist vom Anbieter abhängig.",
      "Bei On-Premises-KI läuft das Modell auf Servern, die du kontrollierst, im eigenen Haus oder in einem Rechenzentrum deiner Wahl. Du behältst die Datenhoheit, brauchst aber Hardware, Betrieb und Know-how. Zwischen beiden Polen gibt es Mischformen, etwa KI aus einem deutschen Rechenzentrum.",
    ],
    abschnitte: [
      {
        id: "vergleich",
        titel: "Die Betriebsformen im Vergleich",
        tabelle: {
          kopf: ["Betriebsform", "Datenhoheit", "Startaufwand", "Kostenstruktur", "Betrieb"],
          zeilen: [
            ["Cloud-Dienst eines großen KI-Anbieters", "Gering bis mittel, je nach Vertrag und Serverstandort", "Sehr gering", "Laufend nach Nutzung oder pro Nutzer", "Liegt beim Anbieter"],
            ["KI aus einem deutschen Rechenzentrum (gehostet)", "Hoch, Standort und Vertragspartner in Deutschland", "Gering", "Laufend, oft planbarer", "Liegt beim Dienstleister"],
            ["Eigene Hardware im Rechenzentrum (Colocation)", "Sehr hoch", "Mittel bis hoch", "Investition plus Stellplatz", "Du oder dein IT-Partner"],
            ["On-Premises im eigenen Haus", "Sehr hoch", "Hoch", "Investition plus Strom, Kühlung, Personal", "Du"],
          ],
          hinweis: "Grobe Einordnung. Was im Einzelfall gilt, hängt von Vertrag, Modell und Anbieter ab.",
        },
      },
      {
        id: "wann-eigene-infrastruktur",
        titel: "Wann sich eigene KI-Infrastruktur lohnt",
        absaetze: [
          "Eigene oder dedizierte Infrastruktur spielt ihre Stärken aus, wenn mehrere dieser Punkte zutreffen:",
        ],
        liste: [
          "Ihr verarbeitet sensible Daten, die das Haus oder Deutschland nicht verlassen sollen",
          "Kunden oder Verträge schreiben vor, wo Daten verarbeitet werden",
          "Die KI wird täglich und gleichmäßig von vielen Mitarbeitenden genutzt",
          "Ihr wollt nicht von einem einzelnen Anbieter und seinen Preisänderungen abhängen",
        ],
      },
      {
        id: "wann-cloud",
        titel: "Wann Cloud-KI die bessere Wahl ist",
        liste: [
          "Ihr wollt erst ausprobieren, welche Anwendungen überhaupt Nutzen bringen",
          "Die Nutzung schwankt stark oder ist noch gering",
          "Es gibt keine IT, die Server betreiben kann oder will",
          "Ihr braucht die leistungsstärksten Modelle, die nur als Cloud-Dienst verfügbar sind",
        ],
      },
      {
        id: "kosten",
        titel: "Was kostet welche Variante?",
        absaetze: [
          "Eine seriöse Pauschalzahl gibt es nicht. Die Rechnung hängt vom Modell, von der benötigten Hardware, von der Auslastung und vom Betriebsaufwand ab. Vergleiche deshalb nicht nur die monatliche Gebühr, sondern rechne für ein bis drei Jahre: Nutzungsgebühren auf der einen Seite, Investition, Strom, Stellplatz und Betreuung auf der anderen.",
        ],
      },
      {
        id: "entscheidungsfragen",
        titel: "Fünf Fragen für deine Entscheidung",
        liste: [
          "Welche Daten sollen mit der KI verarbeitet werden, und wie sensibel sind sie?",
          "Wie viele Menschen werden sie wie oft nutzen?",
          "Wer betreibt und aktualisiert das System?",
          "Wie kommst du wieder heraus, wenn du den Anbieter wechseln willst?",
          "Welche Nachweise brauchst du für Datenschutz und Kunden?",
        ],
        links: [
          { label: "Strategie und Roadmap für KI", href: "/leistungen/strategie-roadmap" },
          { label: "DSGVO und AI Act bei KI-Projekten", href: "/leistungen/dsgvo-ai-act" },
        ],
      },
      {
        id: "souveraene-plattform",
        titel: "Beispiel aus meinem Umfeld: euprompt (Partimus)",
        absaetze: [
          "Hinweis vorab: Ich arbeite bei Partimus. euprompt ist ein Produkt meines Arbeitgebers.",
          "Ein Beispiel für die Mischform ist euprompt, eine KI-Plattform für Unternehmen von Partimus aus Limburg an der Lahn. Sie läuft laut Anbieter auf eigenen Servern des Kunden oder im Rechenzentrum in Limburg. Ähnliche Modelle bieten auch andere Anbieter an. Die Fragen oben helfen beim Vergleich.",
        ],
        links: [
          { label: "euprompt (Produkt von Partimus)", href: "https://euprompt.de/" },
          { label: "Partimus (mein Arbeitgeber)", href: "https://partimus.com/" },
        ],
      },
    ],
    offenlegung: [
      "Transparenz: Ich arbeite bei Partimus und berate dort Unternehmen zu KI- und IT-Infrastruktur und lokaler KI. euprompt ist ein Produkt von Partimus.",
    ],
    cta: {
      titel: "Welche Betriebsform passt zu euch?",
      text: "Im kostenlosen Analysegespräch klären wir, welche Daten ihr verarbeiten wollt und welche Betriebsform dazu passt.",
      label: "Kostenloses Analysegespräch buchen",
      href: "/?kontakt=1",
    },
    weiter: [
      { label: "Keynote „Wem gehört deine KI?“", href: "/dennis-beichert#keynotes" },
      { label: "RAG-Systeme mit Firmenwissen", href: "/leistungen/rag-systeme" },
      { label: "Was ist ein agentischer KI-Mitarbeiter?", href: "/ratgeber/agentischer-ki-mitarbeiter" },
    ],
  },
];

export function findeArtikel(slug: string): RatgeberArtikel | undefined {
  return ratgeber.find((a) => a.slug === slug);
}

export const freigegebeneArtikel = (): RatgeberArtikel[] => ratgeber.filter((a) => a.freigegeben);

export function standLesbar(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Berlin",
  });
}
