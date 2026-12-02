import type { Kunde } from "@/lib/admin/store";
import { kundeSpeichernAction } from "../actions";
import { feld, knopf, label, Karte } from "../ui";

function F({ k, name, titel, typ = "text", pflicht = false, wert, auto }: { k?: Kunde; name: keyof Kunde; titel: string; typ?: string; pflicht?: boolean; wert?: string; auto?: string }) {
  return (
    <div>
      <label htmlFor={name} className={label}>{titel}{pflicht ? " *" : ""}</label>
      <input id={name} name={name} type={typ} required={pflicht} defaultValue={wert ?? (k ? String(k[name] ?? "") : "")} autoComplete={auto ?? "off"} className={feld} />
    </div>
  );
}

export default function KundeFormular({ k }: { k?: Kunde }) {
  return (
    <Karte>
      <form action={kundeSpeichernAction} className="grid gap-4 sm:grid-cols-2">
        {k ? <input type="hidden" name="id" value={k.id} /> : null}
        <div className="sm:col-span-2"><F k={k} name="firma" titel="Firma" pflicht /></div>
        <div>
          <label htmlFor="anrede" className={label}>Anrede</label>
          <select id="anrede" name="anrede" defaultValue={k?.anrede ?? ""} className={feld}>
            <option value="">neutral (Damen und Herren)</option>
            <option value="Frau">Frau</option>
            <option value="Herr">Herr</option>
          </select>
        </div>
        <F k={k} name="ansprechpartner" titel="Ansprechpartner (Vor- und Nachname)" />
        <div className="sm:col-span-2"><F k={k} name="strasse" titel="Straße und Hausnummer" /></div>
        <F k={k} name="plz" titel="PLZ" />
        <F k={k} name="ort" titel="Ort" />
        <F k={k} name="land" titel="Land" wert={k?.land || "Deutschland"} />
        <F k={k} name="ustId" titel="USt-IdNr. des Kunden (optional)" />
        <F k={k} name="email" titel="E-Mail (Versand)" typ="email" />
        <F k={k} name="telefon" titel="Telefon" typ="tel" />
        <div className="sm:col-span-2">
          <label htmlFor="notiz" className={label}>Notiz (intern)</label>
          <textarea id="notiz" name="notiz" rows={3} defaultValue={k?.notiz ?? ""} className={feld} />
        </div>
        <div className="sm:col-span-2"><button type="submit" className={knopf}>Speichern</button></div>
      </form>
    </Karte>
  );
}
