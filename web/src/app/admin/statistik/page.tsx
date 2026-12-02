import Link from "next/link";
import { auswerten, SEITEN, type Seite, type Zaehlung } from "@/lib/admin/statistik";
import Rahmen from "../Rahmen";
import { Karte, Kopf } from "../ui";

type Such = { seite?: string; tage?: string };

export default async function StatistikSeite({ searchParams }: { searchParams: Promise<Such> }) {
  const s = await searchParams;
  return (
    <Rahmen>
      <Inhalt such={s} />
    </Rahmen>
  );
}

const ZEITRAEUME = [
  ["1", "Heute"],
  ["7", "7 Tage"],
  ["30", "30 Tage"],
  ["90", "90 Tage"],
] as const;

const zahl = (n: number) => n.toLocaleString("de-DE");

function Tabelle({ titel, zeilen, leer, spalte = "Besucher" }: { titel: string; zeilen: Zaehlung[]; leer: string; spalte?: string }) {
  const max = Math.max(1, ...zeilen.map((z) => z.besucher));
  return (
    <Karte>
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#46506A]">{titel}</h2>
      {zeilen.length === 0 ? (
        <p className="text-sm text-[#7A86A4]">{leer}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-[#7A86A4]">
              <th className="pb-1 font-semibold">Name</th>
              <th className="pb-1 text-right font-semibold">{spalte}</th>
              <th className="pb-1 text-right font-semibold">Aufrufe</th>
            </tr>
          </thead>
          <tbody>
            {zeilen.map((z) => (
              <tr key={z.name} className="border-t border-[#EEF2F8]">
                <td className="relative py-1.5 pr-2">
                  <span className="absolute inset-y-1 left-0 rounded bg-[#ECFFCC]" style={{ width: `${(z.besucher / max) * 100}%` }} aria-hidden />
                  <span className="relative break-all">{z.name}</span>
                </td>
                <td className="py-1.5 text-right font-semibold tabular-nums">{zahl(z.besucher)}</td>
                <td className="py-1.5 text-right tabular-nums text-[#46506A]">{zahl(z.aufrufe)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Karte>
  );
}

async function Inhalt({ such }: { such: Such }) {
  const seite: Seite = (SEITEN as readonly string[]).includes(such.seite ?? "") ? (such.seite as Seite) : "promptwerker.de";
  const tage = ["1", "7", "30", "90"].includes(such.tage ?? "") ? Number(such.tage) : 30;
  const a = await auswerten(seite, tage);
  const maxTag = Math.max(1, ...a.tage.map((t) => t.besucher));
  const link = (s: Seite, t: number) => `/admin/statistik?seite=${s}&tage=${t}`;
  const knopf = (aktiv: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-semibold ${aktiv ? "bg-[#0A1226] text-white" : "border border-[#CDD5E3] bg-white text-[#0A1226] hover:border-[#0A1226]"}`;

  return (
    <>
      <Kopf
        titel="Statistik"
        unter="Aus den Zugriffsprotokollen des Webservers, ohne Cookies und ohne Skript im Browser. Besucher = eindeutige Besucher pro Tag (über mehrere Tage aufaddiert), Bots herausgefiltert."
      />
      {!a.quelleAktiv ? (
        <p role="alert" className="mb-4 rounded-xl border border-[#F5B5AE] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          Noch keine Zugriffsprotokolle vorhanden: Caddy auf Server 1 schreibt sie erst, wenn dort der log-Block aktiv ist (siehe docs/ADMIN.md, Abschnitt Statistik). Bis dahin werden keine Besuche erfasst.
        </p>
      ) : null}
      <div className="mb-4 flex flex-wrap gap-2">
        {SEITEN.map((s) => (
          <Link key={s} href={link(s, tage)} className={knopf(s === seite)}>{s}</Link>
        ))}
        <span className="mx-2 border-l border-[#CDD5E3]" />
        {ZEITRAEUME.map(([t, name]) => (
          <Link key={t} href={link(seite, Number(t))} className={knopf(Number(t) === tage)}>{name}</Link>
        ))}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Karte><p className="text-xs font-semibold uppercase text-[#46506A]">Besucher</p><p className="mt-1 text-3xl font-bold tabular-nums">{zahl(a.besucher)}</p></Karte>
        <Karte><p className="text-xs font-semibold uppercase text-[#46506A]">Seitenaufrufe</p><p className="mt-1 text-3xl font-bold tabular-nums">{zahl(a.aufrufe)}</p></Karte>
        <Karte><p className="text-xs font-semibold uppercase text-[#46506A]">Seiten pro Besucher</p><p className="mt-1 text-3xl font-bold tabular-nums">{a.besucher ? (a.aufrufe / a.besucher).toLocaleString("de-DE", { maximumFractionDigits: 1 }) : "–"}</p></Karte>
      </div>

      {tage > 1 ? (
        <Karte className="mb-4">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#46506A]">Besucher pro Tag</h2>
          <div className="flex h-32 items-end gap-[2px]" role="img" aria-label="Balkendiagramm Besucher pro Tag">
            {a.tage.map((t) => (
              <div key={t.tag} className="flex-1 rounded-t bg-[#0A1226] hover:bg-[#B8FF35]" style={{ height: `${Math.max(2, (t.besucher / maxTag) * 100)}%` }} title={`${t.tag.split("-").reverse().join(".")}: ${t.besucher} Besucher, ${t.aufrufe} Aufrufe`} />
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs text-[#7A86A4]">
            <span>{a.von.split("-").reverse().join(".")}</span>
            <span>{a.bis.split("-").reverse().join(".")}</span>
          </div>
        </Karte>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Tabelle titel="Woher kommen sie (Quelle)" zeilen={a.quellen} leer="Noch keine Besuche erfasst." spalte="Besuche" />
        <Tabelle titel="Verweisende Websites" zeilen={a.verweise} leer="Noch keine verweisenden Websites." spalte="Besuche" />
        <Tabelle titel="Meistbesuchte Seiten" zeilen={a.seiten} leer="Noch keine Aufrufe." />
        <Tabelle titel="Einstiegsseiten" zeilen={a.einstiege} leer="Noch keine Aufrufe." spalte="Besuche" />
        <Tabelle titel="Kampagnen (UTM)" zeilen={a.kampagnen} leer="Keine Aufrufe mit utm_campaign. Links in Anzeigen/Posts mit ?utm_source=…&utm_campaign=… versehen." />
        <Tabelle titel="Geräte" zeilen={a.geraete} leer="Noch keine Aufrufe." />
      </div>

      <Karte className="mt-4">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-[#46506A]">Google-Suchbegriffe und Rankings</h2>
        <p className="text-sm text-[#46506A]">
          Welche Suchbegriffe zu Klicks führen, weiß nur Google. Das steht in der{" "}
          <a className="font-semibold underline" href={`https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3A${seite}`} target="_blank" rel="noreferrer">Google Search Console für {seite}</a>.
        </p>
      </Karte>
    </>
  );
}
