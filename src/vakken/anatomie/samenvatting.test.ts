import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hoofdstukken } from "../../content";
import { genereerKaarten, maakCtx } from "../../lib/questions";
import { ALLE_DELEN, DELEN, SECTIES } from "./inhoud";
import { specsVanSectie } from "./koppeling";

describe("samenvatting anatomie", () => {
  it("bevat H1–H8 met unieke secties", () => {
    expect(DELEN.map((d) => d.id)).toEqual(["an0", "H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8"]);
    expect(SECTIES.size).toBe(ALLE_DELEN.reduce((n, d) => n + d.secties.length, 0));
  });
  it("elke figuur bestaat", () => {
    for (const s of SECTIES.values())
      for (const b of s.blokken) if (b.t === "figuur") expect(existsSync(`public/figs-anatomie/${b.bestand}`), b.bestand).toBe(true);
  });
  it("koppelt vraagkaarten aan secties", () => {
    const ctx = maakCtx(hoofdstukken);
    const specs = genereerKaarten(ctx);
    const met = [...SECTIES.keys()].filter((s) => specsVanSectie(s, specs, ctx).length);
    expect(met.length).toBeGreaterThan(25);
  });
});
