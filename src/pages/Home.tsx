import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../state";
import { useKaarten, vandaagStart } from "../lib/hooks";
import { planSessie } from "../lib/sessie";
import { berekenPlanning } from "../lib/planning";
import { State } from "ts-fsrs";

export default function Home() {
  const { specs, inst, klaar: instKlaar } = useApp();
  const { kaarten, map, klaar } = useKaarten();
  const nav = useNavigate();
  const nu = useMemo(() => new Date(), []);
  const fsrsSpecs = useMemo(() => specs.filter((s) => s.fsrs), [specs]);
  const plan = useMemo(() => {
    if (!klaar) return null;
    const nieuwVandaag = kaarten.filter((k) => k.eersteKeer >= vandaagStart()).length;
    return planSessie({ specs, kaarten: map, now: nu, nieuwPerDag: inst.nieuwPerDag, nieuwVandaagGedaan: nieuwVandaag, maxPerSessie: inst.maxPerSessie, extraZwak: inst.extraZwak, hoofdstukken: inst.hoofdstukken });
  }, [klaar, kaarten, specs, inst, nu, map]);
  const geintroduceerd = kaarten.length;
  const planning = berekenPlanning(fsrsSpecs.length, geintroduceerd, inst.examendatum, inst.startdatum, nu);
  const geleerd = kaarten.filter((k) => k.state === State.Review).length;

  if (!instKlaar || !plan) return <p>Laden…</p>;
  const totaal = plan.volgorde.length;
  return (
    <div className="space-y-6">
      <header><h1 className="text-2xl font-bold">Dagelijkse sessie</h1><p className="text-slate-600 dark:text-slate-400">{new Date().toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" })}</p></header>
      <section className="card space-y-4 text-center">
        {totaal > 0 ? (
          <>
            <p className="text-5xl font-bold">{totaal}</p>
            <p>kaarten · ongeveer <b>{plan.minuten} min</b></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{plan.due.length} te herhalen · {plan.nieuw.length} nieuw · {plan.zwak.length} zwakke punten</p>
            <button className="btn btn-primary !px-10 !py-3 text-lg" onClick={() => nav("/sessie")}>Start</button>
          </>
        ) : (
          <>
            <p className="text-xl font-semibold">Voor vandaag is alles gedaan 🎉</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Geen vervallen kaarten en je nieuwe-kaartenlimiet ({inst.nieuwPerDag}) is bereikt.</p>
            <div className="flex justify-center gap-2"><Link className="btn" to="/oefenen">Vrij oefenen</Link><Link className="btn" to="/leren">Verder leren</Link></div>
          </>
        )}
      </section>
      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="text-2xl font-bold">{geintroduceerd}</p><p className="text-xs text-slate-500">kaarten gestart van {fsrsSpecs.length}</p></div>
        <div className="card"><p className="text-2xl font-bold">{geleerd}</p><p className="text-xs text-slate-500">in lange termijn</p></div>
        <div className="card"><p className="text-2xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>
      <section className="card space-y-2">
        <h2 className="font-semibold">Examenplanning ({inst.examendatum})</h2>
        <p className={planning.opSchema ? "text-emerald-600" : "text-rose-600"}>{planning.opSchema ? "✓ Je zit op schema" : `✗ Je loopt ${Math.abs(planning.verschil)} kaarten achter`}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Nog {planning.resterendNieuw} nieuwe kaarten te starten vóór {planning.deadline} (minstens drie herhalingen vóór het examen) = ca. <b>{planning.nodigPerDag} per dag</b>. Je instelling staat op {inst.nieuwPerDag}.</p>
        {planning.nodigPerDag > inst.nieuwPerDag && <p className="text-sm text-amber-600">Tip: verhoog je dagelijkse nieuwe kaarten naar minstens {planning.nodigPerDag} in Instellingen.</p>}
      </section>
    </div>
  );
}
