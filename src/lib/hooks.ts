import { useEffect, useState } from "react";
import { db, type KaartRec } from "./db";
import { vakVan, type Vak } from "./vakken";

/** Kaarten van één vak (standaard anatomie, zodat die pagina's niets van andere vakken zien). */
export function useKaarten(refresh = 0, vak: Vak | "alles" = "anatomie"): { kaarten: KaartRec[]; map: Map<string, KaartRec>; klaar: boolean } {
  const [kaarten, setK] = useState<KaartRec[]>([]);
  const [klaar, setKlaar] = useState(false);
  useEffect(() => { db.kaarten.toArray().then((k) => { setK(vak === "alles" ? k : k.filter((x) => vakVan(x.id) === vak)); setKlaar(true); }); }, [refresh, vak]);
  return { kaarten, map: new Map(kaarten.map((k) => [k.id, k])), klaar };
}
export const vandaagStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
