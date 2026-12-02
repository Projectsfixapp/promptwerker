import Link from "next/link";
import { notFound } from "next/navigation";
import { alleBelege, kunde } from "@/lib/admin/store";
import { euro, summen } from "@/lib/admin/betraege";
import Rahmen from "../../Rahmen";
import { Karte, Kopf, knopfLime, Meldung, Status } from "../../ui";
import KundeFormular from "../KundeFormular";

export default async function KundeSeite({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ fehler?: string; ok?: string }> }) {
  const { id } = await params;
  const { fehler, ok } = await searchParams;
  return (
    <Rahmen>
      <Inhalt id={id} fehler={fehler} ok={ok} />
    </Rahmen>
  );
}

async function Inhalt({ id, fehler, ok }: { id: string; fehler?: string; ok?: string }) {
  const k = await kunde(id);
  if (!k) notFound();
  const belege = (await alleBelege()).filter((b) => b.kundeId === id);
  return (
    <>
      <Kopf titel={k.firma} unter={k.email} rechts={<Link href={`/admin/belege/neu?kunde=${k.id}`} className={knopfLime}>Angebot für diesen Kunden</Link>} />
      <Meldung fehler={fehler} ok={ok} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <KundeFormular k={k} />
        <Karte>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#46506A]">Belege</h2>
          {belege.length === 0 ? <p className="text-sm text-[#46506A]">Keine.</p> : (
            <ul className="space-y-2 text-sm">
              {belege.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-2">
                  <Link href={`/admin/belege/${b.id}`} className="font-semibold hover:underline">{b.typ === "angebot" ? "Angebot" : "Rechnung"} {b.nummer || "(Entwurf)"}</Link>
                  <span className="tabular-nums">{euro(summen(b).netto)}</span>
                  <Status wert={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Karte>
      </div>
    </>
  );
}
