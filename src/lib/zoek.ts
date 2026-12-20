// Zoeken over de samenvattingen van alle vakken.
// De samenvattingen zijn groot: ze worden pas gedownload als iemand zoekt (laadBronnen), en alleen voor de
// vakken die daarvoor nodig zijn (op de zoekpagina: de vakken die je volgt).

type Blok = { t: string; tekst?: string; items?: string[]; rijen?: string[][]; bijschrift?: string };
export type Ruw = { hoofdstukken: { id: string; titel: string; secties: { id: string; titel: string; blokken: Blok[] }[] }[] };

export type Bron = { vak: string; naam: string; basis: string; laad: () => Promise<{ default: unknown }> };
export const BRONNEN: Bron[] = [
  { vak: "anatomie", naam: "Anatomie", basis: "/anatomie", laad: () => import("../vakken/anatomie/inhoud/samenvatting.json") },
  { vak: "histologie", naam: "Histologie", basis: "/histo", laad: () => import("../vakken/histologie/inhoud/samenvatting.json") },
  { vak: "biochemie", naam: "Biochemie", basis: "/bio", laad: () => import("../vakken/biochemie/inhoud/samenvatting.json") },
  { vak: "celbiologie", naam: "Celbiologie", basis: "/cel", laad: () => import("../vakken/celbiologie/inhoud/samenvatting.json") },
  { vak: "psychologie", naam: "Psychologie", basis: "/psy", laad: () => import("../vakken/psychologie/inhoud/samenvatting.json") },
  { vak: "nefro", naam: "Nier en urinewegen", basis: "/nefro", laad: () => import("../vakken/nefro/inhoud/samenvatting.json") },
  { vak: "adem", naam: "Ademhalingsstelsel", basis: "/adem", laad: () => import("../vakken/adem/inhoud/samenvatting.json") },
  { vak: "oncologie", naam: "Oncologie", basis: "/onco", laad: () => import("../vakken/oncologie/inhoud/samenvatting.json") },
  { vak: "biostatistiek", naam: "Biostatistiek", basis: "/biostat", laad: () => import("../vakken/biostatistiek/inhoud/samenvatting.json") },
  { vak: "epidemiologie", naam: "Epidemiologie", basis: "/epi", laad: () => import("../vakken/epidemiologie/inhoud/samenvatting.json") },
  { vak: "zorgtraject", naam: "Heelkundig zorgtraject", basis: "/zorg", laad: () => import("../vakken/zorgtraject/inhoud/samenvatting.json") },
  { vak: "spijs", naam: "ZL spijsvertering", basis: "/spijs", laad: () => import("../vakken/spijs/inhoud/samenvatting.json") },
  { vak: "mpv", naam: "Medische praktijkvoering", basis: "/mpv", laad: () => import("../vakken/mpv/inhoud/samenvatting.json") },
  { vak: "bloedsomloop", naam: "MFP bloedsomloop", basis: "/bloed", laad: () => import("../vakken/bloedsomloop/inhoud/samenvatting.json") },
  // tandheelkunde
  { vak: "thk-biostatistiek", naam: "Biostatistiek (tandheelkunde)", basis: "/thk/biostat", laad: () => import("../vakken/thk-biostatistiek/inhoud/samenvatting.json") },
  { vak: "ontleedkunde-thk", naam: "Ontleedkunde (THK)", basis: "/thk-ontleed", laad: () => import("../vakken/ontleedkunde-thk/inhoud/samenvatting.json") },
  { vak: "chemie", naam: "Chemie (tandheelkunde)", basis: "/chem", laad: () => import("../vakken/chemie/inhoud/samenvatting.json") },
  { vak: "biologie-thk", naam: "Biologie (THK)", basis: "/thk-bio", laad: () => import("../vakken/biologie-thk/inhoud/samenvatting.json") },
  { vak: "morfologie", naam: "Morfologie der tanden", basis: "/morf", laad: () => import("../vakken/morfologie/inhoud/samenvatting.json") },
  { vak: "mondzorg", naam: "Preventieve mondzorg", basis: "/pmz", laad: () => import("../vakken/mondzorg/inhoud/samenvatting.json") },
  { vak: "biofysica", naam: "Biofysica", basis: "/biofys", laad: () => import("../vakken/biofysica/inhoud/samenvatting.json") },
  { vak: "filosofie", naam: "Filosofie", basis: "/filo", laad: () => import("../vakken/filosofie/inhoud/samenvatting.json") },
];

export type ZoekItem = { vak: string; naam: string; basis: string; hoofdstuk: string; sectie: string; titel: string; tekst: string; norm: string; normTitel: string };
export type ZoekResultaat = ZoekItem & { score: number; fragment: string };

/** Kleine letters, zonder accenten, zonder opmaaktekens (**, _). */
export const normaliseer = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[*_`]/g, "").toLowerCase();

const blokTekst = (b: Blok): string => b.tekst ?? (b.items ? b.items.join(" ") : b.rijen ? b.rijen.map((r) => r.join(" ")).join(" ") : b.bijschrift ?? "");

const geladen = new Map<string, Ruw>();
const items = new Map<string, ZoekItem[]>();

/** De samenvatting van één vak (gedownload bij de eerste vraag, daarna onthouden). */
export async function laadSamenvatting(vak: string): Promise<Ruw | null> {
  const br = BRONNEN.find((b) => b.vak === vak);
  if (!br) return null;
  if (!geladen.has(vak)) geladen.set(vak, (await br.laad()).default as Ruw);
  return geladen.get(vak)!;
}

/** Laadt de samenvattingen van deze vakken (die er nog niet zijn) in de zoekindex. */
export async function laadBronnen(vakken: string[]): Promise<void> {
  await Promise.all(vakken.map(async (vak) => {
    if (items.has(vak)) return;
    const data = await laadSamenvatting(vak);
    const br = BRONNEN.find((b) => b.vak === vak);
    if (!data || !br) return;
    items.set(vak, data.hoofdstukken.flatMap((h) =>
      h.secties.map((s) => {
        const tekst = s.blokken.map(blokTekst).join(" ").replace(/\*\*/g, "").replace(/\s+/g, " ");
        return { vak: br.vak, naam: br.naam, basis: br.basis, hoofdstuk: h.titel, sectie: s.id, titel: s.titel, tekst, norm: normaliseer(tekst), normTitel: normaliseer(s.titel) };
      }),
    ));
  }));
}

/** De geladen zoekindex (alleen de vakken die al met laadBronnen geladen zijn). */
export function zoekIndex(): ZoekItem[] {
  return BRONNEN.flatMap((b) => items.get(b.vak) ?? []);
}

/** Alle woorden moeten voorkomen; titeltreffers wegen zwaarder. Sorteert op score. */
export function zoek(vraag: string, vak?: string, max = 40): ZoekResultaat[] {
  const woorden = normaliseer(vraag).split(/\s+/).filter((w) => w.length > 1);
  if (woorden.length === 0) return [];
  const uit: ZoekResultaat[] = [];
  for (const it of zoekIndex()) {
    if (vak && it.vak !== vak) continue;
    let score = 0;
    let ok = true;
    for (const w of woorden) {
      const inTitel = it.normTitel.includes(w);
      let n = 0;
      for (let p = it.norm.indexOf(w); p !== -1 && n < 20; p = it.norm.indexOf(w, p + w.length)) n++;
      if (!inTitel && n === 0) { ok = false; break; }
      score += (inTitel ? 10 : 0) + Math.min(n, 20);
    }
    if (!ok) continue;
    const pos = it.norm.indexOf(woorden[0]);
    const van = Math.max(0, pos - 60);
    const fragment = pos < 0 ? it.tekst.slice(0, 140) : (van > 0 ? "…" : "") + it.tekst.slice(van, van + 180) + "…";
    uit.push({ ...it, score, fragment });
  }
  return uit.sort((a, b) => b.score - a.score).slice(0, max);
}
