/* Gemeinsame Einträge und Symbole für die Glas-Tab-Navigation im Kopf
   (KopfTabs, in Nav.tsx) und im Seitenfuß (FussTabs, in Footer.tsx). */

export type TabSchluessel = "start" | "leistungen" | "ueber-uns" | "speaker" | "termin" | "kontakt";

export type TabEintrag = { schluessel: TabSchluessel; href: string; label: string };

export const TABS: Record<TabSchluessel, TabEintrag> = {
  start: { schluessel: "start", href: "/", label: "Start" },
  leistungen: { schluessel: "leistungen", href: "/#topics-section", label: "Leistungen" },
  "ueber-uns": { schluessel: "ueber-uns", href: "/ueber-uns", label: "Über uns" },
  speaker: { schluessel: "speaker", href: "/dennis-beichert", label: "Speaker" },
  termin: { schluessel: "termin", href: "/?termin=1", label: "Termin" },
  kontakt: { schluessel: "kontakt", href: "/?kontakt=1", label: "Kontakt" },
};

/** Kontakt/Termin auf der Startseite: Shell öffnet das Overlay weich
    (Ereignis "pw-kontakt" bzw. "pw-termin"). Ohne Zuhörer läuft der Link
    normal auf /?kontakt=1 bzw. /?termin=1, wo SiteShell beim Mount öffnet. */
export function ueberlagerungAbfangen(event: React.MouseEvent, schluessel: TabSchluessel) {
  if (schluessel !== "kontakt" && schluessel !== "termin") return;
  const abgefangen = !window.dispatchEvent(new Event(`pw-${schluessel}`, { cancelable: true }));
  if (abgefangen) event.preventDefault();
}

/** Welcher Tab gehört zur aktuellen Seite? */
export function aktiverTab(pfad: string): TabSchluessel | null {
  if (pfad === "/") return "start";
  if (pfad.startsWith("/leistungen")) return "leistungen";
  if (pfad.startsWith("/ueber-uns")) return "ueber-uns";
  if (pfad.startsWith("/dennis-beichert")) return "speaker";
  return null;
}

const pfade: Record<TabSchluessel, React.ReactNode> = {
  start: (
    <>
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6 9v10h12V9" />
      <path d="M10 19v-5h4v5" />
    </>
  ),
  leistungen: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  "ueber-uns": (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </>
  ),
  speaker: (
    <>
      <rect x="9" y="3.5" width="6" height="11" rx="3" />
      <path d="M6 11.5a6 6 0 0 0 12 0" />
      <path d="M12 17.5V21" />
    </>
  ),
  termin: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16" />
      <path d="M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  kontakt: (
    <>
      <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17H11l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5Z" />
    </>
  ),
};

export function TabSymbol({ schluessel, groesse = 18 }: { schluessel: TabSchluessel; groesse?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={groesse}
      height={groesse}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {pfade[schluessel]}
    </svg>
  );
}
