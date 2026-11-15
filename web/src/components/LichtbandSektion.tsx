"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/* Lichtband-Sektion der Startseite: Aussage über den Lichtbändern
   (Lichtbaender.tsx, liegt seitenweit in SiteShell), darunter eine leuchtende
   Lime-Glaskarte, die beim Scrollen aufzieht. Bei prefers-reduced-motion ist
   die Karte sofort offen. */

function PfeilKachel() {
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#11160a] text-accent">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 6l6 6-6 6" />
        <path d="M13 6l6 6-6 6" />
      </svg>
    </span>
  );
}

export default function LichtbandSektion({
  onOpenContact,
}: {
  onOpenContact: (meta?: { heading?: string; subject?: string }) => void;
}) {
  const ruhig = useReducedMotion();
  const kartenBereich = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: kartenBereich, offset: ["start end", "center center"] });
  // Skalieren statt clip-path: clip-path würde den Lime-Schein abschneiden.
  const skala = useTransform(scrollYProgress, [0, 1], [0.55, 1]);
  const textDeckkraft = useTransform(scrollYProgress, [0.55, 1], [0, 1]);

  return (
    <section aria-labelledby="lichtband-titel" className="relative overflow-hidden">
      <div className="relative flex min-h-[80vh] items-center px-6 py-24">
        <div className="relative mx-auto w-full max-w-5xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Im Alltag
          </span>
          <h2 id="lichtband-titel" className="mt-4 max-w-3xl text-4xl leading-tight sm:text-6xl">
            Dein KI-Mitarbeiter arbeitet{" "}
            <em className="font-akzent font-normal normal-case italic">im Hintergrund.</em>
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-body">
            Anrufe, Anfragen, Übergaben zwischen deinen Programmen: Was heute jemand von Hand
            weiterreicht, läuft künftig im System mit, und dein Team greift nur noch ein, wenn es
            wirklich zählt.
          </p>
        </div>
      </div>

      <div ref={kartenBereich} className="px-4 pb-24 sm:px-6">
        <motion.div
          style={ruhig ? undefined : { scale: skala }}
          className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-center justify-center gap-8 glass-lime rounded-[28px] px-6 py-16 text-center text-ink"
        >
          <motion.div style={ruhig ? undefined : { opacity: textDeckkraft }} className="flex flex-col items-center gap-8">
            <p className="max-w-3xl font-card-body text-3xl font-bold leading-tight sm:text-5xl">
              Die beste Automatisierung ist die,{" "}
              <em className="font-akzent font-normal italic text-[#e6ffc2]">die keiner mehr bemerkt.</em>
            </p>
            <button
              type="button"
              onClick={() =>
                onOpenContact({ heading: "Erstgespräch anfragen", subject: "Anfrage über die Startseite" })
              }
              className="inline-flex items-center gap-3 rounded-full bg-accent py-2 pl-6 pr-2 text-sm font-semibold text-accent-ink shadow-[0_0_30px_rgba(184,255,53,0.55)] transition-transform duration-150 hover:scale-[1.03]"
            >
              Erstgespräch anfragen
              <PfeilKachel />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
