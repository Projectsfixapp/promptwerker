"use client";

import { useMemo, useState } from "react";
import { euro as euroFmt, parseEuro } from "@/lib/admin/betraege";

type Zeile = { kursId: string; titel: string; beschreibung: string; menge: string; einheit: string; preis: string };

const feld = "w-full rounded-lg border border-[#CDD5E3] bg-white px-2 py-1.5 text-sm";

// Gleiche Umrechnung wie auf dem Server (betraege.ts), damit Anzeige und Speicherung übereinstimmen.
const cent = parseEuro;
const euro = (c: number) => (Number.isNaN(c) ? "?" : euroFmt(c));

export default function Positionen({ start, gesperrt }: { start: Zeile[]; gesperrt: boolean }) {
  const [zeilen, setZeilen] = useState<Zeile[]>(start);
  const setze = (i: number, k: keyof Zeile, w: string) => setZeilen((z) => z.map((r, j) => (j === i ? { ...r, [k]: w } : r)));
  const netto = useMemo(() => zeilen.reduce((s, z) => s + cent(z.preis) * Number(z.menge.replace(",", ".")), 0), [zeilen]);

  return (
    <div>
      <input type="hidden" name="positionen" value={JSON.stringify(zeilen)} />
      <div className="space-y-3">
        {zeilen.map((z, i) => (
          <div key={i} className="rounded-xl border border-[#EEF2F8] p-3">
            <div className="grid gap-2 sm:grid-cols-[1fr_80px_100px_130px]">
              <input aria-label="Leistung" value={z.titel} onChange={(e) => setze(i, "titel", e.target.value)} disabled={gesperrt} className={`${feld} font-semibold`} />
              <input aria-label="Menge" value={z.menge} onChange={(e) => setze(i, "menge", e.target.value)} disabled={gesperrt} className={feld} inputMode="decimal" />
              <input aria-label="Einheit" value={z.einheit} onChange={(e) => setze(i, "einheit", e.target.value)} disabled={gesperrt} className={feld} />
              <input aria-label="Einzelpreis netto in Euro" placeholder="Preis netto €" value={z.preis} onChange={(e) => setze(i, "preis", e.target.value)} disabled={gesperrt} className={`${feld} text-right ${cent(z.preis) > 0 ? "" : "border-[#F5B5AE] bg-[#FEF3F2]"}`} inputMode="decimal" />
            </div>
            <textarea aria-label="Beschreibung" rows={2} value={z.beschreibung} onChange={(e) => setze(i, "beschreibung", e.target.value)} disabled={gesperrt} className={`${feld} mt-2 text-xs text-[#46506A]`} />
            {!gesperrt ? (
              <button type="button" onClick={() => setZeilen((zz) => zz.filter((_, j) => j !== i))} className="mt-1 text-xs font-semibold text-[#B42318] hover:underline">Position entfernen</button>
            ) : null}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {!gesperrt ? (
          <button type="button" onClick={() => setZeilen((z) => [...z, { kursId: "", titel: "Weitere Leistung", beschreibung: "", menge: "1", einheit: "pauschal", preis: "" }])} className="rounded-full border border-[#CDD5E3] px-3 py-1.5 text-sm font-semibold hover:border-[#0A1226]">
            + Freie Position
          </button>
        ) : <span />}
        <p className="text-sm">Positionen netto: <strong className="tabular-nums">{euro(netto)}</strong></p>
      </div>
    </div>
  );
}
