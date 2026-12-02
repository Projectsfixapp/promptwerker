import Link from "next/link";
import { alleKunden } from "@/lib/admin/store";
import Rahmen from "../Rahmen";
import { Karte, Kopf, knopfLime } from "../ui";

export default async function KundenSeite() {
  return (
    <Rahmen>
      <Liste />
    </Rahmen>
  );
}

async function Liste() {
  const kunden = await alleKunden();
  return (
    <>
      <Kopf titel="Kunden" rechts={<Link href="/admin/kunden/neu" className={knopfLime}>Kunde anlegen</Link>} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {kunden.length === 0 ? <p className="text-sm text-[#46506A]">Noch keine Kunden.</p> : null}
        {kunden.map((k) => (
          <Link key={k.id} href={`/admin/kunden/${k.id}`}>
            <Karte className="h-full hover:border-[#0A1226]">
              <p className="font-semibold">{k.firma}</p>
              <p className="text-sm text-[#46506A]">{k.ansprechpartner}</p>
              <p className="text-sm text-[#46506A]">{k.plz} {k.ort}</p>
              <p className="mt-1 text-sm text-[#3F6212]">{k.email}</p>
            </Karte>
          </Link>
        ))}
      </div>
    </>
  );
}
