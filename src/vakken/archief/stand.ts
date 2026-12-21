// Stand op "Mijn vakken" voor de vakken die voorlopig alleen een archief hebben: hoeveel oude vragen je al oefende.
import { useEffect, useState } from "react";
import type { Stand } from "../../pages/stand/basis";
import { ARCHIEF_META, ARCHIEF_VAKKEN, type ArchiefVakId } from "./lijst";
import { laadResultaat } from "./laad";

function useArchiefStand(vak: string): Stand {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => { void laadResultaat(vak).then((r) => setN(Object.keys(r).length)); }, [vak]);
  if (n === null) return null;
  return { vandaag: 0, gestart: n, totaal: ARCHIEF_META[vak]?.vragen ?? 0, dagen: null, eenheid: "oude vragen geoefend", zonderSessie: true };
}

function maak(vak: string) {
  return function useStandVanArchief(): Stand { return useArchiefStand(vak); };
}

export const ARCHIEF_STAND = Object.fromEntries(ARCHIEF_VAKKEN.map((a) => [a.id, maak(a.id)])) as Record<ArchiefVakId, () => Stand>;
