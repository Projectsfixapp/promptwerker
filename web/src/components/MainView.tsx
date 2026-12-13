"use client";

import { Fragment, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { topics } from "@/lib/topics";
import TopicCard from "./TopicCard";
import FooterZone from "./FooterZone";
import RoadmapCard from "./RoadmapCard";
import AuditSection from "./AuditSection";
import TypewriterHeading from "./TypewriterHeading";
import SpeakerTeaser from "./SpeakerTeaser";
import LichtbandSektion from "./LichtbandSektion";

// three.js + GSAP gehören nicht ins hydrations-kritische Bundle — gleiche
// Behandlung wie NeuralBackground.
const MagicRingScene = dynamic(() => import("./MagicRingScene"), { ssr: false });

/* Hero-Überschrift, Zeile für Zeile; jedes Wort erscheint einzeln. */
const HERO_ZEILEN = ["Wir bauen deinen KI-Mitarbeiter,", "der in deinem System lebt und arbeitet."];

/** Laufende Wortnummer über alle Zeilen — steuert die Staffelung. */
function wortNummer(zeile: number, wort: number): number {
  let n = wort;
  for (let z = 0; z < zeile; z++) n += HERO_ZEILEN[z].split(" ").length;
  return n;
}

export default function MainView({
  onSelectTopic,
  onOpenContact,
  onOpenAppointment,
}: {
  onSelectTopic: (id: string) => void;
  onOpenContact: (meta?: { heading?: string; subject?: string }) => void;
  onOpenAppointment: () => void;
}) {
  const visibleTopics = topics.filter((topic) => topic.enabled);

  return (
    <main id="inhalt" className="relative">
      {/* Oben genug Luft für das feste Logo (bis ~100 px hoch), damit es
          nicht mit Eyebrow und Überschrift kollidiert. */}
      <section className="flex min-h-[100svh] items-center px-6 pb-20 pt-40 sm:pt-52">
        <div className="mx-auto max-w-2xl text-center">
          <span
            className="hero-auftritt block text-xs font-semibold uppercase tracking-wider text-accent"
            style={{ "--d": "0.1s" } as CSSProperties}
          >
            KI Lösungen für den Mittelstand
          </span>
          <h1 className="hero-titel mt-5 text-4xl sm:text-5xl">
            {HERO_ZEILEN.map((zeile, z) => (
              <Fragment key={z}>
                {z > 0 && <br />}
                {zeile.split(" ").map((wort, w) => (
                  <Fragment key={w}>
                    {w > 0 && " "}
                    <span
                      className="hero-auftritt hero-wort"
                      style={{ "--d": `${0.3 + wortNummer(z, w) * 0.07}s` } as CSSProperties}
                    >
                      {wort}
                    </span>
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </h1>
          <p
            className="hero-auftritt mt-5 text-sm font-semibold uppercase tracking-wide text-accent"
            style={{ "--d": "1.2s" } as CSSProperties}
          >
            Stabil, skalierbar und DSGVO-konform.
          </p>
          <p
            className="hero-auftritt mt-6 text-base leading-relaxed text-body"
            style={{ "--d": "1.4s" } as CSSProperties}
          >
            Voice-Agenten am Telefon, automatisierte Workflows, Leads im Autopilot: Wir bauen die
            KI-Systeme, die dein Unternehmen tatsächlich entlastet. Keine Theorie, sondern ein
            fertiges System in Wochen statt Monaten.
          </p>
        </div>
      </section>

      <LichtbandSektion onOpenContact={onOpenContact} />

      <AuditSection onOpenContact={onOpenContact} />

      <section id="topics-section" className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-24">
        <RoadmapCard onOpenContact={onOpenContact} onOpenAppointment={onOpenAppointment} />
        <div className="mt-16">
          <TypewriterHeading text="Anwendungsbereiche für deinen ersten KI-Mitarbeiter" />
        </div>
        {visibleTopics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} onOpen={onSelectTopic} />
        ))}
        <div className="mt-10">
          <SpeakerTeaser />
        </div>
      </section>

      <MagicRingScene />

      <FooterZone />
    </main>
  );
}
