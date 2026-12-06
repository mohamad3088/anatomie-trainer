import { describe, it, expect } from "vitest";
import { berekenPlanning } from "./planning";

describe("examenplanning", () => {
  it("verdeelt resterende kaarten over de dagen tot de deadline (14 dagen voor examen)", () => {
    const p = berekenPlanning(600, 0, "2027-01-11", "2026-12-01", new Date(2026, 11, 1));
    expect(p.deadline).toBe("2926-12-28".replace("2926", "2026"));
    expect(p.dagenTotDeadline).toBe(27);
    expect(p.nodigPerDag).toBe(Math.ceil(600 / 27));
    expect(p.dagen.length).toBe(14);
    expect(p.dagen[13].cumulatief).toBe(14 * p.nodigPerDag);
  });
  it("op schema of achter", () => {
    const op = berekenPlanning(600, 300, "2027-01-11", "2026-12-01", new Date(2026, 11, 14));
    expect(op.opSchema).toBe(true);
    const achter = berekenPlanning(600, 10, "2027-01-11", "2026-12-01", new Date(2026, 11, 20));
    expect(achter.opSchema).toBe(false); expect(achter.verschil).toBeLessThan(0);
  });
  it("na de deadline geen nieuwe kaarten meer gepland", () => {
    const p = berekenPlanning(100, 50, "2027-01-11", "2026-12-01", new Date(2027, 0, 5));
    expect(p.dagen.length).toBe(0);
  });
});
