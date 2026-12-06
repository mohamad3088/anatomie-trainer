// Examensimulatie: puntentelling met giscorrectie, samenstelling en rapportage.
import type { Ctx, KaartSpec, Vraag, Beoordeling, Rng } from "./questions";
import { maakVraag, shuffle } from "./questions";

/** Punten voor een meerkeuzevraag: juist = +1, fout = −1/(n−1), blanco = 0. */
export function puntenMC(uitkomst: "juist" | "fout" | "blanco", nOpties: number): number {
  if (uitkomst === "juist") return 1;
  if (uitkomst === "blanco") return 0;
  return -1 / Math.max(1, nOpties - 1);
}

export type ExamenVraagUitslag = { vraag: Vraag; gegeven: string; blanco: boolean; punten: number; max: number; oordeel: string; functieZelf?: 0 | 0.5 | 1; checkZelf?: boolean[] };

export function scoreVoorVraag(v: Vraag, b: Beoordeling, functieZelf?: 0 | 0.5 | 1, checkZelf?: boolean[]): { punten: number; max: number } {
  if (v.vorm === "mc") return { punten: puntenMC(b.blanco ? "blanco" : b.oordeel === "juist" ? "juist" : "fout", v.mcN ?? v.opties?.length ?? 4), max: 1 };
  if (v.vorm === "open") return { punten: (b.punten ?? 0) * 0.5 + (functieZelf ?? 0) * 0.5, max: 1 };
  if (v.vorm === "bespreek") return { punten: checkZelf ? checkZelf.filter(Boolean).length / Math.max(1, v.checklist?.length ?? 1) : 0, max: 1 };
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
  aantalMC: number; aantalBenoem: number; aantalOpen: number; aantalSerie?: number; aantalBespreek?: number; aantalGov?: number; duurMin: number;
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

const MC_TYPES = new Set(["fig-benoem", "eigenschap", "omgekeerd", "verwar", "etymologie", "stelling", "beschrijving", "tweestellingen"]);

export function bouwExamen(ctx: Ctx, specs: KaartSpec[], cfg: ExamenConfig, rng: Rng = Math.random): Vraag[] {
  const inScope = specs.filter((s) => cfg.hoofdstukken.includes(s.hoofdstuk) && (!cfg.profs || cfg.profs.includes(s.prof)));
  const gebruikt = new Set<string>();
  const sleutel = (s: KaartSpec) => (s.structuurId ?? s.ref ?? s.id) + s.type;
  const trek = (n: number, filter: (s: KaartSpec) => boolean, vorm: "mc" | "typ" | "open" | "serie" | "bespreek"): Vraag[] => {
    const perH = verdeel(n, cfg.weging, cfg.hoofdstukken);
    const uit: Vraag[] = [];
    const probeer = (s: KaartSpec): boolean => {
      const v = maakVraag(s, ctx, { vorm, rng, aantalOpties: rng() < 0.5 ? 4 : 5 });
      if (!v || (vorm === "mc" && v.vorm !== "mc")) return false;
      gebruikt.add(sleutel(s)); uit.push(v); return true;
    };
    for (const h of cfg.hoofdstukken) {
      let nodig = perH[h];
      for (const s of shuffle(inScope.filter((x) => x.hoofdstuk === h && filter(x) && !gebruikt.has(sleutel(x))), rng)) {
        if (nodig <= 0) break;
        if (probeer(s)) nodig--;
      }
    }
    // hoofdstukken zonder (genoeg) geschikte vragen: vul aan uit de overige hoofdstukken
    if (uit.length < n) {
      for (const s of shuffle(inScope.filter((x) => filter(x) && !gebruikt.has(sleutel(x))), rng)) {
        if (uit.length >= n) break;
        probeer(s);
      }
    }
    return uit;
  };
  const mc = trek(cfg.aantalMC, (s) => MC_TYPES.has(s.type) && (s.type !== "beschrijving" || s.hoofdstuk.startsWith("Hist")), "mc");
  const benoem = trek(cfg.aantalBenoem, (s) => s.type === "fig-benoem", "typ");
  const open = trek(cfg.aantalOpen, (s) => s.type === "open", "open");
  const serie = trek(cfg.aantalSerie ?? 0, (s) => s.type === "serie", "serie");
  const bespreek = trek(cfg.aantalBespreek ?? 0, (s) => s.type === "bespreek" && (s.structuurType === "zenuw" || rng() < 0.4), "bespreek");
  const gov = trek(cfg.aantalGov ?? 0, (s) => s.type === "gov", "bespreek");
  return [...shuffle(mc, rng), ...shuffle(benoem, rng), ...shuffle(open, rng), ...shuffle(serie, rng), ...shuffle(bespreek, rng), ...gov];
}
