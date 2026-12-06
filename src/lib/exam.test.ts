import { describe, it, expect } from "vitest";
import { puntenMC, totaal, verdeel, scoreVoorVraag, bouwExamen } from "./exam";
import { maakCtx, genereerKaarten, mulberry32 } from "./questions";
import { hoofdstukkenVoorTest } from "./testdata";

describe("giscorrectie", () => {
  it("juist +1, fout −1/(n−1), blanco 0", () => {
    expect(puntenMC("juist", 4)).toBe(1);
    expect(puntenMC("fout", 4)).toBeCloseTo(-1 / 3);
    expect(puntenMC("fout", 5)).toBeCloseTo(-0.25);
    expect(puntenMC("fout", 2)).toBe(-1);
    expect(puntenMC("blanco", 4)).toBe(0);
  });
  it("blind gokken geeft verwacht 0", () => {
    const n = 4; const verwacht = (1 / n) * puntenMC("juist", n) + ((n - 1) / n) * puntenMC("fout", n);
    expect(verwacht).toBeCloseTo(0);
  });
  it("totaal en schaal op 20", () => {
    const t = totaal([{ punten: 1, max: 1 }, { punten: -1 / 3, max: 1 }, { punten: 0, max: 1 }, { punten: 1, max: 1 }]);
    expect(t.punten).toBeCloseTo(1.67, 2); expect(t.max).toBe(4); expect(t.procent).toBeCloseTo(41.7, 1); expect(t.opTwintig).toBeCloseTo(8.3, 1);
    expect(totaal([{ punten: -2, max: 2 }]).procent).toBe(0);
  });
  it("verdeel volgens gewicht (grootste rest)", () => {
    expect(verdeel(10, { H1: 1, H2: 1 }, ["H1", "H2"])).toEqual({ H1: 5, H2: 5 });
    const v = verdeel(10, { H1: 3, H2: 1, H3: 1 }, ["H1", "H2", "H3"]);
    expect(v.H1 + v.H2 + v.H3).toBe(10); expect(v.H1).toBe(6);
  });
  it("mc-score via scoreVoorVraag", () => {
    const ctx = maakCtx(hoofdstukkenVoorTest());
    const specs = genereerKaarten(ctx).filter((s) => s.type === "fig-benoem");
    const v = bouwExamen(ctx, specs, { aantalMC: 3, aantalBenoem: 0, aantalOpen: 0, duurMin: 10, weging: { H8: 1 }, hoofdstukken: ["H8"] }, mulberry32(1));
    expect(v.length).toBe(3);
    const q = v[0];
    expect(scoreVoorVraag(q, { punten: 0, oordeel: "fout" }).punten).toBeLessThan(0);
    expect(scoreVoorVraag(q, { punten: 0, oordeel: "fout", blanco: true }).punten).toBe(0);
    expect(scoreVoorVraag(q, { punten: 1, oordeel: "juist" }).punten).toBe(1);
  });
});
