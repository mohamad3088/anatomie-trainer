import { PaginaTitel } from "../components/Pagina";
import Icoon from "../components/Icoon";
import { useEffect, useMemo, useState } from "react";
import SessieRunner, { type Samenvatting } from "../components/SessieRunner";
import FiguurView from "../components/FiguurView";
import { useApp } from "../state";
import { leerstukKlaar, markeerLeerstukKlaar } from "../lib/db";
import { kiesVragenVoorStuk, stukStatus } from "../lib/leren";
import { parseEtymologie } from "../lib/questions";
import type { Leerstuk } from "../content/schema";

export default function LerenPage() {
  const { ctx, specs } = useApp();
  const hs = ctx.hoofdstukken.filter((h) => h.leerstukken.length);
  const [h, setH] = useState(hs[hs.length - 1]?.hoofdstuk ?? "");
  const [klaar, setKlaar] = useState<Set<string>>(new Set());
  const [actief, setActief] = useState<Leerstuk | null>(null);
  const [fase, setFase] = useState<"lezen" | "vragen" | "klaar">("lezen");
  const [vragen, setVragen] = useState<ReturnType<typeof kiesVragenVoorStuk>>([]);
  const [res, setRes] = useState<Samenvatting | null>(null);
  useEffect(() => { leerstukKlaar().then(setKlaar); }, [fase]);
  const stukken = useMemo(() => hs.find((x) => x.hoofdstuk === h)?.leerstukken ?? [], [h, hs]);
  const status = stukStatus(stukken, klaar);

  if (actief) {
    const fig = actief.figuurId ? ctx.figById.get(actief.figuurId) : undefined;
    const structs = actief.structuurIds.map((i) => ctx.byId.get(i)).filter(Boolean);
    const volgende = stukken[stukken.findIndex((s) => s.id === actief.id) + 1];
    if (fase === "vragen") return (
      <div className="space-y-3">
        <button className="text-sm underline" onClick={() => setFase("lezen")}>← terug naar de uitleg</button>
        <p className="text-sm text-slate-600 dark:text-slate-400">Beantwoord alle vragen juist om het volgende stuk te openen. Foute vragen komen terug.</p>
        <SessieRunner specs={vragen} modus="leren" eisJuist onKlaar={async (s) => { setRes(s); await markeerLeerstukKlaar(actief.id); setFase("klaar"); }} />
      </div>
    );
    if (fase === "klaar") return (
      <div className="card space-y-3 text-center"><h2 className="text-xl font-bold">Stuk afgerond ✓</h2>{res && <p>{res.juist} van {res.totaal} meteen juist</p>}
        <div className="flex justify-center gap-2"><button className="btn" onClick={() => { setActief(null); setFase("lezen"); }}>Overzicht</button>{volgende && <button className="btn btn-primary" onClick={() => { setActief(volgende); setFase("lezen"); }}>Volgende stuk</button>}</div></div>
    );
    return (
      <div className="space-y-4">
        <button className="text-sm underline" onClick={() => setActief(null)}>← alle stukken</button>
        <PaginaTitel>{actief.titel}</PaginaTitel>
        <p className="leading-relaxed">{actief.tekst}</p>
        {fig && (
          <div className="space-y-1"><FiguurView figuur={{ id: fig.id, bestand: fig.bestand, titel: fig.titel }} extraMarkers={fig.labels.map((l) => ({ x: l.x, y: l.y, label: ctx.byId.get(l.structuurId)?.naam, kleur: "bg-teal-600" }))} />
            <p className="text-xs text-slate-500">{fig.titel} — {fig.bron}{fig.labelsGeschat ? " (labelposities bij benadering)" : ""}</p></div>
        )}
        <div className="space-y-2">
          {structs.filter((s) => s && (s.etymologie || s.ezelsbruggetje || s.letOp?.length)).slice(0, 12).map((s) => s && (
            <div key={s.id} className="card !p-3 text-sm space-y-1"><p className="font-semibold">{s.naam}</p>
              {s.etymologie && <p className="text-slate-600 dark:text-slate-400">Etymologie: {s.etymologie}{parseEtymologie(s.etymologie).length ? "" : ""}</p>}
              {s.ezelsbruggetje && <p className="text-sky-700 dark:text-sky-300"><Icoon naam="Lightbulb" size={16} className="inline-block align-[-0.15em]" /> {s.ezelsbruggetje}</p>}
              {s.letOp?.map((t, i) => <p key={i} className="text-amber-700 dark:text-amber-300"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> {t}</p>)}</div>
          ))}
        </div>
        <p className="text-xs text-slate-500">Bron: {actief.bron}</p>
        <button className="btn btn-primary" onClick={() => { setVragen(kiesVragenVoorStuk(actief, specs)); setRes(null); setFase("vragen"); }}>Ik heb het gelezen — start de vragen</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Leren stap voor stap</PaginaTitel>
      <div className="flex flex-wrap gap-2">{hs.map((x) => <button key={x.hoofdstuk} className={`btn ${x.hoofdstuk === h ? "btn-primary" : ""}`} onClick={() => setH(x.hoofdstuk)}>{x.hoofdstuk} {x.titel}</button>)}</div>
      <ol className="space-y-2">
        {stukken.map((s, i) => (
          <li key={s.id}>
            <button disabled={status[s.id] === "vergrendeld"} onClick={() => { setActief(s); setFase("lezen"); }} className="card flex w-full items-center gap-3 text-left disabled:opacity-50">
              <Icoon naam={status[s.id] === "klaar" ? "Check" : status[s.id] === "open" ? "CirclePlay" : "Lock"} size={20} className={status[s.id] === "klaar" ? "text-emerald-600" : status[s.id] === "open" ? "text-teal-600" : "text-slate-400"} />
              <span><span className="block font-medium">{i + 1}. {s.titel}</span><span className="text-xs text-slate-500">{s.structuurIds.length} structuren · {s.bron}</span></span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
