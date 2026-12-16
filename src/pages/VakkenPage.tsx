// "Mijn vakken": het startscherm. Per vak wat er vandaag te doen is en hoever je staat.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../state";
import { useKaarten, vandaagStart } from "../lib/hooks";
import { planSessie } from "../lib/sessie";
import { berekenPlanning } from "../lib/planning";
import type { Vak } from "../lib/vakken";
import { BUITEN_EXAMEN, kaartId, laadAnki, useBoek } from "../vakken/anatomie/anki";
import { VAKKEN, type VakInfo } from "../vakken/register";
import { BIO_SPECS } from "../vakken/biochemie/kaarten";
import { planBio, useBioInstellingen, useLeesStatus } from "../vakken/biochemie/opslag";
import { PSY_SPECS } from "../vakken/psychologie/kaarten";
import { binnenSelectie, planPsy, usePsyInstellingen } from "../vakken/psychologie/opslag";
import { CEL_SPECS } from "../vakken/celbiologie/kaarten";
import { planCel, useCelInstellingen } from "../vakken/celbiologie/opslag";
import { NEFRO_SPECS } from "../vakken/nefro/kaarten";
import { binnenSelectie as nefroSelectie, planNefro, useNefroInstellingen } from "../vakken/nefro/opslag";
import { ADEM_SPECS } from "../vakken/adem/kaarten";
import { CONCEPT_SPECS as BIOSTAT_CONCEPTEN } from "../vakken/biostatistiek/kaarten";
import { laadPlan as laadBiostatPlan } from "../vakken/biostatistiek/laad";
import { useBiostatInstellingen } from "../vakken/biostatistiek/opslag";
import { useEpiInstellingen } from "../vakken/epidemiologie/opslag";
import { binnenSelectie as ademSelectie, planAdem, useAdemInstellingen } from "../vakken/adem/opslag";
import { ONCO_SPECS } from "../vakken/oncologie/kaarten";
import { binnenSelectie as oncoSelectie, planOnco, useOncoInstellingen, leesOudVak } from "../vakken/oncologie/opslag";
import { HISTO_SPECS } from "../vakken/histologie/kaarten";
import { planHisto, useHistoInstellingen } from "../vakken/histologie/opslag";

/** null zolang er nog geladen wordt; dagen is null voor een vak zonder examenplanning */
type Stand = { vandaag: number; gestart: number; totaal: number; dagen: number | null } | null;

function stand(vandaag: number, ids: string[], gestarteIds: string[], examendatum: string, startdatum: string): Stand {
  const alle = new Set(ids);
  const gestart = gestarteIds.filter((id) => alle.has(id)).length;
  return { vandaag, gestart, totaal: alle.size, dagen: berekenPlanning(alle.size, gestart, examendatum, startdatum, new Date()).dagenTotExamen };
}

function useAnatomie(): Stand {
  const { specs, inst, klaar: instKlaar } = useApp();
  const { kaarten, map, klaar } = useKaarten();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const nieuwVandaag = kaarten.filter((k) => k.eersteKeer >= vandaagStart()).length;
    const plan = planSessie({ specs, kaarten: map, now: new Date(), nieuwPerDag: inst.nieuwPerDag, nieuwVandaagGedaan: nieuwVandaag, maxPerSessie: inst.maxPerSessie, extraZwak: inst.extraZwak, hoofdstukken: inst.hoofdstukken });
    return stand(plan.volgorde.length, specs.filter((s) => s.fsrs).map((s) => s.id), kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, specs, inst]);
}

function useBio(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "biochemie");
  const [inst, , instKlaar] = useBioInstellingen();
  const [gelezen, , leesKlaar] = useLeesStatus();
  return useMemo(() => {
    if (!klaar || !instKlaar || !leesKlaar) return null;
    const ids = BIO_SPECS.filter((s) => s.fsrs && (!inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk))).map((s) => s.id);
    return stand(planBio(inst, map, gelezen).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, leesKlaar, kaarten, inst, gelezen]);
}

function useCel(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "celbiologie");
  const [inst, , instKlaar] = useCelInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = CEL_SPECS.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    return stand(planCel(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}

function useHisto(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "histologie");
  const [inst, , instKlaar] = useHistoInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = HISTO_SPECS.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    return stand(planHisto(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}

function usePsy(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "psychologie");
  const [inst, , instKlaar] = usePsyInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = PSY_SPECS.filter((s) => binnenSelectie(s, inst)).map((s) => s.id);
    return stand(planPsy(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}

function useAdem(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "adem");
  const [inst, , instKlaar] = useAdemInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = ADEM_SPECS.filter((s) => ademSelectie(s, inst)).map((s) => s.id);
    const uit = stand(planAdem(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
    // zonder examendatum is er geen aftelling
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, instKlaar, kaarten, inst]);
}

function useOnco(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "oncologie");
  const [inst, , instKlaar] = useOncoInstellingen();
  const [oud, setOud] = useState<boolean | null>(null);
  useEffect(() => { void leesOudVak().then(setOud); }, []);
  return useMemo(() => {
    if (!klaar || !instKlaar || oud === null) return null;
    const ids = ONCO_SPECS.filter((s) => oncoSelectie(s, inst, oud)).map((s) => s.id);
    const uit = stand(planOnco(inst, map, oud).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, instKlaar, kaarten, inst, oud]);
}

/** Biostatistiek plant per concept: gestart en totaal tellen concepten. */
function useBiostat(): Stand {
  const { kaarten, klaar } = useKaarten(0, "biostatistiek");
  const [inst, , instKlaar] = useBiostatInstellingen();
  const [vandaag, setVandaag] = useState<number | null>(null);
  useEffect(() => {
    if (instKlaar) void laadBiostatPlan(inst).then((p) => setVandaag(p.volgorde.length));
  }, [instKlaar, inst]);
  return useMemo(() => {
    if (!klaar || !instKlaar || vandaag === null) return null;
    const ids = BIOSTAT_CONCEPTEN.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    const uit = stand(vandaag, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, instKlaar, kaarten, inst, vandaag]);
}

/** Epidemiologie plant ook per concept. */
function useEpi(): Stand {
  const { kaarten, klaar } = useKaarten(0, "epidemiologie");
  const [inst, , instKlaar] = useEpiInstellingen();
  // de vragenbank van epidemiologie wordt pas hier (lui) geladen, niet in de hoofdbundel
  const [data, setData] = useState<{ vandaag: number; concepten: { id: string; hoofdstuk: string }[] } | null>(null);
  useEffect(() => {
    if (!instKlaar) return;
    void Promise.all([import("../vakken/epidemiologie/laad"), import("../vakken/epidemiologie/kaarten")]).then(([l, k]) =>
      l.laadPlan(inst).then((p) => setData({ vandaag: p.volgorde.length, concepten: k.CONCEPT_SPECS.map((s) => ({ id: s.id, hoofdstuk: s.hoofdstuk })) })),
    );
  }, [instKlaar, inst]);
  return useMemo(() => {
    if (!klaar || !instKlaar || data === null) return null;
    const vandaag = data.vandaag;
    const ids = data.concepten.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    const uit = stand(vandaag, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, instKlaar, kaarten, inst, data]);
}

function useNefro(): Stand {
  const { kaarten, map, klaar } = useKaarten(0, "nefro");
  const [inst, , instKlaar] = useNefroInstellingen();
  return useMemo(() => {
    if (!klaar || !instKlaar) return null;
    const ids = NEFRO_SPECS.filter((s) => nefroSelectie(s, inst)).map((s) => s.id);
    return stand(planNefro(inst, map).volgorde.length, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum);
  }, [klaar, instKlaar, kaarten, inst]);
}

/** Anatomie II heeft alleen flashcards: geen dagelijkse sessie en geen examendatum. */
function useAnatomie2(): Stand {
  const [ids, setIds] = useState<string[] | null>(null);
  const [boek, , klaar] = useBoek();
  useEffect(() => { void laadAnki().then((k) => setIds(k.filter((x) => BUITEN_EXAMEN.test(x.h)).map(kaartId))); }, []);
  return ids && klaar ? { vandaag: 0, gestart: ids.filter((id) => boek[id]).length, totaal: ids.length, dagen: null } : null;
}

/** Een nieuw vak moet hier zijn stand aanleveren; TypeScript dwingt dat af. */
const STAND: Record<Vak, () => Stand> = { anatomie: useAnatomie, anatomie2: useAnatomie2, biochemie: useBio, celbiologie: useCel, histologie: useHisto, psychologie: usePsy, nefro: useNefro, adem: useAdem, biostatistiek: useBiostat, oncologie: useOnco, epidemiologie: useEpi };

function VakKaart({ vak }: { vak: VakInfo }) {
  const useStand = STAND[vak.id];
  const s = useStand();
  const procent = s && s.totaal ? Math.round((s.gestart / s.totaal) * 100) : 0;
  return (
    <li data-vak={vak.id} className="card flex flex-col gap-3">
      <Link to={vak.basis} className="flex items-center gap-3 rounded-lg">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-2xl dark:bg-teal-900/50" aria-hidden>{vak.icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold leading-tight">{vak.naam}{vak.jaar && <span className="chip ml-2 align-middle font-normal">{vak.jaar}</span>}</span>
          <span className="block text-sm text-slate-500 dark:text-slate-400">{vak.uitleg}</span>
        </span>
        <span className="text-slate-400" aria-hidden>›</span>
      </Link>
      <div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700" role="progressbar" aria-valuenow={procent} aria-valuemin={0} aria-valuemax={100} aria-label={`Voortgang ${vak.naam}`}>
          <div className="h-full rounded-full bg-teal-600" style={{ width: `${procent}%` }} />
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s ? `${s.gestart} van ${s.totaal} kaarten gestart${s.dagen === null ? "" : ` · examen over ${s.dagen} dagen`}` : "Laden…"}</p>
      </div>
      <div className="mt-auto flex gap-2">
        {vak.id === "anatomie2" ? (
          <Link to={vak.basis} className="btn flex-1">Flashcards openen</Link>
        ) : (<>
        {s && s.vandaag > 0 ? (
          <Link to={vak.sessie} className="btn btn-primary flex-1">Start sessie · {s.vandaag}</Link>
        ) : (
          <Link to={vak.basis} className="btn flex-1">{s ? "Vandaag klaar 🎉" : "Openen"}</Link>
        )}
        <Link to={vak.paginas.find((p) => p.label === "Oefenen")?.to ?? vak.basis} className="btn">Oefenen</Link>
        </>)}
      </div>
    </li>
  );
}

export default function VakkenPage() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Mijn vakken</h1>
        <p className="text-slate-600 dark:text-slate-400">{new Date().toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" })}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">{VAKKEN.map((v) => <VakKaart key={v.id} vak={v} />)}</ul>
      <p className="text-sm"><Link className="underline" to="/examen?gecombineerd=1">Gecombineerd examen Anatomie I + Histologie</Link> · <Link className="underline" to="/instellingen">Instellingen en back-up</Link></p>
    </div>
  );
}
