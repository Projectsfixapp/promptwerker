import Link from "next/link";
import type { ReactNode } from "react";

/* Gemeinsame Bausteine der Admin-Oberfläche (hell, Lime-Akzent). */

export const feld =
  "w-full rounded-lg border border-[#CDD5E3] bg-white px-3 py-2 text-sm text-[#0A1226] placeholder:text-[#7A86A4]";
export const label = "mb-1 block text-xs font-semibold uppercase tracking-wider text-[#46506A]";
export const knopf =
  "inline-flex items-center justify-center rounded-full bg-[#0A1226] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1c2745] disabled:opacity-50";
export const knopfLime =
  "inline-flex items-center justify-center rounded-full bg-[#B8FF35] px-5 py-2 text-sm font-bold text-[#0A1226] hover:brightness-95";
export const knopfLeise =
  "inline-flex items-center justify-center rounded-full border border-[#CDD5E3] bg-white px-4 py-2 text-sm font-semibold text-[#0A1226] hover:border-[#0A1226]";

export function Kopf({ titel, unter, rechts }: { titel: string; unter?: string; rechts?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-[family-name:var(--font-disket)] text-2xl font-bold text-[#0A1226] sm:text-3xl">{titel}</h1>
        {unter ? <p className="mt-1 text-sm text-[#46506A]">{unter}</p> : null}
      </div>
      {rechts}
    </div>
  );
}

export function Karte({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-[#CDD5E3] bg-white p-5 ${className}`}>{children}</div>;
}

export function Meldung({ fehler, ok }: { fehler?: string; ok?: string }) {
  const texte: Record<string, string> = {
    gespeichert: "Gespeichert.",
    festgeschrieben: "Festgeschrieben, Nummer vergeben. Jetzt kann versendet werden.",
    versendet: "Versendet.",
    status: "Status geändert.",
  };
  if (fehler)
    return <p role="alert" className="mb-4 rounded-xl border border-[#F5B5AE] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">{fehler}</p>;
  if (ok && texte[ok])
    return <p role="status" className="mb-4 rounded-xl border border-[#B8FF35] bg-[#F4FFE0] px-4 py-3 text-sm text-[#3F6212]">{texte[ok]}</p>;
  return null;
}

const statusFarbe: Record<string, string> = {
  entwurf: "bg-[#EEF2F8] text-[#46506A]",
  festgeschrieben: "bg-[#FFF6D6] text-[#7A5A00]",
  versendet: "bg-[#E4EEFF] text-[#1F3F8A]",
  angenommen: "bg-[#ECFFCC] text-[#3F6212]",
  bezahlt: "bg-[#ECFFCC] text-[#3F6212]",
  abgelehnt: "bg-[#FEF3F2] text-[#B42318]",
  storniert: "bg-[#FEF3F2] text-[#B42318]",
};
export function Status({ wert }: { wert: string }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusFarbe[wert] ?? ""}`}>{wert}</span>;
}

export function Nav() {
  const links = [
    ["/admin", "Übersicht"],
    ["/admin/kunden", "Kunden"],
    ["/admin/belege/neu", "Neues Angebot"],
    ["/admin/statistik", "Statistik"],
    ["/admin/einstellungen", "Einstellungen"],
  ];
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm">
      {links.map(([href, t]) => (
        <Link key={href} href={href} className="rounded-full px-3 py-1.5 font-semibold text-[#F3F6FC] hover:bg-white/10">
          {t}
        </Link>
      ))}
    </nav>
  );
}
