// Grafieken voor het dashboard van de beheerder. Eén as, dunne staven met afgeronde top, 2px tussenruimte,
// vaste kleur per soort activiteit (zelfde volgorde overal), waarde bij aanwijzen in de kopregel.
import { useState, type ReactNode } from "react";
import type { Categorie } from "./paginas";

export type Soort = Categorie | "onbekend";
/** Vaste kleuren per soort (licht / donker), in vaste volgorde. Overig en onbekend zijn grijs. */
export const KLEUR: Record<Soort, { bg: string; dot: string; naam: string }> = {
  lezen: { bg: "bg-[#257de0] dark:bg-[#338ced]", dot: "bg-[#257de0] dark:bg-[#338ced]", naam: "Lezen" },
  video: { bg: "bg-[#f47230] dark:bg-[#e76624]", dot: "bg-[#f47230] dark:bg-[#e76624]", naam: "Video's" },
  oefenen: { bg: "bg-[#00b894] dark:bg-[#00a888]", dot: "bg-[#00b894] dark:bg-[#00a888]", naam: "Oefenen" },
  examen: { bg: "bg-[#f2a600] dark:bg-[#d28e05]", dot: "bg-[#f2a600] dark:bg-[#d28e05]", naam: "Examen" },
  voortgang: { bg: "bg-[#ee7fac] dark:bg-[#e24d8b]", dot: "bg-[#ee7fac] dark:bg-[#e24d8b]", naam: "Voortgang" },
  overig: { bg: "bg-slate-400 dark:bg-slate-500", dot: "bg-slate-400 dark:bg-slate-500", naam: "Overig (start, zoeken…)" },
  onbekend: { bg: "bg-slate-300 dark:bg-slate-700", dot: "bg-slate-300 dark:bg-slate-700", naam: "Onbekend (oude meting)" },
};
export const SOORTEN: Soort[] = ["lezen", "video", "oefenen", "examen", "voortgang", "overig", "onbekend"];

export const getal = (n: number, dec = 0) => n.toLocaleString("nl-BE", { maximumFractionDigits: dec, minimumFractionDigits: 0 });
export const pct = (deel: number, geheel: number) => (geheel ? `${Math.round((deel / geheel) * 100)} %` : "–");
/** Seconden → "45 s", "12 min", "1 u 05". */
export function duur(sec: number): string {
  const s = Math.round(sec);
  if (s < 60) return s > 0 ? `${s} s` : "0 min";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} u ${String(m % 60).padStart(2, "0")}`;
}
export const dagNaam = (d: string, lang = false) => new Date(`${d}T12:00:00`).toLocaleDateString("nl-BE", lang ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
export const tijdstip = (ms: number) => new Date(ms).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
export const datumTijd = (ms: number) => new Date(ms).toLocaleString("nl-BE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Mooie bovengrens en tussenstappen (hoogstens 5 streepjes) voor een as. */
export function schaal(max: number): number[] {
  if (max <= 0) return [0, 1];
  const ruw = max / 4;
  const macht = 10 ** Math.floor(Math.log10(ruw));
  const stap = [1, 2, 2.5, 5, 10].map((f) => f * macht).find((s) => s >= ruw)!;
  const uit: number[] = [];
  for (let v = 0; v < max + stap - 1e-9; v += stap) uit.push(+v.toFixed(6));
  return uit;
}

export function Kaart({ titel, uitleg, rechts, children, className = "" }: { titel: string; uitleg?: ReactNode; rechts?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="font-semibold">{titel}</h2>
        {rechts && <div className="text-sm text-slate-500">{rechts}</div>}
      </div>
      {uitleg && <p className="mt-0.5 text-xs text-slate-500">{uitleg}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Tegel({ titel, waarde, uitleg }: { titel: string; waarde: string; uitleg?: string }) {
  return (
    <div className="card !p-3.5">
      <p className="text-xs font-medium text-slate-500">{titel}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{waarde}</p>
      {uitleg && <p className="mt-0.5 text-xs text-slate-500">{uitleg}</p>}
    </div>
  );
}

export function Legende({ soorten }: { soorten: Soort[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
      {soorten.map((s) => <li key={s} className="flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-sm ${KLEUR[s].dot}`} />{KLEUR[s].naam}</li>)}
    </ul>
  );
}

export type Reeks = { sleutel: string; kleur: string; naam: string };
/** Staafdiagram (gestapeld als er meerdere reeksen zijn) met één y-as. */
export function Staven<T>({ rijen, reeksen, waarde, xLabel, detail, formaat = (n: number) => getal(n), hoogte = "h-44" }: {
  rijen: T[]; reeksen: Reeks[]; waarde: (r: T, reeks: string) => number; xLabel: (r: T, lang?: boolean) => string;
  detail: (r: T) => ReactNode; formaat?: (n: number) => string; hoogte?: string;
}) {
  const [hier, setHier] = useState<number | null>(null);
  const totaal = (r: T) => reeksen.reduce((s, k) => s + waarde(r, k.sleutel), 0);
  const stappen = schaal(Math.max(0, ...rijen.map(totaal)));
  const max = stappen.at(-1)!;
  const toon = hier ?? rijen.length - 1;
  const elke = Math.ceil(rijen.length / 8);
  if (!rijen.length) return null;
  return (
    <div>
      <p className="min-h-[1.25rem] text-sm text-slate-500"><span className="font-medium text-slate-800 dark:text-slate-100">{xLabel(rijen[toon], true)}</span>: {detail(rijen[toon])}</p>
      <div className="mt-2 flex gap-2">
        <div className={`flex ${hoogte} flex-col-reverse justify-between text-right text-[11px] tabular-nums text-slate-400`}>
          {stappen.map((s) => <span key={s} className="leading-none">{formaat(s)}</span>)}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-full flex-col-reverse justify-between">
            {stappen.map((s) => <div key={s} className="border-t border-slate-100 dark:border-slate-800" />)}
          </div>
          <div className={`relative flex ${hoogte} items-end gap-[2px]`} onMouseLeave={() => setHier(null)}>
            {rijen.map((r, i) => {
              const t = totaal(r);
              return (
                <button key={i} type="button" className="group flex h-full min-w-0 flex-1 items-end" aria-label={`${xLabel(r, true)}: ${formaat(t)}`}
                  onMouseEnter={() => setHier(i)} onFocus={() => setHier(i)} onClick={() => setHier(i)}>
                  <span className={`flex w-full flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px] transition-opacity ${hier !== null && i !== toon ? "opacity-60" : ""}`}
                    style={{ height: t > 0 ? `${Math.max(1.5, (t / max) * 100)}%` : 0 }}>
                    {reeksen.map((k) => {
                      const v = waarde(r, k.sleutel);
                      return v > 0 ? <span key={k.sleutel} className={`w-full shrink-0 ${k.kleur}`} style={{ flexGrow: v, flexBasis: 0, minHeight: 1 }} /> : null;
                    })}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-1.5 flex gap-[2px] text-[11px] text-slate-400">
            {rijen.map((r, i) => <span key={i} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">{(rijen.length - 1 - i) % elke === 0 ? xLabel(r) : ""}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Horizontale staven: label, balk, waarde. */
export function Balken({ rijen, max }: { rijen: { sleutel: string; label: ReactNode; waarde: number; tekst: ReactNode; kleur?: string; sub?: ReactNode; onClick?: () => void }[]; max?: number }) {
  const m = max ?? Math.max(1, ...rijen.map((r) => r.waarde));
  return (
    <ul className="space-y-2">
      {rijen.map((r) => {
        const inhoud = (
          <>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">{r.label}</span>
              <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-300">{r.tekst}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
              <div className={`h-2 rounded-full ${r.kleur ?? "bg-[#257de0] dark:bg-[#338ced]"}`} style={{ width: `${r.waarde > 0 ? Math.max(1, (r.waarde / m) * 100) : 0}%` }} />
            </div>
            {r.sub && <p className="mt-0.5 text-xs text-slate-500">{r.sub}</p>}
          </>
        );
        return <li key={r.sleutel}>{r.onClick ? <button type="button" className="block w-full text-left hover:opacity-80" onClick={r.onClick}>{inhoud}</button> : inhoud}</li>;
      })}
    </ul>
  );
}

/** Eén balk van 100 % verdeeld over de soorten activiteit. */
export function Verdeling({ perCat, hoogte = "h-2.5" }: { perCat: Partial<Record<Soort, number>>; hoogte?: string }) {
  const totaal = SOORTEN.reduce((s, k) => s + (perCat[k] ?? 0), 0);
  if (!totaal) return <div className={`${hoogte} rounded-full bg-slate-100 dark:bg-slate-800`} />;
  return (
    <div className={`flex ${hoogte} gap-[2px] overflow-hidden rounded-full`} title={SOORTEN.filter((k) => perCat[k]).map((k) => `${KLEUR[k].naam}: ${pct(perCat[k]!, totaal)}`).join(" · ")}>
      {SOORTEN.map((k) => (perCat[k] ?? 0) > 0 && <span key={k} className={KLEUR[k].bg} style={{ flexGrow: perCat[k], flexBasis: 0 }} />)}
    </div>
  );
}

const WEEKDAGEN = ["ma", "di", "wo", "do", "vr", "za", "zo"];
/** Wanneer wordt er gestudeerd? Rij = weekdag, kolom = uur; donkerder = meer tijd. */
export function Uurkaart({ uren }: { uren: number[][] }) {
  const [hier, setHier] = useState<[number, number] | null>(null);
  const max = Math.max(1, ...uren.flat());
  const totaal = uren.flat().reduce((s, x) => s + x, 0);
  const [d, u] = hier ?? [-1, -1];
  return (
    <div>
      <p className="min-h-[1.25rem] text-sm text-slate-500">
        {hier ? <><span className="font-medium text-slate-800 dark:text-slate-100">{WEEKDAGEN[d]} {u}u–{u + 1}u</span>: {duur(uren[d][u])} ({pct(uren[d][u], totaal)} van alle tijd)</> : "Wijs een vakje aan."}
      </p>
      <div className="mt-2 overflow-x-auto">
        <div className="grid min-w-[26rem] gap-[2px]" style={{ gridTemplateColumns: "2rem repeat(24, minmax(0, 1fr))" }} onMouseLeave={() => setHier(null)}>
          {uren.map((rij, di) => (
            <div key={di} className="contents">
              <span className="pr-1 text-right text-[11px] leading-5 text-slate-400">{WEEKDAGEN[di]}</span>
              {rij.map((v, ui) => (
                <button key={ui} type="button" aria-label={`${WEEKDAGEN[di]} ${ui}u: ${duur(v)}`} onMouseEnter={() => setHier([di, ui])} onFocus={() => setHier([di, ui])} onClick={() => setHier([di, ui])}
                  className={`h-5 rounded-[3px] ${v > 0 ? "" : "bg-slate-100 dark:bg-slate-800"} ${hier && d === di && u === ui ? "ring-2 ring-slate-800 dark:ring-white" : ""}`}
                  style={v > 0 ? { backgroundColor: `rgba(37, 125, 224, ${0.15 + 0.85 * Math.sqrt(v / max)})` } : undefined} />
              ))}
            </div>
          ))}
          <span />
          {Array.from({ length: 24 }, (_, i) => <span key={i} className="text-center text-[10px] text-slate-400">{i % 3 === 0 ? i : ""}</span>)}
        </div>
      </div>
    </div>
  );
}

/** Sorteerbare kolomkop. */
export function Kop<K extends string>({ k, sort, setSort, children, rechts = true }: { k: K; sort: { k: K; op: boolean }; setSort: (s: { k: K; op: boolean }) => void; children: ReactNode; rechts?: boolean }) {
  const actief = sort.k === k;
  return (
    <th className={`px-2 py-2 font-medium ${rechts ? "!text-right" : "!text-left"}`} aria-sort={actief ? (sort.op ? "ascending" : "descending") : "none"}>
      <button type="button" className={`inline-flex items-center gap-0.5 hover:text-slate-800 dark:hover:text-slate-100 ${actief ? "text-slate-800 dark:text-slate-100" : ""}`} onClick={() => setSort({ k, op: actief ? !sort.op : false })}>
        {children}{actief ? (sort.op ? " ▲" : " ▼") : ""}
      </button>
    </th>
  );
}
