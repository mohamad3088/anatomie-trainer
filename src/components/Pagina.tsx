// Gedeelde bouwstenen voor elke pagina: dezelfde kop, dezelfde stappen, dezelfde afsluiting van een reeks.
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Icoon from "./Icoon";
import { vakInfo, vakVanRoute } from "../vakken/register";

/** De titel van een pagina: klein de naam van het vak erboven, daaronder de titel. Overal dezelfde maat. */
export function PaginaTitel({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const vak = vakVanRoute(pathname);
  return (
    <div className="min-w-0">
      {vak && <p className="kicker">{vakInfo(vak).naam}</p>}
      <h1 className="mt-0.5 text-2xl font-bold sm:text-[1.7rem]">{children}</h1>
    </div>
  );
}

/** Genummerde stap op een pagina waar je iets instelt (oefenen, proefexamen). */
export function StapKop({ nr, titel, onder }: { nr: number; titel: string; onder?: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 pt-1">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white dark:bg-white dark:text-slate-900">{nr}</span>
      <h2 className="text-base font-bold">{titel}</h2>
      {onder && <span className="text-xs text-slate-500 dark:text-slate-400">{onder}</span>}
    </div>
  );
}
export function Stap({ nr, titel, onder, children }: { nr: number; titel: string; onder?: ReactNode; children: ReactNode }) {
  return <section className="space-y-3"><StapKop nr={nr} titel={titel} onder={onder} />{children}</section>;
}

/** Afsluiting van een sessie of reeks: dezelfde cijfers in dezelfde vorm bij elk vak. */
export function SessieKlaar({ res, titel = "Sessie klaar", eenheid = "vragen" }: { res: { totaal: number; juist: number; bijna?: number; fout: number; nieuw?: number; ms?: number }; titel?: string; eenheid?: string }) {
  const pct = res.totaal ? Math.round((100 * (res.juist + 0.5 * (res.bijna ?? 0))) / res.totaal) : 0;
  const tegels: [string, number | string, string][] = [
    ["Juist", res.juist, "text-emerald-600 dark:text-emerald-400"],
    ...(res.bijna ? [["Bijna", res.bijna, "text-amber-600 dark:text-amber-400"] as [string, number, string]] : []),
    ["Fout", res.fout, "text-rose-600 dark:text-rose-400"],
    ...(res.nieuw ? [["Nieuw", res.nieuw, ""] as [string, number, string]] : []),
    ...(res.ms ? [["Minuten", Math.max(1, Math.round(res.ms / 60000)), ""] as [string, number, string]] : []),
  ];
  return (
    <div className="space-y-4">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><Icoon naam="Check" size={30} /></span>
      <div>
        <h1 className="text-2xl font-bold">{titel}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{res.totaal} {eenheid} · {pct}% juist</p>
      </div>
      <div className="mx-auto flex max-w-md flex-wrap justify-center gap-2">
        {tegels.map(([naam, n, kleur]) => (
          <div key={naam} className="min-w-20 flex-1 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800">
            <div className={`text-xl font-bold tabular-nums ${kleur}`}>{n}</div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{naam}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Kader rond een lopende reeks vragen: voortgang bovenaan, de vraag als kaart en (op een breed scherm) de stand ernaast. */
export function SessieKader({ positie, totaal, stand, herhalingen = 0, zonderKaart, children }: {
  positie: number; totaal: number; stand: { juist: number; bijna?: number; fout: number }; herhalingen?: number;
  /** de inhoud tekent zelf al een kaart */
  zonderKaart?: boolean; children: ReactNode;
}) {
  const pct = Math.min(100, Math.round((100 * (positie - 1)) / Math.max(1, totaal)));
  const gedaan = stand.juist + (stand.bijna ?? 0) + stand.fout;
  const score = gedaan ? Math.round((100 * (stand.juist + 0.5 * (stand.bijna ?? 0))) / gedaan) : null;
  const rijen: [string, number, string][] = [
    ["Juist", stand.juist, "bg-emerald-500"],
    ...(stand.bijna !== undefined ? [["Bijna", stand.bijna, "bg-amber-500"] as [string, number, string]] : []),
    ["Fout", stand.fout, "bg-rose-500"],
  ];
  return (
    <div className="@container">
      <div className="grid items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-3">
            <div className="balk !h-2 flex-1" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="bg-teal-600 transition-[width] duration-300 dark:bg-teal-500" style={{ width: `${pct}%` }} /></div>
            <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">{Math.min(positie, totaal)} / {totaal}</span>
            <span className="flex shrink-0 gap-2 text-xs font-semibold tabular-nums @4xl:hidden">
              <span className="text-emerald-600 dark:text-emerald-400">{stand.juist} juist</span>
              <span className="text-rose-600 dark:text-rose-400">{stand.fout} fout</span>
            </span>
          </div>
          {zonderKaart ? children : <div className="card !p-4 sm:!p-6">{children}</div>}
        </div>
        <aside className="card sticky top-20 hidden space-y-4 @4xl:block" aria-label="Stand van deze reeks">
          <div>
            <p className="kicker">Deze reeks</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{Math.min(positie, totaal)}<span className="text-base font-semibold text-slate-400"> van {totaal}</span></p>
            {herhalingen > 0 && <p className="text-xs text-slate-500 dark:text-slate-400">waarvan {herhalingen} {herhalingen === 1 ? "herhaling" : "herhalingen"}</p>}
          </div>
          <ul className="space-y-2 text-sm">
            {rijen.map(([naam, n, kleur]) => (
              <li key={naam} className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${kleur}`} /><span className="flex-1 text-slate-600 dark:text-slate-300">{naam}</span><b className="tabular-nums">{n}</b></li>
            ))}
          </ul>
          <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Score tot nu toe</p>
            <p className="text-xl font-bold tabular-nums">{score === null ? "–" : `${score}%`}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
