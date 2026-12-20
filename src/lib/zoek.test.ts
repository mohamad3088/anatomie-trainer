import { beforeAll, describe, expect, it } from "vitest";
import { BRONNEN, laadBronnen, normaliseer, zoek, zoekIndex } from "./zoek";

describe("zoeken in de samenvattingen", () => {
  beforeAll(() => laadBronnen(BRONNEN.map((b) => b.vak)), 60_000);
  it("indexeert alle vakken met een samenvatting", () => {
    const vakken = new Set(zoekIndex().map((i) => i.vak));
    expect([...vakken].sort()).toEqual(["adem", "anatomie", "biochemie", "biofysica", "biologie-thk", "biostatistiek", "bloedsomloop", "celbiologie", "chemie", "epidemiologie", "filosofie", "histologie", "mondzorg", "morfologie", "mpv", "nefro", "oncologie", "ontleedkunde-thk", "psychologie", "spijs", "thk-biostatistiek", "zorgtraject"]);
  });
  it("vindt de samenvatting biostatistiek van tandheelkunde onder /thk/biostat", () => {
    const r = zoek("PIRT", "thk-biostatistiek");
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.basis === "/thk/biostat" && x.sectie.startsWith("tbs"))).toBe(true);
  });
  it("vindt een begrip en sorteert titeltreffers eerst", () => {
    const r = zoek("glycolyse");
    expect(r.length).toBeGreaterThan(0);
    expect(r[0].score).toBeGreaterThanOrEqual(r[r.length - 1].score);
  });
  it("vindt chemie (tandheelkunde) met een link naar /chem/lezen", () => {
    const r = zoek("hydroxyapatiet", "chemie");
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.basis === "/chem" && /^ch\d+-|^chz\d-/.test(x.sectie))).toBe(true);
  });
  it("vindt filosofie (tandheelkunde) met een link naar /filo/lezen", () => {
    const r = zoek("falsifieerbaarheid", "filosofie");
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.basis === "/filo" && /^fi\d+-|^fiz\d-/.test(x.sectie))).toBe(true);
  });
  it("vindt een begrip in Biofysica (tandheelkunde) met een link naar /biofys", () => {
    const r = zoek("Poiseuille", "biofysica");
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.basis === "/biofys" && x.sectie.startsWith("bf"))).toBe(true);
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
