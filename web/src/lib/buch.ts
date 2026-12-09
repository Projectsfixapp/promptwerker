/* Buch von Dennis Beichert — Daten für die Buchkarte auf /dennis-beichert.

   Übergangslösung bis zur Listung im BoD-Buchshop: Sobald BoD den Titel
   führt, ersetzt das BoD-Shop-Widget (myBoD → Weitere Leistungen →
   Shop-Widget) bzw. ein Link darauf diese Karte. Dann `shopUrl` setzen und
   `status` auf "lieferbar" stellen; die Karte zeigt den Kaufen-Button erst,
   wenn `shopUrl` gesetzt ist. Verkäufe über den BoD-Buchshop bringen 50 %
   mehr Honorar als andere Vertriebswege. */

export type BuchStatus = "erscheint" | "lieferbar";

export const buch = {
  titel: "Dein Chaos hat jetzt KI.",
  untertitel: "Wie du KI im Unternehmen sinnvoll einsetzt.",
  isbn: "978-3-6967-5876-9",
  preis: "19,99 €",
  seiten: 124,
  format: "Paperback, 15,5 × 22 cm",
  verlag: "BoD · Books on Demand",
  status: "lieferbar" as BuchStatus,
  shopUrl: "https://buchshop.bod.de/dein-chaos-hat-jetzt-ki-dennis-beichert-9783696758769" as string | null,
  /* Amazon + Thalia live geprüft 30.11.2026 (Titel, ISBN, Preis, Warenkorb). */
  amazonUrl: "https://www.amazon.de/dp/3696758760",
  thaliaUrl: "https://www.thalia.de/shop/home/artikeldetails/A1082772591",
  cover: "/buch/dein-chaos-hat-jetzt-ki-cover.webp",
  coverBreite: 600,
  coverHoehe: 910,
  coverAlt:
    "Buchcover „Dein Chaos hat jetzt KI.“ von Dennis Beichert: gelber Umschlag, darauf eine überquellende Ablage mit Papierstapeln und einem orangefarbenen KI-Etikett",
  kurztext:
    "KI gekauft. Problem geblieben? Ich betreibe meinen eigenen Onlineshop mit KI-Agenten und habe dabei fast jeden Fehler selbst gemacht. Dieses Buch zeigt Inhabern, Führungskräften und Teams in kleinen und mittleren Unternehmen, wie KI im Alltag wirklich funktioniert.",
  punkte: [
    "Die richtige Aufgabe wählen, statt Werkzeuge zu sammeln",
    "Wissen verlässlich machen, Datenschutz und AI Act einordnen",
    "Ehrlich rechnen und das Team mitnehmen",
  ],
  bonus: "Mit 90-Tage-Plan und 12 Arbeitsblättern zum direkten Ausfüllen",
  kiHinweis: "Mit Unterstützung von KI-Agenten erarbeitet und geschrieben; das Coverbild ist KI-generiert.",
} as const;

/* Zweites Buch — nur geprüfte Stammdaten (epubli-Shop, 30.11.2026).
   Eigene Landingpage /buch/der-neue-kollege (QR-Ziel im Buch). */
export const zweitesBuch = {
  titel: "Der neue Kollege aus dem Valley",
  untertitel: "Ist dein Job noch sicher?",
  isbn: "978-3-565-89271-6",
  preis: "24,99 €",
  seiten: 312,
  verlag: "epubli",
  shopUrl: "https://www.epubli.com/shop/der-neue-kollege-aus-dem-valley-9783565892716",
  amazonUrl: "https://www.amazon.de/dp/3565892714",
  thaliaUrl: "https://www.thalia.de/shop/home/artikeldetails/A1082805166",
  landingpage: "/buch/der-neue-kollege",
  /* Frontcover aus dem E-Book-Cover (fachbuch-ops/ebook/ausgabe), 600 px breit. */
  cover: "/buch/der-neue-kollege-aus-dem-valley-cover.webp",
  coverBreite: 600,
  coverHoehe: 912,
  coverAlt:
    "Buchcover „Der neue Kollege aus dem Valley. Ist dein Job noch sicher?“ von Dennis Beichert: roter Umschlag mit weißer Schrift, darauf eine Kaffeetasse mit der Aufschrift California",
  kurztext:
    "Für Menschen, die angestellt arbeiten: was KI-Agenten heute können und wo sie scheitern, was Studien über Jobverluste tatsächlich belegen, welche Fähigkeiten zählen und welche Rechte und Förderungen es gibt.",
  bonus: "Mit Selbsttest, Arbeitsbuch und 90-Tage-Plan",
} as const;

/* Einträge zu Autor und Büchern auf Buchplattformen (für sameAs und /buch).
   Geprüft 09.12.2026: Open Library 200, Amazon-Autorenseite auf der
   Chaos-Produktseite verlinkt; Goodreads am 06.12. angelegt (Abruf per
   Skript liefert dort nur eine Bot-Seite). Google Books führt nur „Chaos“. */
export const autorProfile = {
  amazon: "https://www.amazon.de/stores/author/B0HT98FBSN",
  goodreads: "https://www.goodreads.com/author/show/74080868.Dennis_Beichert",
  openLibrary: "https://openlibrary.org/authors/OL16875679A",
} as const;

export const buchProfile = {
  chaos: {
    openLibrary: "https://openlibrary.org/books/OL63465332M",
    googleBooks: "https://books.google.de/books?id=elExEgAAQBAJ",
  },
  valley: {
    openLibrary: "https://openlibrary.org/books/OL63465462M",
  },
} as const;
