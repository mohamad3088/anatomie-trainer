import { describe, it, expect } from "vitest";
import { planSessie, interleave } from "./sessie";
import { nieuweKaart, pasToe, maakScheduler } from "./srs";
import { maakCtx, genereerKaarten, mulberry32 } from "./questions";
import { hoofdstukkenVoorTest } from "./testdata";
import { db } from "./db";
import { State } from "ts-fsrs";

const ctx = maakCtx(hoofdstukkenVoorTest());
const specs = genereerKaarten(ctx).filter((s) => s.fsrs);
const nu = new Date(2026, 11, 7, 10, 0, 0);

describe("sessieplanner", () => {
  it("nieuwe kaarten volgen de instelling en worden gemixt", () => {
    const p = planSessie({ specs, kaarten: new Map(), now: nu, nieuwPerDag: 15, nieuwVandaagGedaan: 0, maxPerSessie: 100, extraZwak: 5, rng: mulberry32(1) });
    expect(p.nieuw.length).toBe(15); expect(p.due.length).toBe(0); expect(new Set(p.nieuw.map((s) => s.type)).size).toBeGreaterThan(3);
    expect(p.minuten).toBeGreaterThan(0);
  });
  it("telt al gedane nieuwe kaarten van vandaag mee", () => {
    const p = planSessie({ specs, kaarten: new Map(), now: nu, nieuwPerDag: 15, nieuwVandaagGedaan: 15, maxPerSessie: 100, extraZwak: 0, rng: mulberry32(1) });
    expect(p.nieuw.length).toBe(0);
  });
  it("vervallen kaarten komen mee, niet-vervallen niet", () => {
    const k1 = nieuweKaart(specs[0], nu), k2 = nieuweKaart(specs[1], nu);
    const r1 = pasToe(k1, 3, new Date(nu.getTime() - 10 * 86400000)).rec;   // gezien 10 dagen geleden → nu vervallen
    const r2 = { ...pasToe(k2, 3, nu).rec, state: State.Review, due: new Date(nu.getTime() + 3 * 86400000) }; // nog niet aan de beurt
    const p = planSessie({ specs, kaarten: new Map([[r1.id, r1], [r2.id, r2]]), now: nu, nieuwPerDag: 0, nieuwVandaagGedaan: 0, maxPerSessie: 100, extraZwak: 0 });
    expect(p.volgorde.map((s) => s.id)).toContain(r1.id);
    expect(p.volgorde.map((s) => s.id)).not.toContain(r2.id);
  });
  it("hoofdstukfilter en zwakke punten", () => {
    let k = nieuweKaart(specs[2], nu);
    for (let i = 0; i < 3; i++) k = pasToe(k, 1, new Date(nu.getTime() - (3 - i) * 86400000)).rec;
    k = { ...k, lapses: 3, due: new Date(nu.getTime() + 5 * 86400000), state: State.Review };
    const p = planSessie({ specs, kaarten: new Map([[k.id, k]]), now: nu, nieuwPerDag: 0, nieuwVandaagGedaan: 0, maxPerSessie: 10, extraZwak: 3 });
    expect(p.zwak.map((s) => s.id)).toContain(k.id);
    const leeg = planSessie({ specs, kaarten: new Map(), now: nu, nieuwPerDag: 10, nieuwVandaagGedaan: 0, maxPerSessie: 10, extraZwak: 0, hoofdstukken: ["H1"] });
    expect(leeg.volgorde.length).toBe(0);
  });
  it("interleave vermijdt opeenvolgende gelijke groepen", () => {
    const mix = interleave(specs.slice(0, 60), mulberry32(4));
    let zelfde = 0; for (let i = 1; i < mix.length; i++) if (mix[i].type === mix[i - 1].type && mix[i].hoofdstuk === mix[i - 1].hoofdstuk) zelfde++;
    expect(zelfde).toBeLessThan(mix.length * 0.5);
    expect(mix.length).toBe(60);
  });
});

describe("FSRS en opslag", () => {
  it("rating Goed plant verder in dan Opnieuw", () => {
    const k = nieuweKaart(specs[0], nu);
    const goed = pasToe(k, 3, nu).rec, opnieuw = pasToe(k, 1, nu).rec;
    expect(goed.due.getTime()).toBeGreaterThan(opnieuw.due.getTime());
    expect(maakScheduler(0.9)).toBeTruthy();
  });
  it("voortgang blijft bewaard in IndexedDB", async () => {
    const k = pasToe(nieuweKaart(specs[0], nu), 3, nu).rec;
    await db.kaarten.put(k);
    const terug = await db.kaarten.get(k.id);
    expect(terug?.reps).toBe(1); expect(terug?.due instanceof Date).toBe(true); expect(terug?.due.getTime()).toBe(k.due.getTime());
  });
});
