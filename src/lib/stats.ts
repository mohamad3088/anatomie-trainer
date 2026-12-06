import { State } from "ts-fsrs";
import type { KaartRec, LogRec, ExamRec } from "./db";
import { SOORTEN, type Soort } from "./questions";
import { retrievability } from "./srs";

export type Cel = { n: number; acc: number };
export function heatmap(logs: LogRec[], hoofdstukken: string[]): Record<string, Record<Soort, Cel>> {
  const uit: Record<string, Record<Soort, Cel>> = {};
  for (const h of hoofdstukken) { uit[h] = {} as Record<Soort, Cel>; for (const s of SOORTEN) uit[h][s] = { n: 0, acc: 0 }; }
  const som: Record<string, Record<string, number>> = {};
  for (const l of logs) {
    const rij = uit[l.hoofdstuk]; if (!rij || !rij[l.soort as Soort]) continue;
    rij[l.soort as Soort].n++; (som[l.hoofdstuk] ??= {})[l.soort] = ((som[l.hoofdstuk] ??= {})[l.soort] ?? 0) + Math.max(0, l.punten);
  }
  for (const h of hoofdstukken) for (const s of SOORTEN) { const c = uit[h][s]; c.acc = c.n ? (som[h]?.[s] ?? 0) / c.n : 0; }
  return uit;
}

export type Vergeet = { kaartId: string; structuurId?: string; lapses: number; fouten: number; n: number };
export function vergeetLijst(kaarten: KaartRec[], logs: LogRec[], max = 15): Vergeet[] {
  const perKaart = new Map<string, { n: number; fouten: number }>();
  for (const l of logs) { const e = perKaart.get(l.kaartId) ?? { n: 0, fouten: 0 }; e.n++; if (l.rating === 1) e.fouten++; perKaart.set(l.kaartId, e); }
  return kaarten.map((k) => ({ kaartId: k.id, structuurId: k.structuurId, lapses: k.lapses, fouten: perKaart.get(k.id)?.fouten ?? 0, n: perKaart.get(k.id)?.n ?? 0 }))
    .filter((v) => v.fouten >= 2 || v.lapses >= 2).sort((a, b) => b.fouten + b.lapses - (a.fouten + a.lapses)).slice(0, max);
}

/** Verwarringsparen: doel (structuurId) vs. wat je kiest/typt (gegeven = id van andere structuur). */
export function verwarringen(logs: LogRec[], max = 10): { a: string; b: string; n: number }[] {
  const m = new Map<string, number>();
  for (const l of logs) {
    if (l.rating !== 1 || !l.structuurId || !l.gegeven || !l.gegeven.startsWith("id:")) continue;
    const g = l.gegeven.slice(3); if (g === l.structuurId) continue;
    const key = [l.structuurId, g].sort().join("|"); m.set(key, (m.get(key) ?? 0) + 1);
  }
  return [...m.entries()].map(([k, n]) => { const [a, b] = k.split("|"); return { a, b, n }; }).sort((x, y) => y.n - x.n).slice(0, max);
}

export function voorspel(kaarten: KaartRec[], totaalKaarten: number, examendatum: Date, retentie: number): { dekking: number; zonderStudie: number; bijSchema: number } {
  const gezien = kaarten.filter((k) => k.state !== State.New);
  const som = gezien.reduce((a, k) => a + (k.state === State.Review || k.state === State.Relearning ? retrievability(k, examendatum, retentie) : 0.3), 0);
  const zonder = totaalKaarten ? (som / totaalKaarten) * 100 : 0;
  return { dekking: totaalKaarten ? (gezien.length / totaalKaarten) * 100 : 0, zonderStudie: Math.round(zonder * 10) / 10, bijSchema: Math.round(retentie * 1000) / 10 };
}

export function examenVerloop(ex: ExamRec[]): { ts: number; procent: number }[] { return [...ex].sort((a, b) => a.ts - b.ts).map((e) => ({ ts: e.ts, procent: e.procent })); }
