// "Mijn vakken": het startscherm. Per vak wat er vandaag te doen is en hoever je staat.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../state";
import { useKaarten, vandaagStart } from "../lib/hooks";
import { planSessie } from "../lib/sessie";
import { berekenPlanning } from "../lib/planning";
import type { Vak } from "../lib/vakken";
import { BUITEN_EXAMEN, kaartId, laadAnki, useBoek } from "../vakken/anatomie/anki";
import { OPLEIDINGEN, VAKKEN, groepeer, opleidingVan, type Opleiding, type VakInfo } from "../vakken/register";
import Icoon, { type IcoonNaam } from "../components/Icoon";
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
import { db } from "../lib/db";
import { useEpiInstellingen } from "../vakken/epidemiologie/opslag";
import { useSpijsInstellingen } from "../vakken/spijs/opslag";
import { binnenSelectie as ademSelectie, planAdem, useAdemInstellingen } from "../vakken/adem/opslag";
import { ONCO_SPECS } from "../vakken/oncologie/kaarten";
import { binnenSelectie as oncoSelectie, planOnco, useOncoInstellingen, leesOudVak } from "../vakken/oncologie/opslag";
import { HISTO_SPECS } from "../vakken/histologie/kaarten";
import { planHisto, useHistoInstellingen } from "../vakken/histologie/opslag";

/** null zolang er nog geladen wordt; dagen is null voor een vak zonder examenplanning.
 *  `lezen`: vak zonder dagelijkse sessie (nog): gestart/totaal tellen begrepen secties en de knop gaat naar Lezen. */
type Stand = { vandaag: number; gestart: number; totaal: number; dagen: number | null; lezen?: string } | null;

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

/** Heelkundig zorgtraject: nog geen vragenbank; de stand telt de trainers (lui geladen). */
function useZorg(): Stand {
  const [data, setData] = useState<{ vandaag: number; gestart: number; totaal: number; examendatum: string } | null>(null);
  useEffect(() => {
    // dynamisch: de vragenbank van dit vak blijft zo uit de hoofdbundel
    void Promise.all([import("../vakken/zorgtraject/laad"), import("../vakken/zorgtraject/kaarten"), import("../vakken/zorgtraject/opslag"), db.kv.get("zorg:instellingen")]).then(async ([l, k, o, kv]) => {
      const inst = { ...o.ZORG_STANDAARD, ...(kv?.value as object | undefined) };
      const [plan, gestart] = await Promise.all([l.laadPlan(inst), db.kaarten.where("id").startsWith("zt:").count()]);
      setData({ vandaag: plan.volgorde.length, gestart, totaal: k.FSRS_IDS.length, examendatum: inst.examendatum });
    });
  }, []);
  return useMemo(() => {
    if (!data) return null;
    const dagen = data.examendatum ? Math.max(0, Math.ceil((new Date(data.examendatum).getTime() - Date.now()) / 86_400_000)) : null;
    return { vandaag: data.vandaag, gestart: data.gestart, totaal: data.totaal, dagen };
  }, [data]);
}

/** Ziekteleer spijsvertering plant per concept, zoals epidemiologie; de vragenbank wordt lui geladen. */
function useSpijs(): Stand {
  const { kaarten, klaar } = useKaarten(0, "spijs");
  const [inst, , instKlaar] = useSpijsInstellingen();
  const [data, setData] = useState<{ vandaag: number; concepten: { id: string; hoofdstuk: string }[] } | null>(null);
  useEffect(() => {
    if (!instKlaar) return;
    void Promise.all([import("../vakken/spijs/laad"), import("../vakken/spijs/kaarten")]).then(([l, k]) =>
      l.laadPlan(inst).then((p) => setData({ vandaag: p.volgorde.length, concepten: k.K.concepten.map((s) => ({ id: s.id, hoofdstuk: s.hoofdstuk })) })),
    );
  }, [instKlaar, inst]);
  return useMemo(() => {
    if (!klaar || !instKlaar || data === null) return null;
    const ids = data.concepten.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    const uit = stand(data.vandaag, ids, kaarten.map((k) => k.id), inst.examendatum, inst.startdatum)!;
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

/** Filosofie (fase 1): nog geen sessie; de stand telt de begrepen secties van H1–H11 (samenvatting lui geladen). */
function useFilo(): Stand {
  const [s, setS] = useState<Stand>(null);
  useEffect(() => {
    void Promise.all([import("../vakken/filosofie/inhoud"), import("../vakken/filosofie/opslag"), db.kv.get("filo:gelezen"), db.kv.get("filo:instellingen")]).then(([i, o, lees, kv]) => {
      const gelezen = (lees?.value ?? {}) as Record<string, { begrepen?: number }>;
      const inst = { ...o.FILO_STANDAARD, ...(kv?.value as object | undefined) };
      const secties = i.LEERSTOF.flatMap((h) => h.secties);
      setS({ vandaag: 0, gestart: secties.filter((x) => gelezen[x.id]?.begrepen).length, totaal: secties.length, dagen: o.dagenTot(inst.examendatum), lezen: "/filo/lezen" });
    });
  }, []);
  return s;
}

/** Anatomie II heeft alleen flashcards: geen dagelijkse sessie en geen examendatum. */
function useAnatomie2(): Stand {
  const [ids, setIds] = useState<string[] | null>(null);
  const [boek, , klaar] = useBoek();
  useEffect(() => { void laadAnki().then((k) => setIds(k.filter((x) => BUITEN_EXAMEN.test(x.h)).map(kaartId))); }, []);
  return ids && klaar ? { vandaag: 0, gestart: ids.filter((id) => boek[id]).length, totaal: ids.length, dagen: null } : null;
}

/** Een nieuw vak moet hier zijn stand aanleveren; TypeScript dwingt dat af. */
const STAND: Record<Vak, () => Stand> = { anatomie: useAnatomie, anatomie2: useAnatomie2, biochemie: useBio, celbiologie: useCel, histologie: useHisto, psychologie: usePsy, nefro: useNefro, adem: useAdem, biostatistiek: useBiostat, oncologie: useOnco, epidemiologie: useEpi, zorgtraject: useZorg, spijs: useSpijs, filosofie: useFilo };

function VakKaart({ vak }: { vak: VakInfo }) {
  const useStand = STAND[vak.id];
  const s = useStand();
  const procent = s && s.totaal ? Math.round((s.gestart / s.totaal) * 100) : 0;
  const oefen = vak.paginas.find((p) => p.label === "Oefenen")?.to;
  return (
    <li data-vak={vak.id} className="card group relative flex flex-col gap-4 !p-5 transition duration-200 hover:border-slate-300 hover:shadow-[var(--shadow-kaart-hover)] dark:hover:border-slate-700">
      <Link to={vak.basis} className="flex items-start gap-3.5 rounded-xl after:absolute after:inset-0 after:rounded-2xl">
        <span className="vak-badge h-11 w-11 rounded-xl"><Icoon naam={vak.icon} size={22} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17px] font-bold leading-snug tracking-tight">{vak.naam}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-slate-500 dark:text-slate-400">{vak.uitleg}</span>
        </span>
        {s && s.dagen !== null && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300" title={`Examen over ${s.dagen} dagen`}>{s.dagen} d</span>}
      </Link>
      <div className="mt-auto">
        <div className="mb-1.5 flex items-baseline justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{s ? `${s.gestart} van ${s.totaal} ${s.lezen ? "secties begrepen" : "gestart"}` : "Laden…"}</span>
          <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">{s ? `${procent} %` : ""}</span>
        </div>
        <div className="balk" role="progressbar" aria-valuenow={procent} aria-valuemin={0} aria-valuemax={100} aria-label={`Voortgang ${vak.naam}`}>
          <div className="vak-balk" style={{ width: `${procent}%` }} />
        </div>
      </div>
      <div className="relative z-10 flex gap-2">
        {vak.id === "anatomie2" ? (
          <Link to={vak.basis} className="btn flex-1">Flashcards openen</Link>
        ) : s?.lezen ? (
          <Link to={s.lezen} className="btn flex-1"><Icoon naam="BookOpen" size={16} />Verder lezen</Link>
        ) : (<>
          {s && s.vandaag > 0 ? (
            <Link to={vak.sessie} className="btn btn-primary flex-1">Start sessie<span className="rounded-full bg-white/20 px-1.5 text-xs tabular-nums">{s.vandaag}</span></Link>
          ) : (
            <Link to={vak.basis} className="btn flex-1">{s ? <><Icoon naam="Check" size={16} className="text-emerald-600" />Vandaag klaar</> : "Openen"}</Link>
          )}
          {oefen && <Link to={oefen} className="btn">Oefenen</Link>}
        </>)}
      </div>
    </li>
  );
}

/** Eén kaart bovenaan: het vak waar je het laatst mee bezig was. */
function Verder({ vak }: { vak: VakInfo }) {
  const useStand = STAND[vak.id];
  const s = useStand();
  const teDoen = s && s.vandaag > 0;
  return (
    <section data-vak={vak.id} className="card flex flex-col gap-4 !p-5 sm:flex-row sm:items-center" aria-label="Verder waar je gebleven was">
      <span className="vak-badge h-12 w-12 rounded-2xl"><Icoon naam={vak.icon} size={24} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-500 dark:text-slate-400">Verder waar je gebleven was</p>
        <p className="font-display text-xl font-bold tracking-tight">{vak.naam}</p>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{!s ? "Laden…" : s.lezen ? `Nog geen dagelijkse sessie · ${s.gestart} van ${s.totaal} secties begrepen` : teDoen ? `${s.vandaag} kaarten klaar voor vandaag${s.dagen === null ? "" : ` · examen over ${s.dagen} dagen`}` : "Voor vandaag is alles gedaan"}</p>
      </div>
      <div className="flex gap-2">
        <Link to={vak.basis} className="btn">Open vak</Link>
        {s?.lezen && <Link to={s.lezen} className="btn btn-primary">Verder lezen<Icoon naam="ArrowRight" size={16} /></Link>}
        {teDoen && vak.id !== "anatomie2" && <Link to={vak.sessie} className="btn btn-primary">Start dagelijkse sessie<Icoon naam="ArrowRight" size={16} /></Link>}
      </div>
    </section>
  );
}

/** Welke opleiding staat open bij het kiezen: die van je gevolgde vakken (de meeste), anders geneeskunde. */
function standaardOpleiding(gevolgd: string[] | null): Opleiding {
  if (!gevolgd) return "geneeskunde";
  const tel = (o: Opleiding) => VAKKEN.filter((v) => opleidingVan(v) === o && gevolgd.includes(v.id)).length;
  return OPLEIDINGEN.map((o) => o.id).sort((x, y) => tel(y) - tel(x))[0];
}

/** Aanvinken welke vakken je volgt: eerst de opleiding, dan de vakken. Alleen die staan op het beginscherm en in de zijbalk. */
function KiesVakken({ gevolgd, standaard, zet, klaar }: { gevolgd: string[]; standaard: Opleiding; zet: (ids: string[]) => void; klaar: () => void }) {
  const [opleiding, setOpleiding] = useState<Opleiding>(standaard);
  const wissel = (ids: string[], aan: boolean) => zet(VAKKEN.map((v) => v.id as string).filter((id) => (ids.includes(id) ? aan : gevolgd.includes(id))));
  const groepen = groepeer(VAKKEN.filter((v) => opleidingVan(v) === opleiding));
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Beginscherm</p>
          <h1 className="mt-1 text-3xl font-bold">Welke vakken volg je?</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Kies je opleiding en vink je vakken aan. Alleen die staan op je beginscherm en in de zijbalk. Je voortgang in de andere vakken blijft bewaard.</p>
        </div>
        <button className="btn btn-primary" onClick={klaar}><Icoon naam="Check" size={16} />Klaar · {gevolgd.length} {gevolgd.length === 1 ? "vak" : "vakken"}</button>
      </header>
      <div role="tablist" aria-label="Opleiding" className="inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/70">
        {OPLEIDINGEN.map((o) => {
          const aan = o.id === opleiding;
          const n = VAKKEN.filter((v) => opleidingVan(v) === o.id && gevolgd.includes(v.id)).length;
          return (
            <button key={o.id} type="button" role="tab" aria-selected={aan} onClick={() => setOpleiding(o.id)}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${aan ? "bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`}>
              <Icoon naam={o.id === "tandheelkunde" ? "Smile" : "Stethoscope"} size={16} />{o.naam}
              {n > 0 && <span className="rounded-full bg-teal-600 px-1.5 text-[11px] tabular-nums text-white">{n}</span>}
            </button>
          );
        })}
      </div>
      {groepen.map((g) => {
        const ids = g.vakken.map((v) => v.id as string);
        const alles = ids.every((id) => gevolgd.includes(id));
        return (
          <section key={g.sleutel} className="space-y-3" aria-label={g.naam}>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold">{g.naam}</h2>
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" aria-hidden />
              <button className="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => wissel(ids, !alles)}>{alles ? "Niets van dit jaar" : "Alles van dit jaar"}</button>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {g.vakken.map((v) => {
                const aan = gevolgd.includes(v.id);
                return (
                  <li key={v.id} data-vak={v.id}>
                    <button type="button" role="checkbox" aria-checked={aan} onClick={() => wissel([v.id], !aan)}
                      className={`card flex w-full cursor-pointer items-center gap-3 !p-4 text-left transition ${aan ? "!border-teal-500 ring-2 ring-teal-500/20" : "opacity-70 hover:opacity-100"}`}>
                      <span className="vak-badge h-10 w-10 rounded-xl"><Icoon naam={v.icon} size={20} /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{v.naam}</span><span className="block truncate text-xs text-slate-500 dark:text-slate-400">{v.uitleg}</span></span>
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${aan ? "border-teal-600 bg-teal-600 text-white" : "border-slate-300 text-transparent dark:border-slate-600"}`}><Icoon naam="Check" size={14} /></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

const groet = () => { const u = new Date().getHours(); return u < 6 ? "Goedenacht" : u < 12 ? "Goedemorgen" : u < 18 ? "Goedemiddag" : "Goedenavond"; };

const MEER: { to: string; icon: IcoonNaam; titel: string; uitleg: string }[] = [
  { to: "/analyse", icon: "History", titel: "Oud examen analyse", uitleg: "Wat komt terug op de examens?" },
  { to: "/examen?gecombineerd=1", icon: "ClipboardCheck", titel: "Gecombineerd examen", uitleg: "Anatomie I + Histologie samen" },
  { to: "/zoek", icon: "Search", titel: "Zoeken", uitleg: "In alle samenvattingen" },
  { to: "/instellingen", icon: "Settings", titel: "Instellingen", uitleg: "Thema, account en back-up" },
];

export default function VakkenPage() {
  const { inst, setInst, klaar } = useApp();
  const [params, setParams] = useSearchParams();
  const kies = params.get("kies") === "1";
  const alle = VAKKEN.map((v) => v.id as string);
  const gevolgd = inst.gevolgd ?? alle;
  const mijn = VAKKEN.filter((v) => gevolgd.includes(v.id));
  // verder waar je gebleven was (alleen als je dat vak volgt)
  const laatste = mijn.find((v) => v.id === (typeof localStorage === "undefined" ? null : localStorage.getItem("vak")));
  if (!klaar) return <p className="text-slate-500">Laden…</p>;
  if (kies) return <KiesVakken gevolgd={gevolgd} standaard={standaardOpleiding(inst.gevolgd)} zet={(ids) => void setInst({ gevolgd: ids })} klaar={() => { if (!inst.gevolgd) void setInst({ gevolgd }); setParams({}); }} />;
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">{new Date().toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{groet()}</h1>
        </div>
        <Link to="/?kies=1" className="btn"><Icoon naam="SlidersHorizontal" size={16} />Vakken kiezen</Link>
      </header>

      {laatste && <Verder key={laatste.id} vak={laatste} />}

      {!inst.gevolgd && (
        <section className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 dark:border-teal-500/30 dark:bg-teal-500/10 sm:flex-row sm:items-center">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white"><Icoon naam="SlidersHorizontal" size={18} /></span>
          <p className="min-w-0 flex-1 text-sm"><b>Je ziet nu alle {VAKKEN.length} vakken.</b> Kies de vakken die je dit jaar volgt, dan blijven je beginscherm en de zijbalk overzichtelijk.</p>
          <div className="flex gap-2">
            <button className="btn" onClick={() => void setInst({ gevolgd: alle })}>Alles houden</button>
            <Link to="/?kies=1" className="btn btn-primary">Vakken kiezen</Link>
          </div>
        </section>
      )}

      {mijn.length === 0 && (
        <section className="card !p-8 text-center">
          <p className="font-display text-xl font-bold">Je volgt nog geen vakken</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Vink aan welke vakken je wil zien.</p>
          <Link to="/?kies=1" className="btn btn-primary mt-4">Vakken kiezen</Link>
        </section>
      )}

      {groepeer(mijn).map((g) => (
        <section key={g.sleutel} className="space-y-3" aria-label={g.naam}>
          <div className="flex items-baseline gap-3">
            <h2 className="text-lg font-bold">{g.naam}</h2>
            <span className="text-sm text-slate-500 dark:text-slate-400">{g.vakken.length} {g.vakken.length === 1 ? "vak" : "vakken"}</span>
            <span className="h-px flex-1 self-center bg-slate-200 dark:bg-slate-800" aria-hidden />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{g.vakken.map((v) => <VakKaart key={v.id} vak={v} />)}</ul>
        </section>
      ))}

      <section className="space-y-3" aria-label="Meer">
        <div className="flex items-baseline gap-3"><h2 className="text-lg font-bold">Meer</h2><span className="h-px flex-1 self-center bg-slate-200 dark:bg-slate-800" aria-hidden /></div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {MEER.map((m) => (
            <Link key={m.to} to={m.to} className="card flex items-center gap-3 !p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><Icoon naam={m.icon} size={18} /></span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold">{m.titel}</span><span className="block truncate text-xs text-slate-500 dark:text-slate-400">{m.uitleg}</span></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
