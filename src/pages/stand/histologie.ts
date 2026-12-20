// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo } from "react";
import { useKaarten } from "../../lib/hooks";
import { HISTO_SPECS } from "../../vakken/histologie/kaarten";
import { planHisto, useHistoInstellingen } from "../../vakken/histologie/opslag";
import { stand, type Stand } from "./basis";

export default function useHisto(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "histologie");
  const [inst, , instKlaar] = useHistoInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = HISTO_SPECS.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    return stand(planHisto(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}
