import type { Metadata } from "next";
import LegalPage, { LegalLink, LegalNote, LegalSection } from "@/components/LegalPage";
import { baseUrl } from "@/lib/legal";
import { buch, zweitesBuch } from "@/lib/buch";
import { ogBild } from "@/lib/og";

/* Rezensionsexemplare für beide Bücher von Dennis Beichert.
   Zweck: Rezensenten finden den Weg selbst (Verlagsprogramme von BoD und
   epubli oder direkte Anfrage), statt dass wir ungefragt anschreiben.
   Buchdaten kommen aus lib/buch.ts. Verlagslinks geprüft 09.12.2026 (HTTP 200). */

const pfad = "/buch/rezensionsexemplare";
const titel = "Rezensionsexemplare: Bücher von Dennis Beichert";
const beschreibung =
  "Kostenlose Rezensionsexemplare der Sachbücher „Dein Chaos hat jetzt KI.“ und „Der neue Kollege aus dem Valley“ für Blogs, Redaktionen und Podcasts.";

const stand = "9. Dezember 2026";

const bodRezension = "https://www.bod.de/leistungen/rezensionsexemplare";
const epubliRezension = "https://www.epubli.com/rezensionsexemplare";

export const metadata: Metadata = {
  title: titel,
  description: beschreibung,
  alternates: { canonical: pfad },
  openGraph: { title: titel, description: beschreibung, url: `${baseUrl}${pfad}`, type: "website", images: ogBild },
};

export default function RezensionsexemplarePage() {
  return (
    <LegalPage
      eyebrow="Für Rezensenten"
      titel="Rezensionsexemplare"
      intro={
        <p>
          Du schreibst über Bücher, in einem Blog, einer Redaktion oder einem Podcast? Dann kannst du
          meine Bücher kostenlos als Rezensionsexemplar anfragen. Eine positive Besprechung erwarte ich nicht,
          ehrliche Kritik ist willkommen.
        </p>
      }
      stand={stand}
    >
      <LegalSection titel={`${buch.titel} ${buch.untertitel}`}>
        <p>
          Für Inhaber, Führungskräfte und Teams in kleinen und mittleren Betrieben: die passende
          Aufgabe für KI wählen, Wissen verlässlich machen, Datenschutz und AI Act einordnen,
          ehrlich rechnen und das Team mitnehmen. {buch.bonus}.
        </p>
        <p>
          {buch.verlag}, {buch.seiten} Seiten, {buch.preis}, ISBN {buch.isbn}.
        </p>
        <p>
          <strong>Exemplar über den Verlag:</strong> Laut BoD können Rezensenten dort kostenlose
          Exemplare anfragen. Es gelten die Bedingungen des Verlags.{" "}
          <LegalLink href={bodRezension}>Zum Rezensionsprogramm von BoD</LegalLink>
        </p>
      </LegalSection>

      <LegalSection titel={`${zweitesBuch.titel}. ${zweitesBuch.untertitel}`}>
        <p>
          Für Menschen, die angestellt arbeiten: was KI-Agenten heute können und wo sie scheitern,
          was Studien über Jobverluste tatsächlich belegen, welche Fähigkeiten zählen und welche
          Rechte und Förderungen es gibt. Mit Selbsttest, Arbeitsbuch und 90-Tage-Plan.
        </p>
        <p>
          {zweitesBuch.verlag}, {zweitesBuch.seiten} Seiten, {zweitesBuch.preis}, ISBN {zweitesBuch.isbn}.
        </p>
        <p>
          <strong>Exemplar über den Verlag:</strong> Laut epubli können Rezensenten dort kostenlose
          Exemplare anfragen. Es gelten die Bedingungen des Verlags.{" "}
          <LegalLink href={epubliRezension}>Zum Rezensionsprogramm von epubli</LegalLink>
        </p>
      </LegalSection>

      <LegalSection titel="Direkt bei mir anfragen">
        <p>
          Passt der Weg über den Verlag nicht, etwa weil dein Blog noch jung ist oder du für eine
          Redaktion schreibst, schicke ich dir nach Verfügbarkeit ein Printexemplar selbst. Schreib mir über das{" "}
          <LegalLink href="/?kontakt=1">Kontaktformular</LegalLink>, welches Buch du möchtest und
          wo deine Besprechung erscheinen soll. Die Lieferadresse brauche ich erst, wenn wir uns
          einig sind.
        </p>
        <p>
          Für Interviews oder ein Gespräch zum Thema KI im Betrieb und am Arbeitsplatz stehe ich
          ebenfalls zur Verfügung.
        </p>
      </LegalSection>

      <LegalSection titel="Gut zu wissen">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            Das Exemplar ist kostenlos und verpflichtet zu nichts. Ob und wie du besprichst,
            entscheidest du. Eine Bewertung auf Verkaufsplattformen erwarte ich nicht.
          </li>
          <li>
            Wenn du besprichst, weise bitte gut sichtbar darauf hin, dass du das Buch als kostenloses
            Rezensionsexemplar bekommen hast.
          </li>
          <li>Beide Bücher sind mit Unterstützung von KI-Agenten erarbeitet. Inhaltlich verantworte ich jede Seite selbst.</li>
        </ul>
        <LegalNote>
          Deine Angaben aus dem Kontaktformular nutze ich nur, um deine Anfrage zu beantworten.
          Bekommst du ein Exemplar, nutze ich deine Lieferadresse nur für den Versand und gebe sie
          dafür an den Versanddienstleister weiter (Art. 6 Abs. 1 lit. b DSGVO). Nach dem Versand
          lösche ich sie, soweit keine Aufbewahrungspflicht besteht. Mehr in der{" "}
          <LegalLink href="/datenschutz">Datenschutzerklärung</LegalLink>.
        </LegalNote>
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
