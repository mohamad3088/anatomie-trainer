import { describe, it, expect } from "vitest";
import { controleerAntwoord, normaliseer, zelfdeStam, controleerMeervoud, controleerVolgorde, controleerKlik } from "./check";

const N = ["m. sternocleidomastoideus", "SCM"];
describe("antwoordcontrole", () => {
  it("hoofdletterongevoelig en afkortingen", () => {
    expect(controleerAntwoord("M. STERNOCLEIDOMASTOIDEUS", N).oordeel).toBe("juist");
    expect(controleerAntwoord("musculus sternocleidomastoideus", N).oordeel).toBe("juist");
    expect(controleerAntwoord("sternocleidomastoideus", N).oordeel).toBe("juist");
    expect(controleerAntwoord("n. facialis", ["nervus facialis"]).oordeel).toBe("juist");
    expect(controleerAntwoord("lig. laterale", ["ligamentum laterale"]).oordeel).toBe("juist");
  });
  it("synoniemen", () => { expect(controleerAntwoord("scm", N).oordeel).toBe("juist"); });
  it("fout in de uitgang = bijna juist (half punt)", () => {
    const r = controleerAntwoord("musculus sternocleidomastoidea", N);
    expect(r.oordeel).toBe("bijna"); expect(r.punten).toBe(0.5);
    expect(controleerAntwoord("foramen mentalis", ["foramen mentale"]).oordeel).toBe("bijna");
    expect(controleerAntwoord("ala majus", ["ala major"]).oordeel).toBe("bijna");
  });
  it("fout in de stam = fout", () => {
    expect(controleerAntwoord("m. sternomastoideus", N).oordeel).toBe("fout");
    expect(controleerAntwoord("foramen infraorbitale", ["foramen mentale"]).oordeel).toBe("fout");
    expect(controleerAntwoord("m. scalenus anterior", ["m. scalenus medius"]).oordeel).toBe("fout");
    expect(controleerAntwoord("", N).oordeel).toBe("fout");
  });
  it("Engelse/Nederlandse namen zijn fout", () => { expect(controleerAntwoord("lower jaw", ["mandibula"]).oordeel).toBe("fout"); });
  it("diakrieten en leestekens", () => { expect(normaliseer("diploë")).toBe("diploe"); expect(controleerAntwoord("diploe", ["diploë"]).oordeel).toBe("juist"); });
  it("zelfdeStam", () => { expect(zelfdeStam("coronoideus", "coronoidea")).toBe(true); expect(zelfdeStam("anterior", "posterior")).toBe(false); });
  it("meervoud, volgorde, klik", () => {
    expect(controleerMeervoud(["a", "b"], ["a", "b"]).volledig).toBe(true);
    expect(controleerMeervoud(["a", "x"], ["a", "b"]).punten).toBe(0);
    expect(controleerMeervoud(["a"], ["a", "b"]).punten).toBe(0.5);
    expect(controleerVolgorde(["1", "2", "3"], ["1", "2", "3"]).volledig).toBe(true);
    expect(controleerVolgorde(["2", "1", "3"], ["1", "2", "3"]).punten).toBeCloseTo(1 / 6);
    expect(controleerKlik({ x: 0.5, y: 0.5 }, { x: 0.52, y: 0.5 }, 1)).toBe(true);
    expect(controleerKlik({ x: 0.1, y: 0.5 }, { x: 0.52, y: 0.5 }, 1)).toBe(false);
  });
});
