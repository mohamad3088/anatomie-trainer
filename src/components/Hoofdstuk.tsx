// Eén hoofdstuk op de leespagina, als blok: titel, voortgangsbalk, knop om (verder) te lezen en de secties uitklapbaar.
// Alle vakken gebruiken dit blok, zodat de leespagina overal hetzelfde werkt.
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import Icoon from "./Icoon";

// de waarde is een tijdstip (of true): het telt zodra ze er is
type Status = Record<string, { gelezen?: number | boolean; begrepen?: number | boolean } | undefined>;

export function HoofdstukBlok({ titel, onder, secties, gelezen, geoefend, basis, open = false, children }: {
  titel: ReactNode;
  /** kleine regel onder de titel (bv. de docent) */
  onder?: ReactNode;
  secties: { id: string }[];
  gelezen: Status;
  geoefend?: Set<string>;
  /** route van de leespagina, bv. "/histo/lezen" */
  basis: string;
  /** secties meteen tonen (bv. bij een filter) */
  open?: boolean;
  /** de lijst met secties */
  children: ReactNode;
}) {
  const [uit, setUit] = useState(false);
  const n = Math.max(1, secties.length);
  const aantalGelezen = secties.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length;
  const aantalBegrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length;
  const aantalGeoefend = geoefend ? secties.filter((s) => geoefend.has(s.id)).length : 0;
  const pct = Math.round((100 * aantalBegrepen) / n);
  const klaar = secties.length > 0 && aantalBegrepen === secties.length;
  // verder bij de eerste sectie die je nog niet begrepen hebt
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0];
  const begonnen = aantalGelezen > 0;
  const toon = open || uit;
  return (
    <article className="card flex flex-col gap-3 !p-5">
      <div className="flex items-start gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${klaar ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : begonnen ? "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>
          <Icoon naam={klaar ? "Check" : "BookOpen"} size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold leading-snug">{titel}</h2>
          {onder && <p className="text-xs text-slate-500 dark:text-slate-400">{onder}</p>}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-3">
          <div className="balk-dubbel flex-1" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Begrepen">
            <div className="bg-teal-200 dark:bg-teal-800" style={{ width: `${(100 * aantalGelezen) / n}%` }} />
            <div className={klaar ? "bg-emerald-500" : "bg-teal-600 dark:bg-teal-500"} style={{ width: `${pct}%` }} />
          </div>
          <span className={`w-10 text-right text-sm font-bold tabular-nums ${klaar ? "text-emerald-600 dark:text-emerald-400" : ""}`}>{pct}%</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          {secties.length} {secties.length === 1 ? "sectie" : "secties"} · {aantalGelezen} gelezen · {aantalBegrepen} begrepen{geoefend ? ` · ${aantalGeoefend} geoefend` : ""}
        </p>
      </div>

      <div className="mt-auto flex gap-2">
        {volgende && (
          <Link to={`${basis}/${volgende.id}`} className={`btn flex-1 whitespace-nowrap ${klaar || !begonnen ? "" : "btn-primary"}`}>
            <Icoon naam={klaar ? "History" : begonnen ? "BookOpen" : "CirclePlay"} size={16} />{klaar ? "Herlezen" : begonnen ? "Verder lezen" : "Start hoofdstuk"}
          </Link>
        )}
        <button type="button" className="btn whitespace-nowrap" aria-expanded={toon} onClick={() => setUit((u) => !u)}>
          Secties<Icoon naam="ChevronRight" size={14} className={`transition ${toon ? "rotate-90" : ""}`} />
        </button>
      </div>

      {toon && <div className="border-t border-slate-200 pt-1 dark:border-slate-800">{children}</div>}
    </article>
  );
}
