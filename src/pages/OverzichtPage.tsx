import { PaginaTitel } from "../components/Pagina";
import Icoon from "../components/Icoon";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../state";
import { STRUCTUUR_TYPES, type Structuur } from "../content/schema";
import FiguurView from "../components/FiguurView";

const LABELS: Record<string, string> = { origo: "Origo", insertie: "Insertie", innervatie: "Innervatie", functie: "Functie", verloop: "Verloop", inhoud: "Kenmerken", segmenten: "Segmenten", klinisch: "Klinisch" };

function Details({ s, volledig }: { s: Structuur; volledig?: boolean }) {
  const { ctx } = useApp();
  const e = s.eigenschappen as Record<string, string | string[] | undefined>;
  return (
    <div className="space-y-1 text-sm">
      {s.nederlands && <p className="text-slate-500">{s.nederlands}{s.synoniemen?.length ? ` · ook: ${s.synoniemen.join(", ")}` : ""}</p>}
      {Object.keys(LABELS).filter((k) => e[k]).map((k) => <p key={k}><b>{LABELS[k]}:</b> {Array.isArray(e[k]) ? (e[k] as string[]).join("; ") : e[k]}</p>)}
      {s.etymologie && <p><b>Etymologie:</b> {s.etymologie}</p>}
      {s.letOp?.map((t, i) => <p key={i} className="rounded bg-amber-50 p-2 dark:bg-amber-900/30"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> {t}</p>)}
      {s.ezelsbruggetje && <p className="rounded bg-sky-50 p-2 dark:bg-sky-900/30"><Icoon naam="Lightbulb" size={16} className="inline-block align-[-0.15em]" /> {s.ezelsbruggetje}</p>}
      <p className="text-xs text-slate-500">Bron: {s.bron} · {s.prof} · {s.type}</p>
      {volledig && s.verwar?.length ? <p className="text-xs">Verwar niet met: {s.verwar.map((v) => <Link key={v} className="mr-2 underline" to={`/structuur/${v}`}>{ctx.byId.get(v)?.naam ?? v}</Link>)}</p> : null}
    </div>
  );
}

async function zetTeControleren(s: Structuur, waarde: boolean) {
  await fetch("/api/patch-structuur", { method: "POST", body: JSON.stringify({ hoofdstuk: s.hoofdstuk, id: s.id, patch: { teControleren: waarde ? true : null } }) });
}

export default function OverzichtPage() {
  const { ctx } = useApp();
  const [h, setH] = useState(""); const [t, setT] = useState(""); const [q, setQ] = useState(""); const [alleenTc, setTc] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const lijst = useMemo(() => ctx.structuren.filter((s) => (!h || s.hoofdstuk === h) && (!t || s.type === t) && (!alleenTc || s.teControleren) && (!q || [s.naam, s.nederlands, ...(s.synoniemen ?? [])].join(" ").toLowerCase().includes(q.toLowerCase()))), [ctx, h, t, q, alleenTc]);
  const tc = ctx.structuren.filter((s) => s.teControleren).length;
  return (
    <div className="space-y-4">
      <PaginaTitel>Inhoudsoverzicht</PaginaTitel>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <select className="input" value={h} onChange={(e) => setH(e.target.value)}><option value="">Alle hoofdstukken</option>{ctx.hoofdstukken.map((x) => <option key={x.hoofdstuk} value={x.hoofdstuk}>{x.hoofdstuk} {x.titel}</option>)}</select>
        <select className="input" value={t} onChange={(e) => setT(e.target.value)}><option value="">Alle types</option>{STRUCTUUR_TYPES.map((x) => <option key={x}>{x}</option>)}</select>
        <input className="input" placeholder="Zoek…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleenTc} onChange={(e) => setTc(e.target.checked)} />Te controleren ({tc})</label>
      </div>
      <p className="text-sm text-slate-500">{lijst.length} structuren</p>
      <ul className="space-y-1">
        {lijst.map((s) => (
          <li key={s.id} className="card !p-2">
            <button className="flex w-full items-center justify-between gap-2 text-left" onClick={() => setOpen(open === s.id ? null : s.id)}>
              <span><span className="font-medium">{s.naam}</span> <span className="chip">{s.type}</span> <span className="chip">{s.hoofdstuk}</span>{s.teControleren && <span className="chip !bg-amber-200 dark:!bg-amber-700">te controleren</span>}</span><span>{open === s.id ? "▲" : "▼"}</span>
            </button>
            {open === s.id && <div className="mt-2 space-y-2 border-t border-slate-200 pt-2 dark:border-slate-700"><Details s={s} volledig />
              <div className="flex gap-2 text-xs"><Link className="underline" to={`/structuur/${s.id}`}>Open pagina</Link>
                {import.meta.env.DEV && <button className="underline" onClick={async () => { await zetTeControleren(s, !s.teControleren); }}>{s.teControleren ? "Markering ‘te controleren’ weghalen" : "Markeer als ‘te controleren’"} (slaat op in JSON)</button>}</div></div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StructuurPage() {
  const { id } = useParams(); const { ctx } = useApp();
  const s = id ? ctx.byId.get(id) : undefined;
  if (!s) return <p>Structuur niet gevonden. <Link to="/overzicht" className="underline">Terug</Link></p>;
  const figs = ctx.figuren.filter((f) => f.labels.some((l) => l.structuurId === s.id));
  return (
    <div className="space-y-4">
      <Link to="/overzicht" className="text-sm underline">← Inhoudsoverzicht</Link>
      <PaginaTitel>{s.naam}</PaginaTitel>
      <Details s={s} volledig />
      {s.teControleren && <p className="rounded bg-amber-100 p-2 text-sm dark:bg-amber-900/40">Deze gegevens staan nog op ‘te controleren’ (zie TE_CONTROLEREN.md).</p>}
      {figs.map((f) => { const l = f.labels.find((x) => x.structuurId === s.id)!; return <div key={f.id} className="space-y-1"><FiguurView figuur={{ id: f.id, bestand: f.bestand, titel: f.titel }} extraMarkers={[{ x: l.x, y: l.y, label: s.naam, kleur: "bg-rose-600" }]} /><p className="text-xs text-slate-500">{f.titel} — {f.bron}</p></div>; })}
    </div>
  );
}
