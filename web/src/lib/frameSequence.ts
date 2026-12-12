/* Laden der freigestellten Dennis-Sequenz.

   150 Einzelbilder statt eines Videos, weil sich `video.currentTime` nicht
   zuverlässig ruckelfrei am Scrollrad ziehen lässt — Browser springen beim
   Seeken auf Keyframes. Einzelbilder als ImageBitmap sind sofort
   zeichenbar und machen das Scrubbing exakt.

   Zwei Auflösungen: 720 px für Desktop, 420 px für schmale Geräte und
   sparsame Verbindungen. */

export const FRAME_ANZAHL = 150;

type Verbindung = { saveData?: boolean; effectiveType?: string };

export function waehleSequenz(): { pfad: string; breite: number } {
  const schmal = window.matchMedia("(max-width: 900px)").matches;
  const verbindung = (
    navigator as Navigator & { connection?: Verbindung }
  ).connection;
  const sparsam =
    verbindung?.saveData === true ||
    (verbindung?.effectiveType ? /2g/.test(verbindung.effectiveType) : false);

  return schmal || sparsam
    ? { pfad: "/dennis-sequenz/mobil", breite: 420 }
    : { pfad: "/dennis-sequenz/desktop", breite: 720 };
}

/** Lädt alle Frames als komprimierte Blobs (zusammen ~7 MB) und meldet den
    Fortschritt (0..1) in 5-%-Schritten.

    Bewusst KEINE ImageBitmaps auf Vorrat: 150 dekodierte Frames à
    720 × 1259 × 4 Byte belegen rund 540 MB Arbeitsspeicher. Das hat beim
    Scrollen durch die Szene Speicherdruck und Aussetzer von 100 bis 350 ms
    erzeugt. Dekodiert wird jetzt nur ein kleines Fenster um den aktuellen
    Frame (siehe FrameFenster). */
export async function ladeSequenz(
  pfad: string,
  beiFortschritt: (anteil: number) => void,
  abbruch: AbortSignal
): Promise<Blob[]> {
  const frames = new Array<Blob>(FRAME_ANZAHL);
  const BLOCK = 8; // gleichzeitige Anfragen — mehr bringt nichts, blockiert aber andere Assets
  let fertig = 0;
  let gemeldet = 0;

  for (let start = 0; start < FRAME_ANZAHL; start += BLOCK) {
    if (abbruch.aborted) throw new DOMException("abgebrochen", "AbortError");

    const block = Array.from(
      { length: Math.min(BLOCK, FRAME_ANZAHL - start) },
      (_, versatz) => start + versatz
    );

    await Promise.all(
      block.map(async (i) => {
        const name = String(i).padStart(3, "0");
        const antwort = await fetch(`${pfad}/${name}.webp`, { signal: abbruch });
        if (!antwort.ok) throw new Error(`Frame ${name} fehlt (${antwort.status})`);
        frames[i] = await antwort.blob();
        fertig += 1;
        const anteil = fertig / FRAME_ANZAHL;
        // Nicht bei jedem Frame melden: jede Meldung ist ein React-Render.
        if (anteil - gemeldet >= 0.05 || fertig === FRAME_ANZAHL) {
          gemeldet = anteil;
          beiFortschritt(anteil);
        }
      })
    );
  }

  return frames;
}

/** Hält nur die Frames um die aktuelle Position dekodiert.

    `holen(i)` liefert das passende ImageBitmap, falls es schon dekodiert
    ist, sonst das nächstliegende vorhandene (oder null) und stößt die
    Dekodierung an. createImageBitmap dekodiert außerhalb des Hauptthreads,
    der Scroll-Frame wartet also nie darauf. Bewusst ohne `imageOrientation`:
    die Ausrichtung regelt die Szene über die UV-Koordinaten. */
export class FrameFenster {
  private cache = new Map<number, ImageBitmap>();
  private laufend = new Set<number>();
  private geschlossen = false;

  constructor(
    private blobs: Blob[],
    private vorlauf = 8,
    private behalten = 14,
    private parallel = 3
  ) {}

  holen(index: number): ImageBitmap | null {
    this.vorladen(index);
    this.aufraeumen(index);
    const direkt = this.cache.get(index);
    if (direkt) return direkt;
    let bester: ImageBitmap | null = null;
    let abstand = Infinity;
    for (const [i, bild] of this.cache) {
      const d = Math.abs(i - index);
      if (d < abstand) {
        abstand = d;
        bester = bild;
      }
    }
    return bester;
  }

  private vorladen(index: number) {
    // Reihenfolge: aktueller Frame zuerst, dann abwechselnd vor/zurück.
    for (let d = 0; d <= this.vorlauf; d++) {
      for (const i of d === 0 ? [index] : [index + d, index - d]) {
        if (this.laufend.size >= this.parallel) return;
        if (i < 0 || i >= this.blobs.length) continue;
        if (this.cache.has(i) || this.laufend.has(i)) continue;
        this.laufend.add(i);
        createImageBitmap(this.blobs[i])
          .then((bild) => {
            this.laufend.delete(i);
            if (this.geschlossen) bild.close();
            else this.cache.set(i, bild);
          })
          .catch(() => this.laufend.delete(i));
      }
    }
  }

  private aufraeumen(index: number) {
    for (const [i, bild] of this.cache) {
      if (Math.abs(i - index) > this.behalten) {
        bild.close();
        this.cache.delete(i);
      }
    }
  }

  schliessen() {
    this.geschlossen = true;
    for (const bild of this.cache.values()) bild.close();
    this.cache.clear();
  }
}
