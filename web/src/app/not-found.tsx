import type { Metadata } from "next";
import Link from "next/link";
import { topics } from "@/lib/topics";

/* Eigene 404-Seite: Wer auf einem toten Link landet, bekommt Wege zurück
   statt einer Sackgasse. Next.js liefert hier Status 404 und setzt noindex. */

export const metadata: Metadata = {
  title: "Seite nicht gefunden",
  robots: { index: false, follow: true },
};

export default function NichtGefunden() {
  const leistungen = topics.filter((t) => t.enabled);
  return (
    <main id="inhalt" className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-6 py-32">
      <p className="font-heading text-sm tracking-widest text-accent">404</p>
      <h1 className="mt-4 font-heading text-3xl text-ink sm:text-4xl">Diese Seite gibt es nicht.</h1>
      <p className="mt-4 text-body">
        Der Link ist veraltet oder hat einen Tippfehler. Hier geht es weiter:
      </p>
      <ul className="mt-8 flex flex-col gap-3">
        <li>
          <Link href="/" className="font-semibold text-ink underline underline-offset-4">
            Zur Startseite
          </Link>
        </li>
        {leistungen.map((t) => (
          <li key={t.id}>
            <Link href={`/leistungen/${t.id}`} className="text-ink underline underline-offset-4">
              {t.title}
            </Link>
          </li>
        ))}
        <li>
          <Link href="/?kontakt=1" className="text-ink underline underline-offset-4">
            Analysegespräch buchen
          </Link>
        </li>
      </ul>
    </main>
  );
}
