"""Baut die 12 NOW2NEXT-Kursblätter (OnePager, A4) als PDF.

Quelle der Texte: src/lib/admin/kurse.json (dieselbe Datei, aus der der
Admin-Bereich Angebote vorbelegt). Ausgabe: assets/onepager/Kxx.pdf, die der
Admin-Bereich beim Versand anhängt.

Aufruf in web/:  python scripts/onepager/build.py
Braucht Chrome oder Edge (headless --print-to-pdf).
"""
import html
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

WEB = Path(__file__).resolve().parents[2]
KURSE = json.loads((WEB / "src/lib/admin/kurse.json").read_text(encoding="utf-8"))
ZIEL = WEB / "assets/onepager"
BROWSER = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "google-chrome", "chromium",
]

PERSON = "Dennis Beichert"
TEL = "06438 9016836"
MAIL = "kontakt@promptwerker.de"


def uri(p: Path) -> str:
    return p.resolve().as_uri()


def seite(k: dict) -> str:
    e = html.escape
    kette = "".join(
        f'<div class="gl{" an" if x["id"] == k["id"] else (" vor" if x["nr"] < k["nr"] else "")}">{x["id"]}</div>' for x in KURSE
    )
    inhalte = "".join(f"<li>{e(i)}</li>" for i in k["inhalte"])
    ergebnisse = "".join(f"<li>{e(i)}</li>" for i in k["ergebnisse"])
    return f"""<!doctype html><html lang="de"><head><meta charset="utf-8"><title>NOW2NEXT {k['id']} {e(k['kurztitel'])}</title>
<style>
@font-face {{ font-family: Disket; src: url('{uri(WEB / "public/fonts/Disket-Mono-Bold.ttf")}'); font-weight: 700; }}
@font-face {{ font-family: Disket; src: url('{uri(WEB / "public/fonts/Disket-Mono-Regular.ttf")}'); font-weight: 400; }}
@font-face {{ font-family: Archivo; src: url('{uri(WEB / "assets/fonts/Archivo-Regular.ttf")}'); font-weight: 400; }}
@font-face {{ font-family: Archivo; src: url('{uri(WEB / "assets/fonts/Archivo-SemiBold.ttf")}'); font-weight: 600; }}
@font-face {{ font-family: Archivo; src: url('{uri(WEB / "assets/fonts/Archivo-Bold.ttf")}'); font-weight: 700; }}
@page {{ size: A4; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ width: 210mm; height: 297mm; }}
body {{ display: flex; flex-direction: column; }}
body {{ font-family: Archivo, Arial, sans-serif; color: #0A1226; background: #EEF2F8; -webkit-print-color-adjust: exact; print-color-adjust: exact; overflow: hidden; }}
.hero {{ background: #060B18; color: #F3F6FC; padding: 12mm 15mm 9mm; position: relative; overflow: hidden; }}
.glow {{ position: absolute; right: -40mm; top: -30mm; width: 130mm; height: 130mm; border-radius: 50%; background: radial-gradient(circle, rgba(184,255,53,.24), rgba(184,255,53,0) 70%); }}
.rahmen {{ position: absolute; right: 16mm; top: 16mm; width: 46mm; height: 46mm; border: 1.2px solid #22304F; border-radius: 6mm; }}
.rahmen::after {{ content: ""; position: absolute; left: 11mm; top: 11mm; width: 22mm; height: 22mm; border: 2px solid #B8FF35; border-radius: 4mm; }}
.nr {{ position: absolute; right: 16mm; top: 16mm; width: 46mm; height: 46mm; display: flex; align-items: center; justify-content: center; font-family: Disket; font-weight: 700; font-size: 11mm; color: #B8FF35; }}
.logo {{ width: 52mm; display: block; position: relative; }}
.eyebrow {{ margin-top: 9mm; font-weight: 700; font-size: 8.5pt; letter-spacing: 2.4pt; text-transform: uppercase; color: #B8FF35; position: relative; }}
h1 {{ font-family: Disket; font-weight: 700; font-size: 21pt; line-height: 1.1; margin-top: 3mm; width: 128mm; position: relative; }}
.frage {{ font-weight: 600; font-size: 12.5pt; color: #B8FF35; margin-top: 4mm; width: 135mm; line-height: 1.3; position: relative; }}
.teaser {{ font-size: 10pt; line-height: 1.5; color: #AAB6CF; margin-top: 4mm; width: 150mm; position: relative; }}
.limeband {{ height: 1.4mm; background: #B8FF35; }}
.body {{ padding: 6mm 15mm 0; }}
.meta {{ display: flex; gap: 2mm; flex-wrap: wrap; margin-bottom: 5mm; }}
.pill {{ font-size: 8pt; font-weight: 700; padding: 1.4mm 3.4mm; border-radius: 99px; background: #0A1226; color: #F3F6FC; }}
.pill.g {{ background: transparent; border: 1px solid #CDD5E3; color: #46506A; }}
.spalten {{ display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }}
.karte {{ background: #FAFBFD; border: 1px solid #CDD5E3; border-radius: 4mm; padding: 5mm; }}
.karte.on {{ border: 1.6px solid #3F6212; }}
.kt {{ font-family: Disket; font-weight: 700; font-size: 8.5pt; letter-spacing: 1pt; color: #3F6212; text-transform: uppercase; margin-bottom: 2.5mm; }}
ul {{ list-style: none; }}
li {{ font-size: 9.3pt; line-height: 1.42; padding-left: 4.5mm; position: relative; margin-bottom: 1.6mm; }}
li::before {{ content: "›"; position: absolute; left: 0; color: #3F6212; font-weight: 700; }}
.zeile {{ display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5mm; margin-top: 4mm; }}
.zeile p {{ font-size: 8.8pt; line-height: 1.4; color: #46506A; }}
.zeile b {{ display: block; font-family: Disket; font-size: 7.5pt; letter-spacing: 1pt; color: #0A1226; text-transform: uppercase; margin-bottom: 1.2mm; }}
.baustein {{ margin: 5mm 15mm 0; background: #B8FF35; border-radius: 4mm; padding: 5mm 6mm; }}
.bt {{ font-family: Disket; font-weight: 700; font-size: 11pt; color: #0A1226; }}
.bx {{ font-size: 9pt; line-height: 1.45; color: #1D2A10; margin-top: 1.6mm; }}
.kette {{ display: grid; grid-template-columns: repeat(12, 1fr); gap: 1.2mm; margin-top: 3.4mm; }}
.gl {{ height: 6.4mm; border-radius: 1.6mm; border: 1px solid rgba(10,18,38,.28); display: flex; align-items: center; justify-content: center; font-family: Disket; font-size: 6.8pt; color: #2B3A12; }}
.gl.vor {{ background: rgba(10,18,38,.08); }}
.gl.an {{ background: #0A1226; color: #B8FF35; border-color: #0A1226; font-weight: 700; }}
.takt {{ display: flex; gap: 3mm; margin-top: 3.4mm; }}
.takt div {{ flex: 1; background: rgba(255,255,255,.55); border-radius: 2.4mm; padding: 2.4mm 3mm; font-size: 8.4pt; line-height: 1.35; color: #1D2A10; }}
.takt b {{ font-family: Disket; font-size: 8.4pt; color: #0A1226; display: block; }}
.fuss {{ margin-top: auto; height: 22mm; flex-shrink: 0; background: #060B18; color: #AAB6CF; padding: 5mm 15mm; display: flex; justify-content: space-between; align-items: center; }}
.wer b {{ font-family: Disket; font-weight: 700; font-size: 12pt; color: #F3F6FC; display: block; }}
.wer span {{ font-size: 8.4pt; }}
.kon {{ font-size: 8.4pt; line-height: 1.5; text-align: right; }}
.kon .claim {{ font-family: Disket; font-size: 7.5pt; letter-spacing: 1.4pt; color: #B8FF35; margin-top: 1mm; }}
.stand {{ margin: 2.4mm 15mm 2.4mm; font-size: 6.6pt; color: #7A86A4; }}
</style></head><body>
<section class="hero">
  <div class="glow"></div><div class="rahmen"></div><div class="nr">{k['id']}</div>
  <img class="logo" src="{uri(WEB / 'assets/logo-light.png')}" alt="promptwerker">
  <p class="eyebrow">NOW2NEXT · Kurs {k['nr']} von 12</p>
  <h1>{e(k['titel'])}</h1>
  <p class="frage">{e(k['leitfrage'])}</p>
  <p class="teaser">{e(k['teaser'])}</p>
</section>
<div class="limeband"></div>
<section class="body">
  <div class="meta"><span class="pill">1 Präsenz-Ganztag inhouse</span><span class="pill g">09:00 bis 17:00</span><span class="pill g">Übungen mit fiktivem Musterbetrieb</span></div>
  <div class="spalten">
    <div class="karte"><p class="kt">Das passiert am Kurstag</p><ul>{inhalte}</ul></div>
    <div class="karte on"><p class="kt">Das bleibt im Unternehmen</p><ul>{ergebnisse}</ul></div>
  </div>
  <div class="zeile">
    <p><b>Für wen</b>{e(k['fuer_wen'])}</p>
    <p><b>Baut auf</b>{e(k['baut_auf'])}</p>
    <p><b>Führt zu</b>{e(k['fuehrt_zu'])}</p>
  </div>
</section>
<section class="baustein">
  <p class="bt">Ein Baustein der Transformation</p>
  <p class="bx">{k['id']} ist einer von zwölf aufeinander aufbauenden Kurstagen des Programms NOW2NEXT. Zusammen führen sie ein Unternehmen Schritt für Schritt zu einer AI-First-Arbeitsweise: Jeder Tag erzeugt ein Arbeitsergebnis, auf dem der nächste aufbaut.</p>
  <div class="kette">{kette}</div>
  <div class="takt">
    <div><b>NOW2NEXT · 12 Monate</b>1 Kurstag pro Monat, ca. 4 Wochen Umsetzung im Alltag zwischen den Tagen</div>
    <div><b>NOW2NEXT Fastlane · 6 Monate</b>2 Kurstage pro Monat, ca. 2 Wochen Umsetzung zwischen den Tagen</div>
  </div>
</section>
<p class="stand">Stand Dezember 2026. Inhalte können sich im Detail ändern. Rollout, Integrationen, Hosting, Lizenzen und Rechtsberatung sind nicht enthalten.</p>
<footer class="fuss">
  <div class="wer"><b>{PERSON}</b><span>promptwerker · KI-Beratung und Schulung für den Mittelstand</span></div>
  <div class="kon">Tel. {TEL} · {MAIL} · promptwerker.de<div class="claim">TRANSFORM TODAY. LEAD TOMORROW.</div></div>
</footer>
</body></html>"""


def browser() -> str:
    for b in BROWSER:
        if os.path.isfile(b) or shutil.which(b):
            return b
    sys.exit("Kein Chrome/Edge gefunden")


def main() -> None:
    ZIEL.mkdir(parents=True, exist_ok=True)
    nur = set(sys.argv[1:])
    exe = browser()
    with tempfile.TemporaryDirectory() as tmp:
        for k in KURSE:
            if nur and k["id"] not in nur:
                continue
            h = Path(tmp) / f"{k['id']}.html"
            h.write_text(seite(k), encoding="utf-8")
            pdf = ZIEL / f"{k['id']}.pdf"
            subprocess.run([exe, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--allow-file-access-from-files",
                            f"--user-data-dir={Path(tmp) / 'profil'}", f"--print-to-pdf={pdf}", h.as_uri()],
                           check=True, capture_output=True, timeout=120)
            print(pdf, pdf.stat().st_size)


if __name__ == "__main__":
    main()
