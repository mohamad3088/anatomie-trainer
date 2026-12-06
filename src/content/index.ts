import { HoofdstukSchema, valideerRelaties, type Hoofdstuk } from "./schema";

const modules = import.meta.glob("./H*.json", { eager: true, import: "default" }) as Record<string, unknown>;

export const hoofdstukken: Hoofdstuk[] = Object.entries(modules)
  .map(([pad, json]) => {
    const r = HoofdstukSchema.safeParse(json);
    if (!r.success) { console.error("Ongeldige inhoud in", pad, r.error.issues.slice(0, 5)); throw new Error("Ongeldige inhoud: " + pad); }
    return r.data;
  })
  .sort((a, b) => a.hoofdstuk.localeCompare(b.hoofdstuk, "nl", { numeric: true }));

export const structuren = hoofdstukken.flatMap((h) => h.structuren);
export const figuren = hoofdstukken.flatMap((h) => h.figuren);
export const functievragen = hoofdstukken.flatMap((h) => h.functievragen);
export const casussen = hoofdstukken.flatMap((h) => h.casussen);
export const volgordes = hoofdstukken.flatMap((h) => h.volgordes);
export const leerstukken = hoofdstukken.flatMap((h) => h.leerstukken);
export const structuurById = new Map(structuren.map((s) => [s.id, s]));
export const figuurById = new Map(figuren.map((f) => [f.id, f]));

const fouten = valideerRelaties({ ...hoofdstukken[0], structuren, figuren, functievragen, leerstukken } as Hoofdstuk, new Set(structuren.map((s) => s.id)));
if (fouten.length) console.warn("Relatiefouten in inhoud:", fouten);
