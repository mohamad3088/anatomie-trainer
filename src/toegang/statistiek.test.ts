import { describe, expect, it } from "vitest";
import { dagVan, telOp } from "./gebruik";
import { analyseer, bezoekenVan, laatsteDagen, tijdUitAntwoorden, vakVanKaart, type GebruikerData } from "./statistiek";
import { beschrijfPagina, paginaSleutel } from "./paginas";
import { venster } from "./sessies";

const nu = new Date(2026, 11, 18, 15, 0).getTime();
const om = (dag: number, uur: number, min = 0) => new Date(2026, 11, dag, uur, min).getTime();
const leeg = (uid: string, extra: Partial<GebruikerData> = {}): GebruikerData => ({ uid, naam: uid.toUpperCase(), email: "", antwoorden: [], minuten: {}, ...extra });

describe("pagina's herkennen", () => {
  it("geeft per pagina van het register één sleutel", () => {
    expect(paginaSleutel("/bloed/lezen/bl4-iets")).toBe("/bloed/lezen");
    expect(paginaSleutel("/bloed/lezen")).toBe("/bloed/lezen");
    expect(paginaSleutel("/thk/biostat/oefenen?h=3")).toBe("/thk/biostat/oefenen");
    expect(paginaSleutel("/beheer/statistieken")).toBe("/beheer");
    expect(paginaSleutel("/")).toBe("/");
    expect(paginaSleutel("/overzicht/m-iets")).toBe("/overzicht");
    expect(paginaSleutel("/bloed/bestaat-niet")).toBe("/bloed");
  });
  it("kent een soort toe: lezen, video, oefenen, examen, voortgang", () => {
    expect(beschrijfPagina("/bloed/lezen").categorie).toBe("lezen");
    expect(beschrijfPagina("/bloed/videos").categorie).toBe("video");
    expect(beschrijfPagina("/bloed/oefenen").categorie).toBe("oefenen");
    expect(beschrijfPagina("/bloed/sessie").categorie).toBe("oefenen");
    expect(beschrijfPagina("/bloed/examen").categorie).toBe("examen");
    expect(beschrijfPagina("/bloed/rapport").categorie).toBe("voortgang");
    expect(beschrijfPagina("/bloed").categorie).toBe("overig");
    expect(beschrijfPagina("/").categorie).toBe("overig");
    expect(beschrijfPagina("/bloed/lezen").label).toBe("Bloed · Lezen");
  });
  it("een video telt langer als actief dan oefenen", () => {
    expect(venster("video", true)).toBeGreaterThan(venster("lezen", false));
    expect(venster("lezen", false)).toBeGreaterThan(venster("oefenen", false));
    expect(venster("video", false)).toBe(venster("oefenen", false));
  });
  it("kaart-id → vak", () => {
    expect(vakVanKaart("tbs:v:1")).toBe("thk-biostatistiek");
    expect(vakVanKaart("bs:x")).toBe("biostatistiek");
    expect(vakVanKaart("fig:m-x")).toBe("anatomie");
  });
});

describe("bezoeken", () => {
  it("tijd uit antwoorden: korte pauzes tellen, lange niet", () => {
    const lijst = [{ ts: om(18, 10, 0), ms: 30_000 }, { ts: om(18, 10, 2), ms: 30_000 }, { ts: om(18, 12, 0), ms: 60_000 }];
    expect(tijdUitAntwoorden(lijst)).toBeCloseTo(3.5);
  });
  it("gemeten sessie neemt haar antwoorden op; de rest wordt een geschat bezoek per blok", () => {
    const g = leeg("a", {
      sessies: [{ id: "t.1", s: om(18, 9), e: om(18, 10), a: 3000, d: "computer", p: { "/bloed/lezen": [2, 2000], "/bloed/oefenen": [1, 1000] } }],
      antwoorden: [
        { ts: om(18, 9, 30), ms: 10_000, punten: 1, kaart: "bl:x" }, { ts: om(18, 9, 31), ms: 10_000, punten: 0, kaart: "bl:y" },
        { ts: om(18, 14, 0), ms: 30_000, punten: 1, kaart: "bs:x" }, { ts: om(18, 14, 5), ms: 30_000, punten: 1, kaart: "bs:y" },
        { ts: om(18, 16, 0), ms: 30_000, kaart: "bs:z" },
      ],
    });
    const b = bezoekenVan(g);
    expect(b.map((x) => x.bron)).toEqual(["gemeten", "antwoorden", "antwoorden"]);
    expect(b[0]).toMatchObject({ seconden: 3000, antwoorden: 2, juist: 1, beoordeeld: 2 });
    expect(b[1]).toMatchObject({ seconden: 330, antwoorden: 2, juist: 2 });
    expect(b[1].paginas[0].sleutel).toBe("/biostat/oefenen");
    expect(b[2].beoordeeld).toBe(0);
  });
  it("de oude minutenteller vult alleen aan wat de bezoeken van die dag missen", () => {
    const g = leeg("a", { minuten: { "2026-12-17": 60, "2026-12-18": 1 }, antwoorden: [{ ts: om(17, 10), ms: 120_000 }] });
    const b = bezoekenVan(g);
    expect(b.filter((x) => x.bron === "oud").map((x) => [dagVan(x.start), x.seconden])).toEqual([["2026-12-17", 3480]]);
  });
});

describe("analyse over een periode", () => {
  const a = leeg("a", {
    opleiding: "geneeskunde", jaar: "1e bachelor",
    sessies: [
      { id: "1", s: om(18, 9), e: om(18, 9, 40), a: 2400, d: "computer", p: { "/bloed/lezen": [3, 1800], "/bloed/videos": [1, 600] } },
      { id: "2", s: om(17, 20), e: om(17, 20, 10), a: 600, d: "gsm", p: { "/bloed/oefenen": [2, 600] } },
    ],
    antwoorden: [{ ts: om(17, 20, 5), ms: 5000, punten: 1, kaart: "bl:1" }],
  });
  const b = leeg("b", { opleiding: "tandheelkunde", jaar: "1e bachelor", sessies: [{ id: "3", s: om(18, 11), e: om(18, 11, 5), a: 300, d: "gsm", p: { "/chem/lezen": [1, 300] } }] });
  const c = leeg("c");
  const dagen = laatsteDagen(3, nu);

  it("telt gebruikers, bezoeken, tijd en weergaven per dag en per soort", () => {
    const r = analyseer([a, b, c], { dagen });
    expect(r.perDag.map((d) => d.gebruikers)).toEqual([0, 1, 2]);
    expect(r.perDag.map((d) => d.bezoeken)).toEqual([0, 1, 2]);
    expect(r.perDag[2].seconden).toBe(2700);
    expect(r.perDag[2].perCat.lezen).toBe(2100);
    expect(r.perDag[2].perCat.video).toBe(600);
    expect(r.kpi).toMatchObject({ actief: 2, vandaag: 2, bezoeken: 3, totaal: 3300, weergaven: 7, antwoorden: 1, juist: 1, terugkerend: 1, nieuw: 2 });
    expect(r.kpi.mediaanBezoek).toBe(600);
  });
  it("per pagina, per vak en per gebruiker", () => {
    const r = analyseer([a, b, c], { dagen });
    expect(r.paginas[0]).toMatchObject({ sleutel: "/bloed/lezen", weergaven: 3, seconden: 1800, gebruikers: 1 });
    expect(r.vakken[0]).toMatchObject({ vak: "bloedsomloop", seconden: 3000, antwoorden: 1 });
    const ra = r.gebruikers.find((g) => g.uid === "a")!;
    expect(ra).toMatchObject({ bezoeken: 2, seconden: 3000, langste: 2400, dagen: 2, favCat: "lezen", favVak: "bloedsomloop", gsm: 1, computer: 1 });
    expect(r.gebruikers.find((g) => g.uid === "c")!.bezoeken).toBe(0);
  });
  it("filter op groep en op gebruiker", () => {
    expect(analyseer([a, b, c], { dagen, groep: "tandheelkunde|1e bachelor" }).kpi.totaal).toBe(300);
    expect(analyseer([a, b, c], { dagen, uid: "a" }).kpi.bezoeken).toBe(2);
  });
  it("uur van de week: de tijd komt in de juiste uren", () => {
    const r = analyseer([a], { dagen });
    const vr = (new Date(om(18, 9)).getDay() + 6) % 7;
    expect(r.uren[vr][9]).toBeCloseTo(2400);
    const tot = r.uren.flat().reduce((s, x) => s + x, 0);
    expect(tot).toBeCloseTo(3000);
  });
});

it("teller telt op per dag en vergeet heel oude dagen", () => {
  const vandaag = dagVan(Date.now());
  expect(telOp({ "2000-01-01": 5, [vandaag]: 1.5 }, vandaag, 0.5)).toEqual({ [vandaag]: 2 });
});
