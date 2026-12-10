import { describe, expect, it } from "vitest";
import { hoofdstukken } from "../../content";
import { maakCtx, noemt } from "../../lib/questions";
import { bouwFlashcards, flashDelen, flashVraagDelen, isDue, volgende } from "./flashcards";

describe("flashcards anatomie", () => {
  const ctx = maakCtx(hoofdstukken);
  const kaarten = bouwFlashcards(ctx);
  it("heeft veel kaarten met unieke id's", () => {
    expect(kaarten.length).toBeGreaterThan(300);
    expect(new Set(kaarten.map((k) => k.id)).size).toBe(kaarten.length);
  });
  it("omgekeerde kaarten verklappen de naam niet", () => {
    for (const k of kaarten.filter((x) => x.richting === "terug")) {
      const s = ctx.byId.get(k.structuurId)!;
      expect(flashVraagDelen(s).length).toBeGreaterThanOrEqual(2);
      for (const d of flashVraagDelen(s)) expect(noemt(d.tekst, s)).toBe(false);
    }
  });
  it("achterkant is nooit leeg", () => {
    for (const k of kaarten) expect(flashDelen(ctx.byId.get(k.structuurId)!).length).toBeGreaterThan(0);
  });
  it("herhaling: wist ik schuift op, niet komt terug", () => {
    const nu = 1_000_000;
    const a = volgende(undefined, 3, nu);
    expect(a.doos).toBe(1); expect(isDue(a, nu)).toBe(false);
    const b = volgende(a, 3, nu);
    expect(b.doos).toBe(2); expect(b.due).toBeGreaterThan(a.due);
    const c = volgende(b, 1, nu);
    expect(c.doos).toBe(0); expect(isDue(c, nu)).toBe(true);
  });
});

describe("flashcards met foto's", () => {
  const ctx = maakCtx(hoofdstukken);
  it("fotokaarten bestaan en hebben een label", async () => {
    const { labelFiguren, samenvattingFiguren } = await import("./flashcards");
    const foto = bouwFlashcards(ctx).filter((k) => k.richting === "foto");
    expect(foto.length).toBeGreaterThan(40);
    for (const k of foto) expect(labelFiguren(ctx, ctx.byId.get(k.structuurId)!).length).toBeGreaterThan(0);
    const metSam = ctx.structuren.filter((s) => samenvattingFiguren(s).length);
    console.log("fotokaarten:", foto.length, "structuren met samenvattingsfiguur:", metSam.length, "van", ctx.structuren.length);
    expect(metSam.length).toBeGreaterThan(30);
  });
});
