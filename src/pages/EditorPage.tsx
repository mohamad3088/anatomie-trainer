import { PaginaTitel } from "../components/Pagina";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../state";
import type { Figuur } from "../content/schema";

type Modus = "label" | "masker";

export default function EditorPage() {
  const { ctx } = useApp();
  const [hoofdstuk, setHoofdstuk] = useState(ctx.hoofdstukken[ctx.hoofdstukken.length - 1].hoofdstuk);
  const figs = ctx.figuren.filter((f) => f.hoofdstuk === hoofdstuk);
  const [figId, setFigId] = useState<string>(figs[0]?.id ?? "");
  const [fig, setFig] = useState<Figuur | null>(null);
  const [modus, setModus] = useState<Modus>("label");
  const [zoek, setZoek] = useState("");
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [maskStart, setMaskStart] = useState<{ x: number; y: number } | null>(null);
  const [maskNu, setMaskNu] = useState<{ x: number; y: number } | null>(null);
  const [msg, setMsg] = useState("");
  const [bestanden, setBestanden] = useState<string[]>([]);
  const [alleHfst, setAlleHfst] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => { const f = ctx.figById.get(figId); setFig(f ? structuredClone(f) : null); setPending(null); setMsg(""); }, [figId, ctx]);
  useEffect(() => { if (!figs.find((f) => f.id === figId)) setFigId(figs[0]?.id ?? ""); }, [hoofdstuk]);
  useEffect(() => { fetch("/api/figs").then((r) => r.json()).then(setBestanden).catch(() => setBestanden([])); }, []);

  const kandidaten = useMemo(() => ctx.structuren.filter((s) => (alleHfst || s.hoofdstuk === hoofdstuk) && (!zoek || [s.naam, ...(s.synoniemen ?? []), s.nederlands ?? ""].join(" ").toLowerCase().includes(zoek.toLowerCase()))).slice(0, 60), [ctx, hoofdstuk, zoek, alleHfst]);

  if (!import.meta.env.DEV) return <p>De labeleditor werkt enkel in de ontwikkelserver (<code>npm run dev</code>).</p>;
  const rel = (e: React.PointerEvent | React.MouseEvent) => { const r = box.current!.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  const ronden = (n: number) => Math.round(n * 1000) / 1000;

  const nieuweFiguur = (bestand: string) => {
    const nr = ctx.figuren.length + 1;
    const f: Figuur = { id: `fig-${hoofdstuk.toLowerCase()}-${bestand.replace(/\.[a-z]+$/i, "")}`, bestand, titel: bestand, bron: "samenvatting " + hoofdstuk, hoofdstuk, labels: [], labelsGeschat: false };
    void nr; setFig(f); setFigId(f.id);
  };
  const bewaar = async () => {
    if (!fig) return;
    const r = await fetch("/api/save-labels", { method: "POST", body: JSON.stringify({ hoofdstuk: fig.hoofdstuk, figuur: fig }) });
    const j = await r.json(); setMsg(j.ok ? "Opgeslagen in src/content/" + fig.hoofdstuk + ".json ✓" : "Fout: " + j.error);
  };

  return (
    <div className="space-y-3">
      <PaginaTitel>Labeleditor</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Klik op de figuur om een label te plaatsen en kies de structuur. Sleep een stip om te verplaatsen. In maskeer-modus sleep je een rechthoek over tekst in de afbeelding die het antwoord verklapt.</p>
      <div className="flex flex-wrap items-center gap-2">
        <select className="input !w-auto" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}>{ctx.hoofdstukken.map((h) => <option key={h.hoofdstuk}>{h.hoofdstuk}</option>)}</select>
        <select className="input !w-auto" value={figId} onChange={(e) => setFigId(e.target.value)}>{figs.map((f) => <option key={f.id} value={f.id}>{f.titel}</option>)}{!figs.find((f) => f.id === figId) && fig && <option value={fig.id}>{fig.titel} (nieuw)</option>}</select>
        <select className="input !w-auto" value="" onChange={(e) => e.target.value && nieuweFiguur(e.target.value)}><option value="">+ Nieuwe figuur uit public/figs…</option>{bestanden.filter((b) => !ctx.figuren.some((f) => f.bestand === b)).map((b) => <option key={b}>{b}</option>)}</select>
        <button className={`btn ${modus === "label" ? "btn-primary" : ""}`} onClick={() => setModus("label")}>Labels</button>
        <button className={`btn ${modus === "masker" ? "btn-primary" : ""}`} onClick={() => setModus("masker")}>Maskers</button>
      </div>
      {fig && (
        <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
          <div>
            <div ref={box} className="relative inline-block max-w-full touch-none select-none" style={{ cursor: "crosshair" }}
              onPointerDown={(e) => { if (modus === "masker") { setMaskStart(rel(e)); setMaskNu(rel(e)); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); } }}
              onPointerMove={(e) => { if (drag != null) { const p = rel(e); setFig((f) => f && { ...f, labels: f.labels.map((l, i) => (i === drag ? { ...l, x: ronden(p.x), y: ronden(p.y) } : l)) }); } else if (maskStart) setMaskNu(rel(e)); }}
              onPointerUp={(e) => {
                if (drag != null) { setDrag(null); return; }
                if (modus === "masker" && maskStart) { const p = rel(e); const x = Math.min(maskStart.x, p.x), y = Math.min(maskStart.y, p.y), w = Math.abs(p.x - maskStart.x), h = Math.abs(p.y - maskStart.y); if (w > 0.01 && h > 0.01) setFig((f) => f && { ...f, maskers: [...(f.maskers ?? []), { x: ronden(x), y: ronden(y), w: ronden(w), h: ronden(h) }] }); setMaskStart(null); setMaskNu(null); }
                else if (modus === "label") { const p = rel(e); setPending({ x: ronden(p.x), y: ronden(p.y) }); }
              }}>
              <img src={`${import.meta.env.BASE_URL}figs/${fig.bestand}`} alt={fig.titel} draggable={false} className="block max-h-[78vh] max-w-full rounded bg-white" />
              {fig.maskers?.map((m, i) => <span key={i} className="absolute border border-dashed border-rose-500 bg-slate-300/80" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%` }} />)}
              {maskStart && maskNu && <span className="absolute border border-dashed border-sky-500 bg-sky-300/40" style={{ left: `${Math.min(maskStart.x, maskNu.x) * 100}%`, top: `${Math.min(maskStart.y, maskNu.y) * 100}%`, width: `${Math.abs(maskNu.x - maskStart.x) * 100}%`, height: `${Math.abs(maskNu.y - maskStart.y) * 100}%` }} />}
              {fig.labels.map((l, i) => (
                <span key={i} onPointerDown={(e) => { e.stopPropagation(); setDrag(i); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }} className="absolute -translate-x-1/2 -translate-y-1/2 cursor-move" style={{ left: `${l.x * 100}%`, top: `${l.y * 100}%` }}>
                  <span className="block h-4 w-4 rounded-full border-2 border-white bg-rose-600 shadow" /><span className="absolute left-5 top-0 whitespace-nowrap rounded bg-black/75 px-1 text-[10px] text-white">{ctx.byId.get(l.structuurId)?.naam ?? l.structuurId}</span>
                </span>
              ))}
              {pending && <span className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full border-2 border-white bg-sky-500" style={{ left: `${pending.x * 100}%`, top: `${pending.y * 100}%` }} />}
            </div>
          </div>
          <aside className="space-y-3 text-sm">
            {pending && (
              <div className="card space-y-2">
                <p className="font-semibold">Nieuw label op ({pending.x}, {pending.y})</p>
                <input autoFocus className="input" placeholder="Zoek structuur…" value={zoek} onChange={(e) => setZoek(e.target.value)} />
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={alleHfst} onChange={(e) => setAlleHfst(e.target.checked)} />Alle hoofdstukken</label>
                <ul className="max-h-60 overflow-auto">{kandidaten.map((s) => <li key={s.id}><button className="w-full rounded px-2 py-1 text-left hover:bg-slate-100 dark:hover:bg-slate-700" onClick={() => { setFig((f) => f && { ...f, labels: [...f.labels, { structuurId: s.id, x: pending.x, y: pending.y }] }); setPending(null); setZoek(""); }}>{s.naam} <span className="text-xs text-slate-500">{s.type}</span></button></li>)}</ul>
                <button className="btn !py-1" onClick={() => setPending(null)}>Annuleer</button>
              </div>
            )}
            <div className="card space-y-1">
              <p className="font-semibold">Labels ({fig.labels.length})</p>
              <ul className="max-h-64 overflow-auto">{fig.labels.map((l, i) => <li key={i} className="flex items-center justify-between gap-1"><span className="truncate">{ctx.byId.get(l.structuurId)?.naam ?? l.structuurId}</span><button className="text-rose-600" onClick={() => setFig((f) => f && { ...f, labels: f.labels.filter((_, k) => k !== i) })}>✕</button></li>)}</ul>
            </div>
            <div className="card space-y-1">
              <p className="font-semibold">Maskers ({fig.maskers?.length ?? 0})</p>
              <ul>{fig.maskers?.map((m, i) => <li key={i} className="flex justify-between"><span>#{i + 1} {Math.round(m.w * 100)}×{Math.round(m.h * 100)}%</span><button className="text-rose-600" onClick={() => setFig((f) => f && { ...f, maskers: f.maskers?.filter((_, k) => k !== i) })}>✕</button></li>)}</ul>
            </div>
            <label className="flex items-center gap-2"><input type="checkbox" checked={!fig.labelsGeschat} onChange={(e) => setFig({ ...fig, labelsGeschat: e.target.checked ? undefined : true })} />Posities nagekeken</label>
            <input className="input" value={fig.titel} onChange={(e) => setFig({ ...fig, titel: e.target.value })} placeholder="Titel" />
            <input className="input" value={fig.bron} onChange={(e) => setFig({ ...fig, bron: e.target.value })} placeholder="Bron (bv. H8 dia 18)" />
            <button className="btn btn-primary w-full" onClick={bewaar}>Opslaan naar JSON</button>
            {msg && <p className="text-xs">{msg}</p>}
          </aside>
        </div>
      )}
    </div>
  );
}
