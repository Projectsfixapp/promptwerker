import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { baseUrl } from "@/lib/legal";
import { ogBild, twitterBild } from "@/lib/og";
import { autorZeile, findeArtikel, ratgeber, standLesbar, type RatgeberLink } from "@/lib/ratgeber";

/* Ratgeber-Artikel: eine recherchierte Frage je Seite, Inhalt aus lib/ratgeber.ts.
   Komplett serverseitig gerendert, kein Client-JavaScript. Entwürfe
   (freigegeben: false) sind noindex und stehen nicht in Sitemap oder Hub. */

export const dynamicParams = false;

export async function generateStaticParams() {
  return ratgeber.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const artikel = findeArtikel(slug);
  if (!artikel) return {};
  const pfad = `/ratgeber/${artikel.slug}`;
  return {
    title: artikel.titel,
    description: artikel.beschreibung,
    alternates: { canonical: pfad },
    robots: artikel.freigegeben ? undefined : { index: false, follow: false },
    openGraph: {
      images: ogBild,
      title: `${artikel.titel} — promptwerker`,
      description: artikel.beschreibung,
      url: `${baseUrl}${pfad}`,
      type: "article",
    },
    twitter: {
      images: twitterBild,
      card: "summary_large_image",
      title: `${artikel.titel} — promptwerker`,
      description: artikel.beschreibung,
    },
  };
}

function istExtern(href: string) {
  return href.startsWith("http");
}

function TextLink({ link }: { link: RatgeberLink }) {
  const klasse = "font-semibold text-accent underline-offset-4 hover:underline";
  if (istExtern(link.href)) {
    return (
      <a href={link.href} className={klasse}>
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={klasse}>
      {link.label}
    </Link>
  );
}

export default async function RatgeberArtikelSeite(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const artikel = findeArtikel(slug);
  if (!artikel) notFound();

  const url = `${baseUrl}/ratgeber/${artikel.slug}`;
  const strukturierteDaten = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#artikel`,
        headline: artikel.frage,
        description: artikel.beschreibung,
        url,
        inLanguage: "de-DE",
        dateModified: artikel.stand,
        author: { "@id": `${baseUrl}/dennis-beichert#person` },
        publisher: { "@id": `${baseUrl}/#organisation` },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Start", item: baseUrl },
          { "@type": "ListItem", position: 2, name: "Ratgeber", item: `${baseUrl}/ratgeber` },
          { "@type": "ListItem", position: 3, name: artikel.frage, item: url },
        ],
      },
    ],
  };

  return (
    <main id="inhalt" className="relative">
      <script type="application/ld+json">{JSON.stringify(strukturierteDaten).replace(/</g, "\\u003c")}</script>

      <article className="mx-auto max-w-3xl px-6 pb-8 pt-36 sm:pt-44">
        <nav aria-label="Brotkrümelnavigation" className="text-xs font-semibold uppercase tracking-wider text-muted">
          <Link href="/" className="transition-colors hover:text-accent">Start</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/ratgeber" className="transition-colors hover:text-accent">Ratgeber</Link>
        </nav>

        <span className="mt-8 block text-xs font-semibold uppercase tracking-wider text-accent">{artikel.eyebrow}</span>
        <h1 className="mt-3 text-4xl sm:text-5xl">{artikel.frage}</h1>
        <p className="mt-4 text-sm text-muted">
          Stand: <time dateTime={artikel.stand}>{standLesbar(artikel.stand)}</time>
        </p>

        {/* Kurzantwort zuerst: die Frage ist nach diesem Block beantwortet. */}
        <section aria-labelledby="kurzantwort" className="glass-panel mt-8 rounded-2xl p-6 sm:p-8">
          <h2 id="kurzantwort" className="text-xs font-semibold uppercase tracking-wider text-accent">Kurz beantwortet</h2>
          <div className="mt-4 flex flex-col gap-4">
            {artikel.kurzantwort.map((absatz, i) => (
              <p key={i} className="text-lg leading-relaxed text-body">{absatz}</p>
            ))}
          </div>
        </section>

        {artikel.abschnitte.map((abschnitt) => (
          <section key={abschnitt.id} aria-labelledby={abschnitt.id} className="mt-14">
            <h2 id={abschnitt.id} className="text-2xl sm:text-3xl">{abschnitt.titel}</h2>
            {abschnitt.absaetze?.map((absatz, absatzIndex) => (
              <p key={`${absatzIndex}-${absatz}`} className="mt-5 font-card-body text-base leading-relaxed text-body">{absatz}</p>
            ))}
            {abschnitt.liste && (
              <ul className="mt-5 flex flex-col gap-3">
                {abschnitt.liste.map((punkt, punktIndex) => (
                  <li key={`${punktIndex}-${punkt}`} className="flex gap-3 font-card-body text-base leading-relaxed text-body">
                    <span aria-hidden="true" className="text-accent">→</span>
                    <span>{punkt}</span>
                  </li>
                ))}
              </ul>
            )}
            {abschnitt.tabelle && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full min-w-[34rem] border-collapse text-left font-card-body text-sm">
                  <thead>
                    <tr>
                      {abschnitt.tabelle.kopf.map((k) => (
                        <th key={k} scope="col" className="border-b border-white/10 p-3 font-semibold text-ink">{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {abschnitt.tabelle.zeilen.map((zeile, zeileIndex) => (
                      <tr key={`${zeileIndex}-${zeile[0]}`}>
                        {zeile.map((zelle, i) =>
                          i === 0 ? (
                            <th key={i} scope="row" className="border-b border-white/5 p-3 align-top font-semibold text-ink">{zelle}</th>
                          ) : (
                            <td key={i} className="border-b border-white/5 p-3 align-top text-body">{zelle}</td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {abschnitt.tabelle.hinweis && (
                  <p className="p-3 text-xs text-muted">{abschnitt.tabelle.hinweis}</p>
                )}
              </div>
            )}
            {abschnitt.links && (
              <ul className="mt-5 flex flex-col gap-2 text-sm">
                {abschnitt.links.map((link) => (
                  <li key={link.href}>
                    <TextLink link={link} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {artikel.offenlegung && (
          <aside aria-label="Offenlegung" className="mt-14 rounded-2xl border border-white/10 p-5 font-card-body text-sm leading-relaxed text-muted">
            {artikel.offenlegung.map((satz, satzIndex) => (
              <p key={`${satzIndex}-${satz}`}>{satz}</p>
            ))}
          </aside>
        )}

        <footer className="mt-10 border-t border-white/10 pt-6 font-card-body text-sm leading-relaxed text-muted">
          <p>
            Autor:{" "}
            <Link href="/dennis-beichert" className="font-semibold text-ink underline-offset-4 hover:underline">
              {autorZeile}
            </Link>
          </p>
        </footer>
      </article>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <div className="glass-panel rounded-3xl p-10 text-center">
          <h2 className="text-2xl sm:text-3xl">{artikel.cta.titel}</h2>
          <p className="mx-auto mt-4 max-w-xl font-card-body text-sm leading-relaxed text-body sm:text-base">{artikel.cta.text}</p>
          <Link
            href={artikel.cta.href}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-ink transition-transform hover:scale-[1.03]"
          >
            {artikel.cta.label}
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-24">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-accent">Weiterlesen</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {artikel.weiter.map((link) => (
            <Link key={link.href} href={link.href} className="glass-panel rounded-2xl p-5 text-sm transition-colors hover:border-accent/60">
              {link.label}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
