// Antwoordcontrole: hoofdletterongevoelig, afkortingen, synoniemen, uitgangsfouten = "bijna juist".

export type Oordeel = "juist" | "bijna" | "fout";

const ABBR: Record<string, string> = {
  m: "musculus", mm: "musculi", n: "nervus", nn: "nervi", lig: "ligamentum", ligg: "ligamenta",
  a: "arteria", aa: "arteriae", v: "vena", vv: "venae", r: "ramus", rr: "rami", art: "articulatio",
  proc: "processus", ant: "anterior", post: "posterior", sup: "superior", inf: "inferior",
};
const TYPEWOORDEN = new Set(["musculus", "nervus", "arteria", "vena", "ligamentum", "os", "articulatio", "ramus", "musculi", "nervi"]);

export function ontdiakriet(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Normaliseert een antwoord tot een lijst woorden met uitgeschreven afkortingen. */
export function woorden(s: string): string[] {
  let t = ontdiakriet(s.toLowerCase());
  t = t.replace(/\b([a-z]{1,4})\.(?=\s|$)/g, (_m, a: string) => (ABBR[a] ? ABBR[a] + " " : a + " "));
  t = t.replace(/[^a-z0-9ivx\s]/g, " ").replace(/\s+/g, " ").trim();
  return t.split(" ").filter(Boolean).map((w) => ABBR[w] && w.length <= 2 ? ABBR[w] : w);
}

export function normaliseer(s: string): string {
  return woorden(s).join(" ");
}

function zonderType(w: string[]): string[] {
  return w.length > 1 && TYPEWOORDEN.has(w[0]) ? w.slice(1) : w;
}

function gemeenschappelijkePrefix(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

/** Zelfde woord op de uitgang na (max 3 tekens verschil, stam minstens 5 tekens en 65% van het woord). */
export function zelfdeStam(a: string, b: string): boolean {
  if (a === b) return true;
  const p = gemeenschappelijkePrefix(a, b);
  const lang = Math.max(a.length, b.length);
  if (p >= 5 && p >= lang * 0.65 && a.length - p <= 3 && b.length - p <= 3) return true;
  // korte woorden (major/majus, media/medius): enkel de laatste 1–2 letters verschillen
  return lang <= 7 && p >= 3 && p >= lang - 2 && Math.min(a.length, b.length) >= 4;
}

function vergelijk(gegeven: string[], doel: string[]): Oordeel {
  const g = zonderType(gegeven), d = zonderType(doel);
  if (g.length !== d.length || g.length === 0) return "fout";
  let exact = true;
  for (let i = 0; i < g.length; i++) {
    if (g[i] === d[i]) continue;
    exact = false;
    if (!zelfdeStam(g[i], d[i])) return "fout";
  }
  return exact ? "juist" : "bijna";
}

/** Beoordeelt een getypt antwoord tegen een lijst geaccepteerde antwoorden (naam + synoniemen). */
export function controleerAntwoord(invoer: string, geaccepteerd: string[]): { oordeel: Oordeel; punten: number; beste?: string } {
  const g = woorden(invoer);
  if (g.length === 0) return { oordeel: "fout", punten: 0 };
  let beste: Oordeel = "fout";
  let bron: string | undefined;
  for (const a of geaccepteerd) {
    const o = vergelijk(g, woorden(a));
    if (o === "juist") return { oordeel: "juist", punten: 1, beste: a };
    if (o === "bijna" && beste === "fout") { beste = "bijna"; bron = a; }
  }
  return { oordeel: beste, punten: beste === "bijna" ? 0.5 : 0, beste: bron };
}

/** Meervoudig antwoord (bv. "welke spieren…"): geeft aandeel juist, fout geraden en gemist. */
export function controleerMeervoud(gekozen: string[], juist: string[]): { juist: number; fout: number; gemist: number; volledig: boolean; punten: number } {
  const set = new Set(juist);
  const gk = new Set(gekozen);
  const j = [...gk].filter((x) => set.has(x)).length;
  const f = [...gk].filter((x) => !set.has(x)).length;
  const gemist = juist.length - j;
  const punten = Math.max(0, (j - f) / juist.length);
  return { juist: j, fout: f, gemist, volledig: f === 0 && gemist === 0, punten };
}

/** Beoordeelt een volgordevraag: aandeel items op de juiste plaats. */
export function controleerVolgorde(gegeven: string[], juist: string[]): { juistePlaatsen: number; volledig: boolean; punten: number } {
  const n = juist.length;
  let j = 0;
  for (let i = 0; i < n; i++) if (gegeven[i] === juist[i]) j++;
  return { juistePlaatsen: j, volledig: j === n, punten: j === n ? 1 : j / n / 2 };
}

/** Klikvraag: juist als binnen tolerantiestraal (relatieve coördinaten, gecorrigeerd voor beeldverhouding). */
export function controleerKlik(klik: { x: number; y: number }, doel: { x: number; y: number }, ratio: number, straal = 0.06): boolean {
  const dx = (klik.x - doel.x) * ratio;
  const dy = klik.y - doel.y;
  return Math.hypot(dx, dy) <= straal;
}
