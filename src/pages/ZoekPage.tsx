import { PaginaTitel } from "../components/Pagina";
import Icoon from "../components/Icoon";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BRONNEN, laadBronnen, zoek, normaliseer } from "../lib/zoek";
import { videosVoorSectie } from "../vakken/videos";
import { VAKKEN, gevolgdeVakken, opleidingVan, type Opleiding } from "../vakken/register";
import { useApp } from "../state";

/** De zoekbronnen van één opleiding, alleen de vakken die je volgt (vakken die niet in het register staan tellen als geneeskunde). */
const bronnenVan = (o: Opleiding, gevolgd: Set<string>) => BRONNEN.filter((b) => { const v = VAKKEN.find((x) => x.id === b.vak); return (v ? opleidingVan(v) : "geneeskunde") === o && (!v || gevolgd.has(v.id)); });

/** Markeer de zoekwoorden in een fragment (accent-onafhankelijk). */
function Gemarkeerd({ tekst, woorden }: { tekst: string; woorden: string[] }) {
  const norm = normaliseer(tekst);
  if (norm.length !== tekst.length) return <>{tekst}</>;
  const stukken: { t: string; m: boolean }[] = [];
  let i = 0;
  while (i < tekst.length) {
    let beste = -1;
    let lengte = 0;
    for (const w of woorden) {
      const p = norm.indexOf(w, i);
      if (p !== -1 && (beste === -1 || p < beste)) { beste = p; lengte = w.length; }
    }
    if (beste === -1) { stukken.push({ t: tekst.slice(i), m: false }); break; }
    if (beste > i) stukken.push({ t: tekst.slice(i, beste), m: false });
    stukken.push({ t: tekst.slice(beste, beste + lengte), m: true });
    i = beste + lengte;
  }
  return <>{stukken.map((s, k) => s.m ? <mark key={k} className="rounded bg-amber-200 px-0.5 dark:bg-amber-700/60 dark:text-white">{s.t}</mark> : <span key={k}>{s.t}</span>)}</>;
}

export default function ZoekPage() {
  const [q, setQ] = useState("");
  const [vak, setVak] = useState("");
  const { inst } = useApp();
  // alleen de samenvattingen van je eigen opleiding (geneeskunde of tandheelkunde)
  // en alleen de vakken die je volgt: hun samenvattingen worden pas nu gedownload
  const opleiding = inst.opleiding ?? "geneeskunde";
  const gevolgd = useMemo(() => new Set(gevolgdeVakken(VAKKEN, opleiding, inst).map((v) => v.id as string)), [opleiding, inst]);
  const bronnen = useMemo(() => bronnenVan(opleiding, gevolgd), [opleiding, gevolgd]);
  const sleutel = bronnen.map((b) => b.vak).join(",");
  const [geladen, setGeladen] = useState("");
  useEffect(() => { let weg = false; void laadBronnen(sleutel.split(",").filter(Boolean)).then(() => { if (!weg) setGeladen(sleutel); }); return () => { weg = true; }; }, [sleutel]);
  const klaar = geladen === sleutel;
  const woorden = useMemo(() => normaliseer(q).split(/\s+/).filter((w) => w.length > 1), [q]);
  const resultaten = useMemo(() => {
    const mag = new Set(bronnen.map((b) => b.vak));
    return zoek(q, vak || undefined, 400).filter((r) => mag.has(r.vak)).slice(0, 40);
  }, [q, vak, bronnen, klaar]);
  return (
    <div className="space-y-4">
      <PaginaTitel>Zoeken in de samenvattingen</PaginaTitel>
      <div className="flex flex-wrap gap-2">
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek een begrip, bv. glycolyse of lieskanaal" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        <select value={vak} onChange={(e) => setVak(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-2 py-2 dark:border-slate-600 dark:bg-slate-800" aria-label="Vak">
          <option value="">Alle vakken</option>
          {bronnen.map((b) => <option key={b.vak} value={b.vak}>{b.naam}</option>)}
        </select>
      </div>
      {!klaar ? (
        <p className="text-sm text-slate-500">Samenvattingen laden…</p>
      ) : woorden.length === 0 ? (
        <p className="text-sm text-slate-500">Typ minstens twee letters. Alle woorden moeten in de sectie voorkomen; accenten en hoofdletters maken niet uit. Je zoekt in de vakken die je volgt (aan te passen met "Vakken kiezen" op het beginscherm).</p>
      ) : resultaten.length === 0 ? (
        <p className="text-sm text-slate-500">Niets gevonden voor “{q}”.</p>
      ) : (
        <ul className="space-y-2">
          {resultaten.map((r) => {
            const n = videosVoorSectie(r.sectie).length;
            return (
              <li key={r.sectie} className="card space-y-1 text-sm">
                <p>
                  <Link className="font-semibold text-teal-700 underline dark:text-teal-400" to={`${r.basis}/lezen/${r.sectie}`}>{r.titel}</Link>
                  <span className="text-slate-500"> · {r.naam} · {r.hoofdstuk}</span>
                  {n > 0 && <span className="ml-2 rounded bg-sky-100 px-1.5 py-0.5 text-xs text-sky-900 dark:bg-sky-900/40 dark:text-sky-100"><Icoon naam="CirclePlay" size={16} className="inline-block align-[-0.15em]" /> video</span>}
                </p>
                <p className="text-slate-600 dark:text-slate-300"><Gemarkeerd tekst={r.fragment} woorden={woorden} /></p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
