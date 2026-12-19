import { describe, expect, it } from "vitest";
import { dagVan, telOp } from "./gebruik";
import { bereken, laatsteDagen, tijdUitAntwoorden, type GebruikerData } from "./statistiek";

const nu = new Date(2026, 11, 18, 15, 0).getTime();
const om = (dag: number, uur: number, min = 0) => new Date(2026, 11, dag, uur, min).getTime();

describe("statistieken voor de beheerder", () => {
  it("laatste dagen eindigen vandaag, oudste eerst", () => {
    expect(laatsteDagen(3, nu)).toEqual(["2026-12-16", "2026-12-17", "2026-12-18"]);
  });
  it("tijd uit antwoorden: korte pauzes tellen, lange niet", () => {
    const lijst = [{ ts: om(18, 10, 0), ms: 30_000 }, { ts: om(18, 10, 2), ms: 30_000 }, { ts: om(18, 12, 0), ms: 60_000 }];
    // 0,5 min (eerste) + 2 min (gat) + 1 min (na lange pauze: eigen tijd)
    expect(tijdUitAntwoorden(lijst)).toBeCloseTo(3.5);
  });
  it("de schatting wint als de meting kleiner is (bv. tabblad met een oude versie)", () => {
    const antw = Array.from({ length: 61 }, (_, i) => ({ ts: om(18, 10, i), ms: 30_000 }));
    const s = bereken([{ uid: "x", naam: "X", email: "", antwoorden: antw, minuten: { "2026-12-18": 5 } }], 1, nu);
    expect(s.dagen[0].minuten).toBeCloseTo(60.5);
  });
  it("gemeten minuten winnen als ze groter zijn dan de schatting; telt gebruikers per dag", () => {
    const a: GebruikerData = { uid: "a", naam: "A", email: "", antwoorden: [{ ts: om(18, 9), ms: 60_000 }], minuten: { "2026-12-18": 25, "2026-12-16": 10 } };
    const b: GebruikerData = { uid: "b", naam: "B", email: "", antwoorden: [{ ts: om(17, 9), ms: 120_000 }], minuten: {} };
    const c: GebruikerData = { uid: "c", naam: "C", email: "", antwoorden: [], minuten: {} };
    const s = bereken([a, b, c], 3, nu);
    expect(s.dagen.map((d) => d.gebruikers)).toEqual([1, 1, 1]);
    expect(s.dagen[2].minuten).toBe(25);
    expect(s.dagen[1].minuten).toBeCloseTo(2);
    expect(s.vandaag).toBe(1);
    expect(s.actief).toBe(2);
    expect(s.gebruikers[0].uid).toBe("a");
    expect(s.gebruikers.at(-1)!.laatst).toBeNull();
  });
  it("teller telt op per dag en vergeet heel oude dagen", () => {
    const vandaag = dagVan(Date.now());
    const r = telOp({ "2000-01-01": 5, [vandaag]: 1.5 }, vandaag, 0.5);
    expect(r).toEqual({ [vandaag]: 2 });
  });
});
