import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clozeHtml, isDue, laadAnki, volgende } from "./anki";

describe("flashcards uit de Anki-deck", () => {
  it("bevat alle kaarten met bestaande afbeeldingen en geldige maskers", async () => {
    const k = await laadAnki();
    expect(k.length).toBe(3343 + 279);
    expect(k.filter((x) => x.h === 'De rug' && x.s === 'Zenuwen').length).toBe(279);
    // gedraaide maskers en vaste labels blijven bewaard
    expect(k.some((x) => x.t === "io" && x.v.some((r) => r.length === 7))).toBe(true);
    expect(k.some((x) => x.t === "io" && x.lab)).toBe(true);
    expect(new Set(k.map((x) => x.i)).size).toBe(k.length);
    for (const x of k) {
      if (x.t !== "io") continue;
      expect(existsSync(`public/figs-anki/${x.img}`), x.img).toBe(true);
      expect(x.a.length).toBeGreaterThan(0);
      for (const i of x.a) expect(i).toBeLessThan(x.v.length);
      for (const r of x.v) { expect(r.length === 4 || r.length === 7).toBe(true); expect(r[0] > -x.w * 0.1 && r[0] + r[2] < x.w * 1.1).toBe(true); }
    }
    const png = k.flatMap((x) => (x.extra ?? []).concat(x.t === "cl" ? [x.tekst] : [])).join("").match(/src="([^"]+)"/g) ?? [];
    for (const s of png) expect(existsSync(`public/figs-anki/${s.slice(5, -1)}`), s).toBe(true);
  });
  it("cloze: verbergt en toont antwoorden", () => {
    expect(clozeHtml("Gaat van {{c1::rug naar armen}}", false)).toContain("[…]");
    expect(clozeHtml("Gaat van {{c1::rug naar armen}}", false)).not.toContain("rug naar armen");
    expect(clozeHtml("Gaat van {{c1::rug naar armen}}", true)).toContain("rug naar armen");
  });
  it("herhaling: wist ik schuift op, niet komt terug", () => {
    const nu = 1_000_000;
    const a = volgende(undefined, 3, nu);
    expect(a.doos).toBe(1); expect(isDue(a, nu)).toBe(false);
    const c = volgende(volgende(a, 3, nu), 1, nu);
    expect(c.doos).toBe(0); expect(isDue(c, nu)).toBe(true);
  });
});
