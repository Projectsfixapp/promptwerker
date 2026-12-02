import Link from "next/link";
import { alleKunden } from "@/lib/admin/store";
import { KURSE } from "@/lib/admin/katalog";
import Rahmen from "../../Rahmen";
import { belegNeuAction } from "../../actions";
import { feld, knopfLime, label, Karte, Kopf, Meldung } from "../../ui";

export default async function BelegNeu({ searchParams }: { searchParams: Promise<{ kunde?: string; fehler?: string; typ?: string }> }) {
  const sp = await searchParams;
  return (
    <Rahmen>
      <Inhalt {...sp} />
    </Rahmen>
  );
}

async function Inhalt({ kunde, fehler, typ }: { kunde?: string; fehler?: string; typ?: string }) {
  const kunden = await alleKunden();
  return (
    <>
      <Kopf titel="Neues Angebot oder Rechnung" unter="Kunde und Kurs wählen. Texte, Kursbeschreibung und Positionen werden passend vorbelegt; Preise tragen Sie im nächsten Schritt ein." />
      <Meldung fehler={fehler} />
      {kunden.length === 0 ? (
        <Karte><p className="text-sm">Noch kein Kunde vorhanden. <Link href="/admin/kunden/neu" className="font-semibold underline">Kunde anlegen</Link></p></Karte>
      ) : (
        <form action={belegNeuAction} className="space-y-6">
          <Karte className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kundeId" className={label}>Kunde</label>
              <select id="kundeId" name="kundeId" defaultValue={kunde ?? ""} required className={feld}>
                <option value="" disabled>bitte wählen</option>
                {kunden.map((k) => <option key={k.id} value={k.id}>{k.firma}{k.ort ? `, ${k.ort}` : ""}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="typ" className={label}>Art</label>
              <select id="typ" name="typ" defaultValue={typ === "rechnung" ? "rechnung" : "angebot"} className={feld}>
                <option value="angebot">Angebot</option>
                <option value="rechnung">Rechnung</option>
              </select>
            </div>
          </Karte>
          <Karte>
            <p className={label}>Gesamtprogramm (optional)</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="radio" name="programm" value="" defaultChecked /> kein Gesamtprogramm</label>
              <label className="flex items-center gap-2"><input type="radio" name="programm" value="12" /> NOW2NEXT 12 Monate (alle 12 Kurse)</label>
              <label className="flex items-center gap-2"><input type="radio" name="programm" value="6" /> NOW2NEXT Fastlane 6 Monate (alle 12 Kurse)</label>
            </div>
          </Karte>
          <Karte>
            <p className={label}>Einzelkurse</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {KURSE.map((k) => (
                <label key={k.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#EEF2F8] p-3 hover:border-[#B8FF35]">
                  <input type="checkbox" name="kurs" value={k.id} className="mt-1" />
                  <span>
                    <span className="font-[family-name:var(--font-disket)] text-sm font-bold">{k.id}</span>{" "}
                    <span className="text-sm font-semibold">{k.titel}</span>
                    <span className="block text-xs text-[#46506A]">{k.leitfrage}</span>
                  </span>
                </label>
              ))}
            </div>
          </Karte>
          <button type="submit" className={knopfLime}>Entwurf anlegen</button>
        </form>
      )}
    </>
  );
}
