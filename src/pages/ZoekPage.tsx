import { PaginaTitel } from "../components/Pagina";
import Icoon from "../components/Icoon";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { zoek, normaliseer } from "../lib/zoek";
import { videosVoorSectie } from "../vakken/videos";

const VAKKEN = [["", "Alle vakken"], ["anatomie", "Anatomie"], ["histologie", "Histologie"], ["biochemie", "Biochemie"], ["celbiologie", "Celbiologie"], ["psychologie", "Psychologie"], ["nefro", "Nier en urinewegen"], ["adem", "Ademhalingsstelsel"], ["biostatistiek", "Biostatistiek"], ["oncologie", "Oncologie"]] as const;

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
  const woorden = useMemo(() => normaliseer(q).split(/\s+/).filter((w) => w.length > 1), [q]);
  const resultaten = useMemo(() => zoek(q, vak || undefined), [q, vak]);
  return (
    <div className="space-y-4">
      <PaginaTitel>Zoeken in de samenvattingen</PaginaTitel>
      <div className="flex flex-wrap gap-2">
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek een begrip, bv. glycolyse of lieskanaal" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        <select value={vak} onChange={(e) => setVak(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-2 py-2 dark:border-slate-600 dark:bg-slate-800" aria-label="Vak">
          {VAKKEN.map(([id, naam]) => <option key={id} value={id}>{naam}</option>)}
        </select>
      </div>
      {woorden.length === 0 ? (
        <p className="text-sm text-slate-500">Typ minstens twee letters. Alle woorden moeten in de sectie voorkomen; accenten en hoofdletters maken niet uit.</p>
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
