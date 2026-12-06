// Regressie: de kaart-id's van anatomie/histologie mogen nooit veranderen (anders is de voortgang kwijt).
import { describe, expect, it } from "vitest";
import { hoofdstukken } from "../content";
import { genereerKaarten, maakCtx } from "./questions";

describe("anatomie/histologie blijft identiek", () => {
  const specs = genereerKaarten(maakCtx(hoofdstukken));
  it("kaart-id's, types, hoofdstukken en soorten zijn onveranderd", async () => {
    const regels = specs.map((s) => [s.id, s.type, s.hoofdstuk, s.soort, s.prof, s.fsrs ? 1 : 0].join("\t")).sort();
    await expect(regels.join("\n") + "\n").toMatchFileSnapshot("./__snapshots__/anatomie-kaarten.tsv");
  });
  it("er zit geen biochemiekaart tussen", () => {
    expect(specs.some((s) => s.id.startsWith("bc:") || s.hoofdstuk.startsWith("BC"))).toBe(false);
  });
});
