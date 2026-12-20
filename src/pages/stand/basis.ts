// Gedeeld door het beginscherm (VakkenPage) en de standen per vak in deze map.
import { berekenPlanning } from "../../lib/planning";

/** null zolang er nog geladen wordt; dagen is null voor een vak zonder examenplanning.
 * `eenheid` vervangt "gestart" (bv. "secties gelezen"); `zonderSessie` = het vak heeft nog geen dagelijkse sessie. */
export type Stand = { vandaag: number; gestart: number; totaal: number; dagen: number | null; eenheid?: string; zonderSessie?: boolean } | null;

export function stand(vandaag: number, ids: string[], gestarteIds: string[], examendatum: string, startdatum: string): Stand {
  const alle = new Set(ids);
  const gestart = gestarteIds.filter((id) => alle.has(id)).length;
  return { vandaag, gestart, totaal: alle.size, dagen: berekenPlanning(alle.size, gestart, examendatum, startdatum, new Date()).dagenTotExamen };
}
