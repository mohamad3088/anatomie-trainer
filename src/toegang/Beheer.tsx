// Beheerpagina (/beheer, alleen voor beheerders): aanvragen goedkeuren of blokkeren en per gebruiker de vakken kiezen.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icoon from "../components/Icoon";
import { groepeer } from "../vakken/register";
import { ALLE_VAKKEN, type Status } from "./toegang";
import { alleAanvragen, verwijder, wijzig, type Aanvraag } from "./cloud";
import { startBekijken } from "../sync/wachtrij";

type Filter = Status | "alle";
const NAAM: Record<Status, string> = { wacht: "Wacht op goedkeuring", goed: "Goedgekeurd", geblokkeerd: "Geblokkeerd" };
const KLEUR: Record<Status, string> = {
  wacht: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
  goed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
  geblokkeerd: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
};
const datum = (ms: number) => (ms ? new Date(ms).toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" }) : "");
const BEKEND = new Set(ALLE_VAKKEN.map((v) => v.id as string));

function Rij({ a, ik, pas, wis }: { a: Aanvraag; ik: boolean; pas: (deel: Partial<Pick<Aanvraag, "status" | "alles" | "vakken">>) => void; wis: () => void }) {
  const [open, setOpen] = useState(a.status === "wacht");
  const gekozen = a.vakken.filter((v) => BEKEND.has(v));
  const heeftVakken = a.alles || gekozen.length > 0;
  const wissel = (ids: string[], aan: boolean) => pas({ vakken: ALLE_VAKKEN.map((v) => v.id as string).filter((id) => (ids.includes(id) ? aan : a.vakken.includes(id))) });
  if (ik) {
    // De beheerder zelf heeft altijd toegang tot alles; daar valt niets in te stellen.
    return (
      <li className="card">
        <p className="truncate font-semibold">{a.naam || "Zonder naam"}<span className="ml-2 text-xs font-normal text-slate-500">(jij)</span></p>
        <p className="truncate text-sm text-slate-500">{a.email}</p>
        <p className="mt-1 text-xs text-slate-500"><span className="rounded-full bg-teal-50 px-2 py-0.5 font-medium text-teal-700 dark:bg-teal-500/15 dark:text-teal-200">Beheerder</span> Altijd toegang tot alle vakken.</p>
      </li>
    );
  }
  const samenvatting = a.alles ? "Alle vakken" : gekozen.length === 0 ? "Geen vakken" : `${gekozen.length} ${gekozen.length === 1 ? "vak" : "vakken"}`;
  return (
    <li className="card space-y-3">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{a.naam || "Zonder naam"}</p>
          <p className="truncate text-sm text-slate-500">{a.email || "geen e-mailadres"}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className={`rounded-full px-2 py-0.5 font-medium ${KLEUR[a.status]}`}>{NAAM[a.status]}</span>
            {!a.bevestigd && <span className="rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-800" title="Account met e-mail en wachtwoord: het e-mailadres is niet gecontroleerd. Iemand kan dus een adres van een ander invullen.">E-mailadres niet bevestigd</span>}
            {a.aangevraagd > 0 && <span>Aangevraagd op {datum(a.aangevraagd)}</span>}
            {a.status === "goed" && <span>{samenvatting}</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {a.status !== "goed" && <button className="btn btn-primary" disabled={!heeftVakken} title={heeftVakken ? "" : "Kies eerst de vakken"} onClick={() => pas({ status: "goed" })}><Icoon naam="Check" size={16} />Goedkeuren</button>}
          {a.status !== "geblokkeerd" && <button className="btn" onClick={() => pas({ status: "geblokkeerd" })}><Icoon naam="Lock" size={16} />Blokkeren</button>}
          <button className="btn" title="Open de site zoals deze gebruiker ze ziet, met zijn of haar voortgang" onClick={() => startBekijken(a.uid, a.naam || a.email)}><Icoon naam="Eye" size={16} />Voortgang</button>
          <button className="btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? "Sluiten" : "Vakken"}</button>
        </div>
      </div>
      {open && (
        <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
          {a.status !== "goed" && !heeftVakken && <p className="text-sm text-slate-500">Kies de vakken en klik daarna op Goedkeuren.</p>}
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={a.alles} onChange={(e) => pas({ alles: e.target.checked })} />
            Alle vakken, ook vakken die later bijkomen
          </label>
          {!a.alles && groepeer(ALLE_VAKKEN).map(({ label: jaar, vakken: lijst }) => {
            const ids = lijst.map((v) => v.id as string);
            const alles = ids.every((id) => a.vakken.includes(id));
            return (
              <fieldset key={jaar} className="space-y-1.5">
                <legend className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{jaar}
                  <button type="button" className="font-medium normal-case tracking-normal text-teal-700 hover:underline dark:text-teal-300" onClick={() => wissel(ids, !alles)}>{alles ? "niets" : "alles"}</button>
                </legend>
                <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                  {lijst.map((v) => (
                    <label key={v.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={a.vakken.includes(v.id)} onChange={(e) => wissel([v.id], e.target.checked)} />{v.naam}
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}
          <button className="text-xs text-rose-600 hover:underline" onClick={() => { if (confirm(`De aanvraag van ${a.naam || a.email} wissen?\n\nOpent die persoon de site opnieuw, dan komt er een nieuwe aanvraag. Wil je iemand blijvend buiten houden, kies dan Blokkeren.`)) wis(); }}>Aanvraag wissen</button>
        </div>
      )}
    </li>
  );
}

export default function Beheer({ ik }: { ik: string }) {
  const [lijst, setLijst] = useState<Aanvraag[] | null>(null);
  const [fout, setFout] = useState("");
  const [filter, setFilter] = useState<Filter>("wacht");
  const [zoek, setZoek] = useState("");

  // De beheerder zelf telt als goedgekeurd (hij staat dus niet bij "Wachten").
  const laad = () => alleAanvragen().then((l) => { setLijst(l.map((a) => (a.uid === ik ? { ...a, status: "goed" as const } : a))); setFout(""); }).catch((e) => setFout(e instanceof Error ? e.message : String(e)));
  useEffect(() => { void laad(); }, []);

  const pas = (uid: string, deel: Partial<Pick<Aanvraag, "status" | "alles" | "vakken">>) => {
    setLijst((l) => l?.map((a) => (a.uid === uid ? { ...a, ...deel } : a)) ?? l);
    wijzig(uid, deel).then(() => setFout("")).catch((e) => { setFout(`Opslaan mislukt: ${e instanceof Error ? e.message : String(e)}`); void laad(); });
  };
  const wis = (uid: string) => {
    setLijst((l) => l?.filter((a) => a.uid !== uid) ?? l);
    verwijder(uid).catch((e) => { setFout(`Wissen mislukt: ${e instanceof Error ? e.message : String(e)}`); void laad(); });
  };

  const aantal = useMemo(() => {
    const n: Record<Filter, number> = { wacht: 0, goed: 0, geblokkeerd: 0, alle: lijst?.length ?? 0 };
    lijst?.forEach((a) => { n[a.status]++; });
    return n;
  }, [lijst]);
  const q = zoek.trim().toLowerCase();
  const getoond = (lijst ?? []).filter((a) => (filter === "alle" || a.status === filter) && (!q || a.naam.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)));
  const tabs: [Filter, string][] = [["wacht", "Wachten"], ["goed", "Goedgekeurd"], ["geblokkeerd", "Geblokkeerd"], ["alle", "Iedereen"]];

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl space-y-5 p-4 pb-16 md:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Beheer</p>
          <h1 className="mt-0.5 text-2xl font-bold sm:text-[1.7rem]">Gebruikers</h1>
          <p className="mt-1 text-sm text-slate-500">Wie zich aanmeldt, komt hier te staan. Pas na jouw goedkeuring kan iemand de site gebruiken, en alleen de vakken die je aanvinkt. Een wijziging is meteen opgeslagen. Met Voortgang zie je de site zoals die gebruiker ze ziet.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn" onClick={() => void laad()}>Vernieuwen</button>
          <Link to="/beheer/statistieken" className="btn"><Icoon naam="ChartSpline" size={16} />Statistieken</Link>
          <Link to="/" className="btn btn-primary">Naar de site</Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {tabs.map(([id, naam]) => (
          <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${filter === id ? "bg-teal-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800"}`}>
            {naam} <span className="opacity-70">{aantal[id]}</span>
          </button>
        ))}
        <input className="input !w-auto min-w-0 flex-1" type="search" placeholder="Zoek op naam of e-mailadres" value={zoek} onChange={(e) => setZoek(e.target.value)} aria-label="Zoek een gebruiker" />
      </div>

      {fout && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200" role="alert">{fout}</p>}
      {lijst === null && !fout && <p className="text-slate-500">Laden…</p>}
      {lijst !== null && getoond.length === 0 && (
        <p className="card text-center text-sm text-slate-500">{q ? "Niemand gevonden." : filter === "wacht" ? "Er wacht niemand op goedkeuring." : "Niemand in deze lijst."}</p>
      )}
      <ul className="space-y-3">
        {getoond.map((a) => <Rij key={a.uid} a={a} ik={a.uid === ik} pas={(deel) => pas(a.uid, deel)} wis={() => wis(a.uid)} />)}
      </ul>
    </main>
  );
}
