// Houdt bij welke voortgang nog naar de cloud moet. Geen Firebase-code hier: dit bestand wordt altijd geladen.
// Een Dexie-middleware ziet elke schrijfactie op de voortgangstabellen en zet een korte verwijzing in een
// aparte IndexedDB-database ("geneeskunde-sync"). De synchronisatie (sync.ts) leest later de actuele rijen.
import Dexie, { type DBCore, type DBCoreMutateRequest, type Middleware, type Table } from "dexie";

export const TABELLEN = ["kaarten", "logs", "kv", "examens"] as const;
export type Tabel = (typeof TABELLEN)[number];
export type Wacht = { seq?: number; tabel: Tabel; sleutel: string; reset?: boolean };

class SyncDB extends Dexie {
  wacht!: Table<Wacht, number>;
  meta!: Table<{ key: string; value: unknown }, string>;
  constructor() {
    super("geneeskunde-sync");
    this.version(1).stores({ wacht: "++seq", meta: "key" });
  }
}
export const syncDb = new SyncDB();

/** Transacties die gegevens uit de cloud toepassen: die mogen niet opnieuw in de wachtrij. */
export const uitCloud = new WeakSet<object>();

export const AANTAL_EMMERS = 128;
export const LOGS_PER_BLOK = 500;

/** Kaarten worden per "emmer" (vaste groep op basis van het id) opgeslagen: minder documenten, minder kosten. */
export function emmerVan(id: string): string {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return "b" + ((h >>> 0) % AANTAL_EMMERS);
}

// localStorage, met een geheugen-vervanger waar die ontbreekt (tests, privémodus).
const geheugen = new Map<string, string>();
const reserve = { getItem: (k: string) => geheugen.get(k) ?? null, setItem: (k: string, v: string) => { geheugen.set(k, v); }, removeItem: (k: string) => { geheugen.delete(k); } };
const opslag = () => { try { return globalThis.localStorage ?? reserve; } catch { return reserve; } };

/** Vaste code van dit toestel (deel van de log-id's). */
export function toestelId(): string {
  const ls = opslag();
  let id = ls.getItem("sync:toestel");
  if (!id) { id = Math.random().toString(36).slice(2, 10); ls.setItem("sync:toestel", id); }
  return id;
}
function volgendeLogNummer(): number {
  const ls = opslag();
  const n = Number(ls.getItem("sync:lognr") ?? "0") || 0;
  ls.setItem("sync:lognr", String(n + 1));
  return n;
}
/** Log-id's: "<toestel>.<volgnummer>"; logs van één toestel worden per blok van 500 in één document bewaard. */
export const nieuweLogSid = () => `${toestelId()}.${volgendeLogNummer()}`;
export function blokVan(sid: string): string {
  const i = sid.lastIndexOf(".");
  return `${sid.slice(0, i)}.${Math.floor(Number(sid.slice(i + 1)) / LOGS_PER_BLOK)}`;
}
export const nieuweExamenSid = () => `e.${toestelId()}.${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ---------- bekijkmodus (beheerder bekijkt de voortgang van een gebruiker) ----------
// Alleen in dit tabblad (sessionStorage). De voortgang van die gebruiker komt dan in een aparte, tijdelijke
// database (zie lib/db.ts) en er wordt niets gesynchroniseerd: de eigen voortgang van de beheerder blijft onaangeroerd.
const sessie = () => { try { return globalThis.sessionStorage ?? reserve; } catch { return reserve; } };
export type Bekeken = { uid: string; naam: string };
export function bekeken(): Bekeken | null {
  const uid = sessie().getItem("bekijk:uid");
  return uid ? { uid, naam: sessie().getItem("bekijk:naam") ?? "" } : null;
}
export const BEKIJK_DB = "geneeskunde-bekijk";
/** Opent de site zoals die gebruiker ze ziet (in dit tabblad). */
export function startBekijken(uid: string, naam: string) {
  sessie().setItem("bekijk:uid", uid);
  sessie().setItem("bekijk:naam", naam);
  location.hash = "#/";
  location.reload();
}
/** Terug naar de eigen site en naar de beheerpagina. */
export async function stopBekijken() {
  sessie().removeItem("bekijk:uid");
  sessie().removeItem("bekijk:naam");
  try { await Dexie.delete(BEKIJK_DB); } catch { /* wordt bij het volgende bekijken toch leeggemaakt */ }
  location.hash = "#/beheer";
  location.reload();
}

/** Is dit toestel aan een account gekoppeld? Alleen dan worden wijzigingen bijgehouden (nooit in de bekijkmodus). */
export const gekoppeld = () => !bekeken() && !!opslag().getItem("sync:uid");

type Luisteraar = () => void;
const luisteraars = new Set<Luisteraar>();
export function bijWijziging(f: Luisteraar) { luisteraars.add(f); return () => { luisteraars.delete(f); }; }

export async function zetInWachtrij(items: Wacht[]) {
  if (!items.length) return;
  await syncDb.wacht.bulkAdd(items);
  luisteraars.forEach((f) => f());
}

type Rij = Record<string, unknown>;
function noteer(tabel: Tabel, req: DBCoreMutateRequest): Wacht[] {
  if (req.type === "deleteRange") {
    // Een volledige tabel leeggemaakt (Voortgang wissen, back-up terugzetten): in de cloud via een nieuwe "generatie".
    return [{ tabel, sleutel: "*", reset: true }];
  }
  if (req.type === "delete") {
    if (tabel === "kaarten") return req.keys.map((k) => ({ tabel, sleutel: emmerVan(String(k)) }));
    if (tabel === "kv") return req.keys.map((k) => ({ tabel, sleutel: String(k) }));
    return [{ tabel, sleutel: "*" }]; // logs/examens worden nooit los verwijderd; voor de zekerheid alles opnieuw
  }
  const waarden = req.values as Rij[];
  if (tabel === "kaarten") return waarden.map((v) => ({ tabel, sleutel: emmerVan(String(v.id)) }));
  if (tabel === "kv") return waarden.map((v) => ({ tabel, sleutel: String(v.key) }));
  if (tabel === "logs") return waarden.map((v) => ({ tabel, sleutel: blokVan(String(v.sid)) }));
  return waarden.map((v) => ({ tabel, sleutel: String(v.sid) }));
}

export const syncMiddleware: Middleware<DBCore> = {
  stack: "dbcore",
  name: "cloudsync",
  create(down) {
    return {
      ...down,
      table(naam) {
        const t = down.table(naam);
        if (!(TABELLEN as readonly string[]).includes(naam)) return t;
        const tabel = naam as Tabel;
        return {
          ...t,
          async mutate(req) {
            const remote = uitCloud.has(req.trans as object);
            if (!remote && (req.type === "add" || req.type === "put") && (tabel === "logs" || tabel === "examens")) {
              // Elke log en elk examen krijgt een id dat over toestellen heen uniek is.
              for (const v of req.values as Rij[]) {
                if (v && typeof v === "object" && !v.sid) v.sid = tabel === "logs" ? nieuweLogSid() : nieuweExamenSid();
              }
            }
            const res = await t.mutate(req);
            if (!remote && gekoppeld()) void zetInWachtrij(noteer(tabel, req)).catch(() => { /* wachtrij niet bereikbaar */ });
            return res;
          },
        };
      },
    };
  },
};
