// Statistieken voor de beheerder (/beheer/statistieken): hoeveel mensen per dag de site gebruiken en hoe lang.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icoon from "../components/Icoon";
import { startBekijken } from "../sync/wachtrij";
import { alleGebruiksgegevens } from "./cloud";
import { bereken, type Dag, type GebruikerData } from "./statistiek";
import { GEEN, GROEPEN_GEBRUIKERS, groepNaam, groepVan, groepVolgorde } from "./indeling";

const PERIODES = [7, 30, 90] as const;
const dagNaam = (d: string, lang = false) => new Date(`${d}T12:00:00`).toLocaleDateString("nl-BE", lang ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
const duur = (min: number) => {
  const m = Math.round(min);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} u ${String(m % 60).padStart(2, "0")}`;
};

function Tegel({ titel, waarde, uitleg }: { titel: string; waarde: string; uitleg: string }) {
  return (
    <div className="card">
      <p className="text-xs font-medium text-slate-500">{titel}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{waarde}</p>
      <p className="mt-0.5 text-xs text-slate-500">{uitleg}</p>
    </div>
  );
}

/** Staafdiagram met één reeks; bij aanwijzen de waarde van die dag. */
function Staven({ titel, dagen, waarde, label }: { titel: string; dagen: Dag[]; waarde: (d: Dag) => number; label: (d: Dag) => string }) {
  const [hier, setHier] = useState<number | null>(null);
  // Bovengrens even, zodat het midden van de as een geheel getal is.
  const hoogste = Math.max(1, ...dagen.map(waarde));
  const max = hoogste === 1 ? 2 : hoogste + (hoogste % 2);
  const toon = hier ?? dagen.length - 1;
  const stappen = [0, max / 2, max];
  const elke = Math.ceil(dagen.length / 7);
  return (
    <section className="card">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">{titel}</h2>
        <p className="text-sm text-slate-500"><span className="font-medium text-slate-800 dark:text-slate-100">{dagNaam(dagen[toon].dag, true)}</span>: {label(dagen[toon])}</p>
      </div>
      <div className="mt-4 flex gap-2">
        <div className="flex h-40 flex-col-reverse justify-between text-right text-[11px] tabular-nums text-slate-400">
          {stappen.map((s) => <span key={s} className="leading-none">{s}</span>)}
        </div>
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            {stappen.map((s) => <div key={s} className="border-t border-slate-100 dark:border-slate-800" />)}
          </div>
          <div className="relative flex h-40 items-end gap-[2px]" onMouseLeave={() => setHier(null)}>
            {dagen.map((d, i) => (
              <button key={d.dag} type="button" className="group flex h-full flex-1 items-end" aria-label={`${dagNaam(d.dag, true)}: ${label(d)}`}
                onMouseEnter={() => setHier(i)} onFocus={() => setHier(i)} onClick={() => setHier(i)}>
                <span className={`w-full rounded-t-[4px] transition-colors ${i === toon ? "bg-teal-700 dark:bg-teal-400" : "bg-teal-500 group-hover:bg-teal-600 dark:bg-teal-600"}`}
                  style={{ height: waarde(d) > 0 ? `${Math.max(2, (waarde(d) / max) * 100)}%` : 0 }} />
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex gap-[2px] text-[11px] text-slate-400">
            {dagen.map((d, i) => <span key={d.dag} className="flex-1 overflow-visible whitespace-nowrap text-center">{(dagen.length - 1 - i) % elke === 0 ? dagNaam(d.dag) : ""}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Statistieken() {
  const [data, setData] = useState<GebruikerData[] | null>(null);
  const [fout, setFout] = useState("");
  const [periode, setPeriode] = useState<(typeof PERIODES)[number]>(30);
  const [groep, setGroep] = useState("alle");
  const groepVanData = (g: GebruikerData) => groepVan({ opleiding: g.opleiding ?? "", jaar: g.jaar ?? "" });
  const laad = () => { setFout(""); alleGebruiksgegevens().then(setData).catch((e) => setFout(e instanceof Error ? e.message : String(e))); };
  useEffect(laad, []);
  const s = useMemo(() => (data ? bereken(data.filter((g) => groep === "alle" || groepVanData(g) === groep), periode) : null), [data, periode, groep]);
  const groepOpties = [...new Set([...GROEPEN_GEBRUIKERS.map((g) => g.id), ...(data ?? []).map(groepVanData), GEEN])].sort((a, b) => groepVolgorde(a) - groepVolgorde(b));
  const tel = (id: string) => (data ?? []).filter((g) => groepVanData(g) === id).length;

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl space-y-5 p-4 pb-16 md:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Beheer</p>
          <h1 className="mt-0.5 text-2xl font-bold sm:text-[1.7rem]">Statistieken</h1>
          <p className="mt-1 text-sm text-slate-500">Hoeveel mensen de site per dag gebruiken en hoe lang. Iemand telt als actief op een dag als hij die dag op de site bezig was of een vraag beantwoordde.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn" onClick={laad}>Vernieuwen</button>
          <Link to="/beheer" className="btn btn-primary">Gebruikers</Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select className="input !w-auto" value={groep} onChange={(e) => setGroep(e.target.value)} aria-label="Groep">
          <option value="alle">Alle gebruikers{data ? ` (${data.length})` : ""}</option>
          {groepOpties.map((id) => <option key={id} value={id}>{groepNaam(id)}{data ? ` (${tel(id)})` : ""}</option>)}
        </select>
        {PERIODES.map((p) => (
          <button key={p} onClick={() => setPeriode(p)} aria-pressed={periode === p}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${periode === p ? "bg-teal-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800"}`}>
            {p} dagen
          </button>
        ))}
      </div>

      {fout && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200" role="alert">{fout}</p>}
      {!s && !fout && <p className="text-slate-500">Gegevens van alle gebruikers ophalen…</p>}
      {s && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Tegel titel="Actief vandaag" waarde={String(s.vandaag)} uitleg={s.vandaag === 1 ? "gebruiker" : "gebruikers"} />
            <Tegel titel={`Actief in ${periode} dagen`} waarde={String(s.actief)} uitleg={`van ${s.gebruikers.length} accounts`} />
            <Tegel titel="Gemiddeld per dag" waarde={s.gemPerDag.toLocaleString("nl-BE", { maximumFractionDigits: 1 })} uitleg="actieve gebruikers" />
            <Tegel titel="Gemiddelde tijd" waarde={duur(s.minutenPerBezoek)} uitleg={`per gebruiker per dag · samen ${duur(s.totaalMinuten)}`} />
          </div>
          <Staven titel="Actieve gebruikers per dag" dagen={s.dagen} waarde={(d) => d.gebruikers} label={(d) => `${d.gebruikers} ${d.gebruikers === 1 ? "gebruiker" : "gebruikers"}`} />
          <Staven titel="Tijd op de site per dag (samen, in minuten)" dagen={s.dagen} waarde={(d) => Math.round(d.minuten)} label={(d) => `${duur(d.minuten)} · ${d.antwoorden} antwoorden`} />

          <section className="card overflow-x-auto !p-0">
            <h2 className="p-4 pb-2 font-semibold">Per gebruiker <span className="text-sm font-normal text-slate-500">(laatste {periode} dagen)</span></h2>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500">
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="px-4 py-2 font-medium">Naam</th>{groep === "alle" && <th className="px-2 py-2 font-medium">Groep</th>}<th className="px-2 py-2 font-medium">Laatst actief</th>
                  <th className="px-2 py-2 !text-right font-medium">Dagen</th><th className="px-2 py-2 !text-right font-medium">Tijd</th>
                  <th className="px-2 py-2 !text-right font-medium">Antwoorden</th><th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {s.gebruikers.map((g) => (
                  <tr key={g.uid} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                    <td className="max-w-[14rem] px-4 py-2"><p className="truncate font-medium">{g.naam || "Zonder naam"}</p><p className="truncate text-xs text-slate-500">{g.email}</p></td>
                    {groep === "alle" && <td className="whitespace-nowrap px-2 py-2 text-xs text-slate-500">{groepNaam(g.groep)}</td>}
                    <td className="whitespace-nowrap px-2 py-2 text-slate-600 dark:text-slate-300">{g.laatst ? dagNaam(g.laatst, true) : "nooit"}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{g.dagen}</td>
                    <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums">{duur(g.minuten)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{g.antwoorden}</td>
                    <td className="px-4 py-2 text-right"><button className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => startBekijken(g.uid, g.naam || g.email)}><Icoon naam="Eye" size={14} />Voortgang</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <p className="text-xs text-slate-500">Tijd = minuten waarin iemand op de site bezig was (gemeten sinds 18 december 2026, verbeterd op 19 december), of de schatting uit de beantwoorde vragen als die hoger is. Voor dagen zonder meting telt lezen dus niet mee.</p>
        </>
      )}
    </main>
  );
}
