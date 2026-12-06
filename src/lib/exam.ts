// Examensimulatie: puntentelling met giscorrectie, samenstelling en rapportage.
import type { Ctx, KaartSpec, Vraag, Beoordeling, Rng } from "./questions";
import { maakVraag, shuffle } from "./questions";

/** Punten voor een meerkeuzevraag: juist = +1, fout = −1/(n−1), blanco = 0. */
export function puntenMC(uitkomst: "juist" | "fout" | "blanco", nOpties: number): number {
  if (uitkomst === "juist") return 1;
  if (uitkomst === "blanco") return 0;
  return -1 / Math.max(1, nOpties - 1);
}

export type ExamenVraagUitslag = { vraag: Vraag; gegeven: string; blanco: boolean; punten: number; max: number; oordeel: string; functieZelf?: 0 | 0.5 | 1 };

export function scoreVoorVraag(v: Vraag, b: Beoordeling, functieZelf?: 0 | 0.5 | 1): { punten: number; max: number } {
  if (v.vorm === "mc") return { punten: puntenMC(b.blanco ? "blanco" : b.oordeel === "juist" ? "juist" : "fout", v.mcN ?? v.opties?.length ?? 4), max: 1 };
  if (v.vorm === "open") return { punten: (b.punten ?? 0) * 0.5 + (functieZelf ?? 0) * 0.5, max: 1 };
  return { punten: b.punten, max: 1 };
}

export type Totaal = { punten: number; max: number; procent: number; opTwintig: number };
export function totaal(uitslagen: { punten: number; max: number }[]): Totaal {
  const punten = uitslagen.reduce((a, u) => a + u.punten, 0);
  const max = uitslagen.reduce((a, u) => a + u.max, 0);
  const p = max ? Math.max(0, punten) / max : 0;
  return { punten: Math.round(punten * 100) / 100, max, procent: Math.round(p * 1000) / 10, opTwintig: Math.round(p * 200) / 10 };
}

export type ExamenConfig = {
  aantalMC: number; aantalBenoem: number; aantalOpen: number; duurMin: number;
  weging: Record<string, number>;       // per hoofdstuk, gewicht
  hoofdstukken: string[];
  profs?: string[];
};

/** Verdeel n vragen over hoofdstukken volgens gewicht (grootste rest). */
export function verdeel(n: number, weging: Record<string, number>, hoofdstukken: string[]): Record<string, number> {
  const w = hoofdstukken.map((h) => Math.max(0, weging[h] ?? 1));
  const som = w.reduce((a, b) => a + b, 0) || 1;
  const exact = w.map((x) => (x / som) * n);
  const basis = exact.map(Math.floor);
  let over = n - basis.reduce((a, b) => a + b, 0);
  const volgorde = exact.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r);
  for (const { i } of volgorde) { if (over <= 0) break; basis[i]++; over--; }
  return Object.fromEntries(hoofdstukken.map((h, i) => [h, basis[i]]));
}

const MC_TYPES = new Set(["fig-benoem", "eigenschap", "omgekeerd", "verwar", "etymologie"]);

export function bouwExamen(ctx: Ctx, specs: KaartSpec[], cfg: ExamenConfig, rng: Rng = Math.random): Vraag[] {
  const inScope = specs.filter((s) => cfg.hoofdstukken.includes(s.hoofdstuk) && (!cfg.profs || cfg.profs.includes(s.prof)));
  const gebruikt = new Set<string>();
  const trek = (n: number, filter: (s: KaartSpec) => boolean, vorm: "mc" | "typ" | "open"): Vraag[] => {
    const perH = verdeel(n, cfg.weging, cfg.hoofdstukken);
    const uit: Vraag[] = [];
    for (const h of cfg.hoofdstukken) {
      const pool = shuffle(inScope.filter((s) => s.hoofdstuk === h && filter(s) && !gebruikt.has(s.structuurId + s.type)), rng);
      let nodig = perH[h];
      for (const s of pool) {
        if (nodig <= 0) break;
        const v = maakVraag(s, ctx, { vorm, rng, aantalOpties: rng() < 0.5 ? 4 : 5 });
        if (!v || (vorm === "mc" && v.vorm !== "mc")) continue;
        gebruikt.add(s.structuurId + s.type); uit.push(v); nodig--;
      }
    }
    return uit;
  };
  const mc = trek(cfg.aantalMC, (s) => MC_TYPES.has(s.type), "mc");
  const benoem = trek(cfg.aantalBenoem, (s) => s.type === "fig-benoem", "typ");
  const open = trek(cfg.aantalOpen, (s) => s.type === "open", "open");
  return [...shuffle(mc, rng), ...shuffle(benoem, rng), ...shuffle(open, rng)];
}
