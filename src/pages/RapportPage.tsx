import { PaginaTitel } from "../components/Pagina";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../state";
import { db, type ExamRec, type LogRec } from "../lib/db";
import { useKaarten } from "../lib/hooks";
import { isAdemExamen, isBiostatExamen, isBioExamen, isCelExamen, isHistoExamen, isNefroExamen, isOncoExamen, isEpiExamen, isPsyExamen, isSpijsExamen, isThkBiostatExamen, isThkBioExamen, isBiofysExamen, isThkExamen, isMorfExamen, isZorgExamen, isMondzorgExamen, isChemExamen, isMpvExamen, isFiloExamen, isBloedExamen, vakVan } from "../lib/vakken";
import { SOORTEN } from "../lib/questions";
import { heatmap, vergeetLijst, verwarringen, voorspel, examenVerloop } from "../lib/stats";
import { parseDatum } from "../lib/planning";

const kleur = (n: number, acc: number) => (n === 0 ? "bg-slate-100 dark:bg-slate-800 text-slate-400" : acc >= 0.85 ? "bg-emerald-500 text-white" : acc >= 0.7 ? "bg-lime-400" : acc >= 0.5 ? "bg-amber-400" : "bg-rose-500 text-white");

export default function RapportPage() {
  const { ctx, specs, inst } = useApp();
  const { kaarten, klaar } = useKaarten();
  const [logs, setLogs] = useState<LogRec[]>([]);
  const [examens, setExamens] = useState<ExamRec[]>([]);
  useEffect(() => { db.logs.toArray().then((l) => setLogs(l.filter((x) => vakVan(x.kaartId) === "anatomie"))); db.examens.toArray().then((e) => setExamens(e.filter((x) => !isBioExamen(x) && !isCelExamen(x) && !isHistoExamen(x) && !isPsyExamen(x) && !isNefroExamen(x) && !isAdemExamen(x) && !isBiostatExamen(x) && !isOncoExamen(x) && !isEpiExamen(x) && !isZorgExamen(x) && !isSpijsExamen(x) && !isThkBiostatExamen(x) && !isThkExamen(x) && !isThkBioExamen(x) && !isBiofysExamen(x) && !isMorfExamen(x) && !isMondzorgExamen(x) && !isChemExamen(x) && !isMpvExamen(x) && !isFiloExamen(x) && !isBloedExamen(x)))); }, []);
  const hs = ctx.hoofdstukken.map((h) => h.hoofdstuk);
  const hm = useMemo(() => heatmap(logs, hs), [logs, hs.join()]);
  const vergeet = useMemo(() => vergeetLijst(kaarten, logs), [kaarten, logs]);
  const verwar = useMemo(() => verwarringen(logs), [logs]);
  const vp = useMemo(() => voorspel(kaarten, specs.filter((s) => s.fsrs).length, parseDatum(inst.examendatum), inst.retentie), [kaarten, specs, inst]);
  const verloop = examenVerloop(examens);
  const naam = (id?: string) => (id ? ctx.byId.get(id)?.naam ?? id : "?");
  if (!klaar) return <p>Laden…</p>;
  return (
    <div className="space-y-6">
      <PaginaTitel>Rapport</PaginaTitel>
      <section className="card space-y-2"><h2 className="font-semibold">Voorspelde score op {inst.examendatum}</h2>
        <div className="grid grid-cols-3 gap-2 text-center"><div><p className="text-2xl font-bold">{vp.zonderStudie}%</p><p className="text-xs text-slate-500">zonder verdere studie</p></div><div><p className="text-2xl font-bold">{Math.round(vp.dekking)}%</p><p className="text-xs text-slate-500">stof gestart</p></div><div><p className="text-2xl font-bold">≈{vp.bijSchema}%</p><p className="text-xs text-slate-500">als je alles op schema leert</p></div></div>
        <p className="text-xs text-slate-500">Berekend uit de FSRS-retrievability op de examendatum; niet-gestarte kaarten tellen als 0 (blanco laten kost niets dankzij de giscorrectie).</p></section>
      <section className="space-y-2"><h2 className="font-semibold">Heatmap: hoofdstuk × soort kennis</h2>
        <div className="overflow-x-auto"><table className="w-full text-center text-xs"><thead><tr><th className="p-1 text-left">Hfst.</th>{SOORTEN.map((s) => <th key={s} className="p-1 capitalize">{s === "letop" ? "let op" : s}</th>)}</tr></thead>
          <tbody>{hs.map((h) => <tr key={h}><td className="p-1 text-left font-medium">{h}</td>{SOORTEN.map((s) => { const c = hm[h][s]; return <td key={s} className="p-0.5"><div className={`rounded p-2 ${kleur(c.n, c.acc)}`} title={`${c.n} antwoorden`}>{c.n ? Math.round(c.acc * 100) + "%" : "–"}</div></td>; })}</tr>)}</tbody></table></div></section>
      <section className="card"><h2 className="mb-2 font-semibold">Dit vergeet je steeds</h2>
        {vergeet.length ? <ul className="space-y-1 text-sm">{vergeet.map((v) => <li key={v.kaartId} className="flex justify-between gap-2"><span>{v.structuurId ? <Link className="underline" to={`/structuur/${v.structuurId}`}>{naam(v.structuurId)}</Link> : v.kaartId} <span className="text-xs text-slate-500">({v.kaartId.split(":")[0]})</span></span><span className="text-slate-500">{v.fouten}× fout · {v.lapses} lapses</span></li>)}</ul> : <p className="text-sm text-slate-500">Nog niets: kaarten verschijnen hier na minstens twee fouten.</p>}</section>
      <section className="card"><h2 className="mb-2 font-semibold">Verwarringsparen</h2>
        {verwar.length ? <ul className="space-y-1 text-sm">{verwar.map((v) => <li key={v.a + v.b}>{naam(v.a)} ⇄ {naam(v.b)} <span className="text-slate-500">({v.n}×)</span></li>)}</ul> : <p className="text-sm text-slate-500">Nog geen verwarringen gedetecteerd. Ze ontstaan wanneer je A kiest/typt terwijl B gevraagd werd.</p>}</section>
      <section className="card"><h2 className="mb-2 font-semibold">Verloop examenscores</h2>
        {verloop.length ? <svg viewBox="0 0 300 100" className="w-full"><line x1="0" y1="50" x2="300" y2="50" stroke="currentColor" opacity=".2" /><polyline fill="none" stroke="#0f766e" strokeWidth="2" points={verloop.map((p, i) => `${verloop.length === 1 ? 150 : 10 + (i * 280) / (verloop.length - 1)},${95 - p.procent * 0.9}`).join(" ")} />{verloop.map((p, i) => <g key={i}><circle cx={verloop.length === 1 ? 150 : 10 + (i * 280) / (verloop.length - 1)} cy={95 - p.procent * 0.9} r="3" fill="#0f766e" /><text x={verloop.length === 1 ? 150 : 10 + (i * 280) / (verloop.length - 1)} y={95 - p.procent * 0.9 - 6} fontSize="8" textAnchor="middle" fill="currentColor">{p.procent}%</text></g>)}</svg> : <p className="text-sm text-slate-500">Nog geen examens afgelegd. <Link className="underline" to="/examen">Start een simulatie</Link>.</p>}</section>
    </div>
  );
}
