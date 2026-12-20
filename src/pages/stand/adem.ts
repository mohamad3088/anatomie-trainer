// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo } from "react";
import { useKaarten } from "../../lib/hooks";
import { ADEM_SPECS } from "../../vakken/adem/kaarten";
import { binnenSelectie as ademSelectie, planAdem, useAdemInstellingen } from "../../vakken/adem/opslag";
import { stand, type Stand } from "./basis";

export default function useAdem(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "adem");
  const [inst, , instKlaar] = useAdemInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = ADEM_SPECS.filter((s) => ademSelectie(s, inst)).map((s) => s.id);
    const uit = stand(planAdem(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
    // zonder examendatum is er geen aftelling
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, instKlaar, kaarten, inst]);
}
