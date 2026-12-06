import { describe, it, expect } from "vitest";
import { maakCtx, genereerKaarten, maakVraag, beoordeel, mulberry32, parseEtymologie, noemt, omgekeerdeTreffers, voorstelRating } from "./questions";
import { hoofdstukkenVoorTest } from "./testdata";
import { HoofdstukSchema, valideerRelaties } from "../content/schema";
import h8 from "../content/H8.json";

const ctx = maakCtx(hoofdstukkenVoorTest());
const specs = genereerKaarten(ctx);

describe("inhoud", () => {
  it("valideert met Zod en heeft ≥ 80 structuren", () => {
    const h = HoofdstukSchema.parse(h8);
    expect(h.structuren.length).toBeGreaterThanOrEqual(80);
    expect(valideerRelaties(h, new Set(h.structuren.map((s) => s.id)))).toEqual([]);
  });
  it("elke structuur heeft een bron", () => { expect(ctx.structuren.every((s) => s.bron.length > 3)).toBe(true); });
});

describe("kaartgenerator", () => {
  it("genereert unieke, stabiele id's voor alle hoofdtypes", () => {
    const ids = specs.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const types = new Set(specs.map((s) => s.type));
    for (const t of ["fig-benoem", "fig-klik", "eigenschap", "omgekeerd", "functioneel", "casus", "volgorde", "etymologie", "letop", "verwar", "inhoud", "open"]) expect(types.has(t as any)).toBe(true);
    expect(genereerKaarten(ctx).map((s) => s.id)).toEqual(ids);
  });
  it("elke spec levert een vraag op (of null bij te weinig afleiders)", () => {
    const rng = mulberry32(7);
    let nul = 0;
    for (const s of specs) { const v = maakVraag(s, ctx, { rng }); if (!v) nul++; else { expect(v.bron).toBeTruthy(); expect(v.prompt).toBeTruthy(); } }
    expect(nul / specs.length).toBeLessThan(0.05);
  });
  it("mc heeft precies één juist antwoord en afleiders van hetzelfde type", () => {
    const rng = mulberry32(3);
    for (const s of specs.filter((x) => x.type === "fig-benoem").slice(0, 40)) {
      const v = maakVraag(s, ctx, { rng })!;
      expect(v.vorm).toBe("mc"); expect(v.opties!.length).toBe(4);
      expect(v.opties!.filter((o) => v.juisteIds!.includes(o.id)).length).toBe(1);
      expect(new Set(v.opties!.map((o) => o.tekst)).size).toBe(4);
      const doel = ctx.byId.get(s.structuurId!)!;
      const gelijk = v.opties!.filter((o) => ctx.byId.get(o.id)?.type === doel.type).length;
      expect(gelijk).toBeGreaterThanOrEqual(3);
    }
  });
  it("eigenschap: innervatie van de venter posterior van de digastricus", () => {
    const sp = specs.find((s) => s.id === "eig:m-digastricus-venter-posterior:innervatie")!;
    const v = maakVraag(sp, ctx, { vorm: "typ" })!;
    expect(beoordeel(v, { soort: "tekst", tekst: "n. facialis" }).oordeel).toBe("juist");
    expect(beoordeel(v, { soort: "tekst", tekst: "N. facialis (VII)" }).oordeel).toBe("juist");
    expect(beoordeel(v, { soort: "tekst", tekst: "n. mandibularis" }).oordeel).toBe("fout");
  });
  it("omgekeerd: spier die aanhecht op het tuberculum m. scaleni anterioris", () => {
    const doel = ctx.byId.get("botdeel-tuberculum-scaleni-anterioris")!;
    expect(omgekeerdeTreffers(ctx, doel, "insertie").map((m) => m.id)).toEqual(["m-scalenus-anterior"]);
    const v = maakVraag(specs.find((s) => s.id === "rev:botdeel-tuberculum-scaleni-anterioris:insertie")!, ctx, { vorm: "typ" })!;
    expect(beoordeel(v, { soort: "tekst", tekst: "scalenus anterior" }).oordeel).toBe("juist");
    expect(beoordeel(v, { soort: "tekst", tekst: "scalenus medius" }).oordeel).toBe("fout");
  });
  it("functioneel: contralaterale rotatie (meervoudig antwoord)", () => {
    const v = maakVraag(specs.find((s) => s.id === "func:func-h8-02")!, ctx, { rng: mulberry32(2) })!;
    expect(v.vorm).toBe("multi");
    expect(beoordeel(v, { soort: "keuzes", ids: v.juisteIds! }).oordeel).toBe("juist");
    expect(beoordeel(v, { soort: "keuzes", ids: [v.juisteIds![0]] }).oordeel).toBe("bijna");
    expect(beoordeel(v, { soort: "keuzes", ids: [] }).blanco).toBe(true);
  });
  it("secundaire antwoorden worden niet afgestraft", () => {
    const v = maakVraag(specs.find((s) => s.id === "func:func-h8-01")!, ctx, { rng: mulberry32(2) })!;
    expect(beoordeel(v, { soort: "keuzes", ids: [...v.juisteIds!, ...v.toegestaanIds!] }).oordeel).toBe("juist");
  });
  it("volgordevraag", () => {
    const v = maakVraag(specs.find((s) => s.id === "volg:volg-h8-01")!, ctx, { rng: mulberry32(9) })!;
    expect(beoordeel(v, { soort: "volgorde", items: v.juisteVolgorde! }).oordeel).toBe("juist");
    expect(beoordeel(v, { soort: "volgorde", items: [...v.juisteVolgorde!].reverse() }).oordeel).not.toBe("juist");
  });
  it("klikvraag binnen tolerantie", () => {
    const v = maakVraag(specs.find((s) => s.type === "fig-klik")!, ctx)!;
    const d = v.figuur!.doel!;
    expect(beoordeel(v, { soort: "klik", x: d.x + 0.01, y: d.y, ratio: 1 }).oordeel).toBe("juist");
    expect(beoordeel(v, { soort: "klik", x: (d.x + 0.5) % 1, y: (d.y + 0.5) % 1, ratio: 1 }).oordeel).toBe("fout");
  });
  it("etymologie wordt geparsed", () => {
    expect(parseEtymologie("sternum + Gr. kleis (sleutel; vandaar Lat. clavicula = sleuteltje) + mastoideus")).toEqual([{ taal: "Lat.", woord: "clavicula", betekenis: "sleuteltje" }]);
    expect(parseEtymologie("Gr. diploé = dubbel")[0].betekenis).toBe("dubbel");
    expect(noemt("Tuberculum m. scaleni anterioris van rib 1", ctx.byId.get("botdeel-tuberculum-scaleni-anterioris")!)).toBe(true);
  });
  it("blanco en rating-voorstel", () => {
    const v = maakVraag(specs.find((s) => s.type === "eigenschap")!, ctx)!;
    expect(beoordeel(v, null).blanco).toBe(true);
    expect(voorstelRating({ punten: 1, oordeel: "juist" })).toBe(3);
    expect(voorstelRating({ punten: 0.5, oordeel: "bijna" })).toBe(2);
    expect(voorstelRating({ punten: 0, oordeel: "fout" })).toBe(1);
  });
});
