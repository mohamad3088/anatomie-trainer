// Navigatie die meegroeit met het aantal vakken: zijbalk (computer), bovenbalk en onderbalk (gsm).
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import type { Vak } from "../lib/vakken";
import { VAKKEN, type Pagina } from "../vakken/register";
import { useApp } from "../state";
import { AccountRegel } from "./Account";

const zichtbaar = (p: Pagina[]) => p.filter((x) => !x.alleenDev || import.meta.env.DEV);

const regel = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${isActive ? "bg-teal-100 font-semibold text-teal-800 shadow-sm dark:bg-teal-600/25 dark:text-teal-100" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700/60"}`;

/** Wisselt tussen licht en donker; de keuze wordt bewaard bij de instellingen (daar kan je ook "automatisch" kiezen). */
function ThemaKnop({ volledig = false }: { volledig?: boolean }) {
  const { inst, setInst } = useApp();
  const donker = inst.thema === "donker" || (inst.thema === "auto" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const label = donker ? "Lichte modus" : "Donkere modus";
  return (
    <button type="button" onClick={() => setInst({ thema: donker ? "licht" : "donker" })} aria-label={`Schakel naar ${label.toLowerCase()}`} title={label}
      className={volledig ? "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700/60" : "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-xl transition hover:bg-slate-100 dark:hover:bg-slate-700"}>
      <span className={volledig ? "w-5 text-center" : ""} aria-hidden>{donker ? "☀️" : "🌙"}</span>
      {volledig && label}
    </button>
  );
}

function Icoon({ teken }: { teken: string }) {
  return <span className="w-5 text-center" aria-hidden>{teken}</span>;
}

function Jaar({ tekst }: { tekst?: string }) {
  return tekst ? <span className="ml-auto shrink-0 text-[10px] font-semibold uppercase text-slate-400" title={tekst}>{tekst.replace("bachelor", "ba")}</span> : null;
}

/** Computer: alle vakken onder elkaar, het gekozen vak toont zijn pagina's. */
export function Zijbalk({ vak }: { vak: Vak | null }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-slate-200/80 bg-white/90 p-4 backdrop-blur dark:border-slate-700/70 dark:bg-slate-800/70 md:flex">
      <Link to="/" className="mb-5 flex items-center gap-3 rounded-xl px-2 py-1 text-base font-bold leading-tight"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-violet-500 text-xl shadow-md shadow-teal-700/30" aria-hidden>🎓</span><span>Geneeskunde Trainer</span></Link>
      <nav className="space-y-1">
        <NavLink to="/" end className={regel}><Icoon teken="🏠" />Mijn vakken</NavLink>
        <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">Vakken</p>
        {VAKKEN.map((v) => (
          <div key={v.id} data-vak={v.id}>
            <Link to={v.basis} aria-current={vak === v.id ? "true" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${vak === v.id ? "font-bold text-teal-700 dark:text-teal-200" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700/60"}`}>
              <Icoon teken={v.icon} />{v.naam}<Jaar tekst={v.jaar} />
            </Link>
            {vak === v.id && (
              <div className="mb-2 ml-5 space-y-0.5 border-l-2 border-teal-200 pl-2 dark:border-teal-700/60">
                {zichtbaar(v.paginas).map((p) => <NavLink key={p.to} to={p.to} end={p.end} className={regel}><Icoon teken={p.icon} />{p.label}</NavLink>)}
              </div>
            )}
          </div>
        ))}
        <div className="pt-2"><NavLink to="/analyse" className={regel}><Icoon teken="📈" />Oud examen analyse</NavLink></div>
      </nav>
      <div className="mt-auto space-y-1 pt-4"><AccountRegel /><NavLink to="/zoek" className={regel}><Icoon teken="🔎" />Zoeken</NavLink><NavLink to="/instellingen" className={regel}><Icoon teken="⚙️" />Instellingen</NavLink><ThemaKnop volledig /></div>
    </aside>
  );
}

/** Paneel dat onderaan openschuift (gsm). */
function Blad({ titel, sluit, children }: { titel: string; sluit: () => void; children: ReactNode }) {
  useEffect(() => {
    const toets = (e: KeyboardEvent) => e.key === "Escape" && sluit();
    window.addEventListener("keydown", toets);
    return () => window.removeEventListener("keydown", toets);
  }, [sluit]);
  return (
    <div className="fixed inset-0 z-30 flex items-end md:hidden" role="dialog" aria-modal="true" aria-label={titel}>
      <button className="absolute inset-0 bg-black/40" aria-label="Sluiten" onClick={sluit} />
      <div className="relative max-h-[80vh] w-full overflow-y-auto rounded-t-3xl bg-white p-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] shadow-xl dark:bg-slate-800">
        <div className="mb-2 flex items-center justify-between px-2">
          <h2 className="font-bold">{titel}</h2>
          <button className="btn" onClick={sluit}>Sluiten</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const groot = ({ isActive }: { isActive: boolean }) => `${regel({ isActive })} !py-3 !text-base`;

export function Gsmbalken({ vak }: { vak: Vak | null }) {
  const [open, setOpen] = useState<"vakken" | "meer" | null>(null);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(null), [pathname, search]);
  const huidig = VAKKEN.find((v) => v.id === vak);
  const paginas = huidig ? zichtbaar(huidig.paginas) : [];
  const onder = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px]";
  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-slate-200/80 bg-white/85 px-3 py-2 backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-800/80 md:hidden">
        <Link to="/" className="flex h-10 w-10 items-center justify-center rounded-lg text-xl hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Mijn vakken">🏠</Link>
        <button className="flex h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl bg-slate-100 px-3 text-left font-semibold dark:bg-slate-900/80" aria-haspopup="dialog" aria-expanded={open === "vakken"} onClick={() => setOpen("vakken")}>
          <span className="truncate">{huidig ? `${huidig.icon} ${huidig.naam}` : "Kies een vak"}</span>
          <span className="text-slate-500" aria-hidden>▾</span>
        </button>
        <AccountRegel compact />
        <ThemaKnop />
      </header>

      {huidig && (
        <nav className="fixed inset-x-0 bottom-0 z-20 flex rounded-t-3xl border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_-10px_rgb(80_70_170/0.25)] backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-800/90 md:hidden">
          {paginas.slice(0, 4).map((p) => (
            <NavLink key={p.to} to={p.to} end={p.end} className={({ isActive }) => `${onder} ${isActive ? "font-semibold text-teal-700 dark:text-teal-300" : "text-slate-500"}`}>
              <span className="text-lg" aria-hidden>{p.icon}</span>{p.label}
            </NavLink>
          ))}
          <button className={`${onder} ${paginas.slice(4).some((p) => pathname.startsWith(p.to)) || pathname === "/instellingen" ? "font-semibold text-teal-700 dark:text-teal-300" : "text-slate-500"}`} aria-haspopup="dialog" aria-expanded={open === "meer"} onClick={() => setOpen("meer")}>
            <span className="text-lg" aria-hidden>⋯</span>Meer
          </button>
        </nav>
      )}

      {open === "vakken" && (
        <Blad titel="Kies een vak" sluit={() => setOpen(null)}>
          {VAKKEN.map((v) => (
            <div key={v.id} data-vak={v.id}>
              <Link to={v.basis} onClick={() => setOpen(null)} aria-current={vak === v.id ? "true" : undefined} className={groot({ isActive: vak === v.id })}><Icoon teken={v.icon} />{v.naam}<Jaar tekst={v.jaar} /></Link>
            </div>
          ))}
          <NavLink to="/analyse" onClick={() => setOpen(null)} className={groot}><Icoon teken="📈" />Oud examen analyse</NavLink>
        </Blad>
      )}
      {open === "meer" && huidig && (
        <Blad titel={huidig.naam} sluit={() => setOpen(null)}>
          {paginas.slice(4).map((p) => <NavLink key={p.to} to={p.to} end={p.end} onClick={() => setOpen(null)} className={groot}><Icoon teken={p.icon} />{p.label}</NavLink>)}
          <NavLink to="/zoek" onClick={() => setOpen(null)} className={groot}><Icoon teken="🔎" />Zoeken</NavLink>
          <NavLink to="/analyse" onClick={() => setOpen(null)} className={groot}><Icoon teken="📈" />Oud examen analyse</NavLink>
          <NavLink to="/instellingen" onClick={() => setOpen(null)} className={groot}><Icoon teken="⚙️" />Instellingen</NavLink>
        </Blad>
      )}
    </>
  );
}
