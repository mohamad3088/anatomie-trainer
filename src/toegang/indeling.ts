// Indeling van gebruikers per opleiding en bachelorjaar (alleen voor de beheerder: beheerpagina en statistieken).
// Staat in toegang/{uid} als { opleiding, jaar }; leeg = nog niet ingedeeld.
import { OPLEIDINGEN, type Opleiding } from "../vakken/register";

export type Indeling = { opleiding: Opleiding | ""; jaar: string };
export const GEEN = "geen";

/** Alle groepen in vaste volgorde: per opleiding haar jaren. */
export const GROEPEN_GEBRUIKERS = OPLEIDINGEN.flatMap((o) => o.jaren.map((jaar) => ({ id: `${o.id}|${jaar}`, opleiding: o.id, jaar, naam: `${o.naam} · ${jaar}` })));

/** Groepscode van een gebruiker: "opleiding|jaar", "opleiding|" (jaar nog niet gekozen) of "geen". */
export function groepVan(i: Indeling): string {
  if (!i.opleiding) return GEEN;
  return `${i.opleiding}|${i.jaar}`;
}
export function groepNaam(id: string): string {
  if (id === GEEN) return "Nog niet ingedeeld";
  const [o, jaar] = id.split("|");
  const opl = OPLEIDINGEN.find((x) => x.id === o)?.naam ?? o;
  return jaar ? `${opl} · ${jaar}` : `${opl} · jaar onbekend`;
}
/** Volgorde voor het tonen: eerst de vaste groepen, dan "jaar onbekend" per opleiding, "niet ingedeeld" als laatste. */
export function groepVolgorde(id: string): number {
  const i = GROEPEN_GEBRUIKERS.findIndex((g) => g.id === id);
  if (i >= 0) return i;
  if (id === GEEN) return 1000;
  return 500 + OPLEIDINGEN.findIndex((o) => id.startsWith(o.id + "|"));
}
export const isOpleiding = (v: unknown): v is Opleiding => OPLEIDINGEN.some((o) => o.id === v);
