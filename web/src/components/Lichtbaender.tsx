"use client";

import { useEffect, useRef } from "react";

/* Fließende Lime-Lichtbänder als fester Vollbild-Layer der Startseite, über
   dem dunkelblauen NeuralBackground und unter dem Inhalt. Canvas 2D statt
   three.js; Standbild bei prefers-reduced-motion, Pause bei verstecktem Tab. */

const LIME = "184,255,53";
const TUERKIS = "90,210,170";

export default function Lichtbaender() {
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
    let verdeckt = false;
    const start = performance.now();
    /* Verläufe einmal je Fenstergröße bauen statt 56-mal pro Bild: sie
       hängen nur von Breite und Deckkraft ab, und es gibt genau sechs
       verschiedene Deckkräfte (dicke Bänder + fünf Stufen der dünnen). */
    let verlaufDick: CanvasGradient | null = null;
    let verlaeufeDuenn: CanvasGradient[] = [];

    function verlauf(alpha: number) {
      const grad = ctx!.createLinearGradient(0, 0, breite, 0);
      grad.addColorStop(0, `rgba(${LIME},0)`);
      grad.addColorStop(0.35, `rgba(${LIME},${alpha})`);
      grad.addColorStop(0.7, `rgba(${TUERKIS},${alpha * 0.7})`);
      grad.addColorStop(1, `rgba(${TUERKIS},0)`);
      return grad;
    }

    function groesse() {
      // Pixeldichte 1 reicht für weiche Lichtbänder und spart Füllrate.
      const dpr = 1;
      const r = canvas!.getBoundingClientRect();
      breite = r.width;
      hoehe = r.height;
      canvas!.width = Math.round(breite * dpr);
      canvas!.height = Math.round(hoehe * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      verlaufDick = verlauf(0.045);
      verlaeufeDuenn = [0, 1, 2, 3, 4].map((k) => verlauf(0.14 + k * 0.07));
    }

    function band(t: number, i: number, dicke: number, grad: CanvasGradient) {
      const anteil = i / anzahl;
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
      for (let i = 0; i < anzahl; i++) band(t, i, 9, verlaufDick!);
      for (let i = 0; i < anzahl; i++) band(t, i, 1.4, verlaeufeDuenn[i % 5]);
      ctx!.globalCompositeOperation = "source-over";
    }

    /* 30 statt 60 Bilder pro Sekunde: die Bänder wandern sehr langsam, der
       Unterschied ist nicht zu sehen — die Grafikkarte hat aber jedes zweite
       Bild frei für Scrollen und Weichzeichner. */
    let letztesBild = 0;
    function schleife(jetzt: number) {
      if (jetzt - letztesBild >= 32) {
        letztesBild = jetzt;
        zeichnen(jetzt);
      }
      if (sichtbar && !verdeckt && !ruhig) frame = requestAnimationFrame(schleife);
    }

    groesse();
    zeichnen(start + 4000);

    // Fester Vollbild-Layer: pausiert, wenn der Tab im Hintergrund liegt.
    // Außerdem Pause, solange die Zauberring-Bühne alles verdeckt.
    function sichtbarkeit() {
      sichtbar = document.visibilityState === "visible";
      cancelAnimationFrame(frame);
      if (sichtbar && !verdeckt && !ruhig) frame = requestAnimationFrame(schleife);
    }
    function hintergrund(e: Event) {
      verdeckt = Boolean((e as CustomEvent<{ verdeckt: boolean }>).detail?.verdeckt);
      sichtbarkeit();
    }
    sichtbarkeit();
    document.addEventListener("visibilitychange", sichtbarkeit);
    window.addEventListener("pw-hintergrund", hintergrund);

    const groessenBeobachter = new ResizeObserver(() => {
      groesse();
      zeichnen(performance.now());
    });
    groessenBeobachter.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sichtbarkeit);
      window.removeEventListener("pw-hintergrund", hintergrund);
      groessenBeobachter.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
