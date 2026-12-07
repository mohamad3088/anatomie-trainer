import { useMemo, useState } from "react";
import SessieRunner from "../components/SessieRunner";
import { useApp } from "../state";
import { PROFS, STRUCTUUR_TYPES } from "../content/schema";
import { VRAAGTYPE_LABEL, shuffle, type VraagType } from "../lib/questions";

function Keuzes<T extends string>({ titel, opties, gekozen, set, label }: { titel: string; opties: readonly T[]; gekozen: T[]; set: (v: T[]) => void; label?: (o: T) => string }) {
  return (
    <fieldset><legend className="mb-1 text-sm font-medium">{titel} <span className="text-xs font-normal text-slate-500">(leeg = alles)</span></legend>
      <div className="flex flex-wrap gap-1.5">{opties.map((o) => { const aan = gekozen.includes(o); return <button key={o} onClick={() => set(aan ? gekozen.filter((x) => x !== o) : [...gekozen, o])} className={`chip !px-3 !py-1 ${aan ? "!bg-teal-700 text-white" : ""}`}>{label ? label(o) : o}</button>; })}</div></fieldset>
  );
}

export default function OefenenPage() {
  const { specs, ctx } = useApp();
  const [h, setH] = useState<string[]>([]); const [t, setT] = useState<string[]>([]); const [p, setP] = useState<string[]>([]); const [v, setV] = useState<VraagType[]>([]);
  const [aantal, setAantal] = useState(20);
  const [rij, setRij] = useState<typeof specs | null>(null);
  const filtered = useMemo(() => specs.filter((s) => (!h.length || h.includes(s.hoofdstuk)) && (!t.length || t.includes(s.structuurType ?? "")) && (!p.length || p.includes(s.prof)) && (!v.length || v.includes(s.type))), [specs, h, t, p, v]);
  if (rij) return <div className="space-y-3"><button className="text-sm underline" onClick={() => setRij(null)}>← filters</button><SessieRunner specs={rij} modus="oefenen" onKlaar={() => setRij(null)} /></div>;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Vrij oefenen</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">Oefenen beïnvloedt de FSRS-planning niet, maar telt wel mee in je rapport.</p>
      <Keuzes titel="Hoofdstuk" opties={ctx.hoofdstukken.map((x) => x.hoofdstuk)} gekozen={h} set={setH} />
      <Keuzes titel="Type structuur" opties={STRUCTUUR_TYPES} gekozen={t} set={setT} />
      <Keuzes titel="Prof" opties={PROFS.filter((x) => x !== "Histologie")} gekozen={p} set={setP} />
      <Keuzes titel="Vraagtype" opties={(Object.keys(VRAAGTYPE_LABEL) as VraagType[]).filter((x) => x !== "histo")} gekozen={v} set={setV} label={(o) => VRAAGTYPE_LABEL[o]} />
      <label className="block text-sm">Aantal vragen: <input type="number" min={5} max={200} className="input !w-24" value={aantal} onChange={(e) => setAantal(Number(e.target.value) || 20)} /></label>
      <button className="btn btn-primary" disabled={!filtered.length} onClick={() => setRij(shuffle(filtered).slice(0, aantal))}>Start ({Math.min(aantal, filtered.length)} van {filtered.length} mogelijke kaarten)</button>
    </div>
  );
}
