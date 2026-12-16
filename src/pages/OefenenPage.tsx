import { PaginaTitel, Stap, StapKop } from "../components/Pagina";
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from "../components/Oefen";
import { useMemo, useState } from "react";
import SessieRunner from "../components/SessieRunner";
import { useApp } from "../state";
import { PROFS, STRUCTUUR_TYPES } from "../content/schema";
import { VRAAGTYPE_LABEL, shuffle, type VraagType } from "../lib/questions";

function Keuzes<T extends string>({ titel, opties, gekozen, set, label }: { titel: string; opties: readonly T[]; gekozen: T[]; set: (v: T[]) => void; label?: (o: T) => string }) {
  return (
    <fieldset><legend className="mb-1 text-sm font-medium">{titel} <span className="text-xs font-normal text-slate-500">(leeg = alles)</span></legend>
      <div className="flex flex-wrap gap-1.5">{opties.map((o) => { const aan = gekozen.includes(o); return <button key={o} onClick={() => set(aan ? gekozen.filter((x) => x !== o) : [...gekozen, o])} className={`chip cursor-pointer !px-3 !py-1 ${aan ? "!bg-teal-600 !text-white" : ""}`}>{label ? label(o) : o}</button>; })}</div></fieldset>
  );
}

export default function OefenenPage() {
  const { specs, ctx } = useApp();
  const [h, setH] = useState<string[]>([]); const [t, setT] = useState<string[]>([]); const [p, setP] = useState<string[]>([]); const [v, setV] = useState<VraagType[]>([]);
  const [aantal, setAantal] = useState(20);
  const [rij, setRij] = useState<typeof specs | null>(null);
  const filtered = useMemo(() => specs.filter((s) => (!h.length || h.includes(s.hoofdstuk)) && (!t.length || t.includes(s.structuurType ?? "")) && (!p.length || p.includes(s.prof)) && (!v.length || v.includes(s.type))), [specs, h, t, p, v]);
  if (rij) return <div className="space-y-3"><StopKnop onClick={() => setRij(null)} /><SessieRunner specs={rij} modus="oefenen" onKlaar={() => setRij(null)} /></div>;
  return (
    <div className="space-y-4">
      <PaginaTitel>Vrij oefenen</PaginaTitel>
      <Stap nr={1} titel="Kies je hoofdstukken" onder="meerdere mogelijk">
        <OnderwerpKiezer eenheid="kaarten" onderwerpen={ctx.hoofdstukken.map((x) => ({ id: x.hoofdstuk, kort: x.hoofdstuk, titel: x.titel, ids: specs.filter((s) => s.hoofdstuk === x.hoofdstuk).map((s) => s.id) }))} gekozen={(id) => h.includes(id)} kies={(id) => setH(h.includes(id) ? h.filter((x) => x !== id) : [...h, id])} alles={{ aan: !h.length, kies: () => setH([]) }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="card space-y-3">
      <Keuzes titel="Type structuur" opties={STRUCTUUR_TYPES} gekozen={t} set={setT} />
      <Keuzes titel="Prof" opties={PROFS.filter((x) => x !== "Histologie")} gekozen={p} set={setP} />
      <Keuzes titel="Vraagtype" opties={(Object.keys(VRAAGTYPE_LABEL) as VraagType[]).filter((x) => x !== "histo")} gekozen={v} set={setV} label={(o) => VRAAGTYPE_LABEL[o]} />
      </div>
      <OefenStart aantal={filtered.length} tekst="kaarten in de selectie" onStart={() => setRij(shuffle(filtered).slice(0, aantal))} links={<AantalVeld waarde={aantal} zet={setAantal} />}>Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet.</OefenStart>
    </div>
  );
}
