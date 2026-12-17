import { describe, expect, it } from "vitest";
import { JAREN, VAKGROEPEN, VAKKEN, groepVan, jaarVan, kernPaginas, opleidingVan, vakGroepen, vakVanRoute, type VakInfo } from "./register";

const vak = (deel: Partial<VakInfo>): VakInfo => ({ id: "anatomie", naam: "x", kort: "x", icon: "Bone", basis: "/x", uitleg: "", sessie: "/x", paginas: [], ...deel });

describe("groepen per opleiding en jaar", () => {
  it("geneeskundevakken houden hun jaar als groep, in dezelfde volgorde als vroeger", () => {
    const genees = VAKKEN.filter((v) => opleidingVan(v) === "geneeskunde");
    for (const v of genees) expect(groepVan(v)).toBe(jaarVan(v));
    const groepen = vakGroepen(genees);
    expect(groepen.map((g) => g.naam)).toEqual(JAREN.filter((j) => genees.some((v) => jaarVan(v) === j)));
    // binnen een groep: de volgorde van het register
    for (const g of groepen) expect(g.vakken).toEqual(genees.filter((v) => jaarVan(v) === g.naam));
  });
  it("Biofysica staat in een eigen groep '1e bachelor tandheelkunde', na de geneeskundejaren", () => {
    const bf = VAKKEN.find((v) => v.id === "biofysica")!;
    expect(opleidingVan(bf)).toBe("tandheelkunde");
    expect(groepVan(bf)).toBe("1e bachelor tandheelkunde");
    const namen = vakGroepen(VAKKEN).map((g) => g.naam);
    expect(namen.indexOf("1e bachelor tandheelkunde")).toBeGreaterThan(namen.indexOf("3e bachelor"));
    expect(VAKGROEPEN.slice(0, 3)).toEqual(JAREN);
  });
  it("oude notatie van andere takken (jaar '1e bachelor THK') komt in dezelfde groep", () => {
    expect(groepVan(vak({ jaar: "1e bachelor THK" }))).toBe("1e bachelor tandheelkunde");
    expect(opleidingVan(vak({ jaar: "1e bachelor THK" }))).toBe("tandheelkunde");
    expect(groepVan(vak({ opleiding: "tandheelkunde", jaar: "1e bachelor" }))).toBe("1e bachelor tandheelkunde");
    expect(groepVan(vak({ opleiding: "tandheelkunde" }))).toBe("1e bachelor tandheelkunde");
    expect(groepVan(vak({ opleiding: "tandheelkunde", jaar: "2e bachelor" }))).toBe("2e bachelor tandheelkunde");
    expect(groepVan(vak({}))).toBe("1e bachelor");
  });
  it("lege groepen vallen weg en een onbekende groep komt achteraan", () => {
    const g = vakGroepen([vak({ jaar: "master" }), vak({ jaar: "2e bachelor" })]);
    expect(g.map((x) => x.naam)).toEqual(["2e bachelor", "master"]);
  });
  it("biofysica: routes onder /biofys, onderbalk zonder Oefenen tot er een oefenpagina is", () => {
    expect(vakVanRoute("/biofys")).toBe("biofysica");
    expect(vakVanRoute("/biofys/lezen/bf2-hefboom")).toBe("biofysica");
    const bf = VAKKEN.find((v) => v.id === "biofysica")!;
    expect(kernPaginas(bf).map((p) => p.label)).toEqual(["Start", "Lezen", "Oefenvragen (uitgewerkt)"]);
  });
});
