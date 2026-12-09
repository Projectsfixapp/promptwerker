import type { Metadata } from "next";
import LegalPage, { LegalLink, LegalNote, LegalSection } from "@/components/LegalPage";
import { baseUrl } from "@/lib/legal";
import { zweitesBuch } from "@/lib/buch";
import { ogBild } from "@/lib/og";

/* Landingpage zum Buch „Der neue Kollege aus dem Valley“ (Dennis Beichert, 2026).
   Ziel des QR-Codes in der Buchmitte (nach Teil 2). Die Adresse ist gedruckt:
   Route NIE umbenennen oder löschen, sonst laufen alle Bücher ins Leere.

   Pflege: neue Einträge oben in `aktualisierungen` eintragen, jeweils mit
   Datum, Kapitelbezug und Quelle. `geprueft` bei jeder Durchsicht anheben. */

const pfad = "/buch/der-neue-kollege";
const titel = "Der neue Kollege aus dem Valley: Aktuelles zum Buch";
const beschreibung =
  "Aktualisierungen zum Buch „Der neue Kollege aus dem Valley. Ist dein Job noch sicher?“ von Dennis Beichert: neue Zahlen, Studien und Rechtsänderungen seit Redaktionsschluss.";

const geprueft = "21. November 2026";

type Aktualisierung = { datum: string; kapitel: string; text: string; quelle?: { titel: string; url: string } };
const aktualisierungen: Aktualisierung[] = [];

export const metadata: Metadata = {
  title: titel,
  description: beschreibung,
  alternates: { canonical: pfad },
  openGraph: { title: titel, description: beschreibung, url: `${baseUrl}${pfad}`, type: "website", images: ogBild },
};

export default function BuchKollegePage() {
  return (
    <LegalPage
      eyebrow="Zum Buch"
      titel="Der neue Kollege aus dem Valley"
      intro={
        <>
          <p>
            Schön, dass du hier bist. Wenn du über den QR-Code im Buch gekommen bist, hast du die
            Hälfte geschafft. Auf dieser Seite halte ich fest, was sich seit Redaktionsschluss
            geändert hat.
          </p>
        </>
      }
      stand={geprueft}
    >
      <LegalSection titel="Was du hier findest">
        <p>
          Das Buch hat den Stand November 2026. KI verändert sich schneller, als ein gedrucktes
          Buch nachkommt. Deshalb sammle ich hier, was nach dem Druck dazukommt:
        </p>
        <ul className="ml-5 list-disc space-y-2">
          <li>neue Zahlen und Studien zu KI und Arbeitsplätzen, die Aussagen im Buch bestätigen oder korrigieren</li>
          <li>Änderungen bei deinen Rechten, etwa durch die europäische KI-Verordnung oder neue Urteile</li>
          <li>Förderungen und Werkzeuge, die neu dazukommen oder wegfallen</li>
        </ul>
        <p>Jeder Eintrag bekommt ein Datum, das passende Kapitel und eine Quelle.</p>
      </LegalSection>

      <LegalSection titel="Neu seit Redaktionsschluss">
        {aktualisierungen.length === 0 ? (
          <LegalNote>
            Stand {geprueft}: Noch keine Änderungen gegenüber dem Buch. Die erste Aktualisierung
            steht hier, sobald es eine gibt.
          </LegalNote>
        ) : (
          <ul className="flex flex-col gap-5">
            {aktualisierungen.map((a) => (
              <li key={a.datum + a.kapitel}>
                <p className="text-sm font-semibold text-accent">
                  {a.datum} · {a.kapitel}
                </p>
                <p className="mt-1">{a.text}</p>
                {a.quelle ? (
                  <p className="mt-1 text-sm">
                    Quelle: <LegalLink href={a.quelle.url}>{a.quelle.titel}</LegalLink>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </LegalSection>

      <LegalSection titel="Wo du das Buch bekommst">
        <p>
          Taschenbuch, {zweitesBuch.seiten} Seiten, {zweitesBuch.preis}, ISBN {zweitesBuch.isbn}. Erhältlich bei{" "}
          <LegalLink href={zweitesBuch.shopUrl}>epubli</LegalLink>,{" "}
          <LegalLink href={zweitesBuch.amazonUrl}>Amazon</LegalLink> und{" "}
          <LegalLink href={zweitesBuch.thaliaUrl}>Thalia</LegalLink> sowie in jeder Buchhandlung über die ISBN.
        </p>
        <p>
          Du rezensierst Bücher? Hier kannst du ein{" "}
          <LegalLink href="/buch/rezensionsexemplare">kostenloses Rezensionsexemplar anfragen</LegalLink>.
        </p>
      </LegalSection>

      <LegalSection titel="Fragen zum Buch">
        <p>
          Du hast eine Frage zu einem Kapitel, einen Fehler gefunden oder eine Entwicklung
          entdeckt, die hierher gehört? Schreib mir über das{" "}
          <LegalLink href="/?kontakt=1">Kontaktformular</LegalLink>.
        </p>
      </LegalSection>

      <LegalSection titel="Über den Autor">
        <p>
          Ich bin Dennis Beichert, Unternehmer aus Hünfelden. In meinem eigenen Betrieb arbeiten
          KI-Agenten jeden Tag mit, und mit promptwerker baue ich KI-Lösungen für andere Betriebe.
          Mehr über mich: <LegalLink href="/dennis-beichert">Dennis Beichert</LegalLink>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
