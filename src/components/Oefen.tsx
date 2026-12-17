// Oefenpagina's van alle vakken: onderwerp kiezen als blokken met voortgang, daarna verfijnen en starten.
import { useEffect, useState, type ReactNode } from "react";
import Icoon from "./Icoon";
import { db } from "../lib/db";

export type Onderwerp = { id: string; kort?: string; titel: string; ids: string[] };

/** Kaart-id's die je al minstens één keer beantwoordde (uit het logboek). */
function useBeantwoord(): Set<string> {
  const [set, setSet] = useState<Set<string>>(new Set());
  useEffect(() => {
    let weg = false;
    db.logs.orderBy("kaartId").uniqueKeys().then((k) => { if (!weg) setSet(new Set(k as string[])); }).catch(() => undefined);
    return () => { weg = true; };
  }, []);
  return set;
}

/** Raster met één blok per onderwerp (hoofdstuk): aantal vragen, hoeveel je er al deed, aan/uit bij klikken. */
export function OnderwerpKiezer({ onderwerpen, gekozen, kies, alles, eenheid = "vragen" }: {
  onderwerpen: Onderwerp[];
  gekozen: (id: string) => boolean;
  kies: (id: string) => void;
  /** het blok "Alles": aan als er geen onderwerp gekozen is */
  alles?: { aan: boolean; kies: () => void };
  eenheid?: string;
}) {
  const gedaan = useBeantwoord();
  const blok = (sleutel: string, aan: boolean, klik: () => void, kort: string | undefined, titel: string, ids: string[] | null) => {
    const n = ids?.length ?? 0;
    const d = ids ? ids.filter((i) => gedaan.has(i)).length : 0;
    const pct = n ? Math.round((100 * d) / n) : 0;
    return (
      <button key={sleutel} type="button" aria-pressed={aan} onClick={klik}
        className={`flex min-h-[5.25rem] cursor-pointer flex-col rounded-2xl border p-3 text-left transition ${aan ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10 dark:ring-teal-400" : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"}`}>
        <span className="flex w-full items-start gap-2">
          <span className="min-w-0 flex-1">
            {kort && <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{kort}</span>}
            <span className="line-clamp-2 break-words text-sm font-semibold leading-snug [hyphens:auto]" lang="nl">{titel}</span>
          </span>
          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${aan ? "border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-500" : "border-slate-300 text-transparent dark:border-slate-600"}`}><Icoon naam="Check" size={13} /></span>
        </span>
        {ids ? (
          <span className="mt-auto block w-full pt-2">
            <span className="balk block"><span className="block h-full rounded-full bg-teal-600 dark:bg-teal-500" style={{ width: `${pct}%` }} /></span>
            <span className="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400"><span>{n} {n === 1 && eenheid === "vragen" ? "vraag" : eenheid}</span><span>{pct}% gedaan</span></span>
          </span>
        ) : (
          <span className="mt-auto pt-2 text-[11px] text-slate-500 dark:text-slate-400">Alle hoofdstukken door elkaar</span>
        )}
      </button>
    );
  };
  return (
    <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 9.5rem), 1fr))" }}>
      {alles && blok("__alles", alles.aan, alles.kies, undefined, "Alles", null)}
      {onderwerpen.filter((o) => o.ids.length > 0).map((o) => blok(o.id, gekozen(o.id), () => kies(o.id), o.kort, o.titel, o.ids))}
    </div>
  );
}

/** Onderste blok van een oefenpagina: hoeveel er in de selectie zit en de startknop. */
export function OefenStart({ aantal, tekst, onStart, links, children }: { aantal: number; tekst: string; onStart: () => void; links?: ReactNode; children?: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="card flex flex-wrap items-center gap-3 !p-4">
        <div className="mr-auto flex flex-wrap items-center gap-x-4 gap-y-2">
          <div>
            <p className="text-2xl font-bold tabular-nums leading-none">{aantal}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{tekst}</p>
          </div>
          {links}
        </div>
        <button className="btn btn-primary !px-6 !py-3" disabled={!aantal} onClick={onStart}>Start oefenreeks<Icoon naam="ArrowRight" size={16} /></button>
      </div>
      {children && <p className="text-sm text-slate-500 dark:text-slate-400">{children}</p>}
    </div>
  );
}

/** Veld "Aantal vragen" in dezelfde vorm op elke oefenpagina. */
export function AantalVeld({ waarde, zet, max = 200 }: { waarde: number; zet: (n: number) => void; max?: number }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">Aantal
      <input type="number" min={1} max={max} className="input !w-20 !py-1.5" value={waarde} onChange={(e) => zet(Math.max(1, Math.min(max, Number(e.target.value) || 20)))} />
    </label>
  );
}

/** Knop bovenaan een lopende reeks. */
export function StopKnop({ onClick, children = "Stoppen" }: { onClick: () => void; children?: ReactNode }) {
  return <button className="btn !min-h-8 !px-3 !py-1 text-sm" onClick={onClick}><Icoon naam="X" size={14} />{children}</button>;
}
