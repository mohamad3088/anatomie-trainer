import { useEffect, useMemo, useRef, useState } from "react";
import { State } from "ts-fsrs";
import VraagRunner, { type Resultaat } from "./VraagRunner";
import { db, type KaartRec } from "../lib/db";
import { logVan, nieuweKaart, pasToe } from "../lib/srs";
import { type KaartSpec, type MaakOpties, type Vraag } from "../lib/questions";
import { maakVraagVoor } from "../lib/vakken";
import { useApp } from "../state";

export type SessieModus = "sessie" | "leren" | "oefenen";
export type Samenvatting = { totaal: number; juist: number; bijna: number; fout: number; nieuw: number; ms: number };

/** Doorloopt een rij kaartspecs. Bij modus sessie/leren wordt FSRS bijgewerkt; bij oefenen enkel gelogd. */
export default function SessieRunner({ specs, modus, onKlaar, eisJuist, maakOpties }: { specs: KaartSpec[]; modus: SessieModus; onKlaar: (s: Samenvatting) => void; eisJuist?: boolean; maakOpties?: MaakOpties }) {
  const { ctx, inst } = useApp();
  const [rij, setRij] = useState<KaartSpec[]>(specs);
  const [i, setI] = useState(0);
  const [vraag, setVraag] = useState<Vraag | null>(null);
  const [ezel, setEzel] = useState(false);
  const stats = useRef<Samenvatting>({ totaal: 0, juist: 0, bijna: 0, fout: 0, nieuw: 0, ms: 0 });
  const eerste = useRef(new Set<string>());
  const totaalStart = specs.length;

  useEffect(() => { setRij(specs); setI(0); eerste.current = new Set(); stats.current = { totaal: 0, juist: 0, bijna: 0, fout: 0, nieuw: 0, ms: 0 }; }, [specs]);

  const spec = rij[i];
  useEffect(() => {
    let weg = false;
    (async () => {
      if (!spec) return;
      const rec = await db.kaarten.get(spec.id);
      const sterk = inst.typVoorkeur && !!rec && rec.reps >= 2 && rec.state === State.Review && rec.stability >= 4;
      let v = maakVraagVoor(spec, ctx, { ...maakOpties, sterk });
      if (!v) v = maakVraagVoor(spec, ctx, { vorm: "typ" });
      if (weg) return;
      const fouten = rec ? rec.lapses : 0;
      const logsFout = await db.logs.where("kaartId").equals(spec.id).filter((l) => l.rating === 1).count();
      setEzel(fouten >= 2 || logsFout >= 2);
      setVraag(v);
      if (!v) setI((x) => x + 1);
    })();
    return () => { weg = true; };
  }, [spec, ctx, inst.typVoorkeur]);

  useEffect(() => { if (rij.length && i >= rij.length) onKlaar(stats.current); }, [i, rij.length]);

  const klaar = async (r: Resultaat) => {
    if (!spec || !vraag) return;
    const nu = new Date();
    const s = stats.current; s.ms += r.ms;
    const eersteKeer = !eerste.current.has(spec.id);
    eerste.current.add(spec.id);
    if (eersteKeer) { s.totaal++; if (r.b.oordeel === "juist") s.juist++; else if (r.b.oordeel === "bijna") s.bijna++; else s.fout++; }
    await db.logs.add(logVan(spec, r.rating, r.b.punten, r.ms, modus, nu, r.gegevenId));
    let herhaal = false;
    if (modus !== "oefenen" && eersteKeer) {
      let rec: KaartRec | undefined = await db.kaarten.get(spec.id);
      if (!rec) { rec = nieuweKaart(spec, nu); s.nieuw++; }
      const upd = pasToe(rec, r.rating, nu, inst.retentie).rec;
      await db.kaarten.put(upd);
      // leerkaartje dat binnen de sessie weer aan de beurt komt: opnieuw achteraan in de rij
      if (upd.due.getTime() - nu.getTime() < 15 * 60 * 1000 && (r.rating === 1 || upd.state !== State.Review)) herhaal = true;
    }
    if (eisJuist && r.b.oordeel !== "juist") herhaal = true;
    if (modus === "oefenen" && r.rating === 1) herhaal = true;
    if (herhaal) setRij((q) => { const n = [...q]; n.splice(Math.min(n.length, i + 1 + 4), 0, spec); return n; });
    setI((x) => x + 1);
  };

  const voortgang = useMemo(() => Math.min(100, Math.round((i / Math.max(1, rij.length)) * 100)), [i, rij.length]);
  if (!spec) return null;
  return (
    <div className="space-y-4">
      <div className="h-2 overflow-hidden rounded bg-slate-200 dark:bg-slate-700"><div className="h-full bg-teal-600 transition-all" style={{ width: `${voortgang}%` }} /></div>
      <p className="text-xs text-slate-500">Kaart {Math.min(i + 1, rij.length)} van {rij.length}{rij.length > totaalStart ? ` (${rij.length - totaalStart} herhalingen)` : ""}</p>
      {vraag ? <VraagRunner key={`${spec.id}-${i}`} vraag={vraag} ctx={ctx} fsrsKnoppen={modus !== "oefenen"} ezel={ezel} onKlaar={klaar} claude={inst.claudeBeoordeling} /> : <p>Laden…</p>}
    </div>
  );
}
