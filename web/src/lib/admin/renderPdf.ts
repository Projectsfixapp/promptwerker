import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { BelegPdf, type BelegPdfDaten } from "./BelegPdf";

export async function belegPdfBuffer(daten: BelegPdfDaten): Promise<Buffer> {
  // BelegPdf liefert ein <Document>; renderToBuffer erwartet genau das.
  return renderToBuffer(createElement(BelegPdf, daten) as Parameters<typeof renderToBuffer>[0]);
}

export function standardTexte(typ: "angebot" | "rechnung", kursTitel: string[]) {
  if (typ === "angebot") {
    const thema = kursTitel.length === 1 ? `zum Kurs ${kursTitel[0]}` : "zu NOW2NEXT";
    return {
      betreff: `Ihr Angebot ${thema}`,
      einleitung:
        "vielen Dank für das Gespräch und Ihr Interesse. Gern biete ich Ihnen die folgende Inhouse-Schulung an. Die Inhalte sind auf die Arbeit in Ihrem Unternehmen ausgelegt: Jeder Kurstag endet mit Arbeitsergebnissen, die Ihr Team behält und weiterverwendet.",
      schluss:
        "Für Rückfragen und zur Abstimmung der Termine erreichen Sie mich jederzeit telefonisch oder per E-Mail. Ich freue mich auf die Zusammenarbeit.",
    };
  }
  return {
    betreff: "Rechnung",
    einleitung: "für die erbrachten Leistungen erlaube ich mir, Ihnen Folgendes in Rechnung zu stellen:",
    schluss: "Vielen Dank für die gute Zusammenarbeit.",
  };
}
