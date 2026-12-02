import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/* Anmeldung für den Admin-Bereich: ein Passwort (ADMIN_PASSWORD), ein
   signiertes Sitzungs-Cookie (HMAC mit ADMIN_SECRET), 12 Stunden gültig.
   Fehlt eine der beiden Variablen, ist der Admin-Bereich abgeschaltet. */

export const COOKIE = "pw_admin";
const DAUER_MS = 12 * 60 * 60 * 1000;

export function adminAktiv(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SECRET && process.env.ADMIN_SECRET.length >= 32);
}

function signatur(wert: string): string {
  return createHmac("sha256", process.env.ADMIN_SECRET as string).update(wert).digest("base64url");
}

function gleich(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function pruefePasswort(eingabe: string): boolean {
  if (!adminAktiv()) return false;
  const soll = createHmac("sha256", "pw").update(process.env.ADMIN_PASSWORD as string).digest();
  const ist = createHmac("sha256", "pw").update(eingabe).digest();
  return timingSafeEqual(soll, ist);
}

export function erzeugeSitzung(): string {
  const ablauf = String(Date.now() + DAUER_MS);
  return `${ablauf}.${signatur(ablauf)}`;
}

export function sitzungGueltig(wert: string | undefined): boolean {
  if (!wert || !adminAktiv()) return false;
  const [ablauf, sig] = wert.split(".");
  if (!ablauf || !sig || !/^\d+$/.test(ablauf)) return false;
  if (!gleich(sig, signatur(ablauf))) return false;
  return Number(ablauf) > Date.now();
}

export async function istAngemeldet(): Promise<boolean> {
  const c = await cookies();
  return sitzungGueltig(c.get(COOKIE)?.value);
}

/* In JEDER Admin-Seite, Server-Aktion und Route aufrufen. */
export async function requireAdmin(): Promise<void> {
  if (!(await istAngemeldet())) redirect("/admin/login");
}

export const cookieOptionen = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production" && process.env.ADMIN_COOKIE_UNSICHER !== "1",
  path: "/admin",
  maxAge: DAUER_MS / 1000,
};

/* Einfache Bremse gegen Passwortraten (Arbeitsspeicher, pro IP). */
const versuche = new Map<string, { n: number; seit: number }>();
const FENSTER = 15 * 60 * 1000;
let gesamt = { n: 0, seit: Date.now() };
export function loginErlaubt(ip: string): boolean {
  const jetzt = Date.now();
  for (const [k, v] of versuche) if (jetzt - v.seit > FENSTER) versuche.delete(k);
  if (jetzt - gesamt.seit > FENSTER) gesamt = { n: 0, seit: jetzt };
  // Obergrenze über alle Adressen: bremst auch wechselnde IPs.
  if (gesamt.n >= 50) return false;
  const e = versuche.get(ip);
  return !e || e.n < 8;
}
export function loginFehlschlag(ip: string): void {
  gesamt.n += 1;
  const e = versuche.get(ip);
  if (!e || Date.now() - e.seit > FENSTER) versuche.set(ip, { n: 1, seit: Date.now() });
  else e.n += 1;
}
