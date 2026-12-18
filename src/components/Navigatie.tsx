// Navigatie die meegroeit met het aantal vakken: zijbalk en bovenbalk (computer), bovenbalk en onderbalk (gsm).
// Alles komt uit vakken/register.ts, zodat elk vak er hetzelfde uitziet en dezelfde volgorde heeft.
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import type { Vak } from "../lib/vakken";
import { GROEPEN, OPLEIDINGEN, VAKKEN, gevolgdeVakken, groepeer, jaarLabel, kernPaginas, zichtbaar, type Pagina, type VakInfo } from "../vakken/register";
import { useApp } from "../state";
import { AccountKnop } from "./Account";
import Icoon, { type IcoonNaam } from "./Icoon";
import { useOpleiding } from "./Opleiding";

/** De pagina's van een vak voor de navigatie (zonder de tegels die alleen op de startpagina staan). */
const navPaginas = (v: VakInfo) => zichtbaar(v.paginas).filter((p) => !p.alleenStart);

const VAST: Record<string, string> = { "/instellingen": "Instellingen", "/zoek": "Zoeken", "/analyse": "Oud examen analyse", "/login": "Inloggen" };

/** Welke pagina van het vak staat open? De langste route die past wint. */
function huidigePagina(v: VakInfo | undefined, pad: string): Pagina | undefined {
  if (!v) return undefined;
  return navPaginas(v).filter((p) => pad === p.to || pad.startsWith(p.to + "/")).sort((a, b) => b.to.length - a.to.length)[0];
}

function useDonker() {
  const { inst, setInst } = useApp();
  const donker = inst.thema === "donker" || (inst.thema === "auto" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  return { donker, wissel: () => setInst({ thema: donker ? "licht" : "donker" }) };
}

/** Wisselt tussen licht en donker; de keuze wordt bewaard bij de instellingen (daar kan je ook "automatisch" kiezen). */
function ThemaKnop() {
  const { donker, wissel } = useDonker();
  const label = donker ? "Lichte modus" : "Donkere modus";
  return (
    <button type="button" onClick={wissel} aria-label={`Schakel naar ${label.toLowerCase()}`} title={label}
      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800">
      <Icoon naam={donker ? "Sun" : "Moon"} size={19} />
    </button>
  );
}

function VakBadge({ vak, maat = "h-7 w-7 rounded-lg", size = 16 }: { vak: VakInfo; maat?: string; size?: number }) {
  return <span data-vak={vak.id} className={`vak-badge ${maat}`}><Icoon naam={vak.icon} size={size} /></span>;
}

function Regel({ to, icon, end, children }: { to: string; icon: IcoonNaam; end?: boolean; children: ReactNode }) {
  return <NavLink to={to} end={end} className="zijbalk-regel"><Icoon naam={icon} size={17} />{children}</NavLink>;
}

/** "Oud examen analyse" bestaat alleen voor geneeskundevakken: niet tonen als tandheelkunde gekozen is. */
function AnalyseRegel() {
  return useOpleiding() === "geneeskunde" ? <Regel to="/analyse" icon="History">Oud examen analyse</Regel> : null;
}

/** De vakken die je volgt binnen je opleiding (en het vak dat open staat, ook van de andere opleiding), gegroepeerd per jaar. */
function VakkenLijst({ vak, klik }: { vak: Vak | null; klik?: () => void }) {
  const { inst } = useApp();
  const opleiding = useOpleiding();
  const mijn = new Set(gevolgdeVakken(VAKKEN, opleiding, inst).map((v) => v.id));
  const toon = (v: VakInfo) => mijn.has(v.id) || v.id === vak;
  return (
    <>
      {groepeer(VAKKEN.filter(toon)).map((g) => (
        <div key={g.label}>
          <p className="zijbalk-kop">{g.label}</p>
          {g.vakken.map((v) => (
            <Link key={v.id} to={v.basis} onClick={klik} aria-current={vak === v.id ? "true" : undefined} className={`zijbalk-regel ${vak === v.id ? "actief" : ""}`}>
              <VakBadge vak={v} /><span className="min-w-0 truncate">{v.naam}</span>
            </Link>
          ))}
        </div>
      ))}
      <Link to="/?kies=1" onClick={klik} className="zijbalk-regel mt-1"><Icoon naam="SlidersHorizontal" size={17} />Vakken kiezen</Link>
    </>
  );
}

/** De pagina's van één vak, in de vaste groepen Leren, Oefenen, Examen, Voortgang. */
function VakPaginas({ v, klik }: { v: VakInfo; klik?: () => void }) {
  const paginas = navPaginas(v);
  return (
    <>
      {paginas.filter((p) => !p.groep).map((p) => <div key={p.to} onClick={klik}><Regel to={p.to} icon={p.icon} end={p.end}>{p.label}</Regel></div>)}
      {GROEPEN.map((g) => {
        const lijst = paginas.filter((p) => p.groep === g.id);
        if (!lijst.length) return null;
        return (
          <div key={g.id} onClick={klik}>
            <p className="zijbalk-kop">{g.naam}</p>
            {lijst.map((p) => <Regel key={p.to} to={p.to} icon={p.icon} end={p.end}>{p.label}</Regel>)}
          </div>
        );
      })}
    </>
  );
}

/** Computer. Buiten een vak: alle vakken per jaar. In een vak: een vakkiezer en de pagina's van dat vak. */
export function Zijbalk({ vak }: { vak: Vak | null }) {
  const opleiding = useOpleiding();
  const huidig = VAKKEN.find((v) => v.id === vak);
  const [kies, setKies] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setKies(false), [pathname]);
  return (
    <aside className="zijbalk sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r md:flex">
      <Link to="/" className="zb-sterk flex h-16 shrink-0 items-center gap-3 px-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-lg shadow-teal-600/30"><Icoon naam="GraduationCap" size={20} /></span>
        <span className="font-display text-[15px] font-bold leading-tight">{OPLEIDINGEN.find((o) => o.id === opleiding)!.naam}<br /><span className="zb-zacht font-medium">Trainer</span></span>
      </Link>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        <Regel to="/" icon="House" end>Mijn vakken</Regel>
        <AnalyseRegel />
        <Regel to="/zoek" icon="Search">Zoeken</Regel>

        {huidig ? (
          <>
            <p className="zijbalk-kop">Vak</p>
            <button type="button" onClick={() => setKies((k) => !k)} aria-expanded={kies} aria-label="Wissel van vak"
              className="zb-vak flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm font-semibold transition">
              <VakBadge vak={huidig} maat="h-8 w-8 rounded-lg" size={18} />
              <span className="min-w-0 flex-1"><span className="block truncate">{huidig.naam}</span><span className="zb-zacht block text-[11px] font-normal">{jaarLabel(huidig)}</span></span>
              <Icoon naam="ChevronsUpDown" size={15} className="zb-zacht" />
            </button>
            {kies ? <VakkenLijst vak={vak} /> : <div className="pt-2"><VakPaginas v={huidig} /></div>}
          </>
        ) : (
          <VakkenLijst vak={vak} />
        )}
      </nav>
      <div className="zb-rand shrink-0 border-t p-3"><Regel to="/instellingen" icon="Settings">Instellingen en back-up</Regel></div>
    </aside>
  );
}

/** Computer: kruimelpad links, zoeken, thema en account rechts. */
export function Bovenbalk({ vak }: { vak: Vak | null }) {
  const { pathname } = useLocation();
  const huidig = VAKKEN.find((v) => v.id === vak && pathname !== "/instellingen");
  const pagina = huidigePagina(huidig, pathname);
  const kruimels: { naam: string; to?: string }[] = [{ naam: "Mijn vakken", to: "/" }];
  if (huidig) {
    kruimels.push({ naam: huidig.naam, to: huidig.basis });
    if (pagina && pagina.to !== huidig.basis) kruimels.push({ naam: pagina.label, to: pagina.to });
  } else if (VAST[pathname]) kruimels.push({ naam: VAST[pathname] });
  return (
    <header className="sticky top-0 z-20 hidden h-16 shrink-0 items-center gap-3 border-b border-slate-200/80 bg-slate-50/85 px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80 md:flex">
      <nav aria-label="Kruimelpad" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
        {kruimels.map((k, i) => {
          const laatste = i === kruimels.length - 1;
          return (
            <span key={k.naam} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <Icoon naam="ChevronRight" size={14} className="text-slate-400" />}
              {laatste || !k.to ? <span className="truncate font-semibold text-slate-900 dark:text-white" aria-current="page">{k.naam}</span> : <Link to={k.to} className="truncate text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">{k.naam}</Link>}
            </span>
          );
        })}
      </nav>
      <Link to="/zoek" className="flex h-10 w-56 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-500 transition hover:border-slate-300 hover:text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-700 lg:w-72">
        <Icoon naam="Search" size={16} />Zoek in alle samenvattingen
      </Link>
      <ThemaKnop />
      <AccountKnop />
    </header>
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
      <button className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" aria-label="Sluiten" onClick={sluit} />
      <div className="zijbalk relative max-h-[82vh] w-full overflow-y-auto rounded-t-3xl p-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] shadow-2xl">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-300 dark:bg-white/20" aria-hidden />
        <div className="mb-1 flex items-center justify-between px-3">
          <h2 className="zb-sterk text-base font-bold">{titel}</h2>
          <button className="zijbalk-regel !min-h-9 w-9 cursor-pointer justify-center !px-0" onClick={sluit} aria-label="Sluiten"><Icoon naam="X" size={18} /></button>
        </div>
        <div className="space-y-0.5 [&_.zijbalk-regel]:min-h-11 [&_.zijbalk-regel]:text-[15px]">{children}</div>
      </div>
    </div>
  );
}

export function Gsmbalken({ vak }: { vak: Vak | null }) {
  const [open, setOpen] = useState<"vakken" | "meer" | null>(null);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(null), [pathname, search]);
  const huidig = VAKKEN.find((v) => v.id === vak);
  const kern = huidig ? kernPaginas(huidig) : [];
  const overige = huidig ? navPaginas(huidig).filter((p) => !kern.includes(p)) : [];
  const actief = huidigePagina(huidig, pathname);
  const onder = "flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] transition";
  const kleur = (aan: boolean) => (aan ? "font-semibold text-teal-600 dark:text-teal-300" : "text-slate-500 dark:text-slate-400");
  const sluit = () => setOpen(null);
  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-slate-200/80 bg-slate-50/90 px-3 py-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85 md:hidden">
        <Link to="/" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white" aria-label="Mijn vakken"><Icoon naam="GraduationCap" size={20} /></Link>
        <button className="flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-left text-sm font-semibold dark:border-slate-800 dark:bg-slate-900" aria-haspopup="dialog" aria-expanded={open === "vakken"} onClick={() => setOpen("vakken")}>
          {huidig && <VakBadge vak={huidig} maat="h-6 w-6 rounded-md" size={14} />}
          <span className="min-w-0 flex-1 truncate">{huidig ? huidig.naam : VAST[pathname] ?? "Kies een vak"}</span>
          <Icoon naam="ChevronsUpDown" size={15} className="text-slate-400" />
        </button>
        <ThemaKnop />
        <AccountKnop compact />
      </header>

      {huidig && (
        <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95 md:hidden">
          {kern.map((p) => (
            <NavLink key={p.to} to={p.to} end={p.end} className={`${onder} ${kleur(actief === p)}`}>
              <Icoon naam={p.icon} size={21} /><span className="max-w-full truncate px-0.5">{p.label === "Proefexamen" ? "Examen" : p.label}</span>
            </NavLink>
          ))}
          <button className={`${onder} ${kleur(open === "meer" || (!!actief && overige.includes(actief)))}`} aria-haspopup="dialog" aria-expanded={open === "meer"} onClick={() => setOpen("meer")}>
            <Icoon naam="Ellipsis" size={21} />Meer
          </button>
        </nav>
      )}

      {open === "vakken" && (
        <Blad titel="Kies een vak" sluit={sluit}>
          <div onClick={sluit}><Regel to="/" icon="House" end>Mijn vakken</Regel></div>
          <VakkenLijst vak={vak} klik={sluit} />
          <p className="zijbalk-kop">Meer</p>
          <div onClick={sluit}>
            <AnalyseRegel />
            <Regel to="/zoek" icon="Search">Zoeken</Regel>
            <Regel to="/instellingen" icon="Settings">Instellingen en back-up</Regel>
          </div>
        </Blad>
      )}
      {open === "meer" && huidig && (
        <Blad titel={huidig.naam} sluit={sluit}>
          <VakPaginas v={huidig} klik={sluit} />
          <p className="zijbalk-kop">Algemeen</p>
          <div onClick={sluit}>
            <Regel to="/zoek" icon="Search">Zoeken</Regel>
            <AnalyseRegel />
            <Regel to="/instellingen" icon="Settings">Instellingen en back-up</Regel>
          </div>
        </Blad>
      )}
    </>
  );
}
