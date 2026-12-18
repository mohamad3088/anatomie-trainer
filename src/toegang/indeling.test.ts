import { describe, expect, it } from "vitest";
import { GEEN, GROEPEN_GEBRUIKERS, groepNaam, groepVan, groepVolgorde } from "./indeling";

describe("indeling van gebruikers", () => {
  it("groepcodes en namen", () => {
    expect(groepVan({ opleiding: "", jaar: "" })).toBe(GEEN);
    expect(groepVan({ opleiding: "tandheelkunde", jaar: "2e bachelor" })).toBe("tandheelkunde|2e bachelor");
    expect(groepNaam("tandheelkunde|2e bachelor")).toBe("Tandheelkunde · 2e bachelor");
    expect(groepNaam("geneeskunde|")).toBe("Geneeskunde · jaar onbekend");
    expect(groepNaam(GEEN)).toBe("Nog niet ingedeeld");
  });
  it("volgorde: geneeskunde 1e-3e, tandheelkunde, jaar onbekend, niet ingedeeld", () => {
    const ids = [GEEN, "geneeskunde|", "tandheelkunde|1e bachelor", "geneeskunde|3e bachelor", "geneeskunde|1e bachelor"];
    expect(ids.sort((a, b) => groepVolgorde(a) - groepVolgorde(b))).toEqual(["geneeskunde|1e bachelor", "geneeskunde|3e bachelor", "tandheelkunde|1e bachelor", "geneeskunde|", GEEN]);
    expect(GROEPEN_GEBRUIKERS).toHaveLength(6);
  });
});
