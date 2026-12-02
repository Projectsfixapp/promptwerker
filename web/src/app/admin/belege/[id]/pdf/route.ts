import { istAngemeldet } from "@/lib/admin/auth";
import { beleg, einstellungen, festesPdf, kunde } from "@/lib/admin/store";
import { belegPdfBuffer } from "@/lib/admin/renderPdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await istAngemeldet())) return new Response("Nicht angemeldet", { status: 401 });
  const { id } = await params;
  const b = await beleg(id);
  if (!b) return new Response("Nicht gefunden", { status: 404 });
  let pdf: Buffer;
  if (b.status !== "entwurf") {
    // Festgeschrieben: nur die abgelegte, verbindliche Fassung ausliefern.
    const fest = await festesPdf(b.nummer);
    if (!fest) return new Response("Festgeschriebenes PDF fehlt in der Ablage", { status: 500 });
    pdf = fest;
  } else {
    const k = await kunde(b.kundeId);
    if (!k) return new Response("Kunde fehlt", { status: 404 });
    pdf = await belegPdfBuffer({ beleg: b, kunde: k, einst: await einstellungen() });
  }
  const name = `${b.typ === "angebot" ? "Angebot" : "Rechnung"}_${b.nummer || "Entwurf"}.pdf`;
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${name}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
