import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../lib/db";
import { naarJson, uitJson } from "./cloud";
import { blokVan, emmerVan, syncDb, uitCloud, AANTAL_EMMERS } from "./wachtrij";

// Eenvoudige localStorage voor Node.
if (typeof globalThis.localStorage === "undefined" || typeof globalThis.localStorage?.setItem !== "function") {
  const m = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, String(v)); }, removeItem: (k: string) => { m.delete(k); } } });
}
const wacht = async () => { await new Promise((r) => setTimeout(r, 20)); return syncDb.wacht.toArray(); };
const log = (kaartId: string) => ({ kaartId, ts: Date.now(), rating: 3, punten: 1, ms: 1000, hoofdstuk: "H1", soort: "x", type: "mc", prof: "", bron: "sessie" as const });

describe("cloudsynchronisatie", () => {
  beforeEach(async () => {
    localStorage.removeItem("sync:uid");
    await Promise.all([db.kaarten.clear(), db.logs.clear(), db.kv.clear(), db.examens.clear(), syncDb.wacht.clear()]);
  });

  it("emmers zijn stabiel en binnen het bereik", () => {
    expect(emmerVan("fig:H1:abc")).toBe(emmerVan("fig:H1:abc"));
    const n = Number(emmerVan("bc:x").slice(1));
    expect(n).toBeGreaterThanOrEqual(0);
    expect(n).toBeLessThan(AANTAL_EMMERS);
  });

  it("logblokken groeperen per 500 per toestel", () => {
    expect(blokVan("ab12.0")).toBe("ab12.0");
    expect(blokVan("ab12.499")).toBe("ab12.0");
    expect(blokVan("ab12.500")).toBe("ab12.1");
  });

  it("datums blijven datums na JSON", () => {
    const k = { id: "a", due: new Date(1700000000000), nested: { last_review: new Date(5) }, n: 3 };
    const terug = uitJson(naarJson(k)) as typeof k;
    expect(terug.due).toBeInstanceOf(Date);
    expect(terug.due.getTime()).toBe(1700000000000);
    expect(terug.nested.last_review.getTime()).toBe(5);
    expect(terug.n).toBe(3);
  });

  it("elke log krijgt een unieke sid, ook zonder account", async () => {
    await db.logs.add(log("k1"));
    await db.logs.add(log("k2"));
    const l = await db.logs.toArray();
    expect(l[0].sid).toBeTruthy();
    expect(l[0].sid).not.toBe(l[1].sid);
    expect(await wacht()).toHaveLength(0); // niet gekoppeld: geen wachtrij
  });

  it("gekoppeld: wijzigingen komen in de wachtrij", async () => {
    localStorage.setItem("sync:uid", "test");
    await db.kv.put({ key: "instellingen", value: { a: 1 } });
    await db.logs.add(log("k1"));
    const id = await db.examens.add({ ts: 1, score: 1, maxScore: 2, procent: 50, duurSec: 1, aantal: 1, perHoofdstuk: {}, config: null, vragen: null });
    await db.examens.update(id, { score: 2 });
    const w = await wacht();
    expect(w.some((x) => x.tabel === "kv" && x.sleutel === "instellingen")).toBe(true);
    expect(w.some((x) => x.tabel === "logs")).toBe(true);
    const ex = await db.examens.get(id);
    expect(w.filter((x) => x.tabel === "examens" && x.sleutel === ex!.sid)).toHaveLength(2);
  });

  it("tabel leegmaken geeft een reset", async () => {
    localStorage.setItem("sync:uid", "test");
    await db.kaarten.clear();
    const w = await wacht();
    expect(w).toEqual([expect.objectContaining({ tabel: "kaarten", reset: true })]);
  });

  it("wat uit de cloud komt, gaat niet terug de wachtrij in", async () => {
    localStorage.setItem("sync:uid", "test");
    await db.transaction("rw", db.kv, async (tx) => {
      uitCloud.add(tx.idbtrans as object);
      await db.kv.put({ key: "x", value: 1 });
    });
    expect(await wacht()).toHaveLength(0);
  });
});
