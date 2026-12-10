import { describe, expect, it } from "vitest";
import data from "./oud-examen-analyse.json";
import niveaus from "./oud-examen-niveaus.json";

describe("oud examen analyse (data)", () => {
  it("heeft voor elk vak kerncijfers en examens", () => {
    for (const v of data.vakken) {
      expect(data.kerncijfers.some((k) => k.vak === v.id), v.id).toBe(true);
      expect(data.examens.filter((e) => e.vak === v.id).length, v.id).toBeGreaterThan(1);
    }
  });

  it("letterlijk + concept + nieuw telt op tot (bijna) 100% per examen", () => {
    for (const e of data.examens.filter((x) => !x.basis)) {
      const som = (e.lett_pct ?? 0) + (e.conc_pct ?? 0) + (e.nieuw_pct ?? 0);
      expect(som, e.examen).toBeGreaterThanOrEqual(98);
      expect(som, e.examen).toBeLessThanOrEqual(102);
    }
  });

  it("bevat geen vraagteksten, alleen tellingen en conceptlabels", () => {
    for (const c of data.concepten) expect(c.concept.length, c.concept).toBeLessThan(120);
    expect(Object.keys(data.examens[0])).not.toContain("vraag");
  });

  it("heeft per vak niveaus die kloppen met de kerncijfers", () => {
    for (const k of data.kerncijfers) {
      const r = niveaus.filter((n) => n.vak === k.vak);
      for (const nv of ["A", "B", "C", "D"] as const) expect(r.filter((n) => n.niveau === nv).length, `${k.vak} ${nv}`).toBe(k[`n_${nv}`]);
    }
  });
});
