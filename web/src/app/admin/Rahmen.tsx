import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { logoutAction } from "./actions";
import { Nav } from "./ui";

/* Geschützter Rahmen: jede Admin-Seite außer /admin/login wird darin
   gerendert. requireAdmin leitet ohne gültige Sitzung zum Login um. */
export default async function Rahmen({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="bg-[#060B18]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/logo-promptwerker.png" alt="promptwerker" className="h-auto w-36" />
            <span className="font-[family-name:var(--font-disket)] text-sm font-bold text-[#B8FF35]">ADMIN</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Nav />
            <form action={logoutAction}>
              <button className="rounded-full px-3 py-1.5 text-sm text-[#AAB6CF] hover:text-white">Abmelden</button>
            </form>
          </div>
        </div>
        <div className="h-1 bg-[#B8FF35]" />
      </header>
      <main id="inhalt" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}
