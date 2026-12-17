import { describe, expect, it } from "vitest";
import { normaliseer, zoek, zoekIndex } from "./zoek";

describe("zoeken in de samenvattingen", () => {
  it("indexeert alle vakken met een samenvatting", () => {
    const vakken = new Set(zoekIndex().map((i) => i.vak));
    expect([...vakken].sort()).toEqual(["adem", "anatomie", "biochemie", "biostatistiek", "celbiologie", "epidemiologie", "filosofie", "histologie", "nefro", "oncologie", "psychologie", "spijs", "zorgtraject"]);
  });
  it("vindt een begrip en sorteert titeltreffers eerst", () => {
    const r = zoek("glycolyse");
    expect(r.length).toBeGreaterThan(0);
    expect(r[0].score).toBeGreaterThanOrEqual(r[r.length - 1].score);
  });
  it("vindt filosofie (tandheelkunde) met een link naar /filo/lezen", () => {
    const r = zoek("falsifieerbaarheid", "filosofie");
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.basis === "/filo" && /^fi\d+-|^fiz\d-/.test(x.sectie))).toBe(true);
  });
  it("negeert accenten en hoofdletters", () => {
    expect(normaliseer("Ca²⁺-Signaal é")).toBe(normaliseer("ca²⁺-signaal E"));
    expect(zoek("LIESKANAAL").length).toBe(zoek("lieskanaal").length);
  });
  it("filtert op vak en geeft niets bij onzin of een te kort woord", () => {
    expect(zoek("lieskanaal", "psychologie")).toEqual([]);
    expect(zoek("qzxqzxqzx")).toEqual([]);
    expect(zoek("a")).toEqual([]);
  });
});
