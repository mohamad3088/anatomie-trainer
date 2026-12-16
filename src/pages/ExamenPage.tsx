import Icoon from "../components/Icoon";
import { PaginaTitel } from "../components/Pagina";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../state";
import { bouwExamen, scoreVoorVraag, totaal, verdeel, type ExamenConfig } from "../lib/exam";
import { beoordeel, mulberry32, type Vraag } from "../lib/questions";
import { VraagInvoer, Feedback, SerieFeedback, leegInvoer, naarInvoer, gegevenTekst, gegevenId, type InvoerState } from "../components/VraagRunner";
import FiguurView from "../components/FiguurView";
import { db, type ExamRec } from "../lib/db";
import { logVan } from "../lib/srs";
import { STANDAARD_EXAMEN, bouwHistoExamen } from "../vakken/histologie/examen";
import { Fotos } from "../vakken/histologie/ui/Foto";

type Uitslag = { vraag: Vraag; st: InvoerState; b: ReturnType<typeof beoordeel>; punten: number; max: number; functieZelf?: 0 | 0.5 | 1; checkZelf?: boolean[] };

/** Het echte examen is Anatomie I + Histologie: de histologievragen komen uit het vak Histologie. */
type Config = ExamenConfig & { aantalHisto: number };
const GECOMBINEERD = { aantalMC: 15, aantalBenoem: 0, aantalOpen: 2, aantalSerie: 4, aantalBespreek: 2, aantalGov: 1, aantalHisto: 20, duurMin: 120 };

/** Schaal de hoofdstukgewichten per vak naar de verhouding 2/3 en 1/3 (als beide aanwezig zijn). */
function standaardWeging(hs: { hoofdstuk: string; vak?: string; lesuren?: number }[]): Record<string, number> {
  const som = (v: string) => hs.filter((h) => (h.vak ?? "anatomie") === v).reduce((a, h) => a + (h.lesuren ?? 1), 0);
  const doel: Record<string, number> = { anatomie: 2 / 3, histologie: 1 / 3 };
  const heeftBeide = som("anatomie") > 0 && som("histologie") > 0;
  return Object.fromEntries(hs.map((h) => {
    const v = h.vak ?? "anatomie";
    const g = h.lesuren ?? 1;
    return [h.hoofdstuk, heeftBeide ? Math.round((g / som(v)) * doel[v] * 1000) / 10 : g];
  }));
}

export default function ExamenPage() {
  const { ctx, specs, inst } = useApp();
  const hoofdstukken = ctx.hoofdstukken;
  const [params] = useSearchParams();
  const gecombineerd = params.get("gecombineerd") === "1";
  const [cfg, setCfg] = useState<Config>(() => ({
    ...GECOMBINEERD,
    hoofdstukken: hoofdstukken.map((h) => h.hoofdstuk),
    weging: inst.examenWeging ?? standaardWeging(hoofdstukken),
  }));
  const [fase, setFase] = useState<"config" | "bezig" | "rapport">("config");
  const [vragen, setVragen] = useState<Vraag[]>([]);
  const [antw, setAntw] = useState<InvoerState[]>([]);
  const [vlag, setVlag] = useState<boolean[]>([]);
  const [i, setI] = useState(0);
  const [rest, setRest] = useState(0);
  const [uitslag, setUitslag] = useState<Uitslag[]>([]);
  const [examId, setExamId] = useState<number | undefined>();
  const startTs = useRef(0);

  const verdeling = useMemo(() => verdeel(cfg.aantalMC + cfg.aantalBenoem + cfg.aantalOpen + (cfg.aantalSerie ?? 0) + (cfg.aantalBespreek ?? 0) + (cfg.aantalGov ?? 0), cfg.weging, cfg.hoofdstukken), [cfg]);
  const perProf = useMemo(() => { const m: Record<string, number> = {}; for (const h of cfg.hoofdstukken) { const p = ctx.structuren.find((s) => s.hoofdstuk === h)?.prof ?? "?"; m[p] = (m[p] ?? 0) + (verdeling[h] ?? 0); } return m; }, [cfg, verdeling, ctx]);

  const indienen = async (v: Vraag[], a: InvoerState[]) => {
    const u: Uitslag[] = v.map((q, k) => { const b = beoordeel(q, naarInvoer(q, a[k])); const s = scoreVoorVraag(q, b); return { vraag: q, st: a[k], b, punten: s.punten, max: s.max }; });
    setUitslag(u); setFase("rapport");
    const t = totaal(u);
    const perH: ExamRec["perHoofdstuk"] = {};
    for (const x of u) { const e = (perH[x.vraag.hoofdstuk] ??= { punten: 0, max: 0 }); e.punten += x.punten; e.max += x.max; }
    const id = await db.examens.add({ ts: Date.now(), score: t.punten, maxScore: t.max, procent: t.procent, duurSec: Math.round((Date.now() - startTs.current) / 1000), aantal: v.length, perHoofdstuk: perH, config: cfg, vragen: v.map((q) => q.kaartId) });
    setExamId(id);
    const nu = new Date();
    await db.logs.bulkAdd(u.map((x) => logVan({ id: x.vraag.kaartId, hoofdstuk: x.vraag.hoofdstuk, soort: x.vraag.soort, type: x.vraag.type, prof: x.vraag.prof, structuurId: x.vraag.structuurId }, x.b.oordeel === "juist" ? 3 : x.b.oordeel === "bijna" ? 2 : 1, Math.max(0, x.punten), 0, "oefenen", nu, x.vraag.type === "histo" && x.b.oordeel !== "juist" ? gegevenId(x.vraag, x.st, ctx) : undefined)));
  };

  const start = () => {
    const rng = mulberry32(Date.now() & 0xffffff);
    const v = [...bouwExamen(ctx, specs, cfg, rng), ...(cfg.aantalHisto ? bouwHistoExamen({ ...STANDAARD_EXAMEN, aantal: cfg.aantalHisto }, rng) : [])];
    setVragen(v); setAntw(v.map(leegInvoer)); setVlag(v.map(() => false)); setI(0); setRest(cfg.duurMin * 60); startTs.current = Date.now(); setFase("bezig");
  };
  useEffect(() => {
    if (fase !== "bezig") return;
    const t = setInterval(() => setRest((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [fase]);
  useEffect(() => { if (fase === "bezig" && rest <= 0) void indienen(vragen, antw); }, [rest]);

  const zetCheck = async (k: number, idx: number) => {
    const n = uitslag.map((u, j) => { if (j !== k) return u; const c = (u.checkZelf ?? (u.vraag.checklist ?? []).map(() => false)).map((x, m) => (m === idx ? !x : x)); return { ...u, checkZelf: c, ...scoreVoorVraag(u.vraag, u.b, u.functieZelf, c) }; });
    setUitslag(n);
    if (examId != null) { const t = totaal(n); await db.examens.update(examId, { score: t.punten, procent: t.procent }); }
  };
  const zetFunctie = async (k: number, w: 0 | 0.5 | 1) => {
    const n = uitslag.map((u, j) => (j === k ? { ...u, functieZelf: w, ...scoreVoorVraag(u.vraag, u.b, w) } : u));
    setUitslag(n);
    if (examId != null) { const t = totaal(n); await db.examens.update(examId, { score: t.punten, procent: t.procent }); }
  };

  if (fase === "config") {
    const totaalVragen = cfg.aantalHisto + cfg.aantalMC + cfg.aantalBenoem + cfg.aantalOpen + (cfg.aantalSerie ?? 0) + (cfg.aantalBespreek ?? 0) + (cfg.aantalGov ?? 0);
    const num = (k: keyof Config, label: string, hint?: string) => (
      <label className="block text-sm">{label}<input type="number" min={0} className="input mt-1" value={cfg[k] as number} onChange={(e) => setCfg({ ...cfg, [k]: Math.max(0, Number(e.target.value) || 0) })} />{hint && <span className="text-xs text-slate-500">{hint}</span>}</label>
    );
    return (
      <div className="space-y-4">
        <PaginaTitel>Examensimulatie</PaginaTitel>
        {gecombineerd && <p className="card !p-3 text-sm">Gecombineerd examen <b>Anatomie I + Histologie</b>: eerst de anatomievragen, daarna {cfg.aantalHisto} meerkeuzevragen histologie.</p>}
        <p className="text-sm text-slate-600 dark:text-slate-400">Opgebouwd zoals de echte examens (uit de reconstructies): figuren met genummerde structuren die je benoemt, “bespreek”-vragen (bv. n. gluteus superior: origo, bezenuwing, symptomen), meerkeuze met giscorrectie (juist +1, fout −1/(n−1), blanco 0) inclusief “welke stelling klopt niet?”. Geen feedback tijdens het examen.</p>
        <div className="flex flex-wrap gap-2 text-sm"><button className="btn" onClick={() => setCfg({ ...cfg, ...GECOMBINEERD })}>Anatomie I + Histologie (echt examen)</button><button className="btn" onClick={() => setCfg({ ...cfg, ...GECOMBINEERD, aantalMC: 25, aantalHisto: 0, duurMin: 90 })}>Alleen anatomie</button><Link className="btn" to="/histo/examen">Alleen histologie</Link><button className="btn" onClick={() => setCfg({ ...cfg, aantalMC: 0, aantalBenoem: 0, aantalOpen: 0, aantalSerie: 6, aantalBespreek: 3, aantalGov: 2, aantalHisto: 0, duurMin: 60 })}>Alleen open anatomie</button></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{num("aantalMC", "Meerkeuze anatomie")}{num("aantalHisto", "Meerkeuze histologie (met foto's)")}{num("aantalSerie", "Figuren: benoem genummerd")}{num("aantalBespreek", "Bespreek (origo, symptomen…)")}{num("aantalGov", "Grote open vraag (bespreek de anatomie van…)")}{num("aantalOpen", "Open: benoem + functie")}{num("aantalBenoem", "Benoemen (1 structuur, typen)")}{num("duurMin", "Duur (min)")}</div>
        <div className="card space-y-2">
          <h2 className="font-semibold">Verdeling over hoofdstukken (gewicht)</h2>
          <p className="text-xs text-slate-500">Standaard naar de omvang van elk hoofdstuk in de samenvatting (als benadering van het gewicht van de lesuren). Pas aan indien nodig.</p>
          {hoofdstukken.map((h) => {
            const aan = cfg.hoofdstukken.includes(h.hoofdstuk);
            return <div key={h.hoofdstuk} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={aan} onChange={() => setCfg({ ...cfg, hoofdstukken: aan ? cfg.hoofdstukken.filter((x) => x !== h.hoofdstuk) : [...cfg.hoofdstukken, h.hoofdstuk] })} />
              <span className="w-44 truncate">{h.hoofdstuk} {h.titel}</span>
              <input type="number" min={0} className="input !w-20 !py-1" value={cfg.weging[h.hoofdstuk] ?? 1} onChange={(e) => setCfg({ ...cfg, weging: { ...cfg.weging, [h.hoofdstuk]: Number(e.target.value) || 0 } })} />
              <span className="text-slate-500">→ {aan ? verdeling[h.hoofdstuk] : 0} vragen</span></div>;
          })}
          <p className="text-xs text-slate-500">Per prof: {Object.entries(perProf).map(([p, n]) => `${p} ${n}`).join(" · ")}</p>
        </div>
        <button className="btn btn-primary" disabled={!totaalVragen || !cfg.hoofdstukken.length} onClick={start}>Start examen ({totaalVragen} vragen, {cfg.duurMin} min)</button>
      </div>
    );
  }

  if (fase === "bezig") {
    const v = vragen[i]; const st = antw[i];
    const set = (p: Partial<InvoerState>) => setAntw((a) => a.map((x, k) => (k === i ? { ...x, ...p } : x)));
    const mm = Math.floor(Math.max(0, rest) / 60), ss = Math.max(0, rest) % 60;
    const beantwoord = (k: number) => naarInvoer(vragen[k], antw[k]) !== null || vragen[k].vorm === "volgorde" && antw[k].volgorde.join() !== (vragen[k].items ?? []).join();
    return (
      <div className="space-y-4">
        <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span className="text-sm">Vraag {i + 1} / {vragen.length}</span>
          <span className={`font-mono text-lg ${rest < 300 ? "text-rose-600" : ""}`}>{mm}:{String(ss).padStart(2, "0")}</span>
          <button className="btn !py-1" onClick={() => { if (confirm("Examen nu indienen?")) void indienen(vragen, antw); }}>Indienen</button>
        </div>
        <div className="flex flex-wrap gap-1">{vragen.map((_q, k) => <button key={k} onClick={() => setI(k)} className={`h-8 w-8 rounded text-xs ${k === i ? "bg-teal-700 text-white" : beantwoord(k) ? "bg-teal-200 dark:bg-teal-900" : "bg-slate-200 dark:bg-slate-700"} ${vlag[k] ? "ring-2 ring-amber-500" : ""}`}>{k + 1}</button>)}</div>
        <h2 className="text-lg font-semibold">{v.prompt}</h2>{v.sub && <p className="text-sm text-slate-600 dark:text-slate-400">{v.sub}</p>}
        {v.vorm === "mc" && <p className="text-xs text-slate-500">{v.opties?.length} opties · fout = −1/{(v.opties?.length ?? 4) - 1} · blanco = 0</p>}
        {v.figuur && <div className="flex justify-center"><FiguurView figuur={v.figuur} /></div>}
        {v.histoBeelden && <Fotos key={i} beelden={v.histoBeelden} />}
        <VraagInvoer vraag={v} st={st} set={set} />
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Vorige</button>
          <button className="btn" disabled={i === vragen.length - 1} onClick={() => setI(i + 1)}>Volgende →</button>
          <button className="btn" onClick={() => setVlag((f) => f.map((x, k) => (k === i ? !x : x)))}><Icoon naam="Flag" size={15} />{vlag[i] ? "Vlag weg" : "Markeer"}</button>
          {(v.vorm === "mc" || v.vorm === "multi") && <button className="btn" onClick={() => set({ keuze: null, keuzes: [] })}>Blanco laten</button>}
        </div>
      </div>
    );
  }

  const t = totaal(uitslag);
  const perH: Record<string, { p: number; m: number }> = {};
  for (const u of uitslag) { const e = (perH[u.vraag.hoofdstuk] ??= { p: 0, m: 0 }); e.p += u.punten; e.m += u.max; }
  return (
    <div className="space-y-4">
      <PaginaTitel>Examenrapport</PaginaTitel>
      <div className="card text-center"><p className="text-4xl font-bold">{t.procent}%</p><p>{t.punten} / {t.max} punten · ≈ {t.opTwintig} / 20</p><p className="text-xs text-slate-500">Open vragen tellen voor de helft mee voor de naam; beoordeel hieronder je functie-uitleg en vink bij “bespreek”-vragen aan wat je had.</p></div>
      <div className="card text-sm">{Object.entries(perH).map(([h, e]) => <p key={h}>{h.startsWith("HS") ? `Histologie H${h.slice(2)}` : h}: {Math.round(e.p * 100) / 100} / {e.m}</p>)}</div>
      <div className="flex gap-2"><button className="btn btn-primary" onClick={() => setFase("config")}>Nieuw examen</button><Link className="btn" to="/rapport">Naar rapport</Link></div>
      <ol className="space-y-4">
        {uitslag.map((u, k) => (
          <li key={k} className={`card space-y-2 border-l-4 ${u.b.blanco ? "border-l-slate-400" : u.b.oordeel === "juist" ? "border-l-emerald-500" : u.b.oordeel === "bijna" ? "border-l-amber-500" : "border-l-rose-500"}`}>
            <p className="font-medium">{k + 1}. {u.vraag.prompt} <span className="text-sm font-normal text-slate-500">({Math.round(u.punten * 100) / 100} / {u.max})</span></p>
            {u.vraag.figuur && <FiguurView figuur={u.vraag.figuur} zonderMaskers className="max-w-xs" />}
            {u.vraag.histoBeelden && <div className="max-w-md"><Fotos beelden={u.vraag.histoBeelden} zonderMaskers /></div>}
            {u.vraag.vorm === "serie" && <SerieFeedback vraag={u.vraag} teksten={u.st.serie} />}
            {u.vraag.vorm === "bespreek" && (
              <div className="space-y-1 text-sm">
                <p className="text-slate-500">Jouw antwoord: {u.st.tekst || "(blanco)"}</p>
                <p className="font-medium">Vink aan wat je had:</p>
                {u.vraag.checklist!.map((c, m) => <label key={c.label} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={u.checkZelf?.[m] ?? false} onChange={() => void zetCheck(k, m)} /><span><span className="font-medium">{c.label}:</span> {c.tekst}</span></label>)}
              </div>
            )}
            <Feedback vraag={u.vraag.vorm === "bespreek" ? { ...u.vraag, checklist: [] } : u.vraag} b={u.vraag.vorm === "bespreek" ? null : u.b} ctx={ctx} gegeven={u.vraag.vorm === "bespreek" ? undefined : gegevenTekst(u.vraag, u.st) || undefined} ezel />
            {u.vraag.vorm === "open" && <div className="flex items-center gap-2 text-sm">Mijn functie-uitleg was: {([0, 0.5, 1] as const).map((w) => <button key={w} className={`btn !py-1 ${u.functieZelf === w ? "btn-primary" : ""}`} onClick={() => zetFunctie(k, w)}>{w === 0 ? "fout" : w === 0.5 ? "half" : "juist"}</button>)}</div>}
          </li>
        ))}
      </ol>
    </div>
  );
}
