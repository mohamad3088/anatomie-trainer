// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo } from "react";
import { useKaarten } from "../../lib/hooks";
import { BIO_SPECS } from "../../vakken/biochemie/kaarten";
import { planBio, useBioInstellingen, useLeesStatus } from "../../vakken/biochemie/opslag";
import { stand, type Stand } from "./basis";

export default function useBio(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "biochemie");
  const [inst, , instKlaar] = useBioInstellingen();
  const [gelezen, , leesKlaar] = useLeesStatus();
  return useMemo(() => {
    if (!klaar || !instKlaar || !leesKlaar) return null;
    const ids = BIO_SPECS.filter((s) => s.fsrs && (!inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk))).map((s) => s.id);
    return stand(planBio(inst, map, gelezen).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, leesKlaar, kaarten, inst, gelezen]);
}
