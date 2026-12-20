// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo } from "react";
import { useKaarten } from "../../lib/hooks";
import { NEFRO_SPECS } from "../../vakken/nefro/kaarten";
import { binnenSelectie as nefroSelectie, planNefro, useNefroInstellingen } from "../../vakken/nefro/opslag";
import { stand, type Stand } from "./basis";

export default function useNefro(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "nefro");
  const [inst, , instKlaar] = useNefroInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = NEFRO_SPECS.filter((s) => nefroSelectie(s, inst)).map((s) => s.id);
    return stand(planNefro(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}
