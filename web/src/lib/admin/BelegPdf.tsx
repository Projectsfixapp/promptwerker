import path from "node:path";
import { Document, Page, View, Text, Image, Font, StyleSheet } from "@react-pdf/renderer";
import { anbieter } from "../legal";
import type { Beleg, Kunde, Einstellungen } from "./store";
import { KURSE, kursById, PROGRAMM } from "./katalog";
import { summen, euro, datumDe } from "./betraege";

/* PDF-Vorlage für Angebot und Rechnung im promptwerker-/NOW2NEXT-Stil:
   Navy #060B18, Lime #B8FF35, Überschriften Disket Mono, Text Archivo. */

/* Relative Pfade (Arbeitsverzeichnis = web/ bzw. /app im Container):
   absolute Windows-Pfade ("C:\...") hält react-pdf für eine URL. */
const ASSETS = "assets";
const FONTS_PUBLIC = path.posix.join("public", "fonts");

let registriert = false;
function schriften() {
  if (registriert) return;
  Font.register({ family: "Archivo", fonts: [
    { src: path.posix.join(ASSETS, "fonts", "Archivo-Regular.ttf"), fontWeight: 400 },
    { src: path.posix.join(ASSETS, "fonts", "Archivo-SemiBold.ttf"), fontWeight: 600 },
    { src: path.posix.join(ASSETS, "fonts", "Archivo-Bold.ttf"), fontWeight: 700 },
  ] });
  Font.register({ family: "Disket", fonts: [
    { src: path.posix.join(FONTS_PUBLIC, "Disket-Mono-Regular.ttf"), fontWeight: 400 },
    { src: path.posix.join(FONTS_PUBLIC, "Disket-Mono-Bold.ttf"), fontWeight: 700 },
  ] });
  Font.registerHyphenationCallback((wort) => [wort]);
  registriert = true;
}

const C = {
  navy: "#060B18", navy2: "#0E1830", lime: "#B8FF35", limeDeep: "#3F6212",
  ink: "#0A1226", body: "#46506A", muted: "#7A86A4", line: "#CDD5E3", card: "#F4F7FB",
};

const s = StyleSheet.create({
  page: { fontFamily: "Archivo", fontSize: 9.5, color: C.ink, paddingBottom: 78, lineHeight: 1.4 },
  band: { backgroundColor: C.navy, height: 92, paddingHorizontal: 50, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  logo: { width: 160, height: 24, objectFit: "contain" },
  bandRechts: { alignItems: "flex-end" },
  bandTyp: { fontFamily: "Disket", fontWeight: 700, fontSize: 20, color: C.lime, letterSpacing: 1 },
  bandNr: { fontFamily: "Disket", fontSize: 9, color: "#AAB6CF", marginTop: 6 },
  limeLinie: { height: 4, backgroundColor: C.lime },
  inhalt: { paddingHorizontal: 50, paddingTop: 22 },
  kopf: { flexDirection: "row", justifyContent: "space-between", marginBottom: 22 },
  absZeile: { fontSize: 6.5, color: C.muted, marginBottom: 6, textDecoration: "underline" },
  adresse: { width: 250, fontSize: 10, lineHeight: 1.45 },
  infoBox: { width: 190 },
  infoZeile: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 1.5, borderBottomWidth: 0.5, borderBottomColor: C.line },
  infoL: { color: C.body, fontSize: 8.5 },
  infoR: { fontSize: 8.5, fontWeight: 600 },
  betreff: { fontFamily: "Disket", fontWeight: 700, fontSize: 13, marginBottom: 10, color: C.ink },
  absatz: { marginBottom: 8, color: C.ink },
  kursKarte: { backgroundColor: C.card, borderLeftWidth: 4, borderLeftColor: C.lime, padding: 10, marginBottom: 8 },
  kursKopf: { fontFamily: "Disket", fontWeight: 700, fontSize: 10, color: C.ink },
  kursFrage: { fontSize: 9, color: C.limeDeep, fontWeight: 600, marginTop: 2, marginBottom: 4 },
  kursText: { fontSize: 8.5, color: C.body },
  bullet: { flexDirection: "row", marginTop: 1.5 },
  bulletPunkt: { width: 9, color: C.limeDeep, fontWeight: 700, fontSize: 8.5 },
  bulletText: { flex: 1, fontSize: 8.5, color: C.ink },
  tabKopf: { flexDirection: "row", backgroundColor: C.navy, color: "#F3F6FC", paddingVertical: 5, paddingHorizontal: 6, marginTop: 8 },
  tabZeile: { flexDirection: "row", paddingVertical: 6, paddingHorizontal: 6, borderBottomWidth: 0.5, borderBottomColor: C.line },
  th: { fontSize: 7.5, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase" },
  cPos: { width: 22 }, cText: { flex: 1, paddingRight: 8 }, cMenge: { width: 62, textAlign: "right" }, cEp: { width: 70, textAlign: "right" }, cGp: { width: 74, textAlign: "right" },
  posTitel: { fontWeight: 700, fontSize: 9 },
  posBeschr: { fontSize: 8, color: C.body, marginTop: 1.5 },
  summen: { alignSelf: "flex-end", width: 230, marginTop: 8 },
  sumZeile: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 2 },
  sumEnd: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, paddingHorizontal: 6, backgroundColor: C.lime, marginTop: 3 },
  sumEndT: { fontFamily: "Disket", fontWeight: 700, fontSize: 10.5 },
  abschnittTitel: { fontFamily: "Disket", fontWeight: 700, fontSize: 9, color: C.limeDeep, letterSpacing: 1, marginTop: 14, marginBottom: 4, textTransform: "uppercase" },
  kette: { flexDirection: "row", marginTop: 4, marginBottom: 4 },
  glied: { flex: 1, height: 18, marginRight: 2, borderWidth: 0.75, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  gliedAn: { backgroundColor: C.lime, borderColor: C.lime },
  gliedT: { fontFamily: "Disket", fontSize: 7, color: C.muted },
  gliedTAn: { color: C.ink, fontWeight: 700 },
  gruss: { marginTop: 14 },
  name: { fontFamily: "Disket", fontWeight: 700, fontSize: 11, marginTop: 16 },
  fuss: { position: "absolute", left: 0, right: 0, bottom: 0, height: 62, backgroundColor: C.navy, paddingHorizontal: 50, paddingTop: 10, flexDirection: "row", justifyContent: "space-between" },
  fussSpalte: { fontSize: 6.8, color: "#AAB6CF", lineHeight: 1.45 },
  fussStark: { color: "#F3F6FC", fontWeight: 600 },
  seite: { position: "absolute", right: 50, bottom: 68, fontSize: 7, color: C.muted },
  platzhalter: { color: "#B42318" },
});

/* Adresszeile; Platzhalter wie "[Firma]" rot. */
function Ph({ t }: { t: string }) {
  return <Text style={t.startsWith("[") ? s.platzhalter : undefined}>{t}</Text>;
}

function Bullet({ children }: { children: string }) {
  return (
    <View style={s.bullet}>
      <Text style={s.bulletPunkt}>›</Text>
      <Text style={s.bulletText}>{children}</Text>
    </View>
  );
}

export type BelegPdfDaten = {
  beleg: Beleg;
  kunde: Pick<Kunde, "firma" | "ansprechpartner" | "anrede" | "strasse" | "plz" | "ort" | "land" | "ustId">;
  einst: Einstellungen;
  vorlage?: boolean; // Platzhalter rot hervorheben, "Vorlage" im Kopf
};

function anredeZeile(k: BelegPdfDaten["kunde"]): string {
  if (k.anrede === "Herr" && k.ansprechpartner) return `Sehr geehrter Herr ${k.ansprechpartner.split(" ").slice(-1)[0]},`;
  if (k.anrede === "Frau" && k.ansprechpartner) return `Sehr geehrte Frau ${k.ansprechpartner.split(" ").slice(-1)[0]},`;
  return "Sehr geehrte Damen und Herren,";
}

export function BelegPdf({ beleg: b, kunde: k, einst, vorlage }: BelegPdfDaten) {
  schriften();
  const istAngebot = b.typ === "angebot";
  const sum = summen(b);
  const kursIds = new Set(b.positionen.map((p) => p.kursId).filter(Boolean));
  const programm = [...kursIds].some((id) => id.startsWith("PROGRAMM"));
  const kurse = programm ? [] : KURSE.filter((x) => kursIds.has(x.id));
  const imKette = (id: string) => programm || kursIds.has(id);
  const nummer = b.nummer || (vorlage ? (istAngebot ? "AN-JJJJ-NNN" : "RE-JJJJ-NNN") : "ENTWURF");
  const leer = vorlage && sum.netto === 0;
  const rot = leer ? s.platzhalter : {};

  const info: [string, string][] = istAngebot
    ? [["Angebotsnr.", nummer], ["Datum", b.datum ? datumDe(b.datum) : "[Datum]"], ["Gültig bis", b.gueltigBis ? datumDe(b.gueltigBis) : "[Datum]"]]
    : [["Rechnungsnr.", nummer], ["Rechnungsdatum", b.datum ? datumDe(b.datum) : "[Datum]"], ["Leistung", b.leistungszeitraum || "[Leistungszeitraum]"]];
  if (k.ustId) info.push(["Ihre USt-IdNr.", k.ustId]);
  info.push(["Ansprechpartner", anbieter.person], ["Telefon", anbieter.telefon], ["E-Mail", anbieter.email]);

  const bankOk = einst.iban && einst.bank;

  return (
    <Document title={`${istAngebot ? "Angebot" : "Rechnung"} ${nummer}`} author={anbieter.person} creator="promptwerker" producer="promptwerker" language="de-DE">
      <Page size="A4" style={s.page}>
        <View style={s.band} fixed>
          {/* react-pdf Image kennt kein alt; Logo ist Dekoration im Kopf */}
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={path.posix.join(ASSETS, "logo-light.png")} style={s.logo} />
          <View style={s.bandRechts}>
            <Text style={s.bandTyp}>{istAngebot ? "ANGEBOT" : "RECHNUNG"}</Text>
            <Text style={s.bandNr}>{vorlage ? `VORLAGE · ${nummer}` : nummer}</Text>
          </View>
        </View>
        <View style={s.limeLinie} fixed />

        <View style={s.inhalt}>
          <View style={s.kopf}>
            <View style={s.adresse}>
              <Text style={s.absZeile}>{anbieter.firma} · {anbieter.strasse} · {anbieter.plz} {anbieter.ort}</Text>
              <Ph t={k.firma} />
              {k.ansprechpartner ? <Ph t={`${k.anrede ? k.anrede + " " : ""}${k.ansprechpartner}`} /> : null}
              <Ph t={k.strasse} />
              <Ph t={`${k.plz} ${k.ort}`.trim()} />
              {k.land && k.land !== "Deutschland" ? <Text>{k.land}</Text> : null}
            </View>
            <View style={s.infoBox}>
              {info.map(([l, r]) => (
                <View key={l} style={s.infoZeile}>
                  <Text style={s.infoL}>{l}</Text>
                  <Text style={[s.infoR, r.startsWith("[") ? s.platzhalter : {}]}>{r}</Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={s.betreff}>{b.betreff}</Text>
          <Text style={s.absatz}>{anredeZeile(k)}</Text>
          {b.einleitung.split(/\n\s*\n/).filter(Boolean).map((t, i) => <Text key={i} style={s.absatz}>{t}</Text>)}

          {istAngebot && kurse.length > 0 ? (
            <View>
              {kurse.slice(0, 3).map((kurs) => (
                <View key={kurs.id} style={s.kursKarte} wrap={false}>
                  <Text style={s.kursKopf}>{kurs.id} · {kurs.titel}</Text>
                  <Text style={s.kursFrage}>{kurs.leitfrage}</Text>
                  <Text style={s.kursText}>{kurs.teaser}</Text>
                  <Text style={[s.kursText, { marginTop: 4, fontWeight: 700, color: C.ink }]}>Das bleibt im Unternehmen:</Text>
                  {kurs.ergebnisse.map((e) => <Bullet key={e}>{e}</Bullet>)}
                </View>
              ))}
              {kurse.length > 3 ? <Text style={s.kursText}>Weitere Kurse siehe Positionen und beiliegende Kursblätter.</Text> : null}
            </View>
          ) : null}

          <View style={s.tabKopf} fixed={false}>
            <Text style={[s.th, s.cPos]}>Pos</Text>
            <Text style={[s.th, s.cText]}>Leistung</Text>
            <Text style={[s.th, s.cMenge]}>Menge</Text>
            <Text style={[s.th, s.cEp]}>Einzel netto</Text>
            <Text style={[s.th, s.cGp]}>Gesamt netto</Text>
          </View>
          {b.positionen.map((p, i) => (
            <View key={i} style={s.tabZeile} wrap={false}>
              <Text style={s.cPos}>{i + 1}</Text>
              <View style={s.cText}>
                <Text style={s.posTitel}>{p.titel}</Text>
                {p.beschreibung ? <Text style={s.posBeschr}>{p.beschreibung}</Text> : null}
              </View>
              <Text style={s.cMenge}>{p.menge.toLocaleString("de-DE")} {p.einheit}</Text>
              <Text style={[s.cEp, vorlage && p.einzelpreisCent === 0 ? s.platzhalter : {}]}>{vorlage && p.einzelpreisCent === 0 ? "[Preis]" : euro(p.einzelpreisCent)}</Text>
              <Text style={[s.cGp, vorlage && p.einzelpreisCent === 0 ? s.platzhalter : {}]}>{vorlage && p.einzelpreisCent === 0 ? "[Betrag]" : euro(Math.round(p.menge * p.einzelpreisCent))}</Text>
            </View>
          ))}

          <View style={s.summen} wrap={false}>
            {sum.rabatt > 0 ? (
              <>
                <View style={s.sumZeile}><Text>Zwischensumme netto</Text><Text>{euro(sum.zwischen)}</Text></View>
                <View style={s.sumZeile}><Text>Nachlass {b.rabattProzent.toLocaleString("de-DE")} %</Text><Text>−{euro(sum.rabatt)}</Text></View>
              </>
            ) : null}
            <View style={s.sumZeile}><Text>Summe netto</Text><Text style={rot}>{vorlage && sum.netto === 0 ? "[Betrag]" : euro(sum.netto)}</Text></View>
            <View style={s.sumZeile}><Text>zzgl. USt. {b.ustSatz} %</Text><Text style={rot}>{vorlage && sum.netto === 0 ? "[Betrag]" : euro(sum.ust)}</Text></View>
            <View style={s.sumEnd}><Text style={s.sumEndT}>{istAngebot ? "Gesamt brutto" : "Rechnungsbetrag"}</Text><Text style={s.sumEndT}>{vorlage && sum.netto === 0 ? "[Betrag]" : euro(sum.brutto)}</Text></View>
            {b.steuerhinweis ? <Text style={[s.kursText, { marginTop: 4 }]}>{b.steuerhinweis}</Text> : null}
          </View>

          {istAngebot ? (
            <View wrap={false}>
              <Text style={s.abschnittTitel}>Ein Baustein der Transformation</Text>
              <Text style={s.kursText}>{PROGRAMM.baustein}</Text>
              <View style={s.kette}>
                {KURSE.map((x) => (
                  <View key={x.id} style={imKette(x.id) ? [s.glied, s.gliedAn] : s.glied}>
                    <Text style={imKette(x.id) ? [s.gliedT, s.gliedTAn] : s.gliedT}>{x.id}</Text>
                  </View>
                ))}
              </View>
              <Text style={s.abschnittTitel}>Leistungsumfang und Bedingungen</Text>
              <Bullet>{`Enthalten: ${PROGRAMM.enthalten}`}</Bullet>
              <Bullet>{PROGRAMM.nichtEnthalten}</Bullet>
              <Bullet>{`Termine nach Absprache. Zahlung ${b.zahlungszielTage} Tage nach Rechnungsstellung ohne Abzug. Alle Preise netto zzgl. gesetzlicher USt.`}</Bullet>
              <Bullet>{`Dieses Angebot gilt bis ${b.gueltigBis ? datumDe(b.gueltigBis) : "[Datum]"}. Es gelten die AGB unter promptwerker.de/agb.`}</Bullet>
            </View>
          ) : (
            <View wrap={false}>
              <Text style={s.abschnittTitel}>Zahlung</Text>
              <Text style={s.kursText}>
                {`Bitte überweisen Sie den Rechnungsbetrag innerhalb von ${b.zahlungszielTage} Tagen ohne Abzug unter Angabe der Rechnungsnummer ${nummer}.`}
              </Text>
              <Text style={[s.kursText, { marginTop: 3 }, !bankOk ? s.platzhalter : {}]}>
                {bankOk ? `${einst.kontoinhaber || anbieter.firma} · IBAN ${einst.iban}${einst.bic ? ` · BIC ${einst.bic}` : ""} · ${einst.bank}` : "[Kontoinhaber · IBAN · BIC · Bank]"}
              </Text>
              {b.bezugId ? <Text style={[s.kursText, { marginTop: 3 }]}>Bezug: unser Angebot vom selben Auftrag.</Text> : null}
            </View>
          )}

          {b.schluss.split(/\n\s*\n/).filter(Boolean).map((t, i) => <Text key={i} style={[s.absatz, { marginTop: i === 0 ? 14 : 0 }]}>{t}</Text>)}
          <View style={s.gruss} wrap={false}>
            <Text>Mit freundlichen Grüßen</Text>
            <Text style={s.name}>{anbieter.person}</Text>
            <Text style={s.kursText}>promptwerker · KI-Beratung und Schulung für den Mittelstand</Text>
          </View>
        </View>

        <Text style={s.seite} render={({ pageNumber, totalPages }) => `Seite ${pageNumber} von ${totalPages}`} fixed />
        <View style={s.fuss} fixed>
          <View>
            <Text style={[s.fussSpalte, s.fussStark]}>{anbieter.firma}</Text>
            <Text style={s.fussSpalte}>Inhaber {anbieter.person} · Marke {anbieter.marke}</Text>
            <Text style={s.fussSpalte}>{anbieter.strasse} · {anbieter.plz} {anbieter.ort}</Text>
          </View>
          <View>
            <Text style={s.fussSpalte}>Tel. {anbieter.telefon}</Text>
            <Text style={s.fussSpalte}>{anbieter.email}</Text>
            <Text style={s.fussSpalte}>promptwerker.de</Text>
          </View>
          <View>
            <Text style={s.fussSpalte}>USt-IdNr. {anbieter.ustId}</Text>
            {einst.steuernummer ? <Text style={s.fussSpalte}>St.-Nr. {einst.steuernummer}</Text> : null}
            <Text style={s.fussSpalte}>{bankOk ? `IBAN ${einst.iban}` : "IBAN [eintragen]"}</Text>
            <Text style={s.fussSpalte}>{bankOk ? einst.bank : ""}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export { kursById };
