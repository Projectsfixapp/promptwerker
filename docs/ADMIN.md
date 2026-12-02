# Admin-Bereich: Angebote und Rechnungen

`/admin` auf promptwerker.de. Ein Nutzer (Dennis). Kunden anlegen, Kurs oder
NOW2NEXT-Programm wählen, Angebot oder Rechnung prüfen, festschreiben und
direkt an den Kunden senden. Kursblätter (OnePager) werden automatisch angehängt.

## Ablauf

1. **Kunde anlegen**: Firma, Anschrift, E-Mail (Versand), optional USt-IdNr.
2. **Neues Angebot**: Kunde wählen, Einzelkurse ankreuzen oder Gesamtprogramm
   (12 Monate / Fastlane 6 Monate). Betreff, Einleitung, Kursbeschreibung und
   Positionen werden vorbelegt. Preise netto je Position eintragen.
3. **Speichern**: rechts erscheint die PDF-Vorschau.
4. **Festschreiben** (Häkchen „kontrolliert“): fortlaufende Nummer
   (`AN-JJJJ-NNN` bzw. `RE-JJJJ-NNN`) und Datum werden vergeben, der Beleg ist
   danach unveränderlich. Änderung = „Als neuen Entwurf kopieren“.
5. **Senden**: Empfänger, Betreff und Text prüfen, Kursblätter an- oder
   abwählen. Kopie (BCC) an `bccAdresse` (Einstellungen) bzw. `KONTAKT_EMPFAENGER`.
6. **Rechnung daraus erstellen**: übernimmt Positionen. Leistungsdatum ist
   Pflicht; ohne Bankverbindung (Einstellungen) lässt sich keine Rechnung festschreiben.

## Betrieb

| Variable | Zweck |
|---|---|
| `ADMIN_PASSWORD` | Login-Passwort |
| `ADMIN_SECRET` | Signatur des Sitzungs-Cookies, mind. 32 Zeichen (`openssl rand -hex 32`) |
| `ADMIN_DATA_DIR` | Ablage (`/data` im Container, Volume `./data/admin`) |
| `SMTP_*` | Versand, wie Kontaktformular |
| `BELEG_SMTP_USER`, `BELEG_SMTP_PASS` (+ optional `_HOST`, `_PORT`, `_FROM`) | Eigener Zugang für Angebote/Rechnungen. Kunden bekommen Belege nur von einer `@promptwerker.de`-Adresse; lautet der Absender auf eine andere Domain, sperrt der Admin den Versand. |

Ohne `ADMIN_PASSWORD`/`ADMIN_SECRET` ist der Admin-Bereich abgeschaltet.
Host-Ordner vor dem ersten Start: `mkdir -p data/admin && chown 1001:1001 data/admin`.
**Sicherung:** `data/admin/*.json` gehört in die Server-Sicherung (Kunden,
Belege, Nummernkreis `zaehler.json`). Kundendaten nie ins Repo (öffentlich).

## Kursblätter und Vorlagen neu erzeugen

- Texte: `web/src/lib/admin/kurse.json` (Quelle: Programm-Repo
  `promptwerker-ai-transformation`, `program/curriculum_map.md` §3).
- Kursblätter: `cd web && python scripts/onepager/build.py` → `web/assets/onepager/Kxx.pdf`
  (braucht Chrome oder Edge).
- Leere Vorlagen: `cd web && npx tsx scripts/vorlagen-pdf.tsx <ordner>`.

## Bekannte Grenzen

- **E-Rechnung:** Die Rechnung ist ein PDF, keine strukturierte E-Rechnung
  (XRechnung/ZUGFeRD). Ab 01.01.2027 müssen Unternehmen mit mehr als 800.000 €
  Vorjahresumsatz im Inland B2B E-Rechnungen ausstellen, ab 01.01.2028 alle.
  Vor dem ersten produktiven Einsatz mit dem Steuerberater klären.
- **Storno:** Status „storniert“ ist nur eine Markierung. Eine Stornorechnung
  (Rechnungskorrektur mit eigener Nummer) wird nicht erzeugt.
- Keine GoBD-Prüfung der Ablage (Unveränderbarkeit nur in der Anwendung,
  nicht revisionssicher archiviert). Versendete PDFs liegen zusätzlich als
  BCC im Postfach.
- Schrift Disket Mono: Lizenz nicht geprüft (wie auf der Website).
