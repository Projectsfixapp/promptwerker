import type { Beleg } from "./store";

export function summen(b: Pick<Beleg, "positionen" | "rabattProzent" | "ustSatz">) {
  const zwischen = b.positionen.reduce((s, p) => s + Math.round(p.menge * p.einzelpreisCent), 0);
  const rabatt = Math.round((zwischen * (b.rabattProzent || 0)) / 100);
  const netto = zwischen - rabatt;
  const ust = Math.round((netto * b.ustSatz) / 100);
  return { zwischen, rabatt, netto, ust, brutto: netto + ust };
}

const fmt = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
export function euro(cent: number): string {
  return fmt.format(cent / 100);
}

/* "1.234,50" / "1234.5" / "1234" -> Cent. Ungültig -> NaN. */
export function parseEuro(text: string): number {
  const t = text.trim().replace(/\s|€/g, "");
  if (!t) return 0;
  const norm = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t;
  if (!/^-?\d+(\.\d{1,2})?$/.test(norm)) return NaN;
  return Math.round(Number(norm) * 100);
}

export function datumDe(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso;
  const [j, m, t] = iso.slice(0, 10).split("-");
  return `${t}.${m}.${j}`;
}

export function heuteIso(): string {
  const d = new Date();
  const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);
  return berlin; // YYYY-MM-DD
}

export function plusTage(iso: string, tage: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + tage);
  return d.toISOString().slice(0, 10);
}
