// Gedeelde laag voor meerdere vakken. Anatomie (en histologie) houden hun eigen generator;
// andere vakken herkent men aan het id-voorvoegsel.
import { maakVraag, type Ctx, type KaartSpec, type MaakOpties, type Vraag } from "./questions";
import { maakBioVraag } from "../vakken/biochemie/kaarten";

export type Vak = "anatomie" | "biochemie";

export const BIO_PREFIX = "bc:";
export const isBioKaart = (id: string) => id.startsWith(BIO_PREFIX);
export const vakVan = (id: string): Vak => (isBioKaart(id) ? "biochemie" : "anatomie");

/** Examens van biochemie dragen hun vak in de configuratie; oudere (anatomie) niet. */
export const isBioExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "biochemie";

export function maakVraagVoor(spec: KaartSpec, ctx: Ctx, opt: MaakOpties = {}): Vraag | null {
  return spec.type === "bio" ? maakBioVraag(spec, opt) : maakVraag(spec, ctx, opt);
}
