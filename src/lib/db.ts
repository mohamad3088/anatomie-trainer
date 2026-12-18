import Dexie, { type Table } from "dexie";
import type { Card } from "ts-fsrs";
import { BEKIJK_DB, bekeken, syncMiddleware } from "../sync/wachtrij";

export type KaartRec = Card & {
  id: string; hoofdstuk: string; prof: string; type: string; soort: string; structuurId?: string;
  laatsteRating?: number; eersteKeer: number;
};
export type LogRec = {
  id?: number; sid?: string; kaartId: string; ts: number; rating: number; punten: number; ms: number;
  hoofdstuk: string; soort: string; type: string; prof: string; structuurId?: string; bron: "sessie" | "oefenen" | "leren";
  gegeven?: string;
};
export type ExamRec = {
  id?: number; sid?: string; ts: number; score: number; maxScore: number; procent: number; duurSec: number; aantal: number;
  perHoofdstuk: Record<string, { punten: number; max: number }>; config: unknown; vragen: unknown;
};
export type Instellingen = {
  nieuwPerDag: number; maxPerSessie: number; extraZwak: number; examendatum: string; startdatum: string; retentie: number;
  thema: "auto" | "licht" | "donker"; typVoorkeur: boolean; hoofdstukken: string[] | null; claudeBeoordeling: boolean;
  examenWeging: Record<string, number> | null;
  /** de vakken die je volgt (id's uit vakken/register.ts); null = nog niet gekozen, dus alle vakken */
  gevolgd: string[] | null;
  /** welke opleiding je volgt: bepaalt welke vakken op het beginscherm, in de zijbalk en in de vakkiezer staan.
   * Bestaande instellingen zonder dit veld = geneeskunde. Gaat mee met het account (kv "instellingen" wordt gesynchroniseerd). */
  opleiding: "geneeskunde" | "tandheelkunde";
  /** voor welke opleidingen je al vakken koos (zie `keuzeGemaakt` in vakken/register.ts); ontbreekt = geneeskunde */
  gekozenVoor?: string[];
};
export const STANDAARD: Instellingen = {
  nieuwPerDag: 15, maxPerSessie: 120, extraZwak: 8, examendatum: "2027-01-11", startdatum: new Date().toISOString().slice(0, 10),
  retentie: 0.9, thema: "auto", typVoorkeur: true, hoofdstukken: null, claudeBeoordeling: false, examenWeging: null, gevolgd: null,
  opleiding: "geneeskunde",
};

class AnatomieDB extends Dexie {
  kaarten!: Table<KaartRec, string>;
  logs!: Table<LogRec, number>;
  kv!: Table<{ key: string; value: unknown }, string>;
  examens!: Table<ExamRec, number>;
  constructor(naam = "anatomie-trainer") {
    super(naam);
    this.version(1).stores({
      kaarten: "id, due, state, hoofdstuk, structuurId",
      logs: "++id, ts, kaartId, hoofdstuk, soort",
      kv: "key",
      examens: "++id, ts",
    });
  }
}
// In de bekijkmodus (beheerder bekijkt een gebruiker) een aparte database, zodat de eigen voortgang onaangeroerd blijft.
export const db = new AnatomieDB(bekeken() ? BEKIJK_DB : "anatomie-trainer");
// Elke wijziging aan de voortgang wordt bijgehouden voor de cloudsynchronisatie (src/sync).
db.use(syncMiddleware);

export async function laadInstellingen(): Promise<Instellingen> {
  const r = await db.kv.get("instellingen");
  if (r) return { ...STANDAARD, ...(r.value as Partial<Instellingen>) };
  await db.kv.put({ key: "instellingen", value: STANDAARD });
  return STANDAARD;
}
export async function bewaarInstellingen(i: Instellingen) { await db.kv.put({ key: "instellingen", value: i }); }

export async function leerstukKlaar(): Promise<Set<string>> {
  const r = await db.kv.get("leerstukKlaar");
  return new Set((r?.value as string[]) ?? []);
}
export async function markeerLeerstukKlaar(id: string) {
  const s = await leerstukKlaar(); s.add(id); await db.kv.put({ key: "leerstukKlaar", value: [...s] });
}

export async function exportVoortgang(): Promise<string> {
  const [kaarten, logs, kv, examens] = await Promise.all([db.kaarten.toArray(), db.logs.toArray(), db.kv.toArray(), db.examens.toArray()]);
  return JSON.stringify({ versie: 1, geexporteerd: new Date().toISOString(), kaarten, logs, kv, examens });
}
export async function importVoortgang(json: string) {
  const d = JSON.parse(json);
  if (d.versie !== 1) throw new Error("Onbekende back-upversie");
  const dat = (k: any) => ({ ...k, due: new Date(k.due), last_review: k.last_review ? new Date(k.last_review) : undefined });
  await db.transaction("rw", db.kaarten, db.logs, db.kv, db.examens, async () => {
    await Promise.all([db.kaarten.clear(), db.logs.clear(), db.kv.clear(), db.examens.clear()]);
    await db.kaarten.bulkPut((d.kaarten ?? []).map(dat));
    await db.logs.bulkAdd((d.logs ?? []).map((l: LogRec) => ({ ...l, id: undefined })));
    await db.kv.bulkPut(d.kv ?? []);
    await db.examens.bulkAdd((d.examens ?? []).map((e: ExamRec) => ({ ...e, id: undefined })));
  });
}
