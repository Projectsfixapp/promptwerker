import { einstellungen, datenVerzeichnis } from "@/lib/admin/store";
import { anbieter } from "@/lib/legal";
import { istSmtpKonfiguriert } from "@/lib/mailer";
import Rahmen from "../Rahmen";
import { einstellungenAction } from "../actions";
import { feld, knopf, label, Karte, Kopf, Meldung } from "../ui";

export default async function EinstellungenSeite({ searchParams }: { searchParams: Promise<{ fehler?: string; ok?: string }> }) {
  const { fehler, ok } = await searchParams;
  return (
    <Rahmen>
      <Inhalt fehler={fehler} ok={ok} />
    </Rahmen>
  );
}

function F({ name, titel, wert, typ = "text" }: { name: string; titel: string; wert: string | number; typ?: string }) {
  return (
    <div>
      <label htmlFor={name} className={label}>{titel}</label>
      <input id={name} name={name} type={typ} defaultValue={String(wert)} className={feld} />
    </div>
  );
}

async function Inhalt({ fehler, ok }: { fehler?: string; ok?: string }) {
  const e = await einstellungen();
  return (
    <>
      <Kopf titel="Einstellungen" unter="Absenderdaten (Firma, Anschrift, USt-IdNr.) kommen aus lib/legal.ts der Website." />
      <Meldung fehler={fehler} ok={ok} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Karte>
          <form action={einstellungenAction} className="grid gap-4 sm:grid-cols-2">
            <F name="kontoinhaber" titel="Kontoinhaber" wert={e.kontoinhaber || anbieter.firma} />
            <F name="bank" titel="Bank" wert={e.bank} />
            <F name="iban" titel="IBAN" wert={e.iban} />
            <F name="bic" titel="BIC" wert={e.bic} />
            <F name="steuernummer" titel="Steuernummer (optional, USt-IdNr. ist gesetzt)" wert={e.steuernummer} />
            <F name="bccAdresse" titel="Kopie jedes Versands an (BCC)" wert={e.bccAdresse} typ="email" />
            <F name="zahlungszielTage" titel="Zahlungsziel (Tage)" wert={e.zahlungszielTage} typ="number" />
            <F name="angebotGueltigTage" titel="Angebot gültig (Tage)" wert={e.angebotGueltigTage} typ="number" />
            <div className="sm:col-span-2"><button className={knopf}>Speichern</button></div>
          </form>
        </Karte>
        <Karte className="text-sm text-[#46506A]">
          <p className="font-semibold text-[#0A1226]">Absender</p>
          <p>{anbieter.firma}<br />{anbieter.strasse}, {anbieter.plz} {anbieter.ort}<br />USt-IdNr. {anbieter.ustId}</p>
          <p className="mt-3 font-semibold text-[#0A1226]">Versand</p>
          <p>{istSmtpKonfiguriert() ? "SMTP konfiguriert." : "SMTP fehlt: SMTP_HOST, SMTP_USER, SMTP_PASS setzen."}</p>
          <p className="mt-3 font-semibold text-[#0A1226]">Datenablage</p>
          <p className="break-all">{datenVerzeichnis()}</p>
        </Karte>
      </div>
    </>
  );
}
