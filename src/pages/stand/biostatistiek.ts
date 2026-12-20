// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo, useState, useEffect } from "react";
import { useKaarten } from "../../lib/hooks";
import { CONCEPT_SPECS as BIOSTAT_CONCEPTEN } from "../../vakken/biostatistiek/kaarten";
import { laadPlan as laadBiostatPlan } from "../../vakken/biostatistiek/laad";
import { useBiostatInstellingen } from "../../vakken/biostatistiek/opslag";
import { stand, type Stand } from "./basis";

/** Biostatistiek plant per concept: gestart en totaal tellen concepten. */
export default function useBiostat(): Stand {
  const { kaarten, klaar } = useKaarten(0, "biostatistiek");
  const [inst, , instKlaar] = useBiostatInstellingen();
  const [vandaag, setVandaag] = useState<number | null>(null);
  useEffect(() => {
    if (instKlaar) void laadBiostatPlan(inst).then((p) => setVandaag(p.volgorde.length));
  }, [instKlaar, inst]);
  return useMemo(() => {
    if (!klaar || !instKlaar || vandaag === null) return null;
    const ids = BIOSTAT_CONCEPTEN.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    const uit = stand(vandaag, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, instKlaar, kaarten, inst, vandaag]);
}
