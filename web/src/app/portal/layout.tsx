import type { Metadata } from "next";

/* Portal ist intern (robots.txt sperrt /portal/). noindex zusätzlich, damit
   die Seite nicht mit Canonical auf die Startseite im Index landet. */
export const metadata: Metadata = {
  title: "Portal",
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
