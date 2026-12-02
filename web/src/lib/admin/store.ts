import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

/* Datenablage des Admin-Bereichs: JSON-Dateien in ADMIN_DATA_DIR.
   Bewusst ohne Datenbank: ein Nutzer (Dennis), wenige hundert Datensätze.
   Das Verzeichnis liegt außerhalb von public/ und außerhalb des Repos
   (Docker-Volume), damit Kundendaten nie im öffentlichen Repo landen.

   Schreiben ist atomar (Temp-Datei daneben, dann rename) und läuft über
   eine prozessweite Warteschlange, damit zwei gleichzeitige Aktionen
   sich nicht gegenseitig überschreiben. */

/* Pflicht in Produktion (Docker-Volume). Lokal Standard ".admin-data".
   Als Funktion statt Konstante, damit der Build den Pfad nicht verfolgt. */
export function datenVerzeichnis(): string {
  return process.env.ADMIN_DATA_DIR || ".admin-data";
}

export type Kunde = {
  id: string;
  firma: string;
  ansprechpartner: string;
  anrede: string; // "Herr" | "Frau" | "" (neutral)
  strasse: string;
  plz: string;
  ort: string;
  land: string;
  email: string;
  telefon: string;
  ustId: string;
  notiz: string;
  angelegt: string;
  geaendert: string;
};

export type Position = {
  kursId: string; // "" = freie Position
  titel: string;
  beschreibung: string;
  menge: number;
  einheit: string;
  einzelpreisCent: number; // netto
};

export type BelegTyp = "angebot" | "rechnung";
export type BelegStatus = "entwurf" | "festgeschrieben" | "versendet" | "angenommen" | "abgelehnt" | "bezahlt" | "storniert";

export type VersandEintrag = {
  zeit: string;
  an: string;
  betreff: string;
  anhaenge: string[];
  messageId: string;
};

export type Beleg = {
  id: string;
  typ: BelegTyp;
  nummer: string; // leer bis zum Festschreiben
  kundeId: string;
  variante: "12" | "6" | "";
  datum: string; // ISO-Datum (YYYY-MM-DD), beim Festschreiben gesetzt
  gueltigBis: string; // Angebot
  leistungszeitraum: string; // Rechnung (Pflichtangabe)
  betreff: string;
  einleitung: string;
  schluss: string;
  positionen: Position[];
  rabattProzent: number;
  ustSatz: number; // 19 | 7 | 0
  steuerhinweis: string; // z. B. bei 0 %
  zahlungszielTage: number;
  status: BelegStatus;
  bezugId: string; // Rechnung -> Angebot
  versand: VersandEintrag[];
  angelegt: string;
  geaendert: string;
};

export type Einstellungen = {
  iban: string;
  bic: string;
  bank: string;
  kontoinhaber: string;
  steuernummer: string;
  zahlungszielTage: number;
  angebotGueltigTage: number;
  bccAdresse: string;
};

export const STANDARD_EINSTELLUNGEN: Einstellungen = {
  iban: "",
  bic: "",
  bank: "",
  kontoinhaber: "",
  steuernummer: "",
  zahlungszielTage: 14,
  angebotGueltigTage: 30,
  bccAdresse: "",
};

type Zaehler = Record<string, number>; // "angebot-2026" -> 3

let kette: Promise<unknown> = Promise.resolve();
function seriell<T>(fn: () => Promise<T>): Promise<T> {
  const lauf = kette.then(fn, fn);
  kette = lauf.catch(() => undefined);
  return lauf;
}

async function lese<T>(datei: string, standard: T): Promise<T> {
  try {
    const text = await fs.readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ datenVerzeichnis(), /*turbopackIgnore: true*/ datei), "utf8");
    return JSON.parse(text) as T;
  } catch (fehler) {
    if ((fehler as NodeJS.ErrnoException).code === "ENOENT") return standard;
    throw fehler;
  }
}

async function schreibe(datei: string, daten: unknown): Promise<void> {
  await fs.mkdir(/*turbopackIgnore: true*/ datenVerzeichnis(), { recursive: true });
  const ziel = path.join(/*turbopackIgnore: true*/ datenVerzeichnis(), /*turbopackIgnore: true*/ datei);
  const tmp = `${ziel}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(daten, null, 2), "utf8");
  await fs.rename(/*turbopackIgnore: true*/ tmp, /*turbopackIgnore: true*/ ziel);
}

export function neueId(): string {
  return randomBytes(9).toString("base64url");
}

export function istGueltigeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{6,32}$/.test(id);
}

export function jetzt(): string {
  return new Date().toISOString();
}

/* ---------- Kunden ---------- */

export async function alleKunden(): Promise<Kunde[]> {
  const liste = await lese<Kunde[]>("kunden.json", []);
  return liste.sort((a, b) => a.firma.localeCompare(b.firma, "de"));
}

export async function kunde(id: string): Promise<Kunde | null> {
  if (!istGueltigeId(id)) return null;
  return (await lese<Kunde[]>("kunden.json", [])).find((k) => k.id === id) ?? null;
}

export function speichereKunde(daten: Omit<Kunde, "angelegt" | "geaendert" | "id"> & { id?: string }): Promise<Kunde> {
  return seriell(async () => {
    const liste = await lese<Kunde[]>("kunden.json", []);
    const zeit = jetzt();
    if (daten.id) {
      const i = liste.findIndex((k) => k.id === daten.id);
      if (i < 0) throw new Error("Kunde nicht gefunden");
      liste[i] = { ...liste[i], ...daten, id: liste[i].id, geaendert: zeit };
      await schreibe("kunden.json", liste);
      return liste[i];
    }
    const neu: Kunde = { ...daten, id: neueId(), angelegt: zeit, geaendert: zeit };
    liste.push(neu);
    await schreibe("kunden.json", liste);
    return neu;
  });
}

/* ---------- Belege ---------- */

export async function alleBelege(): Promise<Beleg[]> {
  const liste = await lese<Beleg[]>("belege.json", []);
  return liste.sort((a, b) => b.angelegt.localeCompare(a.angelegt));
}

export async function beleg(id: string): Promise<Beleg | null> {
  if (!istGueltigeId(id)) return null;
  return (await lese<Beleg[]>("belege.json", [])).find((b) => b.id === id) ?? null;
}

export function legeBelegAn(daten: Omit<Beleg, "id" | "angelegt" | "geaendert" | "nummer" | "status" | "versand">): Promise<Beleg> {
  return seriell(async () => {
    const liste = await lese<Beleg[]>("belege.json", []);
    const zeit = jetzt();
    const neu: Beleg = { ...daten, id: neueId(), nummer: "", status: "entwurf", versand: [], angelegt: zeit, geaendert: zeit };
    liste.push(neu);
    await schreibe("belege.json", liste);
    return neu;
  });
}

/* Ändert einen Beleg. `aenderung` bekommt den aktuellen Stand (innerhalb
   der Warteschlange) und darf werfen. `nurEntwurf` sperrt festgeschriebene
   Belege: die Prüfung muss hier liegen, nicht beim Aufrufer, sonst kann ein
   paralleles Festschreiben dazwischenrutschen. */
export function aendereBeleg(id: string, aenderung: (b: Beleg) => Partial<Beleg>, nurEntwurf = false): Promise<Beleg> {
  return seriell(async () => {
    const liste = await lese<Beleg[]>("belege.json", []);
    const i = liste.findIndex((b) => b.id === id);
    if (i < 0) throw new Error("Beleg nicht gefunden");
    if (nurEntwurf && liste[i].status !== "entwurf") throw new Error("Beleg ist festgeschrieben und nicht mehr änderbar");
    const teil = aenderung(liste[i]);
    liste[i] = { ...liste[i], ...teil, id: liste[i].id, geaendert: jetzt() };
    await schreibe("belege.json", liste);
    return liste[i];
  });
}

function pdfPfad(nummer: string): string {
  if (!/^(AN|RE)-\d{4}-\d{3,}$/.test(nummer)) throw new Error("Ungültige Belegnummer");
  return path.join(/*turbopackIgnore: true*/ datenVerzeichnis(), /*turbopackIgnore: true*/ "pdf", /*turbopackIgnore: true*/ `${nummer}.pdf`);
}

/* Das beim Festschreiben abgelegte PDF. Es ist die verbindliche Fassung:
   Vorschau und Versand liefern genau diese Datei aus, auch wenn sich später
   Kundenanschrift, Bankdaten oder Kurstexte ändern. */
export async function festesPdf(nummer: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(/*turbopackIgnore: true*/ pdfPfad(nummer));
  } catch (fehler) {
    if ((fehler as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw fehler;
  }
}

/* Festschreiben: vergibt die fortlaufende Nummer, legt das PDF ab und sperrt
   den Beleg. Nummer erst hier, damit der Nummernkreis keine Lücken durch
   verworfene Entwürfe bekommt (§ 14 Abs. 4 Nr. 2 UStG: fortlaufend, einmalig).
   `pruefe` validiert den Stand innerhalb der Warteschlange (wirft bei Fehler),
   `rendere` erzeugt das PDF aus dem festgeschriebenen Stand.
   Reihenfolge: PDF, dann Zähler, dann Beleg. Scheitert das PDF, wird keine
   Nummer verbraucht. */
export function schreibeFest(
  id: string,
  datum: string,
  pruefe: (b: Beleg) => Promise<void>,
  rendere: (b: Beleg) => Promise<Buffer>,
): Promise<Beleg> {
  return seriell(async () => {
    const liste = await lese<Beleg[]>("belege.json", []);
    const i = liste.findIndex((b) => b.id === id);
    if (i < 0) throw new Error("Beleg nicht gefunden");
    const b = liste[i];
    if (b.status !== "entwurf") throw new Error("Beleg ist bereits festgeschrieben");
    await pruefe(b);
    const jahr = datum.slice(0, 4);
    const zaehler = await lese<Zaehler>("zaehler.json", {});
    const schluessel = `${b.typ}-${jahr}`;
    const lfd = (zaehler[schluessel] ?? 0) + 1;
    const nummer = `${b.typ === "angebot" ? "AN" : "RE"}-${jahr}-${String(lfd).padStart(3, "0")}`;
    if (liste.some((x) => x.nummer === nummer)) throw new Error(`Nummer ${nummer} ist schon vergeben`);
    const fest: Beleg = { ...b, nummer, datum, status: "festgeschrieben", geaendert: jetzt() };
    const pdf = await rendere(fest);
    await fs.mkdir(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ datenVerzeichnis(), "pdf"), { recursive: true });
    await fs.writeFile(/*turbopackIgnore: true*/ pdfPfad(nummer), pdf); // Nummer ist laut Liste frei; eine Datei hier stammt höchstens aus einem abgebrochenen Versuch
    zaehler[schluessel] = lfd;
    await schreibe("zaehler.json", zaehler);
    liste[i] = fest;
    try {
      await schreibe("belege.json", liste);
    } catch (fehler) {
      // Zähler zurücknehmen, damit keine stille Lücke entsteht.
      zaehler[schluessel] = lfd - 1;
      await schreibe("zaehler.json", zaehler).catch(() => undefined);
      throw fehler;
    }
    return fest;
  });
}

/* ---------- Einstellungen ---------- */

export async function einstellungen(): Promise<Einstellungen> {
  return { ...STANDARD_EINSTELLUNGEN, ...(await lese<Partial<Einstellungen>>("einstellungen.json", {})) };
}

export function speichereEinstellungen(daten: Einstellungen): Promise<void> {
  return seriell(() => schreibe("einstellungen.json", daten));
}
