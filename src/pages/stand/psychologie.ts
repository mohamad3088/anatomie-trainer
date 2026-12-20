// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo } from "react";
import { useKaarten } from "../../lib/hooks";
import { PSY_SPECS } from "../../vakken/psychologie/kaarten";
import { binnenSelectie, planPsy, usePsyInstellingen } from "../../vakken/psychologie/opslag";
import { stand, type Stand } from "./basis";

export default function usePsy(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "psychologie");
  const [inst, , instKlaar] = usePsyInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = PSY_SPECS.filter((s) => binnenSelectie(s, inst)).map((s) => s.id);
    return stand(planPsy(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}
