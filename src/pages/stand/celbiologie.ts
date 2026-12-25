// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo } from "react";
import { useKaarten } from "../../lib/hooks";
import { PLAN_SPECS } from "../../vakken/celbiologie/kaarten";
import { planCel, useCelInstellingen } from "../../vakken/celbiologie/opslag";
import { stand, type Stand } from "./basis";

export default function useCel(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "celbiologie");
  const [inst, , instKlaar] = useCelInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = PLAN_SPECS.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    return stand(planCel(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}
