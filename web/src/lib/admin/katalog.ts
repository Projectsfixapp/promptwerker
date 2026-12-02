import kurseDaten from "./kurse.json";

/* Kurskatalog NOW2NEXT. Texte aus dem Programm-Repo
   (promptwerker-ai-transformation: program/curriculum_map.md §3,
   product_definition.md, Kursdateien K01–K04). Preise stehen bewusst
   NICHT hier: sie werden je Angebot eingetragen. */

export type Kurs = {
  id: string;
  nr: number;
  titel: string;
  kurztitel: string;
  leitfrage: string;
  teaser: string;
  fuer_wen: string;
  inhalte: string[];
  ergebnisse: string[];
  baut_auf: string;
  fuehrt_zu: string;
};

export const KURSE: Kurs[] = kurseDaten as Kurs[];

export function kursById(id: string): Kurs | undefined {
  return KURSE.find((k) => k.id === id);
}

export const PROGRAMM = {
  name: "NOW2NEXT",
  claim: "TRANSFORM TODAY. LEAD TOMORROW.",
  varianten: {
    "12": { name: "NOW2NEXT 12 Monate", takt: "1 Kurstag pro Monat, ca. 4 Wochen Transfer zwischen den Tagen" },
    "6": { name: "NOW2NEXT Fastlane 6 Monate", takt: "2 Kurstage pro Monat, ca. 2 Wochen Transfer zwischen den Tagen" },
  },
  baustein:
    "Dieser Kurs ist ein Baustein von NOW2NEXT: zwölf aufeinander aufbauende Präsenztage, die ein Unternehmen in 12 Monaten oder als Fastlane in 6 Monaten zu einer AI-First-Arbeitsweise führen. Jeder Tag erzeugt ein Arbeitsergebnis, auf dem der nächste aufbaut.",
  enthalten: "Schulungsleistung inhouse (Präsenz-Ganztag 09:00–17:00), Unterlagen, Transferaufgaben mit Prüfung am nächsten Kurstag.",
  nichtEnthalten:
    "Rollout, Integrationen, Hosting, Betriebsunterstützung, Lizenzen und Rechtsberatung sind nicht enthalten und werden bei Bedarf gesondert vereinbart.",
} as const;

/* Vorlagen für Angebotspositionen. */
export function positionFuerKurs(k: Kurs) {
  return {
    kursId: k.id,
    titel: `${k.id} · ${k.titel}`,
    beschreibung: `Präsenz-Ganztag inhouse (09:00–17:00). Ergebnisse: ${k.ergebnisse.join("; ")}.`,
    menge: 1,
    einheit: "Kurstag",
    einzelpreisCent: 0,
  };
}

export function positionFuerProgramm(variante: "12" | "6") {
  const v = PROGRAMM.varianten[variante];
  return {
    kursId: `PROGRAMM-${variante}`,
    titel: v.name,
    beschreibung: `12 Präsenz-Ganztage K01–K12 inhouse, ${v.takt}. Transferaufgaben mit Prüfung, Unterlagen.`,
    menge: 1,
    einheit: "Programm",
    einzelpreisCent: 0,
  };
}
