import { z } from "zod";

export const STRUCTUUR_TYPES = ["spier", "zenuw", "bot", "botonderdeel", "gewricht", "ligament", "bloedvat", "regio", "begrip", "weefsel"] as const;
export const PROFS = ["Moke", "Tonoli", "Wolthuis", "Vander Poorten", "Histologie"] as const;

export const StructuurSchema = z.object({
  id: z.string().regex(/^[a-z]+-[a-z0-9-]+$/),
  naam: z.string().min(2),
  synoniemen: z.array(z.string()).optional(),
  nederlands: z.string().optional(),
  type: z.enum(STRUCTUUR_TYPES),
  hoofdstuk: z.string(),
  prof: z.enum(PROFS),
  eigenschappen: z.object({
    origo: z.string().optional(),
    insertie: z.string().optional(),
    innervatie: z.string().optional(),
    functie: z.array(z.string()).optional(),
    verloop: z.string().optional(),
    inhoud: z.string().optional(),
    segmenten: z.string().optional(),
    klinisch: z.array(z.string()).optional(),
  }),
  etymologie: z.string().optional(),
  letOp: z.array(z.string()).optional(),
  ezelsbruggetje: z.string().optional(),
  bron: z.string(),
  verwar: z.array(z.string()).optional(),
  teControleren: z.boolean().optional(),
});
export type Structuur = z.infer<typeof StructuurSchema>;

export const FiguurSchema = z.object({
  id: z.string(),
  bestand: z.string(),
  titel: z.string(),
  bron: z.string(),
  hoofdstuk: z.string(),
  labels: z.array(z.object({ structuurId: z.string(), x: z.number().min(0).max(1), y: z.number().min(0).max(1) })),
  /** Rechthoeken (relatief 0–1) die bestaande tekst in de afbeelding afdekken zodat de naam niet verklapt wordt. */
  maskers: z.array(z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })).optional(),
  /** true = posities visueel geschat, nog niet nagekeken in de labeleditor. */
  labelsGeschat: z.boolean().optional(),
});
export type Figuur = z.infer<typeof FiguurSchema>;

export const FunctievraagSchema = z.object({
  id: z.string(), beweging: z.string(), regio: z.string(),
  primair: z.array(z.string()).min(1), secundair: z.array(z.string()).optional(), bron: z.string(),
});
export type Functievraag = z.infer<typeof FunctievraagSchema>;

export const CasusSchema = z.object({ id: z.string(), tekst: z.string(), vraag: z.string(), antwoord: z.string(), bron: z.string(), hoofdstuk: z.string().optional() });
export type Casus = z.infer<typeof CasusSchema>;

export const VolgordeSchema = z.object({
  id: z.string(), titel: z.string(), vraag: z.string(), items: z.array(z.string()).min(2), bron: z.string(), hoofdstuk: z.string().optional(),
});
export type Volgorde = z.infer<typeof VolgordeSchema>;

export const LeerstukSchema = z.object({
  id: z.string(), titel: z.string(), tekst: z.string(), figuurId: z.string().optional(),
  structuurIds: z.array(z.string()), bron: z.string(), hoofdstuk: z.string().optional(),
});
export type Leerstuk = z.infer<typeof LeerstukSchema>;

/** Grote open vraag ("Bespreek de anatomie van …"): modelantwoord als lijst onderdelen, samengesteld uit de eigen inhoud. */
export const GrotevraagSchema = z.object({
  id: z.string(), vraag: z.string(), bron: z.string(), hoofdstuk: z.string().optional(), structuurIds: z.array(z.string()).default([]),
  onderdelen: z.array(z.object({ label: z.string(), tekst: z.string() })).min(2),
});
export type Grotevraag = z.infer<typeof GrotevraagSchema>;

export const HoofdstukSchema = z.object({
  hoofdstuk: z.string(),
  titel: z.string(),
  vak: z.enum(["anatomie", "histologie"]).default("anatomie"),
  lesuren: z.number().optional(),
  structuren: z.array(StructuurSchema),
  figuren: z.array(FiguurSchema).default([]),
  functievragen: z.array(FunctievraagSchema).default([]),
  casussen: z.array(CasusSchema).default([]),
  grotevragen: z.array(GrotevraagSchema).default([]),
  volgordes: z.array(VolgordeSchema).default([]),
  leerstukken: z.array(LeerstukSchema).default([]),
});
export type Hoofdstuk = z.infer<typeof HoofdstukSchema>;

/** Controleert verwijzingen tussen records. Geeft een lijst fouten terug. */
export function valideerRelaties(h: Hoofdstuk, alleIds: Set<string>): string[] {
  const fouten: string[] = [];
  const chk = (id: string, waar: string) => { if (!alleIds.has(id)) fouten.push(`${waar}: onbekende structuur '${id}'`); };
  const dubbel = new Set<string>();
  for (const s of h.structuren) { if (dubbel.has(s.id)) fouten.push(`dubbele id ${s.id}`); dubbel.add(s.id); s.verwar?.forEach((v) => chk(v, `verwar van ${s.id}`)); }
  h.figuren.forEach((f) => f.labels.forEach((l) => chk(l.structuurId, `figuur ${f.id}`)));
  h.functievragen.forEach((f) => [...f.primair, ...(f.secundair ?? [])].forEach((i) => chk(i, `functievraag ${f.id}`)));
  h.leerstukken.forEach((l) => l.structuurIds.forEach((i) => chk(i, `leerstuk ${l.id}`)));
  return fouten;
}
