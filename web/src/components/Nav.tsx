"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "motion/react";
import { topics } from "@/lib/topics";
import { TABS, TabSymbol, aktiverTab, ueberlagerungAbfangen, type TabSchluessel } from "./navTabs";
import { bottomCards } from "@/lib/bottomCards";

/* Hauptmenü.
   Vorher öffnete das Leistungen-Untermenü ausschließlich per onMouseEnter —
   per Tastatur war es damit nicht erreichbar (WCAG 2.1.1) und auf
   Touch-Geräten unzuverlässig. Jetzt: echter Button mit aria-expanded, der
   auf Klick reagiert, Escape schließt, Klick nach außen schließt. Hover
   öffnet weiterhin — nur nicht mehr als einziger Weg. */

type MenuEintrag = { href: string; label: string };

function tabKlasse(an: boolean) {
  return `relative flex flex-col items-center gap-0.5 rounded-full px-4 pb-1.5 pt-2 text-[11px] font-semibold transition-colors ${
    an ? "text-accent" : "text-ink hover:text-accent"
  }`;
}

/* Lichtkegel von der Oberkante: helle Lime-Leiste plus nach unten
   auslaufender Kegel. layoutId lässt ihn zwischen den Tabs gleiten. */
function Lichtkegel() {
  return (
    <motion.span
      layoutId="kopf-lichtkegel"
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-full"
    >
      <span className="absolute left-1/2 top-0 h-[3px] w-7 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_12px_3px_rgba(184,255,53,0.7)]" />
      <span
        className="absolute inset-x-1 top-0 h-full"
        style={{
          clipPath: "polygon(32% 0, 68% 0, 100% 100%, 0 100%)",
          background: "linear-gradient(to bottom, rgba(184,255,53,0.42), rgba(184,255,53,0.06) 75%, transparent)",
        }}
      />
    </motion.span>
  );
}

export default function Nav() {
  const menuId = useId();
  const [leistungenOpen, setLeistungenOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const [ueber, setUeber] = useState<TabSchluessel | null>(null);
  const lichtAuf = ueber ?? aktiverTab(pathname);
  // Das Untermenü liegt außerhalb des Tab-Streifens (der schneidet den
  // Lichtkegel per overflow-hidden ab) – daher kurz verzögert schließen,
  // damit die Maus die Lücke zum Menü überqueren kann.
  const schliessTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function oeffneLeistungen() {
    if (schliessTimer.current) clearTimeout(schliessTimer.current);
    setLeistungenOpen(true);
  }
  function schliesseSpaeter() {
    if (schliessTimer.current) clearTimeout(schliessTimer.current);
    schliessTimer.current = setTimeout(() => setLeistungenOpen(false), 180);
  }

  const leistungen: MenuEintrag[] = topics
    .filter((topic) => topic.enabled)
    .map((topic) => ({ href: `/leistungen/${topic.id}`, label: topic.title }));

  const weitereThemen: MenuEintrag[] = bottomCards
    .filter((card) => card.enabled && card.hasPage)
    .map((card) => ({ href: `/leistungen/${card.id}`, label: card.title }));

  // Menüs schließen, wenn darin ein Link geklickt wurde — sonst bleibt das
  // Mobilmenü nach dem Klick offen über der neuen Seite stehen. Bewusst als
  // Klick-Handler am Container statt als Effekt auf `pathname`: setState im
  // Effektkörper löst Kaskadenrenders aus (react-hooks/set-state-in-effect).
  function schliesseBeiLinkKlick(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a")) {
      setLeistungenOpen(false);
      setMobileOpen(false);
    }
  }

  useEffect(() => {
    if (!leistungenOpen && !mobileOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setLeistungenOpen(false);
      setMobileOpen(false);
    }
    function onPointerDown(event: PointerEvent) {
      if (navRef.current?.contains(event.target as Node)) return;
      setLeistungenOpen(false);
      setMobileOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [leistungenOpen, mobileOpen]);

  const istAktiv = (href: string) => pathname === href;
  const eintragKlasse =
    "block rounded-xl px-4 py-3 text-sm text-body transition-colors hover:bg-white/10 hover:text-ink aria-[current=page]:text-accent";

  return (
    <nav
      ref={navRef}
      aria-label="Hauptmenü"
      className="fixed right-4 top-6 z-50 sm:right-8 sm:top-8"
    >
      {/* Desktop: Glas-Tabs, ein Lime-Lichtkegel fällt von oben auf den
          aktiven bzw. überfahrenen Eintrag (motion layoutId gleitet mit). */}
      <MotionConfig reducedMotion="user">
        <div
          onClick={schliesseBeiLinkKlick}
          onMouseLeave={() => setUeber(null)}
          className="glass-panel hidden items-center gap-0.5 rounded-full px-2 py-1.5 sm:flex"
          style={{ background: "rgba(10, 18, 38, 0.72)" }}
        >
          <div className="relative flex items-center gap-0.5 overflow-hidden rounded-full">
            <Link
              href="/"
              aria-current={istAktiv("/") ? "page" : undefined}
              onMouseEnter={() => setUeber("start")}
              onFocus={() => setUeber("start")}
              className={tabKlasse(lichtAuf === "start")}
            >
              {lichtAuf === "start" && <Lichtkegel />}
              <TabSymbol schluessel="start" />
              Start
            </Link>

            <div
              className="relative"
              onMouseEnter={() => {
                setUeber("leistungen");
                oeffneLeistungen();
              }}
              onMouseLeave={schliesseSpaeter}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                  setLeistungenOpen(false);
                }
              }}
            >
              <button
                type="button"
                aria-expanded={leistungenOpen}
                aria-controls={menuId}
                onFocus={() => setUeber("leistungen")}
                onClick={() => setLeistungenOpen((offen) => !offen)}
                className={tabKlasse(lichtAuf === "leistungen")}
              >
                {lichtAuf === "leistungen" && <Lichtkegel />}
                <TabSymbol schluessel="leistungen" />
                <span className="flex items-center gap-1">
                  Leistungen
                  <span aria-hidden="true" className="text-[8px] leading-none">
                    {leistungenOpen ? "▲" : "▼"}
                  </span>
                </span>
              </button>
            </div>

            {(["ueber-uns", "speaker"] as const).map((schluessel) => (
              <Link
                key={schluessel}
                href={TABS[schluessel].href}
                aria-current={istAktiv(TABS[schluessel].href) ? "page" : undefined}
                onMouseEnter={() => setUeber(schluessel)}
                onFocus={() => setUeber(schluessel)}
                className={tabKlasse(lichtAuf === schluessel)}
              >
                {lichtAuf === schluessel && <Lichtkegel />}
                <TabSymbol schluessel={schluessel} />
                {TABS[schluessel].label}
              </Link>
            ))}
          </div>

          <Link
            href="/?kontakt=1"
            onClick={(event) => ueberlagerungAbfangen(event, "kontakt")}
            className="ml-1 flex items-center gap-2 rounded-full bg-accent py-2 pl-2 pr-4 text-sm font-semibold text-accent-ink shadow-[0_0_24px_rgba(184,255,53,0.45)] transition-transform hover:scale-[1.03]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#11160a] text-accent">
              <TabSymbol schluessel="kontakt" groesse={15} />
            </span>
            Kontakt
          </Link>

          {leistungenOpen && (
            <div
              id={menuId}
              onMouseEnter={oeffneLeistungen}
              onMouseLeave={schliesseSpaeter}
              className="glass-panel absolute right-0 top-full mt-2 w-72 rounded-2xl p-2"
              style={{ background: "rgba(10, 18, 38, 0.94)" }}
            >
              <ul className="flex flex-col">
                {leistungen.map((eintrag) => (
                  <li key={eintrag.href}>
                    <Link
                      href={eintrag.href}
                      aria-current={istAktiv(eintrag.href) ? "page" : undefined}
                      className={eintragKlasse}
                    >
                      {eintrag.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="my-1 border-t border-white/10" />
              <p className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                Weitere Themen
              </p>
              <ul className="flex flex-col">
                {weitereThemen.map((eintrag) => (
                  <li key={eintrag.href}>
                    <Link
                      href={eintrag.href}
                      aria-current={istAktiv(eintrag.href) ? "page" : undefined}
                      className={eintragKlasse}
                    >
                      {eintrag.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </MotionConfig>

      {/* Mobil */}
      <div className="sm:hidden" onClick={schliesseBeiLinkKlick}>
        <button
          type="button"
          onClick={() => setMobileOpen((offen) => !offen)}
          aria-expanded={mobileOpen}
          aria-controls={`${menuId}-mobil`}
          aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
          className="glass-panel flex h-11 w-11 items-center justify-center rounded-full text-ink"
          style={{ background: "rgba(10, 18, 38, 0.72)" }}
        >
          <span aria-hidden="true">{mobileOpen ? "✕" : "☰"}</span>
        </button>

        {mobileOpen && (
          <div
            id={`${menuId}-mobil`}
            className="glass-panel absolute right-0 top-14 max-h-[75vh] w-72 overflow-y-auto rounded-2xl p-3"
            style={{ background: "rgba(10, 18, 38, 0.94)" }}
          >
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-accent">
              Leistungen
            </p>
            <ul className="flex flex-col">
              {leistungen.map((eintrag) => (
                <li key={eintrag.href}>
                  <Link
                    href={eintrag.href}
                    aria-current={istAktiv(eintrag.href) ? "page" : undefined}
                    className="block rounded-xl px-3 py-2.5 text-sm text-body hover:bg-white/10 hover:text-ink aria-[current=page]:text-accent"
                  >
                    {eintrag.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-accent">
              Weitere Themen
            </p>
            <ul className="flex flex-col">
              {weitereThemen.map((eintrag) => (
                <li key={eintrag.href}>
                  <Link
                    href={eintrag.href}
                    aria-current={istAktiv(eintrag.href) ? "page" : undefined}
                    className="block rounded-xl px-3 py-2.5 text-sm text-body hover:bg-white/10 hover:text-ink aria-[current=page]:text-accent"
                  >
                    {eintrag.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-2 border-t border-white/10 pt-2">
              <Link
                href="/ueber-uns"
                aria-current={istAktiv("/ueber-uns") ? "page" : undefined}
                className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-white/10 aria-[current=page]:text-accent"
              >
                Über uns
              </Link>
              <Link
                href="/dennis-beichert"
                aria-current={istAktiv("/dennis-beichert") ? "page" : undefined}
                className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-white/10 aria-[current=page]:text-accent"
              >
                Speaker &amp; Keynotes
              </Link>
              <Link
                href="/?kontakt=1"
                onClick={(event) => ueberlagerungAbfangen(event, "kontakt")}
                className="mt-2 block rounded-full bg-accent px-4 py-2.5 text-center text-sm font-semibold text-accent-ink"
              >
                Kontakt
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
