import Link from "next/link";
import { notFound } from "next/navigation";
import { beleg, kunde } from "@/lib/admin/store";
import { datumDe, euro, summen } from "@/lib/admin/betraege";
import { anbieter } from "@/lib/legal";
import { istSmtpKonfiguriert } from "@/lib/mailer";
import Rahmen from "../../Rahmen";
import { belegSpeichernAction, festschreibenAction, kopierenAction, sendenAction, statusAction } from "../../actions";
import { feld, knopf, knopfLeise, knopfLime, label, Karte, Kopf, Meldung, Status } from "../../ui";
import Positionen from "./Positionen";

type SP = { fehler?: string; ok?: string };

export default async function BelegSeite({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const { id } = await params;
  const sp = await searchParams;
  return (
    <Rahmen>
      <Inhalt id={id} {...sp} />
    </Rahmen>
  );
}

function euroEingabe(cent: number): string {
  return cent ? (cent / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";
}

async function Inhalt({ id, fehler, ok }: { id: string } & SP) {
  const b = await beleg(id);
  if (!b) notFound();
  const k = await kunde(b.kundeId);
  const entwurf = b.status === "entwurf";
  const art = b.typ === "angebot" ? "Angebot" : "Rechnung";
  const sum = summen(b);
  const kursIds = [...new Set(b.positionen.map((p) => p.kursId))].filter((x) => /^K\d\d$/.test(x));
  const programm = b.positionen.some((p) => p.kursId.startsWith("PROGRAMM"));
  const onepager = programm ? [] : kursIds;
  const anrede = k?.anrede && k.ansprechpartner
    ? `${k.anrede === "Herr" ? "Sehr geehrter Herr" : "Sehr geehrte Frau"} ${k.ansprechpartner.split(" ").slice(-1)[0]},`
    : "Sehr geehrte Damen und Herren,";
  const mailText =
    b.typ === "angebot"
      ? `${anrede}\n\nanbei erhalten Sie mein Angebot ${b.nummer}${onepager.length ? " sowie das Kursblatt zum Inhalt" : ""}. Der Kurs ist ein Baustein von NOW2NEXT, dem Transformationsprogramm von promptwerker.\n\nFür Rückfragen und die Terminabstimmung bin ich gern für Sie da.\n\nMit freundlichen Grüßen\n${anbieter.person}\npromptwerker\nTel. ${anbieter.telefon}\n${anbieter.email}`
      : `${anrede}\n\nanbei erhalten Sie die Rechnung ${b.nummer}. Vielen Dank für die gute Zusammenarbeit.\n\nMit freundlichen Grüßen\n${anbieter.person}\npromptwerker\nTel. ${anbieter.telefon}\n${anbieter.email}`;

  return (
    <>
      <Kopf
        titel={`${art} ${b.nummer || "(Entwurf)"}`}
        unter={`${k?.firma ?? "Kunde fehlt"} · netto ${euro(sum.netto)} · brutto ${euro(sum.brutto)}${b.datum ? ` · ${datumDe(b.datum)}` : ""}`}
        rechts={<Status wert={b.status} />}
      />
      <Meldung fehler={fehler} ok={ok} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Karte>
            <form action={belegSpeichernAction} className="space-y-4">
              <input type="hidden" name="id" value={b.id} />
              <fieldset disabled={!entwurf} className="space-y-4">
                <div>
                  <label htmlFor="betreff" className={label}>Betreff</label>
                  <input id="betreff" name="betreff" defaultValue={b.betreff} className={feld} />
                </div>
                <div>
                  <label htmlFor="einleitung" className={label}>Einleitung (nach der Anrede; Leerzeile = neuer Absatz)</label>
                  <textarea id="einleitung" name="einleitung" rows={4} defaultValue={b.einleitung} className={feld} />
                </div>
                <div>
                  <p className={label}>Positionen (Preise netto)</p>
                  <Positionen
                    gesperrt={!entwurf}
                    start={b.positionen.map((p) => ({ kursId: p.kursId, titel: p.titel, beschreibung: p.beschreibung, menge: String(p.menge).replace(".", ","), einheit: p.einheit, preis: euroEingabe(p.einzelpreisCent) }))}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="rabattProzent" className={label}>Nachlass %</label>
                    <input id="rabattProzent" name="rabattProzent" defaultValue={String(b.rabattProzent).replace(".", ",")} className={feld} inputMode="decimal" />
                  </div>
                  <div>
                    <label htmlFor="ustSatz" className={label}>USt.</label>
                    <select id="ustSatz" name="ustSatz" defaultValue={String(b.ustSatz)} className={feld}>
                      <option value="19">19 %</option><option value="7">7 %</option><option value="0">0 % (Hinweis nötig)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="zahlungszielTage" className={label}>Zahlungsziel Tage</label>
                    <input id="zahlungszielTage" name="zahlungszielTage" type="number" min={0} max={120} defaultValue={b.zahlungszielTage} className={feld} />
                  </div>
                </div>
                {b.typ === "angebot" ? (
                  <div>
                    <label htmlFor="gueltigBis" className={label}>Angebot gültig bis</label>
                    <input id="gueltigBis" name="gueltigBis" type="date" defaultValue={b.gueltigBis} className={feld} />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="leistungszeitraum" className={label}>Leistungsdatum oder -zeitraum (Pflicht)</label>
                    <input id="leistungszeitraum" name="leistungszeitraum" placeholder="z. B. Kurstag K01 am 15.01.2027" defaultValue={b.leistungszeitraum} className={feld} />
                  </div>
                )}
                <div>
                  <label htmlFor="steuerhinweis" className={label}>Steuerhinweis (nur bei Bedarf, z. B. Reverse Charge)</label>
                  <input id="steuerhinweis" name="steuerhinweis" defaultValue={b.steuerhinweis} className={feld} />
                </div>
                <div>
                  <label htmlFor="schluss" className={label}>Schlusstext</label>
                  <textarea id="schluss" name="schluss" rows={3} defaultValue={b.schluss} className={feld} />
                </div>
                {entwurf ? <button type="submit" className={knopf}>Speichern und Vorschau aktualisieren</button> : null}
              </fieldset>
            </form>
          </Karte>

          {entwurf ? (
            <Karte className="border-[#B8FF35]">
              <h2 className="mb-2 font-[family-name:var(--font-disket)] text-base font-bold">1. Kontrollieren und festschreiben</h2>
              <p className="mb-3 text-sm text-[#46506A]">
                Vorher speichern. Beim Festschreiben wird die fortlaufende {art === "Rechnung" ? "Rechnungs" : "Angebots"}nummer vergeben und das Datum gesetzt; danach ist der Beleg nicht mehr änderbar.
              </p>
              <form action={festschreibenAction} className="space-y-3">
                <input type="hidden" name="id" value={b.id} />
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" name="geprueft" value="ja" required className="mt-1" />
                  Ich habe die Vorschau rechts kontrolliert (Kunde, Kurs, Preise, Texte).
                </label>
                <button className={knopfLime}>Festschreiben</button>
              </form>
            </Karte>
          ) : null}

          {!entwurf && b.status !== "storniert" ? (
            <Karte className="border-[#B8FF35]">
              <h2 className="mb-2 font-[family-name:var(--font-disket)] text-base font-bold">2. An den Kunden senden</h2>
              {!istSmtpKonfiguriert() ? <p className="mb-3 text-sm text-[#B42318]">SMTP nicht konfiguriert, Versand gesperrt.</p> : null}
              <form action={sendenAction} className="space-y-3">
                <input type="hidden" name="id" value={b.id} />
                <div>
                  <label htmlFor="an" className={label}>An</label>
                  <input id="an" name="an" type="email" required defaultValue={k?.email ?? ""} className={feld} />
                </div>
                <div>
                  <label htmlFor="mbetreff" className={label}>Betreff</label>
                  <input id="mbetreff" name="betreff" defaultValue={`${art} ${b.nummer} · promptwerker`} className={feld} />
                </div>
                <div>
                  <label htmlFor="text" className={label}>Nachricht</label>
                  <textarea id="text" name="text" rows={10} defaultValue={mailText} className={feld} />
                </div>
                <div className="text-sm">
                  <p className={label}>Anhänge</p>
                  <p>✓ {art}_{b.nummer}.pdf</p>
                  {onepager.map((kid) => (
                    <label key={kid} className="flex items-center gap-2">
                      <input type="checkbox" name="onepager" value={kid} defaultChecked={b.typ === "angebot"} /> Kursblatt {kid}
                    </label>
                  ))}
                </div>
                <button className={knopfLime}>Jetzt senden</button>
              </form>
              {b.versand.length > 0 ? (
                <div className="mt-4 border-t border-[#EEF2F8] pt-3 text-xs text-[#46506A]">
                  <p className="font-semibold">Versandprotokoll</p>
                  {b.versand.map((v) => (
                    <p key={v.zeit}>{new Date(v.zeit).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })} an {v.an}: {v.anhaenge.join(", ")}</p>
                  ))}
                </div>
              ) : null}
            </Karte>
          ) : null}

          <Karte>
            <div className="flex flex-wrap gap-2">
              {b.typ === "angebot" && !entwurf ? (
                <>
                  <form action={statusAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="angenommen" /><button className={knopfLeise}>Angenommen</button></form>
                  <form action={statusAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="abgelehnt" /><button className={knopfLeise}>Abgelehnt</button></form>
                  <form action={kopierenAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="als" value="rechnung" /><button className={knopf}>Rechnung daraus erstellen</button></form>
                </>
              ) : null}
              {b.typ === "rechnung" && !entwurf ? (
                <>
                  <form action={statusAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="bezahlt" /><button className={knopfLeise}>Bezahlt</button></form>
                  <form action={statusAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="storniert" /><button className={knopfLeise}>Storniert</button></form>
                </>
              ) : null}
              <form action={kopierenAction}><input type="hidden" name="id" value={b.id} /><button className={knopfLeise}>Als neuen Entwurf kopieren</button></form>
              {k ? <Link href={`/admin/kunden/${k.id}`} className={knopfLeise}>Zum Kunden</Link> : null}
            </div>
          </Karte>
        </div>

        <div className="xl:sticky xl:top-4 xl:self-start">
          <Karte className="p-2">
            <div className="flex items-center justify-between px-2 pb-2 text-sm">
              <span className="font-semibold">Vorschau (PDF)</span>
              <a href={`/admin/belege/${b.id}/pdf`} target="_blank" rel="noopener" className="font-semibold text-[#3F6212] hover:underline">in neuem Tab öffnen</a>
            </div>
            <iframe key={b.geaendert} title="PDF-Vorschau" src={`/admin/belege/${b.id}/pdf?v=${encodeURIComponent(b.geaendert)}`} className="h-[80vh] w-full rounded-xl border border-[#EEF2F8]" />
          </Karte>
        </div>
      </div>
    </>
  );
}
