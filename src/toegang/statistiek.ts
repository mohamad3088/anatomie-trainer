// Berekeningen voor de statistiekenpagina van de beheerder (Statistieken.tsx). Geen Firebase hier.
import { dagVan } from "./gebruik";
import { groepVan, type Indeling } from "./indeling";

export type Antwoord = { ts: number; ms: number };
export type GebruikerData = { uid: string; naam: string; email: string; antwoorden: Antwoord[]; minuten: Record<string, number> } & Partial<Indeling>;
export type Dag = { dag: string; gebruikers: number; minuten: number; antwoorden: number };
export type PerGebruiker = { uid: string; naam: string; email: string; groep: string; laatst: string | null; dagen: number; minuten: number; antwoorden: number };

const PAUZE_MS = 10 * 60_000;

/** Geschatte tijd (minuten) uit beantwoorde vragen van één dag: tussenpozen tot 10 min tellen mee. */
export function tijdUitAntwoorden(lijst: Antwoord[]): number {
  const ts = lijst.map((a) => a).sort((a, b) => a.ts - b.ts);
  let ms = 0;
  ts.forEach((a, i) => {
    const gat = i > 0 ? a.ts - ts[i - 1].ts : Infinity;
    ms += gat <= PAUZE_MS ? gat : Math.min(Math.max(a.ms, 0), 3 * 60_000);
  });
  return ms / 60_000;
}

/** Per gebruiker per dag: minuten (gemeten of geschat uit antwoorden, het grootste) en aantal antwoorden. */
export function perDag(g: GebruikerData): Map<string, { minuten: number; antwoorden: number }> {
  const groepen = new Map<string, Antwoord[]>();
  for (const a of g.antwoorden) { const d = dagVan(a.ts); if (!groepen.has(d)) groepen.set(d, []); groepen.get(d)!.push(a); }
  const uit = new Map<string, { minuten: number; antwoorden: number }>();
  const dagen = new Set([...groepen.keys(), ...Object.keys(g.minuten).filter((d) => g.minuten[d] > 0)]);
  for (const d of dagen) {
    const lijst = groepen.get(d) ?? [];
    const gemeten = g.minuten[d] ?? 0;
    // Het grootste van beide: de meting mist tijd van vóór de teller of uit een tabblad met een oude versie,
    // de schatting mist het lezen.
    uit.set(d, { minuten: Math.max(gemeten, tijdUitAntwoorden(lijst)), antwoorden: lijst.length });
  }
  return uit;
}

/** De laatste `aantal` dagen tot en met `vandaag` (JJJJ-MM-DD), oudste eerst. */
export function laatsteDagen(aantal: number, nu = Date.now()): string[] {
  const uit: string[] = [];
  const d = new Date(nu); d.setHours(12, 0, 0, 0);
  for (let i = aantal - 1; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); uit.push(dagVan(x.getTime())); }
  return uit;
}

export function bereken(data: GebruikerData[], aantal: number, nu = Date.now()) {
  const dagen = laatsteDagen(aantal, nu);
  const inPeriode = new Set(dagen);
  const perDagLijst: Dag[] = dagen.map((dag) => ({ dag, gebruikers: 0, minuten: 0, antwoorden: 0 }));
  const index = new Map(dagen.map((d, i) => [d, i]));
  const gebruikers: PerGebruiker[] = [];
  for (const g of data) {
    const pd = perDag(g);
    const alle = [...pd.keys()].sort();
    const r: PerGebruiker = { uid: g.uid, naam: g.naam, email: g.email, groep: groepVan({ opleiding: g.opleiding ?? "", jaar: g.jaar ?? "" }), laatst: alle.at(-1) ?? null, dagen: 0, minuten: 0, antwoorden: 0 };
    for (const [d, v] of pd) {
      if (!inPeriode.has(d)) continue;
      const rij = perDagLijst[index.get(d)!];
      rij.gebruikers++; rij.minuten += v.minuten; rij.antwoorden += v.antwoorden;
      r.dagen++; r.minuten += v.minuten; r.antwoorden += v.antwoorden;
    }
    gebruikers.push(r);
  }
  gebruikers.sort((a, b) => (b.laatst ?? "").localeCompare(a.laatst ?? "") || b.minuten - a.minuten);
  const vandaag = perDagLijst.at(-1)!;
  const actief = gebruikers.filter((g) => g.dagen > 0).length;
  const totaalMinuten = perDagLijst.reduce((s, d) => s + d.minuten, 0);
  const gebruikersDagen = perDagLijst.reduce((s, d) => s + d.gebruikers, 0);
  return {
    dagen: perDagLijst, gebruikers,
    vandaag: vandaag.gebruikers, actief,
    gemPerDag: perDagLijst.reduce((s, d) => s + d.gebruikers, 0) / aantal,
    totaalMinuten, minutenPerBezoek: gebruikersDagen ? totaalMinuten / gebruikersDagen : 0,
  };
}
