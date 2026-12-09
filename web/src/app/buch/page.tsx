import type { Metadata } from "next";
import Image from "next/image";
import LegalPage, { LegalLink, LegalNote, LegalSection } from "@/components/LegalPage";
import { baseUrl } from "@/lib/legal";
import { autorProfile, buch, buchProfile, zweitesBuch } from "@/lib/buch";
import { ogBild } from "@/lib/og";

/* Übersicht beider Bücher von Dennis Beichert unter /buch.
   Vorher lieferte /buch 404, obwohl /buch/der-neue-kollege und
   /buch/rezensionsexemplare darunter liegen. Alle Buchdaten und Links kommen
   aus lib/buch.ts; hier steht nur Text, der dort nicht schon steht.
   Keine Preise oder Versprechen ergänzen, die nicht in lib/buch.ts geprüft sind. */

const pfad = "/buch";
const url = `${baseUrl}${pfad}`;
const personId = `${baseUrl}/dennis-beichert#person`;
const titel = "Bücher von Dennis Beichert";
const beschreibung =
  "Zwei Sachbücher über KI im Arbeitsalltag: „Dein Chaos hat jetzt KI.“ für kleine und mittlere Betriebe und „Der neue Kollege aus dem Valley“ für Angestellte.";

const stand = "9. Dezember 2026";

export const metadata: Metadata = {
  title: titel,
  description: beschreibung,
  alternates: { canonical: pfad },
  openGraph: { title: titel, description: beschreibung, url, type: "website", images: ogBild },
};

const strukturierteDaten = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${url}#seite`,
      url,
      name: titel,
      description: beschreibung,
      inLanguage: "de-DE",
      isPartOf: { "@id": `${baseUrl}/#website` },
      mainEntity: { "@id": `${url}#liste` },
    },
    {
      "@type": "ItemList",
      "@id": `${url}#liste`,
      itemListElement: [
        { "@type": "ListItem", position: 1, item: { "@id": `${url}#chaos` } },
        { "@type": "ListItem", position: 2, item: { "@id": `${url}#valley` } },
      ],
    },
    {
      "@type": "Book",
      "@id": `${url}#chaos`,
      name: buch.titel,
      alternativeHeadline: buch.untertitel,
      isbn: buch.isbn.replace(/-/g, ""),
      bookFormat: "https://schema.org/Paperback",
      numberOfPages: buch.seiten,
      inLanguage: "de-DE",
      publisher: { "@type": "Organization", name: "BoD – Books on Demand" },
      image: `${baseUrl}${buch.cover}`,
      url: `${url}#chaos`,
      sameAs: [buch.shopUrl, buch.amazonUrl, buch.thaliaUrl, buchProfile.chaos.openLibrary, buchProfile.chaos.googleBooks].filter(Boolean),
      author: { "@id": personId },
    },
    {
      "@type": "Book",
      "@id": `${url}#valley`,
      name: zweitesBuch.titel,
      alternativeHeadline: zweitesBuch.untertitel,
      isbn: zweitesBuch.isbn.replace(/-/g, ""),
      bookFormat: "https://schema.org/Paperback",
      numberOfPages: zweitesBuch.seiten,
      inLanguage: "de-DE",
      publisher: { "@type": "Organization", name: "epubli" },
      image: `${baseUrl}${zweitesBuch.cover}`,
      url: `${url}#valley`,
      sameAs: [zweitesBuch.shopUrl, zweitesBuch.amazonUrl, zweitesBuch.thaliaUrl, buchProfile.valley.openLibrary],
      author: { "@id": personId },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Start", item: baseUrl },
        { "@type": "ListItem", position: 2, name: "Bücher", item: url },
      ],
    },
  ],
};

function Bezugsquellen({ links }: { links: { name: string; href: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {links.map((l) => (
        <li key={l.href}>
          <LegalLink href={l.href}>{l.name}</LegalLink>
        </li>
      ))}
    </ul>
  );
}

export default function BuecherPage() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(strukturierteDaten)}</script>
      <LegalPage
        eyebrow="Bücher"
        titel="Zwei Bücher über KI im Arbeitsalltag"
        intro={
          <p>
            Eins für Betriebe, die KI sinnvoll einsetzen wollen. Eins für Menschen, die angestellt
            arbeiten und wissen wollen, was KI für ihren Job bedeutet. Beide schreibe ich aus der
            Praxis: In meinem eigenen Betrieb arbeiten KI-Agenten jeden Tag mit.
          </p>
        }
        stand={stand}
      >
        <LegalSection titel={`${buch.titel} ${buch.untertitel}`} id="chaos">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Image
              src={buch.cover}
              width={buch.coverBreite}
              height={buch.coverHoehe}
              alt={buch.coverAlt}
              className="h-auto w-40 shrink-0 rounded-md shadow-lg sm:w-48"
              sizes="(min-width: 640px) 192px, 160px"
            />
            <div className="flex flex-col gap-4">
              <p>{buch.kurztext}</p>
              <ul className="ml-5 list-disc space-y-1">
                {buch.punkte.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p>{buch.bonus}.</p>
              <p>
                {buch.format}, {buch.verlag}, {buch.seiten} Seiten, {buch.preis}, <span className="whitespace-nowrap">ISBN {buch.isbn}</span>.
              </p>
            </div>
          </div>
          <Bezugsquellen
            links={[
              ...(buch.shopUrl ? [{ name: "BoD-Buchshop", href: buch.shopUrl }] : []),
              { name: "Amazon", href: buch.amazonUrl },
              { name: "Thalia", href: buch.thaliaUrl },
            ]}
          />
        </LegalSection>

        <LegalSection titel={`${zweitesBuch.titel}. ${zweitesBuch.untertitel}`} id="valley">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Image
              src={zweitesBuch.cover}
              width={zweitesBuch.coverBreite}
              height={zweitesBuch.coverHoehe}
              alt={zweitesBuch.coverAlt}
              className="h-auto w-40 shrink-0 rounded-md shadow-lg sm:w-48"
              sizes="(min-width: 640px) 192px, 160px"
            />
            <div className="flex flex-col gap-4">
              <p>{zweitesBuch.kurztext}</p>
              <p>{zweitesBuch.bonus}.</p>
              <p>
                Taschenbuch, {zweitesBuch.verlag}, {zweitesBuch.seiten} Seiten, {zweitesBuch.preis},{" "}
                <span className="whitespace-nowrap">ISBN {zweitesBuch.isbn}</span>.
              </p>
              <p>
                Neues seit Redaktionsschluss:{" "}
                <LegalLink href={zweitesBuch.landingpage}>Aktuelles zum Buch</LegalLink>
              </p>
            </div>
          </div>
          <Bezugsquellen
            links={[
              { name: "epubli-Shop", href: zweitesBuch.shopUrl },
              { name: "Amazon", href: zweitesBuch.amazonUrl },
              { name: "Thalia", href: zweitesBuch.thaliaUrl },
            ]}
          />
        </LegalSection>

        <LegalSection titel="In jeder Buchhandlung">
          <p>
            Beide Bücher kannst du auch in deiner Buchhandlung vor Ort bestellen. Nenn dort einfach
            die ISBN.
          </p>
        </LegalSection>

        <LegalSection titel="Für Rezensenten und Redaktionen">
          <p>
            Du möchtest eins der Bücher besprechen? Hier steht, wie du ein{" "}
            <LegalLink href="/buch/rezensionsexemplare">kostenloses Rezensionsexemplar</LegalLink>{" "}
            bekommst.
          </p>
        </LegalSection>

        <LegalSection titel="Über den Autor">
          <p>
            Ich bin Dennis Beichert, Unternehmer aus Hessen. Mit promptwerker baue ich KI-Lösungen
            für andere Betriebe, und ich halte Vorträge über KI im Betrieb.{" "}
            <LegalLink href="/dennis-beichert">Mehr über mich</LegalLink>
          </p>
          <p>Meine Autorenseiten:</p>
          <Bezugsquellen
            links={[
              { name: "Amazon", href: autorProfile.amazon },
              { name: "Goodreads", href: autorProfile.goodreads },
              { name: "Open Library", href: autorProfile.openLibrary },
            ]}
          />
          <LegalNote>
            Beide Bücher sind mit Unterstützung von KI-Agenten erarbeitet und geschrieben, die
            Coverbilder sind KI-generiert. Inhaltlich verantworte ich jede Seite selbst.
          </LegalNote>
        </LegalSection>
      </LegalPage>
    </>
  );
}
