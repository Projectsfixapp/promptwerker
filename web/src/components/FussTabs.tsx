"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { TABS, TabSymbol, aktiverTab, ueberlagerungAbfangen, type TabSchluessel } from "./navTabs";

/* Glas-Tab-Leiste mittig im Seitenfuß. Über dem aktiven bzw. überfahrenen
   Tab wölbt sich die leuchtende Lime-Oberkante zu einem Buckel; der Buckel
   gleitet per Feder zum nächsten Tab, das Symbol hebt sich hinein. */

const REIHE: TabSchluessel[] = ["start", "leistungen", "ueber-uns", "speaker", "termin", "kontakt"];
const BASIS = 18; // y der Oberkante im SVG
const SPITZE = 3; // y des Buckelscheitels
const BREITE_HALB = 34; // halbe Buckelbreite

const RADIUS = 26; // muss zu rounded-[26px] der Leiste passen

/** Leuchtende Oberkante samt runder Ecken, mit Buckel bei x.
    hoch: 1 = voller Buckel, 0 = flache Kante (Seite ohne eigenen Tab). */
function buckelPfad(x: number, w: number, hoch: number, geschlossen: boolean) {
  const l = Math.max(x - BREITE_HALB, RADIUS);
  const r = Math.min(x + BREITE_HALB, w - RADIUS);
  const s = BASIS - (BASIS - SPITZE) * hoch;
  const kurve =
    `M ${l} ${BASIS} C ${l + (x - l) * 0.53} ${BASIS} ${x - (x - l) * 0.6} ${s} ${x} ${s} ` +
    `C ${x + (r - x) * 0.6} ${s} ${r - (r - x) * 0.53} ${BASIS} ${r} ${BASIS}`;
  if (geschlossen) return `${kurve} Z`;
  const ecke = `A ${RADIUS} ${RADIUS} 0 0 1`;
  return (
    `M 0 ${BASIS + RADIUS} ${ecke} ${RADIUS} ${BASIS} L ${l} ${BASIS} ` +
    `${kurve.slice(kurve.indexOf("C"))} L ${w - RADIUS} ${BASIS} ${ecke} ${w} ${BASIS + RADIUS}`
  );
}

export default function FussTabs() {
  const pfad = usePathname();
  const ruhig = useReducedMotion();
  const [ueber, setUeber] = useState<TabSchluessel | null>(null);
  const ziel = ueber ?? aktiverTab(pfad);

  const leisteRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<TabSchluessel, HTMLAnchorElement | null>>>({});
  const [breite, setBreite] = useState(0);
  const x = useSpring(0, { stiffness: 380, damping: 32 });
  const breiteWert = useMotionValue(0);
  const hoch = useSpring(ziel ? 1 : 0, { stiffness: 300, damping: 30 });
  const linie = useTransform([x, breiteWert, hoch], ([a, w, h]: number[]) => buckelPfad(a, w, h, false));
  const flaeche = useTransform([x, breiteWert, hoch], ([a, w, h]: number[]) => buckelPfad(a, w, h, true));

  const ausrichten = useCallback(
    (sofort: boolean) => {
      const leiste = leisteRef.current;
      if (!leiste) return;
      const a = leiste.getBoundingClientRect();
      setBreite(a.width);
      breiteWert.set(a.width);
      if (ruhig) hoch.jump(ziel ? 1 : 0);
      else hoch.set(ziel ? 1 : 0);
      // Ohne Ziel bleibt der Buckel, wo er war, und flacht nur ab.
      const tab = ziel ? tabRefs.current[ziel] : null;
      if (!tab) return;
      const b = tab.getBoundingClientRect();
      const mitte = b.left - a.left + b.width / 2;
      if (sofort || ruhig) x.jump(mitte);
      else x.set(mitte);
    },
    [ziel, ruhig, x, breiteWert, hoch],
  );

  useLayoutEffect(() => {
    ausrichten(breite === 0);
  }, [ausrichten, breite]);

  useEffect(() => {
    const leiste = leisteRef.current;
    if (!leiste) return;
    const beobachter = new ResizeObserver(() => ausrichten(true));
    beobachter.observe(leiste);
    return () => beobachter.disconnect();
  }, [ausrichten]);

  return (
    <nav aria-label="Schnellnavigation" className="relative z-10 mb-12 flex justify-center">
      <div
        ref={leisteRef}
        onMouseLeave={() => setUeber(null)}
        className="relative max-w-full rounded-[26px] px-1.5 pb-2 pt-3 sm:px-4 sm:pb-3 sm:pt-4"
        style={{
          background: "linear-gradient(160deg, rgba(18,28,52,0.94), rgba(10,18,38,0.9))",
          boxShadow: "0 18px 44px rgba(10,18,38,0.35), inset 0 0 30px rgba(184,255,53,0.06)",
        }}
      >
        {breite > 0 && (
          <svg
            aria-hidden="true"
            width={breite}
            height={BASIS + RADIUS + 2}
            className="pointer-events-none absolute left-0 overflow-visible"
            style={{ top: -BASIS + 1 }}
          >
            <motion.path d={flaeche} fill="rgba(14,23,45,0.96)" />
            <motion.path
              d={linie}
              fill="none"
              stroke="#b8ff35"
              strokeWidth={2}
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 5px rgba(184,255,53,0.9)) drop-shadow(0 0 14px rgba(184,255,53,0.5))" }}
            />
          </svg>
        )}

        <ul className="flex items-end gap-0.5 sm:gap-1">
          {REIHE.map((schluessel) => {
            const tab = TABS[schluessel];
            const an = ziel === schluessel;
            return (
              <li key={schluessel}>
                <Link
                  ref={(el) => {
                    tabRefs.current[schluessel] = el;
                  }}
                  href={tab.href}
                  aria-current={aktiverTab(pfad) === schluessel && tab.href === pfad ? "page" : undefined}
                  onClick={(event) => ueberlagerungAbfangen(event, schluessel)}
                  onMouseEnter={() => setUeber(schluessel)}
                  onFocus={() => setUeber(schluessel)}
                  onBlur={() => setUeber(null)}
                  className={`flex w-11 flex-col items-center gap-1 rounded-2xl pb-1 pt-1 font-card-body text-[10px] font-bold transition-colors sm:w-24 sm:text-xs ${
                    an ? "text-accent" : "text-body hover:text-ink"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full transition-[transform,background-color,box-shadow] duration-300 ${
                      an ? "-translate-y-3 bg-accent/15 shadow-[0_0_18px_rgba(184,255,53,0.45)]" : ""
                    }`}
                  >
                    <TabSymbol schluessel={schluessel} groesse={22} />
                  </span>
                  {/* Mobil nur das aktive Label sichtbar, sonst überlappen die Wörter. */}
                  <span className={`transition-transform duration-300 ${an ? "-translate-y-2" : "sr-only sm:not-sr-only"}`}>
                    {tab.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
