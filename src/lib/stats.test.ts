import { describe, it, expect } from "vitest";
import { heatmap, vergeetLijst, verwarringen, voorspel } from "./stats";
import type { LogRec, KaartRec } from "./db";
import { nieuweKaart, pasToe } from "./srs";
import { State } from "ts-fsrs";

const log = (o: Partial<LogRec>): LogRec => ({ kaartId: "k", ts: 0, rating: 3, punten: 1, ms: 1000, hoofdstuk: "H8", soort: "origo", type: "eigenschap", prof: "x", bron: "sessie", ...o });
describe("rapportage", () => {
  it("heatmap middelt punten per hoofdstuk × soort", () => {
    const h = heatmap([log({}), log({ punten: 0, rating: 1 }), log({ soort: "figuren", punten: 1 })], ["H8", "H2"]);
    expect(h.H8.origo).toEqual({ n: 2, acc: 0.5 }); expect(h.H8.figuren.acc).toBe(1); expect(h.H2.origo.n).toBe(0);
  });
  it("vergeetlijst en verwarringen", () => {
    const nu = new Date();
    const k = { ...nieuweKaart({ id: "k", type: "eigenschap", hoofdstuk: "H8", prof: "x", soort: "origo", fsrs: true }, nu), lapses: 3 } as KaartRec;
    expect(vergeetLijst([k], [log({ rating: 1 }), log({ rating: 1 })])[0].kaartId).toBe("k");
    const v = verwarringen([log({ rating: 1, structuurId: "a", gegeven: "id:b" }), log({ rating: 1, structuurId: "b", gegeven: "id:a" }), log({ rating: 3, structuurId: "a", gegeven: "id:b" })]);
    expect(v).toEqual([{ a: "a", b: "b", n: 2 }]);
  });
  it("voorspelling", () => {
    const nu = new Date(2026, 11, 7);
    let k = pasToe(nieuweKaart({ id: "k", type: "eigenschap", hoofdstuk: "H8", prof: "x", soort: "origo", fsrs: true }, nu), 3, nu).rec;
    k = { ...k, state: State.Review, stability: 20, due: new Date(2026, 11, 27) };
    const p = voorspel([k], 10, new Date(2027, 0, 11), 0.9);
    expect(p.dekking).toBe(10); expect(p.zonderStudie).toBeGreaterThan(0); expect(p.zonderStudie).toBeLessThan(10); expect(p.bijSchema).toBe(90);
  });
});
