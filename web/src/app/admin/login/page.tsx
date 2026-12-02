import { redirect } from "next/navigation";
import { adminAktiv, istAngemeldet } from "@/lib/admin/auth";
import { loginAction } from "../actions";
import { feld, knopfLime, label, Meldung } from "../ui";

export default async function LoginSeite({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  if (await istAngemeldet()) redirect("/admin");
  const { code } = await searchParams;
  // Nur feste Meldungen, nie freien Text aus der URL (sonst Content-Spoofing).
  const fehler = code === "falsch" ? "Passwort falsch." : code === "gesperrt" ? "Zu viele Versuche. Bitte 15 Minuten warten." : undefined;
  return (
    <main id="inhalt" className="flex min-h-full items-center justify-center bg-[#060B18] px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-[#22304F] bg-[#0E1830] p-8">
        <img src="/logo-promptwerker.png" alt="promptwerker" className="mb-6 h-auto w-48" />
        <h1 className="mb-6 font-[family-name:var(--font-disket)] text-xl font-bold text-[#B8FF35]">Admin</h1>
        {!adminAktiv() ? (
          <p className="text-sm text-[#AAB6CF]">Admin-Bereich ist nicht eingerichtet (ADMIN_PASSWORD und ADMIN_SECRET fehlen).</p>
        ) : (
          <form action={loginAction} className="space-y-4">
            <Meldung fehler={fehler} />
            <div>
              <label htmlFor="passwort" className={`${label} text-[#AAB6CF]`}>Passwort</label>
              <input id="passwort" name="passwort" type="password" required autoComplete="current-password" className={feld} />
            </div>
            <button type="submit" className={`${knopfLime} w-full`}>Anmelden</button>
          </form>
        )}
      </div>
    </main>
  );
}
