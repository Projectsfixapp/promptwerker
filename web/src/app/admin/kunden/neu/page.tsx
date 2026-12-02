import Rahmen from "../../Rahmen";
import { Kopf, Meldung } from "../../ui";
import KundeFormular from "../KundeFormular";

export default async function KundeNeu({ searchParams }: { searchParams: Promise<{ fehler?: string }> }) {
  const { fehler } = await searchParams;
  return (
    <Rahmen>
      <Kopf titel="Kunde anlegen" unter="Pflicht für Angebot und Rechnung: Firma, Straße, PLZ, Ort. Für den Versand: E-Mail." />
      <Meldung fehler={fehler} />
      <KundeFormular />
    </Rahmen>
  );
}
