import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clozeHtml, isDue, laadAnki, volgende } from "./anki";

describe("flashcards uit de Anki-deck", () => {
  it("bevat alle kaarten met bestaande afbeeldingen en geldige maskers", async () => {
    const k = await laadAnki();
    expect(k.length).toBe(3343);
    expect(new Set(k.map((x) => x.i)).size).toBe(k.length);
    for (const x of k) {
      if (x.t !== "io") continue;
      expect(existsSync(`public/figs-anki/${x.img}`), x.img).toBe(true);
      expect(x.a).toBeGreaterThanOrEqual(0);
      expect(x.a).toBeLessThan(x.v.length);
      for (const r of x.v) for (const n of r) expect(n > -0.1 && n < 1.1).toBe(true);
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
