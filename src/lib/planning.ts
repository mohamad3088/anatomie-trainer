// Examenplanning: verdeel nieuwe kaarten zodat alles ≥ 3x herhaald is vóór het examen.
export const MIN_DAGEN_VOOR_3_HERHALINGEN = 14;
const DAG = 86400000;

export type DagPlan = { datum: string; nieuw: number; cumulatief: number };
export type PlanningUitkomst = {
  dagenTotExamen: number; dagenTotDeadline: number; resterendNieuw: number; nodigPerDag: number;
  verwachtNu: number; werkelijk: number; verschil: number; opSchema: boolean; dagen: DagPlan[]; deadline: string;
};

const dagStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function parseDatum(s: string): Date { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }

export function berekenPlanning(totaalKaarten: number, geintroduceerd: number, examendatum: string, startdatum: string, nu: Date, tolerantie = 0.05): PlanningUitkomst {
  const vandaag = dagStart(nu), examen = parseDatum(examendatum), start = parseDatum(startdatum);
  const deadline = new Date(examen.getTime() - MIN_DAGEN_VOOR_3_HERHALINGEN * DAG);
  const dagenTotExamen = Math.max(0, Math.round((examen.getTime() - vandaag.getTime()) / DAG));
  const dagenTotDeadline = Math.max(0, Math.round((deadline.getTime() - vandaag.getTime()) / DAG));
  const resterend = Math.max(0, totaalKaarten - geintroduceerd);
  const nodigPerDag = resterend === 0 ? 0 : Math.ceil(resterend / Math.max(1, dagenTotDeadline || 1));
  // lineair doelschema van start tot deadline
  const totDagen = Math.max(1, Math.round((deadline.getTime() - start.getTime()) / DAG));
  const verstreken = Math.min(totDagen, Math.max(0, Math.round((vandaag.getTime() - start.getTime()) / DAG)));
  const verwachtNu = Math.round((totaalKaarten * verstreken) / totDagen);
  const verschil = geintroduceerd - verwachtNu;
  const dagen: DagPlan[] = [];
  let cum = geintroduceerd;
  const aantalDagen = Math.min(14, Math.max(dagenTotDeadline, 0));
  for (let i = 0; i < aantalDagen; i++) {
    const nieuw = Math.min(nodigPerDag, totaalKaarten - cum);
    cum += nieuw;
    dagen.push({ datum: iso(new Date(vandaag.getTime() + i * DAG)), nieuw, cumulatief: cum });
  }
  return { dagenTotExamen, dagenTotDeadline, resterendNieuw: resterend, nodigPerDag, verwachtNu, werkelijk: geintroduceerd, verschil, opSchema: verschil >= -Math.ceil(totaalKaarten * tolerantie), dagen, deadline: iso(deadline) };
}
