import { fsrs, createEmptyCard, generatorParameters, Rating, State, type Card, type Grade } from "ts-fsrs";
import type { KaartSpec } from "./questions";
import type { KaartRec, LogRec } from "./db";

export { Rating, State };
export const RATING_LABEL: Record<number, string> = { 1: "Opnieuw", 2: "Moeilijk", 3: "Goed", 4: "Makkelijk" };

export function maakScheduler(retentie = 0.9) {
  return fsrs(generatorParameters({ request_retention: retentie, enable_fuzz: true, maximum_interval: 365 }));
}

export function nieuweKaart(spec: KaartSpec, now: Date): KaartRec {
  const c = createEmptyCard(now);
  return { ...c, id: spec.id, hoofdstuk: spec.hoofdstuk, prof: spec.prof, type: spec.type, soort: spec.soort, structuurId: spec.structuurId, eersteKeer: now.getTime() };
}

export function pasToe(rec: KaartRec, rating: 1 | 2 | 3 | 4, now: Date, retentie = 0.9): { rec: KaartRec } {
  const f = maakScheduler(retentie);
  const r = f.next(rec as Card, now, rating as Grade);
  return { rec: { ...rec, ...r.card, laatsteRating: rating } };
}

export function retrievability(rec: KaartRec, now: Date, retentie = 0.9): number {
  if (rec.state === State.New) return 0;
  return maakScheduler(retentie).get_retrievability(rec as Card, now, false) as number;
}

export function logVan(rec: { id: string; hoofdstuk: string; soort: string; type: string; prof: string; structuurId?: string }, rating: number, punten: number, ms: number, bron: LogRec["bron"], now: Date, gegeven?: string): LogRec {
  return { kaartId: rec.id, ts: now.getTime(), rating, punten, ms, hoofdstuk: rec.hoofdstuk, soort: rec.soort, type: rec.type, prof: rec.prof, structuurId: rec.structuurId, bron, gegeven };
}
