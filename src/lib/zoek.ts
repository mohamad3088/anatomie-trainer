// Zoeken over de samenvattingen van alle vakken.
import anatomie from "../vakken/anatomie/inhoud/samenvatting.json";
import biochemie from "../vakken/biochemie/inhoud/samenvatting.json";
import celbiologie from "../vakken/celbiologie/inhoud/samenvatting.json";
import histologie from "../vakken/histologie/inhoud/samenvatting.json";
import psychologie from "../vakken/psychologie/inhoud/samenvatting.json";
import nefro from "../vakken/nefro/inhoud/samenvatting.json";
import adem from "../vakken/adem/inhoud/samenvatting.json";
import oncologie from "../vakken/oncologie/inhoud/samenvatting.json";
import biostat from "../vakken/biostatistiek/inhoud/samenvatting.json";
import epidemiologie from "../vakken/epidemiologie/inhoud/samenvatting.json";
import zorgtraject from "../vakken/zorgtraject/inhoud/samenvatting.json";
import spijs from "../vakken/spijs/inhoud/samenvatting.json";
import thkBiostat from "../vakken/thk-biostatistiek/inhoud/samenvatting.json";
import thk from "../vakken/ontleedkunde-thk/inhoud/samenvatting.json";
import chemie from "../vakken/chemie/inhoud/samenvatting.json";
import biologieThk from "../vakken/biologie-thk/inhoud/samenvatting.json";
import morfologie from "../vakken/morfologie/inhoud/samenvatting.json";
import mondzorg from "../vakken/mondzorg/inhoud/samenvatting.json";
import mpv from "../vakken/mpv/inhoud/samenvatting.json";
import bloedsomloop from "../vakken/bloedsomloop/inhoud/samenvatting.json";
import biofysica from "../vakken/biofysica/inhoud/samenvatting.json";
import filosofie from "../vakken/filosofie/inhoud/samenvatting.json";

type Blok = { t: string; tekst?: string; items?: string[]; rijen?: string[][]; bijschrift?: string };
type Ruw = { hoofdstukken: { id: string; titel: string; secties: { id: string; titel: string; blokken: Blok[] }[] }[] };

export const BRONNEN: { vak: string; naam: string; basis: string; data: Ruw }[] = [
  { vak: "anatomie", naam: "Anatomie", basis: "/anatomie", data: anatomie as unknown as Ruw },
  { vak: "histologie", naam: "Histologie", basis: "/histo", data: histologie as unknown as Ruw },
  { vak: "biochemie", naam: "Biochemie", basis: "/bio", data: biochemie as unknown as Ruw },
  { vak: "celbiologie", naam: "Celbiologie", basis: "/cel", data: celbiologie as unknown as Ruw },
  { vak: "psychologie", naam: "Psychologie", basis: "/psy", data: psychologie as unknown as Ruw },
  { vak: "nefro", naam: "Nier en urinewegen", basis: "/nefro", data: nefro as unknown as Ruw },
  { vak: "adem", naam: "Ademhalingsstelsel", basis: "/adem", data: adem as unknown as Ruw },
  { vak: "oncologie", naam: "Oncologie", basis: "/onco", data: oncologie as unknown as Ruw },
  { vak: "biostatistiek", naam: "Biostatistiek", basis: "/biostat", data: biostat as unknown as Ruw },
  { vak: "epidemiologie", naam: "Epidemiologie", basis: "/epi", data: epidemiologie as unknown as Ruw },
  { vak: "zorgtraject", naam: "Heelkundig zorgtraject", basis: "/zorg", data: zorgtraject as unknown as Ruw },
  { vak: "spijs", naam: "ZL spijsvertering", basis: "/spijs", data: spijs as unknown as Ruw },
  { vak: "mpv", naam: "Medische praktijkvoering", basis: "/mpv", data: mpv as unknown as Ruw },
  { vak: "bloedsomloop", naam: "MFP bloedsomloop", basis: "/bloed", data: bloedsomloop as unknown as Ruw },
  // tandheelkunde
  { vak: "thk-biostatistiek", naam: "Biostatistiek (tandheelkunde)", basis: "/thk/biostat", data: thkBiostat as unknown as Ruw },
  { vak: "ontleedkunde-thk", naam: "Ontleedkunde (THK)", basis: "/thk-ontleed", data: thk as unknown as Ruw },
  { vak: "chemie", naam: "Chemie (tandheelkunde)", basis: "/chem", data: chemie as unknown as Ruw },
  { vak: "biologie-thk", naam: "Biologie (THK)", basis: "/thk-bio", data: biologieThk as unknown as Ruw },
  { vak: "morfologie", naam: "Morfologie der tanden", basis: "/morf", data: morfologie as unknown as Ruw },
  { vak: "mondzorg", naam: "Preventieve mondzorg", basis: "/pmz", data: mondzorg as unknown as Ruw },
  { vak: "biofysica", naam: "Biofysica", basis: "/biofys", data: biofysica as unknown as Ruw },
  { vak: "filosofie", naam: "Filosofie", basis: "/filo", data: filosofie as unknown as Ruw },
];

export type ZoekItem = { vak: string; naam: string; basis: string; hoofdstuk: string; sectie: string; titel: string; tekst: string; norm: string; normTitel: string };
export type ZoekResultaat = ZoekItem & { score: number; fragment: string };

/** Kleine letters, zonder accenten, zonder opmaaktekens (**, _). */
export const normaliseer = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[*_`]/g, "").toLowerCase();

const blokTekst = (b: Blok): string => b.tekst ?? (b.items ? b.items.join(" ") : b.rijen ? b.rijen.map((r) => r.join(" ")).join(" ") : b.bijschrift ?? "");

let index: ZoekItem[] | null = null;
export function zoekIndex(): ZoekItem[] {
  if (index) return index;
  index = BRONNEN.flatMap((br) =>
    br.data.hoofdstukken.flatMap((h) =>
      h.secties.map((s) => {
        const tekst = s.blokken.map(blokTekst).join(" ").replace(/\*\*/g, "").replace(/\s+/g, " ");
        return { vak: br.vak, naam: br.naam, basis: br.basis, hoofdstuk: h.titel, sectie: s.id, titel: s.titel, tekst, norm: normaliseer(tekst), normTitel: normaliseer(s.titel) };
      }),
    ),
  );
  return index;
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
