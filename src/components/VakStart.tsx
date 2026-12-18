// De vaste bouwstenen van de startpagina van een vak: kop, dagelijkse sessie en de tegels.
// Elk vak gebruikt deze, zodat alle startpagina's dezelfde opbouw en volgorde hebben.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Vak } from "../lib/vakken";
import { GROEPEN, jaarLabel, vakInfo, zichtbaar } from "../vakken/register";
import Icoon, { type IcoonNaam } from "./Icoon";

/** Kop: icoon van het vak, jaar, titel en één regel uitleg over het examen. */
export function VakKop({ vak, titel, children }: { vak: Vak; titel?: string; children?: ReactNode }) {
  const v = vakInfo(vak);
  return (
    <header className="flex items-start gap-4">
      <span data-vak={vak} className="vak-badge mt-0.5 h-12 w-12 rounded-2xl sm:h-14 sm:w-14"><Icoon naam={v.icon} size={26} /></span>
      <div className="min-w-0">
        <p className="kicker">{jaarLabel(v)}</p>
        <h1 className="text-2xl font-bold sm:text-3xl">{titel ?? v.naam}</h1>
        {children && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[15px]">{children}</p>}
      </div>
    </header>
  );
}

/** De dagelijkse sessie: hoeveel er vandaag klaarstaat en één grote knop om te beginnen. */
export function SessieKaart({ totaal, eenheid = "vragen", minuten, herhalen, herhaalLabel = "te herhalen", nieuw, zwak, naar, leeg, extra, leegTitel = "Alles gedaan voor vandaag", leegIcoon = "Check" }: {
  totaal: number;
  eenheid?: string;
  minuten: number;
  herhalen: number;
  herhaalLabel?: string;
  nieuw: number;
  zwak: number;
  /** route van de sessie */
  naar: string;
  /** extra regel als er niets te doen is */
  leeg?: ReactNode;
  /** extra link onderaan (bv. klassiekers) */
  extra?: ReactNode;
  /** titel en icoon als er niets te doen is (bv. een vak waarvan de vragen nog komen) */
  leegTitel?: string;
  leegIcoon?: IcoonNaam;
}) {
  return (
    <section className="hero" aria-label="Dagelijkse sessie">
      <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        {totaal ? (
          <>
            <div>
              <p className="kicker">Vandaag te doen</p>
              <p className="mt-1 flex items-baseline gap-2.5">
                <span className="font-display text-5xl font-extrabold tabular-nums tracking-tight sm:text-6xl">{totaal}</span>
                <span className="hero-zacht text-base">{eenheid} · ongeveer <b className="font-semibold text-slate-900 dark:text-white">{minuten} min</b></span>
              </p>
              <p className="mt-3 flex flex-wrap gap-1.5">
                <span className="hero-pil"><b>{herhalen}</b>{herhaalLabel}</span>
                <span className="hero-pil"><b>{nieuw}</b>nieuw</span>
                <span className="hero-pil"><b>{zwak}</b>zwakke punten</span>
              </p>
            </div>
            <Link to={naar} className="hero-knop">Start dagelijkse sessie<Icoon naam="ArrowRight" size={18} /></Link>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${leegIcoon === "Check" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" : "bg-teal-500/15 text-teal-700 dark:text-teal-200"}`}><Icoon naam={leegIcoon} size={24} /></span>
            <div>
              <p className="kicker">Vandaag</p>
              <p className="font-display text-2xl font-bold">{leegTitel}</p>
              {leeg && <div className="hero-zacht mt-1 text-sm">{leeg}</div>}
            </div>
          </div>
        )}
      </div>
      {extra && <div className="hero-rand hero-zacht relative border-t px-6 py-3 text-sm sm:px-7 [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-teal-700 dark:[&_a:hover]:text-white">{extra}</div>}
    </section>
  );
}

/** Alle onderdelen van het vak, voor elk vak in dezelfde vier kolommen: Leren, Oefenen, Examen, Voortgang. */
export function VakTegels({ vak }: { vak: Vak }) {
  const paginas = zichtbaar(vakInfo(vak).paginas);
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Onderdelen van dit vak">
      {GROEPEN.map((g, i) => {
        const lijst = paginas.filter((p) => p.groep === g.id);
        if (!lijst.length) return null;
        return (
          <div key={g.id} className="card !p-3">
            <div className="flex items-center gap-2.5 px-1.5 pb-2 pt-1">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white dark:bg-white dark:text-slate-900">{i + 1}</span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold leading-tight">{g.naam}</h2>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{g.uitleg}</p>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-1 sm:grid-cols-1">
              {lijst.map((p, j) => (
                <li key={p.to}>
                  <Link to={p.to} className={`group flex min-h-10 items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-medium transition hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-teal-500/15 dark:hover:text-teal-200 ${j === 0 ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition group-hover:bg-teal-600 group-hover:text-white ${j === 0 ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}><Icoon naam={p.icon} size={15} /></span>
                    <span className="min-w-0 flex-1 break-words leading-tight">{p.label}</span>
                    <Icoon naam="ChevronRight" size={14} className="hidden text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-500 sm:block dark:text-slate-600" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
