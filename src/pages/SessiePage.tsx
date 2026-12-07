import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SessieRunner, { type Samenvatting } from "../components/SessieRunner";
import { useApp } from "../state";
import { useKaarten, vandaagStart } from "../lib/hooks";
import { planSessie } from "../lib/sessie";
import { leerstukKlaar } from "../lib/db";
import { useEffect } from "react";

export default function SessiePage() {
  const { specs, inst, ctx } = useApp();
  const { kaarten, map, klaar } = useKaarten();
  const [voorkeur, setVoorkeur] = useState<Set<string> | null>(null);
  const [res, setRes] = useState<Samenvatting | null>(null);
  useEffect(() => { leerstukKlaar().then((ids) => setVoorkeur(new Set(ctx.hoofdstukken.flatMap((h) => h.leerstukken).filter((l) => ids.has(l.id)).flatMap((l) => l.structuurIds)))); }, [ctx]);
  // plan één keer vastzetten bij het openen
  const plan = useMemo(() => {
    if (!klaar || !voorkeur) return null;
    const nieuwVandaag = kaarten.filter((k) => k.eersteKeer >= vandaagStart()).length;
    return planSessie({ specs, kaarten: map, now: new Date(), nieuwPerDag: inst.nieuwPerDag, nieuwVandaagGedaan: nieuwVandaag, maxPerSessie: inst.maxPerSessie, extraZwak: inst.extraZwak, hoofdstukken: inst.hoofdstukken, voorkeurStructuren: voorkeur });
  }, [klaar, voorkeur]);
  if (!plan) return <p>Laden…</p>;
  if (res) return (
    <div className="card space-y-3 text-center">
      <h1 className="text-2xl font-bold">Sessie klaar 🎉</h1>
      <p>{res.totaal} kaarten · {res.juist} juist · {res.bijna} bijna · {res.fout} fout · {res.nieuw} nieuw · {Math.round(res.ms / 60000)} min</p>
      <div className="flex justify-center gap-2"><Link to="/anatomie" className="btn btn-primary">Terug naar start</Link><Link to="/rapport" className="btn">Rapport</Link></div>
    </div>
  );
  if (!plan.volgorde.length) return <div className="card">Niets te doen vandaag. <Link to="/anatomie" className="underline">Terug</Link></div>;
  return <SessieRunner specs={plan.volgorde} modus="sessie" onKlaar={setRes} />;
}
