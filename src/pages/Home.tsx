// Startpagina anatomie: zelfde opbouw als de startpagina's van de andere vakken.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { State } from "ts-fsrs";
import Inklapbaar from "../components/Inklapbaar";
import { SessieKaart, VakKop, VakTegels } from "../components/VakStart";
import { useApp } from "../state";
import { useKaarten, vandaagStart } from "../lib/hooks";
import { planSessie } from "../lib/sessie";
import { berekenPlanning } from "../lib/planning";

export default function Home() {
  const { ctx, specs, inst, setInst, klaar: instKlaar } = useApp();
  const { kaarten, map, klaar } = useKaarten();
  const nu = useMemo(() => new Date(), []);
  const fsrsSpecs = useMemo(() => specs.filter((s) => s.fsrs && (!inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk))), [specs, inst.hoofdstukken]);
  const plan = useMemo(() => {
    if (!klaar) return null;
    const nieuwVandaag = kaarten.filter((k) => k.eersteKeer >= vandaagStart()).length;
    return planSessie({ specs, kaarten: map, now: nu, nieuwPerDag: inst.nieuwPerDag, nieuwVandaagGedaan: nieuwVandaag, maxPerSessie: inst.maxPerSessie, extraZwak: inst.extraZwak, hoofdstukken: inst.hoofdstukken });
  }, [klaar, kaarten, specs, inst, nu, map]);
  const ids = new Set(fsrsSpecs.map((s) => s.id));
  const gestart = kaarten.filter((k) => ids.has(k.id)).length;
  const geleerd = kaarten.filter((k) => ids.has(k.id) && k.state === State.Review).length;
  const planning = berekenPlanning(fsrsSpecs.length, gestart, inst.examendatum, inst.startdatum, nu);

  if (!instKlaar || !plan) return <p>Laden…</p>;
  const totaal = plan.volgorde.length;
  const codes = ctx.hoofdstukken.map((h) => h.hoofdstuk);
  return (
    <div className="space-y-5">
      <VakKop vak="anatomie">Meerkeuze met giscorrectie en open vragen: structuren benoemen, bespreken en op elkaar betrekken.</VakKop>

      <SessieKaart totaal={totaal} minuten={plan.minuten} herhalen={plan.due.length} nieuw={plan.nieuw.length} zwak={plan.zwak.length} naar="/sessie" />

      <VakTegels vak="anatomie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">gestart van {fsrsSpecs.length}</p></div>
        <div className="card"><p className="text-2xl font-bold">{geleerd}</p><p className="text-xs text-slate-500">in lange termijn</p></div>
        <div className="card"><p className="text-2xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => e.target.value && setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe per dag<input type="number" min={0} max={300} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. per sessie<input type="number" min={5} max={400} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 120 })} /></label>
        </div>
        <p className={planning.opSchema ? "text-emerald-600" : "text-rose-600"}>{planning.opSchema ? "✓ Je zit op schema" : `✗ Je loopt ${Math.abs(planning.verschil)} kaarten achter`}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Nog {planning.resterendNieuw} nieuwe kaarten te starten tegen {planning.deadline}: ongeveer <b>{planning.nodigPerDag} per dag</b>.</p>
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {ctx.hoofdstukken.map((h) => {
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.hoofdstuk);
              return (
                <label key={h.hoofdstuk} className="flex items-center gap-1 text-sm" title={h.titel}>
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? codes; const n = aan ? huidig.filter((x) => x !== h.hoofdstuk) : [...huidig, h.hoofdstuk]; setInst({ hoofdstukken: n.length === codes.length ? null : n }); }} />
                  {h.hoofdstuk}
                </label>
              );
            })}
          </div>
        </fieldset>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  );
}
