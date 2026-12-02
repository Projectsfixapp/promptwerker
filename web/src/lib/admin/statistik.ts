import { promises as fs } from "node:fs";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { datenVerzeichnis } from "./store";

/* Besucherstatistik für promptwerker.de und mit-frau-schmidt.de aus den
   Zugriffsprotokollen des Webservers (Caddy auf Server 1).

   Warum Server-Protokolle statt Skript im Browser: kein Cookie, kein Zugriff
   auf das Endgerät (§ 25 TDDDG greift nicht), kein Einwilligungsbanner, und
   eine Quelle für beide Websites ohne Änderung an deren Code.

   Ablauf: Caddy schreibt je Website eine JSON-Logdatei (Caddyfile auf S1,
   Block `log`), eingebunden read-only unter STATISTIK_LOG_DIR. Beim Öffnen
   der Statistik liest einlesen() alle neuen Zeilen (Stand je Datei-Inode in
   stand.json), filtert echte Seitenaufrufe von Menschen heraus und schreibt
   sie verdichtet nach statistik/JJJJ-MM-TT.jsonl.

   Datenschutz: In der verdichteten Ablage steht keine IP. "Eindeutige
   Besucher pro Tag" = sha256(Tagessalz + IP + Browserkennung + Website),
   gekürzt. Das Salz ist zufällig, gilt einen Tag und wird danach gelöscht.
   Die Rohprotokolle (mit IP) löscht Caddy nach 14 Tagen selbst. */

export const SEITEN = ["promptwerker.de", "mit-frau-schmidt.de"] as const;
export type Seite = (typeof SEITEN)[number];

export type Aufruf = {
  t: number; // ms
  s: Seite;
  p: string; // Pfad ohne Query
  r: string; // Herkunfts-Domain ("" = direkt/intern)
  q: string; // Quelle (aufbereitet): Google, Bing, ChatGPT, ...
  us?: string; // utm_source
  um?: string; // utm_medium
  uc?: string; // utm_campaign
  g: "Mobil" | "Tablet" | "Desktop";
  v: string; // Besucher-Hash (Tag)
};

function ordner(): string {
  return path.join(datenVerzeichnis(), "statistik");
}

export function logVerzeichnis(): string {
  return process.env.STATISTIK_LOG_DIR || "";
}

function tag(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/* ---------- Bausteine ---------- */

const BOT =
  /bot|crawl|spider|slurp|bingpreview|headless|lighthouse|pagespeed|gtmetrix|curl|wget|python|httpclient|node-fetch|axios|go-http|java\/|okhttp|monitor|uptime|preview|facebookexternalhit|embedly|scan|probe|check/i;

export function istBot(ua: string): boolean {
  return !ua || BOT.test(ua);
}

export function seiteAusHost(host: string): Seite | null {
  const h = host.toLowerCase().replace(/^www\./, "").split(":")[0];
  return (SEITEN as readonly string[]).includes(h) ? (h as Seite) : null;
}

const QUELLEN: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)ecosia\.org$/, "Ecosia"],
  [/(^|\.)yahoo\./, "Yahoo"],
  [/chatgpt\.com$|openai\.com$/, "ChatGPT"],
  [/perplexity\.ai$/, "Perplexity"],
  [/claude\.ai$/, "Claude"],
  [/gemini\.google\.com$/, "Gemini"],
  [/copilot\.microsoft\.com$/, "Copilot"],
  [/linkedin\.com$|lnkd\.in$/, "LinkedIn"],
  [/facebook\.com$|fb\.me$/, "Facebook"],
  [/instagram\.com$/, "Instagram"],
  [/(^|\.)t\.co$|twitter\.com$|(^|\.)x\.com$/, "X/Twitter"],
  [/youtube\.com$|youtu\.be$/, "YouTube"],
  [/tiktok\.com$/, "TikTok"],
  [/reddit\.com$/, "Reddit"],
  [/xing\.com$/, "XING"],
  [/(^|\.)mail\.|webmail|outlook\.|gmx\.|(^|\.)web\.de$|t-online\.de$/, "E-Mail"],
];

export function quelle(refHost: string, utmSource?: string): string {
  if (utmSource) {
    const u = utmSource.toLowerCase();
    for (const [re, name] of QUELLEN) if (re.test(u) || u.includes(name.toLowerCase())) return name;
    return utmSource.slice(0, 40);
  }
  if (!refHost) return "Direkt / unbekannt";
  for (const [re, name] of QUELLEN) if (re.test(refHost)) return name;
  return refHost;
}

export function geraet(ua: string): Aufruf["g"] {
  if (/ipad|tablet/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return "Tablet";
  if (/mobi|iphone|android/i.test(ua)) return "Mobil";
  return "Desktop";
}

const salze = new Map<string, string>();
async function salz(t: string): Promise<string> {
  const vorhanden = salze.get(t);
  if (vorhanden) return vorhanden;
  const datei = path.join(ordner(), `.salz-${t}`);
  let s: string;
  try {
    s = (await fs.readFile(datei, "utf8")).trim();
  } catch {
    s = randomBytes(24).toString("hex");
    await fs.mkdir(ordner(), { recursive: true });
    await fs.writeFile(`${datei}.tmp`, s, { mode: 0o600 });
    await fs.rename(`${datei}.tmp`, datei);
  }
  salze.set(t, s);
  return s;
}

/* Salze älter als gestern löschen: danach ist kein Hash mehr einem Menschen
   zuordenbar. Gestern bleibt, weil Protokollzeilen von kurz vor Mitternacht
   noch nachgelesen werden können. */
async function alteSalzeLoeschen(): Promise<void> {
  const behalten = new Set([tag(Date.now()), tag(Date.now() - 86400000)].map((t) => `.salz-${t}`));
  let dateien: string[] = [];
  try {
    dateien = await fs.readdir(ordner());
  } catch {
    return;
  }
  for (const f of dateien) {
    if (f.startsWith(".salz-") && !f.endsWith(".tmp") && !behalten.has(f)) {
      await fs.rm(path.join(ordner(), f), { force: true });
      salze.delete(f.slice(6));
    }
  }
}

/* ---------- Protokolle einlesen ---------- */

type CaddyZeile = {
  ts?: number;
  status?: number;
  request?: {
    client_ip?: string;
    remote_ip?: string;
    method?: string;
    host?: string;
    uri?: string;
    headers?: Record<string, string[]>;
  };
};

const kopf = (h: Record<string, string[]> | undefined, name: string): string => {
  if (!h) return "";
  const k = Object.keys(h).find((x) => x.toLowerCase() === name.toLowerCase());
  return k ? String(h[k]?.[0] ?? "") : "";
};

// Bereiche, die keine Besucherseiten sind (Login, Kundenbereich, Technik).
const NICHT_ZAEHLEN =
  /^\/(_next|api|admin|portal|plasmic-host|dashboard|orgs|login|registrieren|kaufen|partnerbereich|email-bestaetigen|pipecat|widget)(\/|$)/i;

/** Wandelt eine Caddy-Zeile in einen Aufruf um, oder null, wenn es kein von
 *  einem Menschen geöffneter Seitenaufruf ist. */
export async function zeileZuAufruf(z: CaddyZeile): Promise<Aufruf | null> {
  const r = z.request;
  if (!r || r.method !== "GET" || !z.ts) return null;
  if (!z.status || z.status < 200 || z.status >= 400 || (z.status >= 300 && z.status !== 304)) return null;
  const seite = seiteAusHost(r.host ?? "");
  if (!seite) return null;
  const h = r.headers;
  const ua = kopf(h, "User-Agent");
  if (istBot(ua)) return null;

  // Nur echte Seitenaufrufe: Dokument-Abruf im Browser oder Next-Seitenwechsel
  // (RSC), aber keine Vorab-Ladevorgänge.
  const dest = kopf(h, "Sec-Fetch-Dest");
  const rsc = kopf(h, "RSC") === "1";
  const prefetch =
    kopf(h, "Next-Router-Prefetch") !== "" || /prefetch/i.test(kopf(h, "Sec-Purpose")) || /prefetch/i.test(kopf(h, "Purpose"));
  if (prefetch) return null;
  if (!(dest === "document" || rsc)) return null;

  let url: URL;
  try {
    url = new URL(r.uri ?? "/", `https://${seite}`);
  } catch {
    return null;
  }
  const pfad = url.pathname || "/";
  if (NICHT_ZAEHLEN.test(pfad) || /\.[a-z0-9]{2,5}$/i.test(pfad)) return null;

  let refHost = "";
  const referrer = kopf(h, "Referer");
  try {
    if (referrer) refHost = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    refHost = "";
  }
  if (seiteAusHost(refHost) === seite) refHost = ""; // interne Navigation
  if (rsc && !refHost) refHost = ""; // Seitenwechsel innerhalb der Website

  const ms = Math.round(z.ts * 1000);
  const sp = url.searchParams;
  const kurz = (v: string | null) => (v ? v.slice(0, 80) : undefined);
  const us = kurz(sp.get("utm_source"));
  const ip = r.client_ip || r.remote_ip || "";
  return {
    t: ms,
    s: seite,
    p: pfad.slice(0, 200),
    r: refHost.slice(0, 100),
    q: quelle(refHost, us),
    us,
    um: kurz(sp.get("utm_medium")),
    uc: kurz(sp.get("utm_campaign")),
    g: geraet(ua),
    v: createHash("sha256").update(`${await salz(tag(ms))}|${ip}|${ua}|${seite}`).digest("hex").slice(0, 16),
  };
}

type Stand = Record<string, number>; // "inode" -> gelesene Bytes

let laeuft: Promise<void> | null = null;

/** Liest neue Protokollzeilen ein. Gleichzeitige Aufrufe teilen sich einen Lauf. */
export function einlesen(): Promise<void> {
  if (!laeuft) laeuft = einlesenIntern().finally(() => (laeuft = null));
  return laeuft;
}

async function einlesenIntern(): Promise<void> {
  const dir = logVerzeichnis();
  if (!dir) return;
  let dateien: string[];
  try {
    dateien = (await fs.readdir(dir)).filter((f) => f.endsWith(".log"));
  } catch {
    return;
  }
  await fs.mkdir(ordner(), { recursive: true });
  const standDatei = path.join(ordner(), "stand.json");
  let stand: Stand = {};
  try {
    stand = JSON.parse(await fs.readFile(standDatei, "utf8"));
  } catch {
    stand = {};
  }
  const neuStand: Stand = {};
  const proTag = new Map<string, string[]>();

  for (const f of dateien) {
    const voll = path.join(dir, f);
    let st;
    try {
      st = await fs.stat(voll);
    } catch {
      continue;
    }
    const ino = String(st.ino);
    let ab = stand[ino] ?? 0;
    if (ab > st.size) ab = 0; // Datei wurde geleert
    if (ab === st.size) {
      neuStand[ino] = ab;
      continue;
    }
    const fh = await fs.open(voll, "r");
    try {
      const len = st.size - ab;
      const buf = Buffer.alloc(len);
      await fh.read(buf, 0, len, ab);
      const text = buf.toString("utf8");
      // Nur vollständige Zeilen verarbeiten; der Rest kommt beim nächsten Mal.
      const ende = text.lastIndexOf("\n");
      if (ende < 0) {
        neuStand[ino] = ab;
        continue;
      }
      for (const zeile of text.slice(0, ende).split("\n")) {
        if (!zeile) continue;
        let z: CaddyZeile;
        try {
          z = JSON.parse(zeile);
        } catch {
          continue;
        }
        const a = await zeileZuAufruf(z);
        if (!a) continue;
        const t = tag(a.t);
        const liste = proTag.get(t) ?? [];
        liste.push(JSON.stringify(a));
        proTag.set(t, liste);
      }
      neuStand[ino] = ab + Buffer.byteLength(text.slice(0, ende + 1), "utf8");
    } finally {
      await fh.close();
    }
  }

  // Erst Daten anhängen, dann Stand schreiben: bricht etwas dazwischen ab,
  // werden Zeilen höchstens doppelt gezählt, nie verloren.
  for (const [t, zeilen] of proTag) await fs.appendFile(path.join(ordner(), `${t}.jsonl`), zeilen.join("\n") + "\n");
  await fs.writeFile(`${standDatei}.tmp`, JSON.stringify(neuStand));
  await fs.rename(`${standDatei}.tmp`, standDatei);
  await alteSalzeLoeschen();
}

async function quelleVorhanden(): Promise<boolean> {
  const dir = logVerzeichnis();
  if (!dir) return false;
  try {
    return (await fs.readdir(dir)).some((f) => f.endsWith(".log"));
  } catch {
    return false;
  }
}

/* ---------- Auswerten ---------- */

export type Zaehlung = { name: string; aufrufe: number; besucher: number };
export type Auswertung = {
  von: string;
  bis: string;
  aufrufe: number;
  besucher: number;
  tage: { tag: string; aufrufe: number; besucher: number }[];
  seiten: Zaehlung[];
  quellen: Zaehlung[];
  verweise: Zaehlung[];
  kampagnen: Zaehlung[];
  geraete: Zaehlung[];
  einstiege: Zaehlung[];
  quelleAktiv: boolean;
};

type Topf = Map<string, { a: number; v: Set<string> }>;

function rang(m: Topf, max = 25): Zaehlung[] {
  return [...m.entries()]
    .map(([name, x]) => ({ name, aufrufe: x.a, besucher: x.v.size }))
    .sort((x, y) => y.besucher - x.besucher || y.aufrufe - x.aufrufe)
    .slice(0, max);
}

function zaehle(m: Topf, k: string, v: string) {
  const x = m.get(k) ?? { a: 0, v: new Set<string>() };
  x.a++;
  x.v.add(v);
  m.set(k, x);
}

export async function auswerten(seite: Seite, tageZurueck: number): Promise<Auswertung> {
  await einlesen();
  const heute = Date.now();
  const tageListe: string[] = [];
  for (let i = tageZurueck - 1; i >= 0; i--) tageListe.push(tag(heute - i * 86400000));

  const seiten: Topf = new Map(), quellen: Topf = new Map(), verweise: Topf = new Map();
  const kampagnen: Topf = new Map(), geraete: Topf = new Map(), einstiege: Topf = new Map();
  const tage: Auswertung["tage"] = [];
  let aufrufe = 0;
  let besucher = 0;

  for (const t of tageListe) {
    let text = "";
    try {
      text = await fs.readFile(path.join(ordner(), `${t}.jsonl`), "utf8");
    } catch {
      /* Tag ohne Daten */
    }
    const tagBesucher = new Set<string>();
    const ersterAufruf = new Map<string, Aufruf>();
    let tagAufrufe = 0;
    for (const zeile of text.split("\n")) {
      if (!zeile) continue;
      let a: Aufruf;
      try {
        a = JSON.parse(zeile);
      } catch {
        continue;
      }
      if (a.s !== seite) continue;
      tagAufrufe++;
      tagBesucher.add(a.v);
      // Besucher-Hash gilt pro Tag; über mehrere Tage ergeben sich Besucher-Tage.
      const vt = `${t}:${a.v}`;
      zaehle(seiten, a.p, vt);
      zaehle(geraete, a.g, vt);
      const bisher = ersterAufruf.get(a.v);
      if (!bisher || bisher.t > a.t) ersterAufruf.set(a.v, a);
      if (a.uc) zaehle(kampagnen, `${a.uc}${a.us ? ` (${a.us}${a.um ? ` / ${a.um}` : ""})` : ""}`, vt);
    }
    // Herkunft und Einstieg je Besuch (erster Aufruf des Tages).
    for (const [v, a] of ersterAufruf) {
      const vt = `${t}:${v}`;
      zaehle(quellen, a.q, vt);
      if (a.r) zaehle(verweise, a.r, vt);
      zaehle(einstiege, a.p, vt);
    }
    tage.push({ tag: t, aufrufe: tagAufrufe, besucher: tagBesucher.size });
    aufrufe += tagAufrufe;
    besucher += tagBesucher.size;
  }

  return {
    von: tageListe[0],
    bis: tageListe[tageListe.length - 1],
    aufrufe,
    besucher,
    tage,
    seiten: rang(seiten),
    quellen: rang(quellen),
    verweise: rang(verweise),
    kampagnen: rang(kampagnen),
    geraete: rang(geraete, 5),
    einstiege: rang(einstiege, 15),
    quelleAktiv: await quelleVorhanden(),
  };
}
