import { describe, expect, it } from "vitest";
import { VAKKEN } from "../vakken/register";
import { BRONNEN } from "../lib/zoek";
import { ALLE_VAKKEN, beperk, magBinnen, magVak, sleutel, toegestaan, vakVanPad, type Toegang } from "./toegang";

const t = (deel: Partial<Toegang>): Toegang => ({ status: "wacht", alles: false, vakken: [], beheerder: false, ...deel });

describe("toegangspoort", () => {
  it("laat alleen goedgekeurde gebruikers en beheerders binnen", () => {
    expect(magBinnen(t({}))).toBe(false);
    expect(magBinnen(t({ status: "geblokkeerd", alles: true }))).toBe(false);
    expect(magBinnen(t({ status: "goed" }))).toBe(true);
    expect(magBinnen(t({ beheerder: true }))).toBe(true);
  });

  it("geeft alleen de toegewezen vakken", () => {
    const g = t({ status: "goed", vakken: ["biochemie", "nefro"] });
    expect(magVak(g, "biochemie")).toBe(true);
    expect(magVak(g, "anatomie")).toBe(false);
    expect(toegestaan(g)).toEqual(["biochemie", "nefro"]);
    // vakken zonder goedkeuring tellen niet
    expect(magVak(t({ vakken: ["biochemie"] }), "biochemie")).toBe(false);
    expect(magVak(t({ status: "geblokkeerd", alles: true }), "biochemie")).toBe(false);
    // "alles" en beheerder: elk vak, ook een dat later bijkomt
    expect(toegestaan(t({ status: "goed", alles: true }))).toHaveLength(ALLE_VAKKEN.length);
    expect(toegestaan(t({ beheerder: true }))).toHaveLength(ALLE_VAKKEN.length);
  });

  it("herkent het vak van elke route, ook van anatomie zonder voorvoegsel", () => {
    for (const v of ALLE_VAKKEN) for (const p of v.paginas) expect(vakVanPad(p.to.split("?")[0]), p.to).toBe(v.id);
    expect(vakVanPad("/bio/lezen/h2-s3")).toBe("biochemie");
    expect(vakVanPad("/structuur/m-deltoideus")).toBe("anatomie");
    expect(vakVanPad("/anatomie2")).toBe("anatomie2");
    for (const vrij of ["/", "/zoek", "/analyse", "/instellingen", "/beheer"]) expect(vakVanPad(vrij)).toBeNull();
  });

  it("merkt een wijziging van de toegang op", () => {
    const a = t({ status: "goed", vakken: ["biochemie"] });
    expect(sleutel(a)).toBe(sleutel({ ...a, vakken: ["biochemie", "bestaat-niet"] }));
    expect(sleutel(a)).not.toBe(sleutel({ ...a, vakken: ["biochemie", "nefro"] }));
    expect(sleutel(a)).not.toBe(sleutel({ ...a, status: "geblokkeerd" }));
  });

  it("beperk haalt de andere vakken uit het register en uit het zoeken", () => {
    const vakken = [...VAKKEN], bronnen = [...BRONNEN];
    try {
      beperk(t({ status: "goed", vakken: ["biochemie", "nefro"] }));
      expect(VAKKEN.map((v) => v.id)).toEqual(["biochemie", "nefro"]);
      expect(BRONNEN.map((b) => b.vak).sort()).toEqual(["biochemie", "nefro"]);
      expect(ALLE_VAKKEN).toHaveLength(vakken.length);
    } finally {
      VAKKEN.splice(0, VAKKEN.length, ...vakken);
      BRONNEN.splice(0, BRONNEN.length, ...bronnen);
    }
  });
});

import { nettelefoon } from "./toegang";
describe("telefoonnummer bij de aanvraag", () => {
  it("aanvaardt gewone schrijfwijzen en weigert de rest", () => {
    expect(nettelefoon(" +32 470 12 34 56 ")).toBe("+32 470 12 34 56");
    expect(nettelefoon("0470/12.34.56")).toBe("0470/12.34.56");
    expect(nettelefoon("12345")).toBeNull();
    expect(nettelefoon("bel mij maar")).toBeNull();
    expect(nettelefoon("+++ --- ///")).toBeNull();
  });
});
