/* Erzeugt die leeren Vorlagen (Angebot + Rechnung) als PDF mit roten
   Platzhaltern. Aufruf in web/:  npx tsx scripts/vorlagen-pdf.tsx <zielordner> */
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { belegPdfBuffer, standardTexte } from "../src/lib/admin/renderPdf";
import { STANDARD_EINSTELLUNGEN, type Beleg } from "../src/lib/admin/store";
import { KURSE, positionFuerKurs } from "../src/lib/admin/katalog";

const ziel = process.argv[2] || "vorlagen";
mkdirSync(ziel, { recursive: true });

const kunde = { firma: "[Firma]", ansprechpartner: "[Vorname Nachname]", anrede: "", strasse: "[Straße Nr.]", plz: "[PLZ]", ort: "[Ort]", land: "Deutschland", ustId: "" };
const basis = (typ: "angebot" | "rechnung"): Beleg => {
  const t = standardTexte(typ, [KURSE[0].titel]);
  return {
    id: "vorlage", typ, nummer: "", kundeId: "", variante: "", datum: "", gueltigBis: "", leistungszeitraum: "",
    betreff: typ === "angebot" ? t.betreff : "Rechnung [Kurs / Leistung]", einleitung: t.einleitung, schluss: t.schluss,
    positionen: [positionFuerKurs(KURSE[0])], rabattProzent: 0, ustSatz: 19, steuerhinweis: "",
    zahlungszielTage: 14, status: "entwurf", bezugId: "", versand: [], angelegt: "", geaendert: "",
  };
};

async function main() {
  for (const typ of ["angebot", "rechnung"] as const) {
    const buf = await belegPdfBuffer({ beleg: basis(typ), kunde, einst: STANDARD_EINSTELLUNGEN, vorlage: true });
    const datei = path.join(ziel, `promptwerker_${typ === "angebot" ? "Angebotsvorlage" : "Rechnungsvorlage"}.pdf`);
    writeFileSync(datei, buf);
    console.log(datei, buf.length);
  }
}
main();
