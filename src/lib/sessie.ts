// Planner voor de dagelijkse sessie: vervallen kaarten + nieuwe + zwakke punten, geïnterleaved.
import { State } from "ts-fsrs";
import type { KaartSpec, Rng } from "./questions";
import { shuffle } from "./questions";
import type { KaartRec } from "./db";

export type SessiePlan = { due: KaartSpec[]; nieuw: KaartSpec[]; zwak: KaartSpec[]; volgorde: KaartSpec[]; minuten: number };
export type PlanInvoer = {
  specs: KaartSpec[]; kaarten: Map<string, KaartRec>; now: Date; nieuwPerDag: number; nieuwVandaagGedaan: number;
  maxPerSessie: number; extraZwak: number; hoofdstukken?: string[] | null; voorkeurStructuren?: Set<string>; rng?: Rng;
};

const TYPE_PRIO: Record<string, number> = { "fig-benoem": 0, eigenschap: 1, letop: 2, omgekeerd: 3, inhoud: 4, "fig-klik": 5, etymologie: 6, verwar: 7, volgorde: 8, functioneel: 9, casus: 10 };
export const SECONDEN_PER_KAART = 25;

export function schatMinuten(n: number): number { return Math.max(n ? 1 : 0, Math.round((n * SECONDEN_PER_KAART) / 60)); }

export function interleave(specs: KaartSpec[], rng: Rng = Math.random): KaartSpec[] {
  const groepen = new Map<string, KaartSpec[]>();
  for (const s of shuffle(specs, rng)) { const k = `${s.hoofdstuk}|${s.type}`; (groepen.get(k) ?? groepen.set(k, []).get(k)!).push(s); }
  const lijsten = [...groepen.values()];
  const uit: KaartSpec[] = [];
  let vorige = "";
  while (lijsten.some((l) => l.length)) {
    const kandidaten = lijsten.filter((l) => l.length).sort((a, b) => b.length - a.length);
    const kies = kandidaten.find((l) => `${l[0].hoofdstuk}|${l[0].type}` !== vorige) ?? kandidaten[0];
    const s = kies.pop()!; uit.push(s); vorige = `${s.hoofdstuk}|${s.type}`;
  }
  return uit;
}

export function planSessie(p: PlanInvoer): SessiePlan {
  const rng = p.rng ?? Math.random;
  const toegestaan = (s: KaartSpec) => s.fsrs && (!p.hoofdstukken || p.hoofdstukken.includes(s.hoofdstuk));
  const specById = new Map(p.specs.map((s) => [s.id, s]));
  const grens = p.now.getTime() + 20 * 60 * 1000; // leerkaartjes die binnen 20 min vervallen horen erbij
  const dueRecs = [...p.kaarten.values()].filter((k) => k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens)).sort((a, b) => a.due.getTime() - b.due.getTime());
  const due = dueRecs.map((k) => specById.get(k.id)).filter((s): s is KaartSpec => !!s && toegestaan(s)).slice(0, p.maxPerSessie);
  const dueIds = new Set(due.map((s) => s.id));

  const rest = Math.max(0, p.nieuwPerDag - p.nieuwVandaagGedaan);
  const kandidaten = p.specs.filter((s) => toegestaan(s) && !p.kaarten.has(s.id));
  const hnum = (h: string) => parseInt(h.replace(/\D/g, ""), 10) || 99;
  const gesorteerd = shuffle(kandidaten, rng).sort((a, b) => {
    const va = p.voorkeurStructuren?.has(a.structuurId ?? "") ? 0 : 1, vb = p.voorkeurStructuren?.has(b.structuurId ?? "") ? 0 : 1;
    return va - vb || hnum(b.hoofdstuk) - hnum(a.hoofdstuk) * 0 || (TYPE_PRIO[a.type] ?? 9) - (TYPE_PRIO[b.type] ?? 9) || 0;
  });
  // ruimte voor een mix van vraagtypes: neem om beurt uit elke prioriteitsgroep
  const perType = new Map<string, KaartSpec[]>();
  for (const s of gesorteerd) (perType.get(s.type) ?? perType.set(s.type, []).get(s.type)!).push(s);
  const nieuw: KaartSpec[] = [];
  const typeVolgorde = [...perType.keys()].sort((a, b) => (TYPE_PRIO[a] ?? 9) - (TYPE_PRIO[b] ?? 9));
  while (nieuw.length < rest && typeVolgorde.some((t) => perType.get(t)!.length)) {
    for (const t of typeVolgorde) { const l = perType.get(t)!; if (l.length && nieuw.length < rest) nieuw.push(l.shift()!); }
  }

  const zwakRecs = [...p.kaarten.values()].filter((k) => k.state !== State.New && !dueIds.has(k.id) && (k.lapses >= 2 || (k.laatsteRating === 1 && k.state !== State.Review)))
    .sort((a, b) => b.lapses - a.lapses || a.stability - b.stability);
  const zwak = zwakRecs.map((k) => specById.get(k.id)).filter((s): s is KaartSpec => !!s && toegestaan(s)).slice(0, p.extraZwak);

  const volgorde = interleave([...due, ...nieuw, ...zwak], rng);
  return { due, nieuw, zwak, volgorde, minuten: schatMinuten(volgorde.length) };
}
