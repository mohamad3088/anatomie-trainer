import { describe, it, expect } from "vitest";
import { kiesVragenVoorStuk, stukStatus } from "./leren";
import { maakCtx, genereerKaarten, mulberry32 } from "./questions";
import { hoofdstukkenVoorTest } from "./testdata";

const ctx = maakCtx(hoofdstukkenVoorTest());
const specs = genereerKaarten(ctx);
describe("leren-modus", () => {
  it("elk leerstuk levert 3–5 gevarieerde vragen", () => {
    for (const st of ctx.hoofdstukken[0].leerstukken) {
      const v = kiesVragenVoorStuk(st, specs, mulberry32(5));
      expect(v.length).toBeGreaterThanOrEqual(3); expect(v.length).toBeLessThanOrEqual(5);
      expect(new Set(v.map((s) => s.id)).size).toBe(v.length);
    }
  });
  it("volgende stuk opent pas als het vorige klaar is", () => {
    const st = ctx.hoofdstukken[0].leerstukken.slice(0, 3);
    expect(Object.values(stukStatus(st, new Set()))).toEqual(["open", "vergrendeld", "vergrendeld"]);
    expect(Object.values(stukStatus(st, new Set([st[0].id])))).toEqual(["klaar", "open", "vergrendeld"]);
  });
});
