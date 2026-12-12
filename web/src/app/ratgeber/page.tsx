import Link from "next/link";
import type { Metadata } from "next";
import { freigegebeneArtikel } from "@/lib/ratgeber";

/* Hub /ratgeber: listet nur freigegebene Artikel. Solange keiner freigegeben
   ist, bleibt der Hub selbst noindex und fehlt in der Sitemap. */

const titel = "Ratgeber: KI im Unternehmen, Schulungen und Vorträge";
const beschreibung =
  "Antworten auf Fragen, die Unternehmen zu KI stellen: KI-Mitarbeiter, Betriebsformen, Vorträge und Schulungen. Aus der Praxis von promptwerker.";

export function generateMetadata(): Metadata {
  const leer = freigegebeneArtikel().length === 0;
  return {
    title: titel,
    description: beschreibung,
    alternates: { canonical: "/ratgeber" },
    robots: leer ? { index: false, follow: true } : undefined,
  };
}

export default function RatgeberHub() {
  const artikel = freigegebeneArtikel();
  return (
    <main id="inhalt" className="relative">
      <section className="mx-auto max-w-3xl px-6 pb-24 pt-36 sm:pt-44">
        <span className="block text-xs font-semibold uppercase tracking-wider text-accent">Ratgeber</span>
        <h1 className="mt-3 text-4xl sm:text-5xl">{titel}</h1>
        <p className="mt-5 text-lg leading-relaxed text-body">{beschreibung}</p>
        {artikel.length === 0 ? (
          <p className="mt-10 font-card-body text-base text-muted">Die ersten Artikel erscheinen in Kürze.</p>
        ) : (
          <ul className="mt-10 flex flex-col gap-4">
            {artikel.map((a) => (
              <li key={a.slug}>
                <Link href={`/ratgeber/${a.slug}`} className="glass-panel block rounded-2xl p-6 transition-colors hover:border-accent/60">
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent">{a.eyebrow}</span>
                  <span className="mt-2 block text-xl text-ink">{a.frage}</span>
                  <span className="mt-2 block font-card-body text-sm leading-relaxed text-body">{a.beschreibung}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
