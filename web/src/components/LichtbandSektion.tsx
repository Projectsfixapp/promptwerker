"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/* Lichtband-Sektion der Startseite: fließende Lime-Lichtbänder (Canvas 2D,
   kein three.js) hinter einer Aussage, darunter eine Lime-Karte, die beim
   Scrollen aufzieht. Canvas pausiert außerhalb des Sichtfelds; bei
   prefers-reduced-motion steht ein einzelnes Standbild und die Karte ist
   sofort offen. */

const LIME = "184,255,53";
const TUERKIS = "90,210,170";

function Lichtbaender() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const schmal = window.matchMedia("(max-width: 768px)").matches;
    const anzahl = schmal ? 16 : 28;
    let breite = 0;
    let hoehe = 0;
    let frame = 0;
    let sichtbar = false;
    const start = performance.now();

    function groesse() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const r = canvas!.getBoundingClientRect();
      breite = r.width;
      hoehe = r.height;
      canvas!.width = Math.round(breite * dpr);
      canvas!.height = Math.round(hoehe * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function band(t: number, i: number, dicke: number, alpha: number) {
      const anteil = i / anzahl;
      const grad = ctx!.createLinearGradient(0, 0, breite, 0);
      grad.addColorStop(0, `rgba(${LIME},0)`);
      grad.addColorStop(0.35, `rgba(${LIME},${alpha})`);
      grad.addColorStop(0.7, `rgba(${TUERKIS},${alpha * 0.7})`);
      grad.addColorStop(1, `rgba(${TUERKIS},0)`);
      ctx!.strokeStyle = grad;
      ctx!.lineWidth = dicke;
      ctx!.beginPath();
      const schritt = schmal ? 16 : 12;
      for (let x = -20; x <= breite + 20; x += schritt) {
        const u = x / breite;
        const y =
          hoehe * (0.78 - u * 0.5) +
          Math.sin(u * 3.2 + t * 0.22 + anteil * 2.4) * hoehe * (0.1 + anteil * 0.12) +
          Math.sin(u * 9 - t * 0.35 + i * 0.7) * 10;
        if (x === -20) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();
    }

    function zeichnen(jetzt: number) {
      const t = (jetzt - start) / 1000;
      ctx!.clearRect(0, 0, breite, hoehe);
      ctx!.globalCompositeOperation = "lighter";
      for (let i = 0; i < anzahl; i++) band(t, i, 9, 0.045);
      for (let i = 0; i < anzahl; i++) band(t, i, 1.4, 0.14 + (i % 5) * 0.07);
      ctx!.globalCompositeOperation = "source-over";
    }

    function schleife(jetzt: number) {
      zeichnen(jetzt);
      if (sichtbar && !ruhig) frame = requestAnimationFrame(schleife);
    }

    groesse();
    zeichnen(start + 4000);

    const beobachter = new IntersectionObserver(([eintrag]) => {
      sichtbar = eintrag.isIntersecting;
      cancelAnimationFrame(frame);
      if (sichtbar && !ruhig) frame = requestAnimationFrame(schleife);
    });
    beobachter.observe(canvas);

    const groessenBeobachter = new ResizeObserver(() => {
      groesse();
      zeichnen(performance.now());
    });
    groessenBeobachter.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      beobachter.disconnect();
      groessenBeobachter.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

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
  const clip = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(18% 32% 18% 32% round 48px)", "inset(0% 0% 0% 0% round 28px)"],
  );
  const textDeckkraft = useTransform(scrollYProgress, [0.55, 1], [0, 1]);

  return (
    <section aria-labelledby="lichtband-titel" className="relative overflow-hidden">
      <div className="relative flex min-h-[80vh] items-center bg-[radial-gradient(ellipse_at_center,rgba(6,11,24,0.55),rgba(6,11,24,0.92))] px-6 py-24">
        <Lichtbaender />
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
          style={ruhig ? undefined : { clipPath: clip }}
          className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-center justify-center gap-8 rounded-[28px] bg-accent px-6 py-16 text-center text-accent-ink"
        >
          <motion.div style={ruhig ? undefined : { opacity: textDeckkraft }} className="flex flex-col items-center gap-8">
            <p className="max-w-3xl font-card-body text-3xl font-bold leading-tight sm:text-5xl">
              Die beste Automatisierung ist die,{" "}
              <em className="font-akzent font-normal italic">die keiner mehr bemerkt.</em>
            </p>
            <button
              type="button"
              onClick={() =>
                onOpenContact({ heading: "Erstgespräch anfragen", subject: "Anfrage über die Startseite" })
              }
              className="inline-flex items-center gap-3 rounded-full bg-[#11160a] py-2 pl-6 pr-2 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.03]"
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
