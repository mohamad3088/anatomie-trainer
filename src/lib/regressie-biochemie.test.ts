// Regressie: de kaart-id's van biochemie mogen niet veranderen (anders is de voortgang kwijt).
import { describe, expect, it } from "vitest";
import { BIO_SPECS } from "../vakken/biochemie/kaarten";

describe("biochemie blijft identiek", () => {
  it("kaart-id's, hoofdstukken en soorten zijn onveranderd", async () => {
    const regels = BIO_SPECS.map((s) => [s.id, s.type, s.hoofdstuk, s.soort, s.prof, s.fsrs ? 1 : 0].join("\t")).sort();
    await expect(regels.join("\n") + "\n").toMatchFileSnapshot("./__snapshots__/biochemie-kaarten.tsv");
  });
});
