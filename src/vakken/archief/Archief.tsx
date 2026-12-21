// Het oude-vragenarchief van een vak (zelfde opzet als /adem/oud): alle oude examenvragen uit de studentenreconstructies,
// samengevoegd over de jaren ("klassieker N×"), met antwoord, uitleg, alle versies en een oefenmodus.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PaginaTitel, SessieKlaar } from "../../components/Pagina";
import { StopKnop } from "../../components/Oefen";
import type { Samenvatting } from "../../components/SessieRunner";
import { TYPE_NAAM, klassieker, useArchief, useResultaat } from "./laad";
import Oefenreeks from "./Oefenreeks";
import type { OudeVraag, Resultaat } from "./types";

const SORTEER = {
  keer: ["Klassiekers eerst", (a: OudeVraag, b: OudeVraag) => b.keer - a.keer || b.conceptKeer - a.conceptKeer || b.laatst.localeCompare(a.laatst)],
  onderwerp: ["Vaakst gevraagd onderwerp", (a: OudeVraag, b: OudeVraag) => b.conceptKeer - a.conceptKeer || b.keer - a.keer || a.concept.localeCompare(b.concept)],
  recent: ["Recentste eerst", (a: OudeVraag, b: OudeVraag) => b.laatst.localeCompare(a.laatst) || b.keer - a.keer],
  partim: ["Per onderdeel", (a: OudeVraag, b: OudeVraag) => a.partim.localeCompare(b.partim) || a.concept.localeCompare(b.concept) || b.keer - a.keer],
} satisfies Record<string, [string, (a: OudeVraag, b: OudeVraag) => number]>;

type Toon = "" | "klassiek" | "nieuw" | "fout" | "zeker";
const TOON: Record<Toon, string> = { "": "Alle vragen", klassiek: "Alleen klassiekers (2× of meer)", nieuw: "Nog niet geoefend", fout: "Laatst fout", zeker: "Antwoord zeker" };

const plat = (s: string) => s.replace(/\s+/g, " ").trim();
const zoekbaar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function past(q: OudeVraag, toon: Toon, res: Resultaat) {
  if (toon === "klassiek") return q.keer > 1;
  if (toon === "nieuw") return !res[q.id];
  if (toon === "fout") return res[q.id]?.s === "fout";
  if (toon === "zeker") return !q.onzeker;
  return true;
}

const PER_BLAD = 40;

export default function ArchiefPagina({ vak, lezen }: { vak: string; /** link naar de samenvatting van het vak, als die er is */ lezen?: string }) {
  const archief = useArchief(vak);
  const [res, zet, resKlaar] = useResultaat(vak);
  const [sorteer, setSorteer] = useState<keyof typeof SORTEER>("keer");
  const [partim, setPartim] = useState("");
  const [type, setType] = useState("");
  const [toon, setToon] = useState<Toon>("");
  const [zoek, setZoek] = useState("");
  const [aantal, setAantal] = useState(PER_BLAD);
  const [rij, setRij] = useState<OudeVraag[] | null>(null);
  const [klaar, setKlaar] = useState<Samenvatting | null>(null);

  const vragen = archief?.vragen ?? [];
  const partims = useMemo(() => [...new Set(vragen.map((q) => q.partim).filter(Boolean))].sort(), [vragen]);
  const types = useMemo(() => [...new Set(vragen.map((q) => q.type))], [vragen]);
  const lijst = useMemo(() => {
    const z = zoekbaar(zoek.trim());
    return vragen
      .filter((q) => (!partim || q.partim === partim) && (!type || q.type === type) && past(q, toon, res))
      .filter((q) => !z || zoekbaar(`${q.concept} ${q.partim} ${q.versies.map((v) => v.vraag).join(" ")}`).includes(z))
      .sort(SORTEER[sorteer][1]);
  }, [vragen, partim, type, toon, zoek, sorteer, res]);

  if (archief === undefined || !resKlaar) return <p className="text-slate-500">Laden…</p>;
  if (archief === null) return <div className="space-y-3"><PaginaTitel>Oude examenvragen</PaginaTitel><p className="text-slate-600">Voor dit vak zijn er nog geen oude vragen.</p></div>;

  const start = (qs: OudeVraag[]) => { setKlaar(null); setRij(qs); window.scrollTo(0, 0); };
  if (rij) {
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <Oefenreeks vragen={rij} onAntwoord={zet} onKlaar={(s) => { setKlaar(s); setRij(null); window.scrollTo(0, 0); }} />
      </div>
    );
  }

  const geoefend = vragen.filter((q) => res[q.id]).length;
  const goed = vragen.filter((q) => res[q.id]?.s === "goed").length;
  const klassiekers = vragen.filter((q) => q.keer > 1).length;
  const onzeker = vragen.filter((q) => q.onzeker).length;
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examenvragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {vragen.length} vragen ({vragen.reduce((n, q) => n + q.versies.length, 0)} versies) uit studentenreconstructies, woordelijk overgenomen ({archief.bron}).
        Dezelfde vraag op meerdere examens staat één keer, met <b>klassieker N×</b> en al haar versies; <b>onderwerp N×</b> zegt hoe vaak het onderwerp gevraagd werd.
        Antwoord en uitleg zijn uitgewerkt; staat het antwoord niet in de reconstructie, of is het twijfelachtig, dan staat er <b>antwoord onzeker</b> ({onzeker}).
        {lezen && <> Lees de leerstof na in <Link className="underline" to={lezen}>Lezen</Link>.</>}
      </p>
      {klaar && <div className="card text-center"><SessieKlaar res={klaar} titel="Reeks klaar" /></div>}
      <p className="flex flex-wrap gap-1.5 text-sm">
        {([["vragen", vragen.length], ["klassiekers", klassiekers], ["geoefend", geoefend], ["laatst juist", goed]] as const).map(([n, x]) => (
          <span key={n} className="rounded-full border border-slate-200 px-3 py-1 dark:border-slate-700"><b className="tabular-nums">{x}</b> {n}</span>
        ))}
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">Volgorde<select className="input mt-1" value={sorteer} onChange={(e) => setSorteer(e.target.value as keyof typeof SORTEER)}>{Object.entries(SORTEER).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label className="min-w-0 text-sm">Onderdeel<select className="input mt-1" value={partim} onChange={(e) => { setPartim(e.target.value); setAantal(PER_BLAD); }}><option value="">Alle</option>{partims.map((p) => <option key={p} value={p}>{p}</option>)}</select></label>
        <label className="text-sm">Soort vraag<select className="input mt-1" value={type} onChange={(e) => { setType(e.target.value); setAantal(PER_BLAD); }}><option value="">Alle</option>{types.map((t) => <option key={t} value={t}>{TYPE_NAAM[t] ?? t}</option>)}</select></label>
        <label className="text-sm">Toon<select className="input mt-1" value={toon} onChange={(e) => { setToon(e.target.value as Toon); setAantal(PER_BLAD); }}>{Object.entries(TOON).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      </div>
      <input className="input" type="search" placeholder="Zoek in de vragen…" value={zoek} onChange={(e) => { setZoek(e.target.value); setAantal(PER_BLAD); }} />
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary !px-6 !py-3" disabled={!lijst.length} onClick={() => start(lijst)}>Oefen deze {lijst.length} in deze volgorde</button>
        {lijst.length > 20 && <button className="btn !py-3" onClick={() => start([...lijst].sort(() => Math.random() - 0.5).slice(0, 20))}>20 willekeurige</button>}
      </div>
      <ol className="space-y-2">
        {lijst.slice(0, aantal).map((q) => <VraagKaart key={q.id} q={q} res={res} onOefen={() => start([q])} />)}
      </ol>
      {lijst.length > aantal && <button className="btn w-full" onClick={() => setAantal((n) => n + PER_BLAD)}>Toon meer ({lijst.length - aantal} over)</button>}
    </div>
  );
}

export function Chips({ q, res }: { q: OudeVraag; res?: Resultaat }) {
  const r = res?.[q.id];
  return (
    <span className="inline-flex flex-wrap items-center gap-1 align-middle text-xs">
      <span className={`chip ${q.keer > 1 ? "!bg-teal-600 !text-white" : ""}`}>{klassieker(q.keer)}</span>
      {q.conceptKeer > q.keer && <span className="chip">onderwerp {q.conceptKeer}×</span>}
      {q.niveau && <span className="chip" title="Niveau uit de oud examen analyse">niveau {q.niveau}</span>}
      {q.partim && <span className="chip">{q.partim}</span>}
      <span className="chip">{TYPE_NAAM[q.type] ?? q.type}</span>
      <span className="chip">{q.laatst}</span>
      {q.onzeker && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">antwoord onzeker</span>}
      {r && <span className={`chip ${r.s === "goed" ? "!bg-emerald-100 !text-emerald-900 dark:!bg-emerald-900/40 dark:!text-emerald-100" : "!bg-rose-100 !text-rose-900 dark:!bg-rose-900/40 dark:!text-rose-100"}`}>{r.s === "goed" ? "laatst juist" : "laatst fout"}</span>}
    </span>
  );
}

export function Uitleg({ q }: { q: OudeVraag }) {
  return (
    <div className="space-y-2">
      <p className="whitespace-pre-line"><b>{q.type === "mc" || q.type === "juist-fout" ? "Juist antwoord" : "Modelantwoord"}:</b> {q.juist || "nog niet uitgewerkt"}</p>
      {q.onzeker && <p className="text-xs text-amber-700 dark:text-amber-300">Antwoord onzeker: niet (zeker) in de reconstructie, zelf uitgewerkt.</p>}
      {q.waarom && <p className="whitespace-pre-line"><b>Waarom:</b> {q.waarom}</p>}
      {q.fout.length > 0 && (
        <div>
          <b>{q.type === "mc" ? "Waarom fout" : "Let op"}:</b>
          <ul className="list-disc space-y-1 pl-5">{q.fout.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

function VraagKaart({ q, res, onOefen }: { q: OudeVraag; res: Resultaat; onOefen: () => void }) {
  const v = q.versies[0];
  return (
    <li>
      <details className="card !p-3">
        <summary className="cursor-pointer">
          <Chips q={q} res={res} />
          <span className="mt-1 block text-sm font-medium">{plat(v?.vraag ?? "") || q.concept}</span>
        </summary>
        <div className="mt-2 space-y-3 text-sm">
          {v && v.opties.length > 0 && <ol className="list-[upper-alpha] pl-6">{v.opties.map((o, j) => <li key={j}>{o}</li>)}</ol>}
          {q.concept && <p className="text-xs text-slate-500">Onderwerp: {q.concept}</p>}
          <button className="btn !py-1" onClick={onOefen}>Oefen deze vraag</button>
          <details>
            <summary className="cursor-pointer font-semibold">Antwoord en uitleg</summary>
            <div className="mt-2"><Uitleg q={q} /></div>
          </details>
          <details>
            <summary className="cursor-pointer font-semibold">Alle versies ({q.versies.length})</summary>
            <ul className="mt-2 space-y-2">
              {q.versies.map((w, i) => (
                <li key={i} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                  <p className="text-xs text-slate-500">{w.bron}{w.onvolledig ? " · onvolledig gereconstrueerd" : ""}</p>
                  <p className="whitespace-pre-line">{w.vraag}</p>
                  {w.opties.length > 0 && <ol className="list-[upper-alpha] pl-6">{w.opties.map((o, j) => <li key={j}>{o}</li>)}</ol>}
                  {(w.antwoord || w.nota) && (
                    <details><summary className="cursor-pointer text-xs">Antwoord in deze reconstructie</summary>
                      {w.antwoord && <p className="whitespace-pre-line">{w.antwoord}</p>}
                      {w.nota && <p className="text-slate-500">{w.nota}</p>}
                    </details>
                  )}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </details>
    </li>
  );
}
