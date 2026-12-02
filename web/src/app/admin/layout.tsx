import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const dynamic = "force-dynamic";

/* Das Root-Layout zeichnet Logo, Navigation und Footer der Website auf jede
   Seite. Der Admin-Bereich legt sich als eigene, scrollbare Fläche darüber. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[200] overflow-y-auto bg-[#EEF2F8] font-[family-name:var(--font-plex)] text-[#0A1226]">
      {children}
    </div>
  );
}
