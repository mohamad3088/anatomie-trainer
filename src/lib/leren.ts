import type { Leerstuk } from "../content/schema";
import type { KaartSpec, Rng } from "./questions";
import { shuffle } from "./questions";

const TOEGESTAAN = ["fig-benoem", "eigenschap", "omgekeerd", "etymologie", "letop", "inhoud"];

/** Kies 3–5 vragen bij een leerstuk: gevarieerd in type en structuur. */
export function kiesVragenVoorStuk(stuk: Leerstuk, specs: KaartSpec[], rng: Rng = Math.random, max = 5): KaartSpec[] {
  const ids = new Set(stuk.structuurIds);
  const kandidaten = specs.filter((s) => s.fsrs && s.structuurId && ids.has(s.structuurId) && TOEGESTAAN.includes(s.type) && (s.type !== "fig-benoem" || !stuk.figuurId || s.ref === stuk.figuurId));
  const perType = new Map<string, KaartSpec[]>();
  for (const k of shuffle(kandidaten, rng)) (perType.get(k.type) ?? perType.set(k.type, []).get(k.type)!).push(k);
  const volgorde = ["fig-benoem", "eigenschap", "omgekeerd", "inhoud", "letop", "etymologie"].filter((t) => perType.has(t));
  const gekozen: KaartSpec[] = []; const structuren = new Set<string>();
  for (let ronde = 0; ronde < 3 && gekozen.length < max; ronde++) {
    for (const t of volgorde) {
      if (gekozen.length >= max) break;
      const l = perType.get(t)!;
      const i = l.findIndex((s) => !structuren.has(s.structuurId!) || ronde > 0);
      if (i >= 0) { const [s] = l.splice(i, 1); gekozen.push(s); structuren.add(s.structuurId!); }
    }
  }
  return gekozen;
}

/** Een stuk is beschikbaar als alle vorige stukken van het hoofdstuk klaar zijn. */
export function stukStatus(stukken: Leerstuk[], klaar: Set<string>): Record<string, "klaar" | "open" | "vergrendeld"> {
  const uit: Record<string, "klaar" | "open" | "vergrendeld"> = {};
  let vorigeKlaar = true;
  for (const s of stukken) { uit[s.id] = klaar.has(s.id) ? "klaar" : vorigeKlaar ? "open" : "vergrendeld"; vorigeKlaar = klaar.has(s.id); }
  return uit;
}
