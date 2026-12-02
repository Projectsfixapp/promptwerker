import Link from "next/link";
import { alleBelege, alleKunden, einstellungen } from "@/lib/admin/store";
import { summen, euro, datumDe } from "@/lib/admin/betraege";
import { istSmtpKonfiguriert } from "@/lib/mailer";
import Rahmen from "./Rahmen";
import { Karte, Kopf, knopfLime, knopfLeise, Status } from "./ui";

export default async function AdminStart() {
  return (
    <Rahmen>
      <Inhalt />
    </Rahmen>
  );
}

async function Inhalt() {
  const [belege, kunden, einst] = await Promise.all([alleBelege(), alleKunden(), einstellungen()]);
  const name = new Map(kunden.map((k) => [k.id, k.firma]));
  const hinweise: string[] = [];
  if (!istSmtpKonfiguriert()) hinweise.push("SMTP ist nicht konfiguriert: Versand nicht möglich.");
  if (!einst.iban) hinweise.push("Bankverbindung fehlt: Rechnungen lassen sich nicht festschreiben (Einstellungen).");
  return (
    <>
      <Kopf
        titel="Angebote und Rechnungen"
        unter={`${kunden.length} Kunden · ${belege.length} Belege`}
        rechts={
          <div className="flex gap-2">
            <Link href="/admin/kunden/neu" className={knopfLeise}>Kunde anlegen</Link>
            <Link href="/admin/belege/neu" className={knopfLime}>Neues Angebot</Link>
          </div>
        }
      />
      {hinweise.map((h) => (
        <p key={h} className="mb-3 rounded-xl border border-[#F2D27A] bg-[#FFF8E1] px-4 py-2 text-sm text-[#7A5A00]">{h}</p>
      ))}
      <Karte className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-[#CDD5E3] text-xs uppercase tracking-wider text-[#46506A]">
            <tr>
              <th className="px-4 py-3">Nummer</th><th className="px-4 py-3">Typ</th><th className="px-4 py-3">Kunde</th>
              <th className="px-4 py-3">Datum</th><th className="px-4 py-3 text-right">Netto</th><th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {belege.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#46506A]">Noch keine Belege. Erst einen Kunden anlegen, dann ein Angebot.</td></tr>
            ) : belege.map((b) => (
              <tr key={b.id} className="border-b border-[#EEF2F8] hover:bg-[#F8FAFD]">
                <td className="px-4 py-3 font-semibold"><Link href={`/admin/belege/${b.id}`} className="underline-offset-2 hover:underline">{b.nummer || "Entwurf"}</Link></td>
                <td className="px-4 py-3">{b.typ === "angebot" ? "Angebot" : "Rechnung"}</td>
                <td className="px-4 py-3">{name.get(b.kundeId) ?? "?"}</td>
                <td className="px-4 py-3">{b.datum ? datumDe(b.datum) : datumDe(b.angelegt.slice(0, 10))}</td>
                <td className="px-4 py-3 text-right tabular-nums">{euro(summen(b).netto)}</td>
                <td className="px-4 py-3"><Status wert={b.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Karte>
    </>
  );
}
