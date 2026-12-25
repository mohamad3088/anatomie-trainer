import Icoon from "./Icoon";
import CelVisueel from "../vakken/celbiologie/ui/Visueel";
import { Fotos } from "../vakken/histologie/ui/Foto";
import PsyVisueel from "../vakken/psychologie/ui/Visueel";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import FiguurView from "./FiguurView";
import Visueel from "../vakken/biochemie/ui/Visueel";
import { controleerAntwoord } from "../lib/check";
import { beoordeel, voorstelRating, VRAAGTYPE_LABEL, type Beoordeling, type Ctx, type Invoer, type Vraag } from "../lib/questions";
import { beoordeelOpenAntwoord } from "../lib/claude";
import { RATING_LABEL } from "../lib/srs";
import VideoUitleg from "./VideoUitleg";
import NefroBeeld from "../vakken/nefro/ui/Beeld";
import AdemBeeld from "../vakken/adem/ui/Beeld";
import AdemGrafiek from "../vakken/adem/ui/Grafiek";
import AdemModel from "../vakken/adem/ui/Model";
import { videosVoorSectie } from "../vakken/videos";
import BsVisueel from "../vakken/biostatistiek/ui/Visueel";
import OncoVisueel from "../vakken/oncologie/ui/Visueel";
import PmzVisueel from "../vakken/mondzorg/ui/Visueel";
import Formule from "../vakken/celbiologie/ui/Formule";
import CelIndex from "../vakken/celbiologie/ui/Index";
// MFP bloedsomloop: modelantwoord/uitwerking in de weergave van Lezen (lui: de samenvatting blijft uit de hoofdbundel)
const BloedBlokken = lazy(() => import("../vakken/bloedsomloop/ui/Blokken"));

export type InvoerState = { tekst: string; tekst2: string; keuze: string | null; keuzes: string[]; volgorde: string[]; serie: string[]; check: boolean[]; matrix: (string | null)[]; klik: { x: number; y: number; ratio: number } | null; getoond: boolean };
export const leegInvoer = (v: Vraag): InvoerState => ({ tekst: "", tekst2: "", keuze: null, keuzes: [], volgorde: v.items ?? [], serie: (v.serieItems ?? []).map(() => ""), check: (v.checklist ?? []).map(() => false), matrix: (v.matrix ?? []).map(() => null), klik: null, getoond: false });

export function naarInvoer(v: Vraag, s: InvoerState): Invoer | null {
  switch (v.vorm) {
    case "mc": return s.keuze == null ? null : { soort: "keuze", id: s.keuze };
    case "serie": return s.serie.some((t) => t.trim()) ? { soort: "serie", teksten: s.serie } : null;
    case "bespreek": return s.tekst.trim() ? { soort: "tekst", tekst: s.tekst } : null;
    case "typ": case "open": return s.tekst.trim() ? { soort: "tekst", tekst: s.tekst } : null;
    case "multi": return s.keuzes.length ? { soort: "keuzes", ids: s.keuzes } : null;
    case "volgorde": return { soort: "volgorde", items: s.volgorde };
    case "klik": return s.klik ? { soort: "klik", x: s.klik.x, y: s.klik.y, ratio: s.klik.ratio } : null;
    case "kaart": return null;
    case "matrix": return s.matrix.some(Boolean) ? { soort: "matrix", keuzes: s.matrix } : null;
  }
}

/** Tekstuele weergave van wat de student koos/typte (voor logboek en examenrapport). */
export function gegevenTekst(v: Vraag, s: InvoerState): string {
  switch (v.vorm) {
    case "mc": return v.opties?.find((o) => o.id === s.keuze)?.tekst ?? "";
    case "typ": return s.tekst;
    case "open": return s.tekst + (s.tekst2 ? ` — ${s.tekst2}` : "");
    case "multi": return s.keuzes.map((i) => v.opties?.find((o) => o.id === i)?.tekst).join(", ");
    case "volgorde": return s.volgorde.join(" › ");
    case "serie": return s.serie.map((t, i) => `${i + 1}: ${t || "—"}`).join(" · ");
    case "bespreek": return s.tekst;
    case "klik": return s.klik ? "(geklikt)" : "";
    case "matrix": return s.matrix.map((k, i) => `${v.matrix![i].label}: ${k ?? "—"}`).join(" · ");
    default: return "";
  }
}

/** Logboekwaarde die verwarringen mogelijk maakt: "id:<structuurId>" van het gekozen/getypte alternatief. */
export function gegevenId(v: Vraag, s: InvoerState, ctx: Ctx): string | undefined {
  // Oncologie, open vragen: afgevinkte kernpunten en je eigen tekst blijven in het logboek
  if (v.vorm === "bespreek" && (v.kaartId.startsWith("on:") || v.kaartId.startsWith("bl:"))) return `open:${s.check.map((c) => (c ? 1 : 0)).join("")}|${s.tekst.slice(0, 1500)}`;
  if (v.vorm === "mc" && s.keuze && v.misvattingen?.[s.keuze]) return `mis:${v.misvattingen[s.keuze]}`;
  if (v.vorm === "mc" && s.keuze && ctx.byId.has(s.keuze)) return `id:${s.keuze}`;
  if (v.vorm === "typ" || v.vorm === "open") {
    const t = s.tekst.trim().toLowerCase();
    const m = ctx.structuren.find((x) => [x.naam, ...(x.synoniemen ?? [])].some((n) => n.toLowerCase() === t));
    if (m) return `id:${m.id}`;
  }
  return undefined;
}

// E_K, P_open … krijgen alleen bij celbiologie een echte index
const tekstVan = (v: Vraag, t: string) => (v.kaartId.startsWith("cb:") ? <CelIndex t={t} /> : t);

export function VraagInvoer({ vraag, st, set, vergrendeld, ratioCb }: { vraag: Vraag; st: InvoerState; set: (p: Partial<InvoerState>) => void; vergrendeld?: boolean; ratioCb?: () => void }) {
  const v = vraag;
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if ((v.vorm === "typ" || v.vorm === "open") && !vergrendeld) inputRef.current?.focus(); }, [v.kaartId, vergrendeld, v.vorm]);
  const toggle = (id: string) => set({ keuzes: st.keuzes.includes(id) ? st.keuzes.filter((x) => x !== id) : [...st.keuzes, id] });
  const [sleep, setSleep] = useState<number | null>(null);
  const verplaats = (i: number, j: number) => { if (j < 0 || j >= st.volgorde.length) return; const a = [...st.volgorde]; [a[i], a[j]] = [a[j], a[i]]; set({ volgorde: a }); };
  void ratioCb;
  return (
    <div className="space-y-3">
      {(v.vorm === "mc" || v.vorm === "multi") && (
        <div className="grid gap-2" role={v.vorm === "mc" ? "radiogroup" : "group"}>
          {v.opties!.map((o, i) => {
            const aan = v.vorm === "mc" ? st.keuze === o.id : st.keuzes.includes(o.id);
            return (
              <button key={o.id} disabled={vergrendeld} onClick={() => (v.vorm === "mc" ? set({ keuze: aan ? null : o.id }) : toggle(o.id))}
                className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${aan ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10 dark:ring-teal-400" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800"} ${vergrendeld ? "cursor-default" : "cursor-pointer"}`}>
                <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${aan ? "bg-teal-600 text-white dark:bg-teal-500" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{v.vorm === "mc" ? i + 1 : aan ? "✓" : ""}</span>
                <span className="min-w-0 flex-1 pt-0.5">{tekstVan(v, o.tekst)}</span>
              </button>
            );
          })}
        </div>
      )}
      {(v.vorm === "typ" || v.vorm === "open") && (
        <div className="space-y-2">
          <input ref={inputRef} className="input" value={st.tekst} disabled={vergrendeld} onChange={(e) => set({ tekst: e.target.value })} placeholder={v.vorm === "open" ? "Naam van de structuur…" : "Typ je antwoord…"} autoComplete="off" autoCapitalize="off" spellCheck={false} />
          {v.vorm === "open" && <textarea className="input min-h-20" value={st.tekst2} disabled={vergrendeld} onChange={(e) => set({ tekst2: e.target.value })} placeholder="Functie / betekenis (bv. welke zenuw komt hier uit, welke spier hecht hier aan)…" />}
        </div>
      )}
      {v.vorm === "serie" && (
        <ol className="grid gap-2 sm:grid-cols-2">
          {v.serieItems!.map((it, i) => (
            <li key={it.nr} className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">{it.nr}</span>
              <input className="input !py-1.5" autoFocus={i === 0} value={st.serie[i] ?? ""} disabled={vergrendeld} onChange={(e) => set({ serie: st.serie.map((x, k) => (k === i ? e.target.value : x)) })} placeholder="Naam…" autoComplete="off" autoCapitalize="off" spellCheck={false} />
            </li>
          ))}
        </ol>
      )}
      {v.vorm === "bespreek" && <textarea className="input min-h-32" value={st.tekst} disabled={vergrendeld} autoFocus onChange={(e) => set({ tekst: e.target.value })} placeholder="Schrijf je antwoord uit zoals op het examen (of zeg het hardop)…" />}
      {v.vorm === "volgorde" && (
        <ol className="space-y-2">
          {st.volgorde.map((it, i) => (
            <li key={it} draggable={!vergrendeld} onDragStart={() => setSleep(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (sleep != null) { const a = [...st.volgorde]; const [x] = a.splice(sleep, 1); a.splice(i, 0, x); set({ volgorde: a }); setSleep(null); } }}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="w-6 text-sm text-slate-500">{i + 1}.</span><span className="flex-1">{it}</span>
              {!vergrendeld && <><button className="btn !px-2 !py-1" onClick={() => verplaats(i, i - 1)} aria-label="Omhoog">↑</button><button className="btn !px-2 !py-1" onClick={() => verplaats(i, i + 1)} aria-label="Omlaag">↓</button></>}
            </li>
          ))}
        </ol>
      )}
      {v.vorm === "matrix" && <MatrixInvoer vraag={v} st={st} set={set} vergrendeld={vergrendeld} />}
      {v.vorm === "kaart" && !vergrendeld && <textarea className="input min-h-20" value={st.tekst} onChange={(e) => set({ tekst: e.target.value })} placeholder="Typ eventueel eerst je eigen antwoord (optioneel)…" />}
    </div>
  );
}

function MatrixInvoer({ vraag, st, set, vergrendeld }: { vraag: Vraag; st: InvoerState; set: (p: Partial<InvoerState>) => void; vergrendeld?: boolean }) {
  const eerstFout = vergrendeld ? vraag.matrix!.findIndex((r, i) => st.matrix[i] !== r.juist) : -1;
  const kies = (i: number, k: string) => set({ matrix: st.matrix.map((x, j) => (j === i ? (x === k ? null : k) : x)) });
  return (
    <ol className="space-y-2">
      {vraag.matrix!.map((r, i) => {
        const goed = st.matrix[i] === r.juist;
        return (
          <li key={r.label} className={`rounded-xl border px-3 py-2 ${!vergrendeld ? "border-slate-300 dark:border-slate-600" : goed ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20" : "border-rose-500 bg-rose-50 dark:bg-rose-900/20"}`}>
            <div className="mb-1 text-sm font-medium">{r.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {r.opties.map((o) => (
                <button key={o} disabled={vergrendeld} aria-pressed={st.matrix[i] === o} onClick={() => kies(i, o)}
                  className={`rounded-md border px-2 py-1 text-left text-sm ${st.matrix[i] === o ? "border-teal-600 bg-teal-100 dark:bg-teal-900/60" : "border-slate-300 dark:border-slate-600"} ${vergrendeld && o === r.juist ? "!border-emerald-600 font-semibold" : ""}`}>{o}</button>
              ))}
            </div>
            {vergrendeld && r.uitleg && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{i === eerstFout && <b>Hier breekt je redenering. </b>}{r.uitleg}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export function SerieFeedback({ vraag, teksten }: { vraag: Vraag; teksten: string[] }) {
  return (
    <ul className="space-y-1 text-sm">
      {vraag.serieItems?.map((it, i) => {
        const t = teksten[i]?.trim() ?? "";
        const r = t ? controleerAntwoord(t, it.geaccepteerd) : null;
        const kleur = !r ? "text-slate-500" : r.oordeel === "juist" ? "text-emerald-600" : r.oordeel === "bijna" ? "text-amber-600" : "text-rose-600";
        return <li key={it.nr}><span className={`font-semibold ${kleur}`}>{it.nr}. {r ? (r.oordeel === "juist" ? "✓" : r.oordeel === "bijna" ? "≈" : "✗") : "—"}</span> <b>{it.antwoord}</b>{t && r?.oordeel !== "juist" ? <span className="text-slate-500"> (jij: {t})</span> : null}{it.functie ? <span className="text-slate-500"> — {it.functie}</span> : null}</li>;
      })}
    </ul>
  );
}

export function Feedback({ vraag, b, ezel, ctx, gegeven, gekozen }: { vraag: Vraag; b: Beoordeling | null; ezel?: boolean; ctx: Ctx; gegeven?: string; gekozen?: string | null }) {
  const bronLink = vraag.structuurId ? `/structuur/${vraag.structuurId}` : undefined;
  return (
    <div className={`space-y-2 rounded-2xl border p-4 text-sm ${!b || b.blanco ? "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40" : b.oordeel === "juist" ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5" : b.oordeel === "bijna" ? "border-amber-200 bg-amber-50/60 dark:border-amber-500/30 dark:bg-amber-500/5" : "border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5"}`}>
      {b && !b.blanco && <p className={`font-semibold ${b.oordeel === "juist" ? "text-emerald-600" : b.oordeel === "bijna" ? "text-amber-600" : "text-rose-600"}`}>{b.oordeel === "juist" ? "Juist!" : b.oordeel === "bijna" ? "Bijna juist" : "Fout"} {b.toelichting && <span className="font-normal">— {b.toelichting}</span>}</p>}
      {b?.blanco && <p className="font-semibold text-slate-500">Blanco</p>}
      {vraag.vorm === "serie" || vraag.vorm === "matrix" ? null : gegeven ? <p className="text-slate-500">Jouw antwoord: {tekstVan(vraag, gegeven)}</p> : null}
      {vraag.vorm === "bespreek" ? <ul className="list-disc space-y-1 pl-5">{vraag.checklist?.map((c) => <li key={c.label}><span className="font-medium">{c.label}:</span> {c.tekst}</li>)}</ul> : vraag.vorm === "serie" || vraag.vorm === "matrix" ? null : <p className="whitespace-pre-line"><span className="font-medium">Juiste antwoord:</span> {tekstVan(vraag, vraag.antwoordTekst)}</p>}
      {!vraag.toonAlleHints && gekozen && vraag.hints?.[gekozen] && <p className="rounded bg-rose-50 p-2 text-rose-900 dark:bg-rose-900/30 dark:text-rose-100">{tekstVan(vraag, vraag.hints[gekozen])}</p>}
      {vraag.uitleg && <p className="whitespace-pre-line"><span className="font-medium">Uitleg:</span> {tekstVan(vraag, vraag.uitleg)}</p>}
      {vraag.toonAlleHints && vraag.hints && Object.keys(vraag.hints).length > 0 && (
        <details open={!!gekozen && !!vraag.hints[gekozen]}>
          <summary className="cursor-pointer font-medium">Waarom de andere opties fout zijn</summary>
          <ul className="mt-1 space-y-1">
            {vraag.opties?.map((o, i) => vraag.hints![o.id] && <li key={o.id} className={o.id === gekozen ? "rounded bg-rose-50 p-2 text-rose-900 dark:bg-rose-900/30 dark:text-rose-100" : "px-2"}><b>{i + 1}. {tekstVan(vraag, o.tekst)}</b> — {tekstVan(vraag, vraag.hints![o.id])}</li>)}
          </ul>
        </details>
      )}
      {vraag.bsFormule && <div className="overflow-x-auto"><Formule tex={vraag.bsFormule} blok /></div>}
      {vraag.teControleren && <p className="rounded bg-amber-50 p-2 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> Te controleren: {vraag.teControleren}</p>}
      {vraag.lees && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`${vraag.lees.basis ?? "/bio"}/lezen/${vraag.lees.sectie}${vraag.lees.zin ? `?zin=${encodeURIComponent(vraag.lees.zin)}` : ""}`}>Lees dit na<Icoon naam="ArrowRight" size={14} className="ml-1 inline-block align-[-0.15em]" /></Link></p>}
      {vraag.lees && b && !b.blanco && b.oordeel !== "juist" && <VideoUitleg videos={videosVoorSectie(vraag.lees.sectie)} compact />}
      {vraag.functieTekst && <p><span className="font-medium">Functie/betekenis:</span> {vraag.functieTekst}</p>}
      <p className="text-slate-600 dark:text-slate-400">Bron: {vraag.bron}{bronLink && <> · <Link className="underline" to={bronLink}>structuur bekijken</Link></>}</p>
      {vraag.letOp?.map((t, i) => <p key={i} className="rounded bg-amber-50 p-2 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> Let op: {t}</p>)}
      {ezel && vraag.ezelsbruggetje && <p className="rounded bg-sky-50 p-2 text-sky-900 dark:bg-sky-900/30 dark:text-sky-100"><Icoon naam="Lightbulb" size={16} className="inline-block align-[-0.15em]" /> Ezelsbruggetje: {vraag.ezelsbruggetje}</p>}
      {vraag.verwarIds && vraag.verwarIds.length > 0 && <p className="text-xs text-slate-500">Vaak verward met: {vraag.verwarIds.map((i) => ctx.byId.get(i)?.naam).filter(Boolean).join(", ")}</p>}
    </div>
  );
}

export type Resultaat = { b: Beoordeling; rating: 1 | 2 | 3 | 4; ms: number; gegeven?: string; gegevenId?: string };

/** Eén vraag afhandelen: invullen → controleren → feedback → FSRS-knoppen (of Volgende). */
export default function VraagRunner({ vraag, ctx, onKlaar, fsrsKnoppen = true, ezel, claude, label }: { vraag: Vraag; ctx: Ctx; onKlaar: (r: Resultaat) => void; fsrsKnoppen?: boolean; ezel?: boolean; claude?: boolean; label?: string }) {
  const [st, setSt] = useState<InvoerState>(() => leegInvoer(vraag));
  const [b, setB] = useState<Beoordeling | null>(null);
  const [gecheckt, setGecheckt] = useState(false);
  const [claudeTekst, setClaudeTekst] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const start = useRef(Date.now());
  const set = (p: Partial<InvoerState>) => setSt((s) => ({ ...s, ...p }));
  useEffect(() => { setSt(leegInvoer(vraag)); setB(null); setGecheckt(false); setClaudeTekst(null); start.current = Date.now(); }, [vraag.kaartId, vraag]);

  const v = vraag;
  const zelfBeoordeling = v.vorm === "kaart" || v.vorm === "open";
  const bespreek = v.vorm === "bespreek";
  const bNu = bespreek && gecheckt ? beoordeel(v, { soort: "checklist", gehaald: st.check }) : b;

  const controleer = async () => {
    if (v.vorm === "kaart" || bespreek) { setGecheckt(true); setB({ punten: 0, oordeel: "fout" }); return; }
    const inv = naarInvoer(v, st);
    const beo = beoordeel(v, inv);
    if (v.vorm === "open") {
      setB(beo); setGecheckt(true);
      if (claude && (st.tekst2.trim())) {
        setBezig(true);
        try { const o = await beoordeelOpenAntwoord(v.prompt, `${v.antwoordTekst}. ${v.functieTekst ?? ""}`, `${st.tekst}. ${st.tekst2}`); setClaudeTekst(`Claude (${o.punten} p): ${o.feedback}`); } catch (e: any) { setClaudeTekst("Claude niet bereikbaar: " + e.message); } finally { setBezig(false); }
      }
      return;
    }
    setB(beo); setGecheckt(true);
  };

  const klaar = (rating: 1 | 2 | 3 | 4, beo: Beoordeling) => onKlaar({ b: beo, rating, ms: Date.now() - start.current, gegeven: gegevenTekst(v, st), gegevenId: gegevenId(v, st, ctx) });

  const rateZelf = (rating: 1 | 2 | 3 | 4) => {
    // kaart/open: de zelfbeoordeling bepaalt de punten
    const punten = rating === 1 ? 0 : rating === 2 ? 0.5 : 1;
    let beo: Beoordeling = { punten, oordeel: punten === 1 ? "juist" : punten === 0.5 ? "bijna" : "fout" };
    if (v.vorm === "open" && b) { const naam = b.punten; beo = { punten: naam * 0.5 + punten * 0.5, oordeel: naam * 0.5 + punten * 0.5 >= 0.99 ? "juist" : naam * 0.5 + punten * 0.5 > 0 ? "bijna" : "fout" }; }
    klaar(rating, beo);
  };

  const suggestie = bNu ? voorstelRating(bNu) : 3;
  const kanControleren = v.vorm === "kaart" || v.vorm === "volgorde" || naarInvoer(v, st) !== null || true;

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typen = tag === "INPUT" || tag === "TEXTAREA";
      if (!gecheckt) {
        if (e.key === "Enter" && !(tag === "TEXTAREA") && !(v.vorm === "serie" && !e.ctrlKey)) { e.preventDefault(); void controleer(); return; }
        if (!typen && (v.vorm === "mc") && /^[1-9]$/.test(e.key)) { const o = v.opties?.[Number(e.key) - 1]; if (o) set({ keuze: o.id }); }
        if (!typen && e.key === " " && v.vorm === "kaart") { e.preventDefault(); void controleer(); }
        return;
      }
      if (typen && tag === "TEXTAREA") return;
      if (/^[1-4]$/.test(e.key) && fsrsKnoppen) { e.preventDefault(); if (zelfBeoordeling) rateZelf(Number(e.key) as 1 | 2 | 3 | 4); else klaar(Number(e.key) as 1 | 2 | 3 | 4, bNu!); }
      else if ((e.key === "Enter" || e.key === " ") && !typen) { e.preventDefault(); if (zelfBeoordeling) rateZelf(suggestie === 1 ? 1 : 3); else klaar(suggestie, bNu!); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  // MFP bloedsomloop: modelantwoord (open vraag: vóór het afvinken) of uitwerking van een oude vraag (na de feedback)
  const bloedModel = v.bloedBlokken && (
    <div className="space-y-2 rounded-2xl border border-slate-200 p-4 text-sm dark:border-slate-700">
      <p className="font-semibold">{v.bloedBlokken.titel}</p>
      <Suspense fallback={<p className="text-slate-500">Laden…</p>}><BloedBlokken sectie={v.kaartId} blokken={v.bloedBlokken.blokken} /></Suspense>
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="chip">{v.typeLabel ?? VRAAGTYPE_LABEL[v.type]}</span><span className="chip">{v.hoofdstukLabel ?? v.hoofdstuk}</span>{v.teControleren && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">te controleren</span>}{label && <span className="chip">{label}</span>}
      </div>
      <div>
        <h2 className="whitespace-pre-line break-words text-lg font-bold leading-snug sm:text-xl">{tekstVan(v, v.prompt)}</h2>
        {v.sub && <p className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{tekstVan(v, v.sub)}</p>}
      </div>
      {v.figuur && (
        <div className="flex justify-center">
          <FiguurView figuur={v.figuur} onKlik={v.vorm === "klik" && !gecheckt ? (p) => set({ klik: p }) : undefined} klik={v.vorm === "klik" ? st.klik : null} toonDoel={gecheckt && v.vorm === "klik"} zonderMaskers={gecheckt} />
        </div>
      )}
      {v.visual && <Visueel visual={v.visual} />}
      {v.celVisual && <CelVisueel visual={v.celVisual} />}
      {v.histoBeelden && <Fotos beelden={v.histoBeelden} zonderMaskers={gecheckt} />}
      {v.psyVisual && <PsyVisueel visual={v.psyVisual} />}
      {v.nefroBeeld && <NefroBeeld key={v.kaartId} beeld={v.nefroBeeld} zonderMaskers={gecheckt} />}
      {v.ademBeeld && <AdemBeeld key={v.kaartId} beeld={v.ademBeeld} zonderMaskers={gecheckt} />}
      {v.ademVisual && <AdemGrafiek g={v.ademVisual} />}
      {v.bsVisual && <BsVisueel visual={v.bsVisual} />}
      {v.oncoVisual && <OncoVisueel visual={v.oncoVisual} />}
      {v.pmzVisual && <PmzVisueel visual={v.pmzVisual} />}
      <VraagInvoer vraag={v} st={st} set={set} vergrendeld={gecheckt} />
      {gecheckt && v.vorm === "serie" && <SerieFeedback vraag={v} teksten={st.serie} />}
      {gecheckt && v.ademModel && <AdemModel key={v.kaartId} model={v.ademModel} />}
      {gecheckt && bespreek && bloedModel}
      {gecheckt && bespreek && (
        <div className="space-y-1 rounded-2xl border border-teal-200 bg-teal-50/50 p-4 text-sm dark:border-teal-500/30 dark:bg-teal-500/5">
          <p className="font-medium">Vink aan wat je had (eerlijk zijn!):</p>
          {v.checklist!.map((c, i) => (
            <label key={c.label || i} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={st.check[i]} onChange={() => set({ check: st.check.map((x, k) => (k === i ? !x : x)) })} /><span>{c.label && <span className="font-medium">{c.label}: </span>}{c.tekst}</span></label>
          ))}
          <p className="text-slate-500">{bNu?.toelichting}</p>
        </div>
      )}
      {gecheckt && <Feedback vraag={bespreek ? { ...v, checklist: [] } : v} b={zelfBeoordeling || bespreek ? null : b} ezel={ezel} ctx={ctx} gegeven={zelfBeoordeling && v.vorm !== "open" ? undefined : gegevenTekst(v, st) || undefined} gekozen={st.keuze} />}
      {gecheckt && !bespreek && bloedModel}
      {gecheckt && v.vorm === "open" && b && <p className="text-sm">Naam: <b>{b.oordeel === "juist" ? "juist" : b.oordeel === "bijna" ? "bijna juist (uitgang)" : "fout"}</b>. Beoordeel nu je functie-uitleg tegen het modelantwoord.</p>}
      {claudeTekst && <p className="rounded bg-violet-50 p-2 text-sm dark:bg-violet-900/30">{claudeTekst}</p>}
      {bezig && <p className="text-sm text-slate-500">Claude beoordeelt je antwoord…</p>}
      {!gecheckt ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button className="btn btn-primary !px-6" onClick={() => void controleer()} disabled={!kanControleren}>{v.ademModel ? "Toon model" : v.vorm === "kaart" || bespreek ? "Toon antwoord" : "Controleer"}</button>
          {v.vorm !== "kaart" && v.vorm !== "volgorde" && !bespreek && <button className="btn" onClick={() => { setB({ punten: 0, oordeel: "fout", blanco: true }); setGecheckt(true); }}>Weet ik niet</button>}
          <span className="hidden self-center text-xs text-slate-500 sm:inline">Enter om te controleren</span>
        </div>
      ) : fsrsKnoppen ? (
        <div className="space-y-1">
          <div className="grid grid-cols-4 gap-2">
            {([1, 2, 3, 4] as const).map((r) => (
              <button key={r} onClick={() => (zelfBeoordeling ? rateZelf(r) : klaar(r, bNu!))} className={`btn flex-col !py-3 ${r === 1 ? "!bg-rose-100 dark:!bg-rose-900/40" : r === 2 ? "!bg-amber-100 dark:!bg-amber-900/40" : r === 3 ? "!bg-emerald-100 dark:!bg-emerald-900/40" : "!bg-sky-100 dark:!bg-sky-900/40"} ${!zelfBeoordeling && r === suggestie ? "ring-2 ring-teal-600" : ""}`}>
                <span>{RATING_LABEL[r]}</span><span className="text-xs opacity-60">{r}</span>
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-slate-500">Sneltoetsen 1–4 · Enter/spatie = voorgestelde keuze</p>
        </div>
      ) : (
        <div className="border-t border-slate-200 pt-4 dark:border-slate-800"><button className="btn btn-primary !px-6" onClick={() => klaar(suggestie, bNu!)}>Volgende<Icoon naam="ArrowRight" size={16} /></button></div>
      )}
    </div>
  );
}
