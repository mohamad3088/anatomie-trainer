// Stand van dit vak op het beginscherm (VakkenPage), apart zodat de vragen pas laden als het vak getoond wordt.
import { useMemo, useState, useEffect } from "react";
import { useKaarten } from "../../lib/hooks";
import { ONCO_SPECS } from "../../vakken/oncologie/kaarten";
import { binnenSelectie as oncoSelectie, planOnco, useOncoInstellingen, leesOudVak } from "../../vakken/oncologie/opslag";
import { stand, type Stand } from "./basis";

export default function useOnco(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "oncologie");
  const [inst, , instKlaar] = useOncoInstellingen();
  const [oud, setOud] = useState<boolean | null>(null);
  useEffect(() => { void leesOudVak().then(setOud); }, []);
  return useMemo(() => {
    if (!klaar || !instKlaar || oud === null) return null;
    const ids = ONCO_SPECS.filter((s) => oncoSelectie(s, inst, oud)).map((s) => s.id);
    const uit = stand(planOnco(inst, map, oud).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, instKlaar, kaarten, inst, oud]);
}
