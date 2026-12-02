"use server";

import { promises as fs } from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  COOKIE, cookieOptionen, erzeugeSitzung, loginErlaubt, loginFehlschlag, pruefePasswort, requireAdmin,
} from "@/lib/admin/auth";
import {
  aendereBeleg, beleg, einstellungen, festesPdf, kunde, legeBelegAn, schreibeFest, speichereEinstellungen, speichereKunde,
  type Beleg, type BelegStatus, type Position,
} from "@/lib/admin/store";
import { kursById, positionFuerKurs, positionFuerProgramm } from "@/lib/admin/katalog";
import { heuteIso, parseEuro, plusTage } from "@/lib/admin/betraege";
import { belegPdfBuffer, standardTexte } from "@/lib/admin/renderPdf";
import { istSmtpKonfiguriert, sendeBelegMail } from "@/lib/mailer";

const f = (d: FormData, k: string, max = 2000) => String(d.get(k) ?? "").trim().slice(0, max);

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

function fehler(ziel: string, text: string): never {
  redirect(`${ziel}${ziel.includes("?") ? "&" : "?"}fehler=${encodeURIComponent(text)}`);
}

/* ---------- Anmeldung ---------- */

export async function loginAction(daten: FormData) {
  const h = await headers();
  // Letzter Eintrag = vom eigenen Proxy (Caddy) gesetzt; vordere Einträge
  // kann der Client selbst mitschicken.
  const ip = (h.get("x-forwarded-for") ?? "").split(",").pop()?.trim() || h.get("x-real-ip") || "lokal";
  if (!loginErlaubt(ip)) redirect("/admin/login?code=gesperrt");
  if (!pruefePasswort(String(daten.get("passwort") ?? ""))) {
    loginFehlschlag(ip);
    redirect("/admin/login?code=falsch");
  }
  (await cookies()).set(COOKIE, erzeugeSitzung(), cookieOptionen);
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).set(COOKIE, "", { ...cookieOptionen, maxAge: 0 });
  redirect("/admin/login");
}

/* ---------- Kunden ---------- */

export async function kundeSpeichernAction(daten: FormData) {
  await requireAdmin();
  const id = f(daten, "id", 40) || undefined;
  if (id && !(await kunde(id))) fehler("/admin/kunden", "Kunde nicht gefunden.");
  const email = f(daten, "email", 200);
  const ziel = id ? `/admin/kunden/${id}` : "/admin/kunden/neu";
  if (!f(daten, "firma", 200)) fehler(ziel, "Firma fehlt.");
  if (email && !EMAIL.test(email)) fehler(ziel, "E-Mail-Adresse ungültig.");
  const anrede = f(daten, "anrede", 10);
  const k = await speichereKunde({
    id,
    firma: f(daten, "firma", 200),
    ansprechpartner: f(daten, "ansprechpartner", 200),
    anrede: anrede === "Herr" || anrede === "Frau" ? anrede : "",
    strasse: f(daten, "strasse", 200),
    plz: f(daten, "plz", 20),
    ort: f(daten, "ort", 100),
    land: f(daten, "land", 100) || "Deutschland",
    email,
    telefon: f(daten, "telefon", 60),
    ustId: f(daten, "ustId", 40),
    notiz: f(daten, "notiz", 4000),
  });
  redirect(`/admin/kunden/${k.id}?ok=gespeichert`);
}

/* ---------- Belege ---------- */

export async function belegNeuAction(daten: FormData) {
  await requireAdmin();
  const typ = f(daten, "typ") === "rechnung" ? "rechnung" : "angebot";
  const kundeId = f(daten, "kundeId", 40);
  const k = await kunde(kundeId);
  if (!k) fehler("/admin/belege/neu", "Bitte einen Kunden wählen.");
  const auswahl = daten.getAll("kurs").map(String);
  const programm = f(daten, "programm", 4);
  const positionen: Position[] = [];
  let variante: Beleg["variante"] = "";
  if (programm === "12" || programm === "6") {
    variante = programm;
    positionen.push(positionFuerProgramm(programm));
  }
  for (const id of auswahl) {
    const kurs = kursById(id);
    if (kurs) positionen.push(positionFuerKurs(kurs));
  }
  if (positionen.length === 0) fehler(`/admin/belege/neu?kunde=${kundeId}`, "Bitte mindestens einen Kurs oder ein Programm wählen.");
  const einst = await einstellungen();
  const titel = variante ? [] : auswahl.map((id) => kursById(id)?.titel ?? "").filter(Boolean);
  const texte = standardTexte(typ, titel);
  const b = await legeBelegAn({
    typ,
    kundeId: k!.id,
    variante,
    datum: "",
    gueltigBis: typ === "angebot" ? plusTage(heuteIso(), einst.angebotGueltigTage) : "",
    leistungszeitraum: "",
    betreff: variante ? `Ihr Angebot NOW2NEXT ${variante === "6" ? "Fastlane 6 Monate" : "12 Monate"}` : texte.betreff,
    einleitung: texte.einleitung,
    schluss: texte.schluss,
    positionen,
    rabattProzent: 0,
    ustSatz: 19,
    steuerhinweis: "",
    zahlungszielTage: einst.zahlungszielTage,
    bezugId: "",
  });
  redirect(`/admin/belege/${b.id}`);
}

function leseBelegFormular(daten: FormData): Partial<Beleg> & { fehlerText?: string } {
  let positionen: Position[] = [];
  try {
    const roh = JSON.parse(String(daten.get("positionen") ?? "[]")) as Array<Record<string, unknown>>;
    positionen = roh.slice(0, 40).map((p) => ({
      kursId: String(p.kursId ?? "").slice(0, 20),
      titel: String(p.titel ?? "").slice(0, 200),
      beschreibung: String(p.beschreibung ?? "").slice(0, 1000),
      menge: Number(String(p.menge ?? "1").replace(",", ".")),
      einheit: String(p.einheit ?? "").slice(0, 30),
      einzelpreisCent: parseEuro(String(p.preis ?? "0")),
    }));
  } catch {
    return { fehlerText: "Positionen konnten nicht gelesen werden." };
  }
  if (positionen.some((p) => !Number.isFinite(p.menge) || p.menge <= 0)) return { fehlerText: "Menge muss größer 0 sein." };
  if (positionen.some((p) => Number.isNaN(p.einzelpreisCent))) return { fehlerText: "Preis bitte als Zahl, z. B. 2.400,00." };
  const ust = Number(f(daten, "ustSatz", 3));
  const rabatt = Number(f(daten, "rabattProzent", 6).replace(",", ".") || "0");
  if (!Number.isFinite(rabatt) || rabatt < 0 || rabatt > 100) return { fehlerText: "Nachlass muss zwischen 0 und 100 % liegen." };
  const ziel = Number(f(daten, "zahlungszielTage", 3) || "14");
  return {
    betreff: f(daten, "betreff", 200),
    einleitung: f(daten, "einleitung", 4000),
    schluss: f(daten, "schluss", 2000),
    gueltigBis: /^\d{4}-\d{2}-\d{2}$/.test(f(daten, "gueltigBis", 10)) ? f(daten, "gueltigBis", 10) : "",
    leistungszeitraum: f(daten, "leistungszeitraum", 200),
    rabattProzent: rabatt,
    ustSatz: [19, 7, 0].includes(ust) ? ust : 19,
    steuerhinweis: f(daten, "steuerhinweis", 300),
    zahlungszielTage: Number.isInteger(ziel) && ziel >= 0 && ziel <= 120 ? ziel : 14,
    positionen,
  };
}

export async function belegSpeichernAction(daten: FormData) {
  await requireAdmin();
  const id = f(daten, "id", 40);
  if (!(await beleg(id))) fehler("/admin", "Beleg nicht gefunden.");
  const { fehlerText, ...werte } = leseBelegFormular(daten);
  if (fehlerText) fehler(`/admin/belege/${id}`, fehlerText);
  let problem = "";
  try {
    // nurEntwurf: Statusprüfung innerhalb der Warteschlange.
    await aendereBeleg(id, () => werte, true);
  } catch (e) {
    problem = `${(e as Error).message}. Bitte als neuen Entwurf kopieren.`;
  }
  if (problem) fehler(`/admin/belege/${id}`, problem);
  redirect(`/admin/belege/${id}?ok=gespeichert`);
}

/* Prüft, ob ein Entwurf festgeschrieben werden darf. Läuft innerhalb der
   Warteschlange von schreibeFest, also auf dem tatsächlich gespeicherten Stand. */
async function pruefeFestschreiben(b: Beleg): Promise<void> {
  const k = await kunde(b.kundeId);
  if (!k || !k.firma || !k.strasse || !k.plz || !k.ort) throw new Error("Kundenanschrift unvollständig (Firma, Straße, PLZ, Ort).");
  if (b.positionen.length === 0) throw new Error("Keine Positionen.");
  if (b.positionen.some((p) => p.einzelpreisCent <= 0)) throw new Error("Jede Position braucht einen Preis größer 0.");
  if (b.typ === "angebot" && !b.gueltigBis) throw new Error("Gültig-bis-Datum fehlt.");
  if (b.typ === "rechnung") {
    if (!b.leistungszeitraum) throw new Error("Rechnung braucht Leistungsdatum bzw. -zeitraum (§ 14 UStG).");
    const e = await einstellungen();
    if (!e.iban || !e.bank) throw new Error("Bankverbindung fehlt (Einstellungen).");
    if (b.ustSatz === 0) {
      if (!b.steuerhinweis) throw new Error("Bei 0 % USt. ist ein Steuerhinweis Pflicht (z. B. Reverse Charge).");
      // Reverse Charge (§ 13b UStG) verlangt die USt-IdNr. des Leistungsempfängers.
      if (/reverse|13b|steuerschuldnerschaft/i.test(b.steuerhinweis) && !k.ustId)
        throw new Error("Reverse Charge: USt-IdNr. des Kunden fehlt (Kundendaten).");
    }
  }
}

export async function festschreibenAction(daten: FormData) {
  await requireAdmin();
  const id = f(daten, "id", 40);
  const ziel = `/admin/belege/${id}`;
  if (!(await beleg(id))) fehler("/admin", "Beleg nicht gefunden.");
  if (daten.get("geprueft") !== "ja") fehler(ziel, "Bitte bestätigen, dass Sie die Vorschau kontrolliert haben.");
  let problem = "";
  try {
    await schreibeFest(id, heuteIso(), pruefeFestschreiben, async (fest) => {
      const k = await kunde(fest.kundeId);
      if (!k) throw new Error("Kunde fehlt.");
      return belegPdfBuffer({ beleg: fest, kunde: k, einst: await einstellungen() });
    });
  } catch (e) {
    problem = (e as Error).message;
  }
  if (problem) fehler(ziel, problem);
  redirect(`${ziel}?ok=festgeschrieben`);
}

const ONEPAGER_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "assets", "onepager");

export async function sendenAction(daten: FormData) {
  await requireAdmin();
  const id = f(daten, "id", 40);
  const b = await beleg(id);
  if (!b) fehler("/admin", "Beleg nicht gefunden.");
  const ziel = `/admin/belege/${id}`;
  if (b!.status === "entwurf") fehler(ziel, "Erst prüfen und festschreiben, dann senden.");
  if (b!.status === "storniert") fehler(ziel, "Stornierte Belege werden nicht versendet.");
  if (!istSmtpKonfiguriert()) fehler(ziel, "SMTP ist nicht konfiguriert, Versand nicht möglich.");
  const an = f(daten, "an", 200);
  if (!EMAIL.test(an)) fehler(ziel, "Empfängeradresse ungültig.");
  // Versendet wird ausschließlich das beim Festschreiben abgelegte PDF.
  const pdf = await festesPdf(b!.nummer);
  if (!pdf) fehler(ziel, "Das festgeschriebene PDF fehlt in der Ablage. Versand abgebrochen.");
  const einst = await einstellungen();
  const name = `${b!.typ === "angebot" ? "Angebot" : "Rechnung"}_${b!.nummer}.pdf`;
  const anhaenge = [{ dateiname: name, inhalt: pdf! }];
  for (const kid of daten.getAll("onepager").map(String)) {
    if (!/^K(0[1-9]|1[0-2])$/.test(kid)) continue;
    try {
      const inhalt = await fs.readFile(path.join(/*turbopackIgnore: true*/ ONEPAGER_DIR, `${kid}.pdf`));
      anhaenge.push({ dateiname: `NOW2NEXT_${kid}_Kursblatt.pdf`, inhalt });
    } catch {
      fehler(ziel, `Kursblatt ${kid} fehlt auf dem Server.`);
    }
  }
  const betreff = f(daten, "betreff", 200) || name.replace(".pdf", "");
  let messageId = "";
  let problem = "";
  try {
    messageId = await sendeBelegMail({ an, betreff, text: f(daten, "text", 6000), bcc: einst.bccAdresse || undefined, anhaenge });
  } catch (e) {
    problem = `Versand fehlgeschlagen: ${(e as Error).message.slice(0, 200)}`;
  }
  if (problem) fehler(ziel, problem);
  try {
    await aendereBeleg(id, (alt) => ({
      status: alt.status === "festgeschrieben" ? "versendet" : alt.status,
      versand: [...alt.versand, { zeit: new Date().toISOString(), an, betreff, anhaenge: anhaenge.map((a) => a.dateiname), messageId }],
    }));
  } catch {
    problem = "Die Mail ist raus, aber das Versandprotokoll konnte nicht gespeichert werden. Bitte nicht erneut senden.";
  }
  if (problem) fehler(ziel, problem);
  redirect(`${ziel}?ok=versendet`);
}

/* Erlaubte Statuswechsel. bezahlt und storniert sind Endzustände. */
const UEBERGAENGE: Record<BelegStatus, BelegStatus[]> = {
  entwurf: [],
  festgeschrieben: ["angenommen", "abgelehnt", "bezahlt", "storniert"],
  versendet: ["angenommen", "abgelehnt", "bezahlt", "storniert"],
  angenommen: [],
  abgelehnt: ["angenommen"],
  bezahlt: [],
  storniert: [],
};

export async function statusAction(daten: FormData) {
  await requireAdmin();
  const id = f(daten, "id", 40);
  const status = f(daten, "status", 20) as BelegStatus;
  const b = await beleg(id);
  if (!b) fehler("/admin", "Beleg nicht gefunden.");
  const passtZumTyp: BelegStatus[] = b!.typ === "angebot" ? ["angenommen", "abgelehnt"] : ["bezahlt", "storniert"];
  if (!passtZumTyp.includes(status) || !(UEBERGAENGE[b!.status] ?? []).includes(status))
    fehler(`/admin/belege/${id}`, `Statuswechsel von „${b!.status}“ nach „${status}“ ist nicht erlaubt.`);
  await aendereBeleg(id, () => ({ status }));
  redirect(`/admin/belege/${id}?ok=status`);
}

export async function kopierenAction(daten: FormData) {
  await requireAdmin();
  const id = f(daten, "id", 40);
  const alsRechnung = f(daten, "als") === "rechnung";
  const b = await beleg(id);
  if (!b) fehler("/admin", "Beleg nicht gefunden.");
  const einst = await einstellungen();
  const typ = alsRechnung ? "rechnung" : b!.typ;
  const texte = standardTexte(typ, []);
  const neu = await legeBelegAn({
    typ,
    kundeId: b!.kundeId,
    variante: b!.variante,
    datum: "",
    gueltigBis: typ === "angebot" ? plusTage(heuteIso(), einst.angebotGueltigTage) : "",
    leistungszeitraum: "",
    betreff: alsRechnung ? `Rechnung zu Angebot ${b!.nummer}`.trim() : b!.betreff,
    einleitung: alsRechnung ? texte.einleitung : b!.einleitung,
    schluss: alsRechnung ? texte.schluss : b!.schluss,
    positionen: b!.positionen.map((p) => ({ ...p })),
    rabattProzent: b!.rabattProzent,
    ustSatz: b!.ustSatz,
    steuerhinweis: b!.steuerhinweis,
    zahlungszielTage: einst.zahlungszielTage,
    bezugId: alsRechnung ? b!.id : "",
  });
  redirect(`/admin/belege/${neu.id}`);
}

export async function einstellungenAction(daten: FormData) {
  await requireAdmin();
  const zahl = (k: string, std: number) => {
    const n = Number(f(daten, k, 4));
    return Number.isInteger(n) && n >= 0 && n <= 365 ? n : std;
  };
  const bcc = f(daten, "bccAdresse", 200);
  if (bcc && !EMAIL.test(bcc)) fehler("/admin/einstellungen", "BCC-Adresse ungültig.");
  await speichereEinstellungen({
    iban: f(daten, "iban", 40).replace(/\s+/g, " ").toUpperCase(),
    bic: f(daten, "bic", 20).toUpperCase(),
    bank: f(daten, "bank", 100),
    kontoinhaber: f(daten, "kontoinhaber", 120),
    steuernummer: f(daten, "steuernummer", 40),
    zahlungszielTage: zahl("zahlungszielTage", 14),
    angebotGueltigTage: zahl("angebotGueltigTage", 30),
    bccAdresse: bcc,
  });
  redirect("/admin/einstellungen?ok=gespeichert");
}
