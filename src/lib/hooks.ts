import { useEffect, useState } from "react";
import { db, type KaartRec } from "./db";

export function useKaarten(refresh = 0): { kaarten: KaartRec[]; map: Map<string, KaartRec>; klaar: boolean } {
  const [kaarten, setK] = useState<KaartRec[]>([]);
  const [klaar, setKlaar] = useState(false);
  useEffect(() => { db.kaarten.toArray().then((k) => { setK(k); setKlaar(true); }); }, [refresh]);
  return { kaarten, map: new Map(kaarten.map((k) => [k.id, k])), klaar };
}
export const vandaagStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
