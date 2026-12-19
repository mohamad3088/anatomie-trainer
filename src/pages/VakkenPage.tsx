// "Mijn vakken": het startscherm. Per vak wat er vandaag te doen is en hoever je staat.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../state";
import { useKaarten, vandaagStart } from "../lib/hooks";
import { planSessie } from "../lib/sessie";
import { berekenPlanning } from "../lib/planning";
import type { Vak } from "../lib/vakken";
import { BUITEN_EXAMEN, kaartId, laadAnki, useBoek } from "../vakken/anatomie/anki";
import { OPLEIDINGEN, VAKKEN, gevolgdeVakken, groepeer, keuzeGemaakt, opleidingVan, zetKeuze, type Opleiding, type VakInfo } from "../vakken/register";
import { OpleidingSchakelaar, useOpleiding } from "../components/Opleiding";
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
import { useThkInstellingen } from "../vakken/ontleedkunde-thk/opslag";
import { useThkBioInstellingen } from "../vakken/biologie-thk/opslag";
import { binnenSelectie as ademSelectie, planAdem, useAdemInstellingen } from "../vakken/adem/opslag";
import { ONCO_SPECS } from "../vakken/oncologie/kaarten";
import { binnenSelectie as oncoSelectie, planOnco, useOncoInstellingen, leesOudVak } from "../vakken/oncologie/opslag";
import { HISTO_SPECS } from "../vakken/histologie/kaarten";
import { planHisto, useHistoInstellingen } from "../vakken/histologie/opslag";

/** null zolang er nog geladen wordt; dagen is null voor een vak zonder examenplanning.
 * `eenheid` vervangt "gestart" (bv. "secties gelezen"); `zonderSessie` = het vak heeft nog geen dagelijkse sessie. */
type Stand = { vandaag: number; gestart: number; totaal: number; dagen: number | null; eenheid?: string; zonderSessie?: boolean } | null;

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

/** Medische praktijkvoering plant per concept, zoals epidemiologie; de vragenbank wordt lui geladen. */
function useMpv(): Stand {
  const [data, setData] = useState<{ vandaag: number; gestart: number; totaal: number; examendatum: string } | null>(null);
  useEffect(() => {
    // dynamisch: de vragenbank van dit vak blijft zo uit de hoofdbundel
    void Promise.all([import("../vakken/mpv/laad"), import("../vakken/mpv/kaarten"), import("../vakken/mpv/opslag"), db.kv.get("mpv:instellingen")]).then(async ([l, k, o, kv]) => {
      const inst = { ...o.MPV_STANDAARD, ...(kv?.value as object | undefined) };
      const [plan, gestart] = await Promise.all([l.laadPlan(inst), db.kaarten.where("id").startsWith("mp:concept:").count()]);
      setData({ vandaag: plan.volgorde.length, gestart, totaal: k.CONCEPT_IDS.length, examendatum: inst.examendatum });
    });
  }, []);
  return useMemo(() => {
    if (!data) return null;
    const dagen = data.examendatum ? Math.max(0, Math.ceil((new Date(data.examendatum).getTime() - Date.now()) / 86_400_000)) : null;
    return { vandaag: data.vandaag, gestart: data.gestart, totaal: data.totaal, dagen, eenheid: "concepten" };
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

/** Biologie THK: sessie per concept (bt:concept:*); plan en concepten worden lui geladen. */
function useThkBio(): Stand {
  const [inst, , instKlaar] = useThkBioInstellingen();
  const [data, setData] = useState<{ vandaag: number; ids: string[]; gestart: string[] } | null>(null);
  useEffect(() => {
    if (!instKlaar) return;
    void import("../vakken/biologie-thk/laad").then((l) => l.laadPlan(inst)).then((r) =>
      setData({ vandaag: r.plan.volgorde.length, ids: r.concepten.map((c) => `bt:concept:${c.id}`), gestart: r.kaarten.map((k) => k.id) }));
  }, [instKlaar, inst]);
  return useMemo(() => {
    if (!instKlaar || data === null) return null;
    const uit = stand(data.vandaag, data.ids, data.gestart, inst.examendatum, inst.startdatum)!;
    return inst.examendatum ? uit : { ...uit, dagen: null };
  }, [instKlaar, inst, data]);
}


/** Ontleedkunde THK: FSRS per kaart; de kaarten (databank + generator) worden lui geladen. */
function useThk(): Stand {
  const { kaarten, klaar } = useKaarten(0, "ontleedkunde-thk");
  const [inst, , instKlaar] = useThkInstellingen();
  const [data, setData] = useState<{ vandaag: number; ids: { id: string; hoofdstuk: string }[] } | null>(null);
  useEffect(() => {
    if (!instKlaar) return;
    void Promise.all([import("../vakken/ontleedkunde-thk/laad"), import("../vakken/ontleedkunde-thk/kaarten")]).then(([l, k]) =>
      l.laadPlan(inst).then((p) => setData({ vandaag: p.volgorde.length, ids: k.SPECS.filter((s) => s.fsrs && s.herkomst !== "fc").map((s) => ({ id: s.id, hoofdstuk: s.hoofdstuk })) })),
    );
  }, [instKlaar, inst]);
  return useMemo(() => {
    if (!klaar || !instKlaar || data === null) return null;
    const ids = data.ids.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)).map((s) => s.id);
    const uit = stand(data.vandaag, ids, kaarten.map((k) => k.id), inst.examendatum, new Date().toISOString().slice(0, 10))!;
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

/** Preventieve mondzorg plant per concept, zoals biostatistiek; plan en vragen worden lui geladen. */
function useMondzorg(): Stand {
  const [data, setData] = useState<{ vandaag: number; gestart: number; totaal: number; examendatum: string } | null>(null);
  useEffect(() => {
    // dynamisch: de vragen van dit vak blijven zo uit de hoofdbundel van deze pagina
    void Promise.all([import("../vakken/mondzorg/laad"), import("../vakken/mondzorg/alle"), import("../vakken/mondzorg/opslag"), import("../vakken/mondzorg/inhoud"), db.kv.get("pmz:instellingen")]).then(async ([l, a, o, i, inst]) => {
      const instellingen = { ...o.PMZ_STANDAARD, ...((inst?.value as object | undefined) ?? {}) };
      const [plan, d] = await Promise.all([l.laadPlan(instellingen), l.laadData()]);
      setData({ vandaag: plan.volgorde.length, gestart: d.kaarten.size, totaal: a.ACTIEVE_CONCEPTEN.length, examendatum: instellingen.examendatum || i.EXAMEN.datum });
    });
  }, []);
  return useMemo(() => {
    if (!data) return null;
    const [y, m, d] = data.examendatum.split("-").map(Number);
    const dagen = Math.max(0, Math.ceil((new Date(y, m - 1, d).getTime() - Date.now()) / 86_400_000));
    return { vandaag: data.vandaag, gestart: data.gestart, totaal: data.totaal, dagen };
  }, [data]);
}

/** Anatomie II heeft alleen flashcards: geen dagelijkse sessie en geen examendatum. */
function useAnatomie2(): Stand {
  const [ids, setIds] = useState<string[] | null>(null);
  const [boek, , klaar] = useBoek();
  useEffect(() => { void laadAnki().then((k) => setIds(k.filter((x) => BUITEN_EXAMEN.test(x.h)).map(kaartId))); }, []);
  return ids && klaar ? { vandaag: 0, gestart: ids.filter((id) => boek[id]).length, totaal: ids.length, dagen: null } : null;
}

/** Biofysica (tandheelkunde): de stand wordt lui geladen (samenvatting buiten de hoofdbundel); fase 1 telt gelezen secties. */
function useBiofys(): Stand {
  const [s, setS] = useState<Stand>(null);
  useEffect(() => { void import("../vakken/biofysica/stand").then((m) => m.laadStand()).then(setS); }, []);
  return s;
}

/** Morfologie der tanden: de stand wordt lui geladen (inhoud en kaarten blijven uit de hoofdbundel). */
function useMorf(): Stand {
  const [data, setData] = useState<Stand>(null);
  useEffect(() => {
    void import("../vakken/morfologie/stand").then((m) => m.laadStand()).then(setData);
  }, []);
  return data;
}

/** Tandheelkunde – Biostatistiek: FSRS per concept (tbs:concept:*); plan en kaarten worden lui geladen (kv "thkbs:*"). */
function useThkBiostat(): Stand {
  const { kaarten, klaar } = useKaarten(0, "thk-biostatistiek");
  const [data, setData] = useState<{ vandaag: number; ids: string[]; examendatum: string; startdatum: string } | null>(null);
  useEffect(() => {
    void Promise.all([import("../vakken/thk-biostatistiek/laad"), import("../vakken/thk-biostatistiek/bank"), import("../vakken/thk-biostatistiek/opslag"), db.kv.get("thkbs:instellingen")]).then(([l, k, o, kv]) => {
      const inst = { ...o.THKBS_STANDAARD, ...(kv?.value as object | undefined) };
      void l.laadPlan(inst).then((p) => setData({ vandaag: p.volgorde.length, ids: k.K.concepten.filter((s) => !inst.blokken || inst.blokken.includes(s.blok)).map((s) => s.id), examendatum: inst.examendatum, startdatum: inst.startdatum }));
    });
  }, []);
  return useMemo(() => {
    if (!klaar || data === null) return null;
    const uit = stand(data.vandaag, data.ids, kaarten.map((k) => k.id), data.examendatum, data.startdatum)!;
    return data.examendatum ? uit : { ...uit, dagen: null };
  }, [klaar, kaarten, data]);
}

/** Chemie (tandheelkunde): FSRS per kaart; kaarten, plan en instellingen worden lui geladen. */
function useChem(): Stand {
  const [s, setS] = useState<Stand>(null);
  useEffect(() => {
    void Promise.all([import("../vakken/chemie/laad"), import("../vakken/chemie/opslag"), db.kv.get("chem:instellingen")]).then(([l, o, kv]) => {
      const inst = { ...o.CHEM_STANDAARD, ...(kv?.value as object | undefined) };
      return l.laadPlan(inst).then(({ plan, gestart }) => {
        const ids = l.SESSIE_KAARTEN.filter((k) => !inst.hoofdstukken || inst.hoofdstukken.includes(k.hoofdstuk)).map((k) => k.id);
        setS(stand(plan.volgorde.length, ids, gestart, inst.examendatum || "2027-01-07", inst.startdatum));
      });
    });
  }, []);
  return s;
}

/** Filosofie (tandheelkunde): sessie per concept (fi:concept:*); plan en bank worden lui geladen. */
function useFilo(): Stand {
  const [s, setS] = useState<Stand>(null);
  useEffect(() => {
    void Promise.all([import("../vakken/filosofie/laad"), import("../vakken/filosofie/opslag"), db.kv.get("filo:instellingen")]).then(([l, o, kv]) => {
      const inst = { ...o.FILO_STANDAARD, ...(kv?.value as object | undefined) };
      return l.laadStand(inst).then((x) => setS({ ...x, dagen: o.dagenTot(inst.examendatum) }));
    });
  }, []);
  return s;
}

/** MFP bloedsomloop: de stand wordt lui geladen (samenvatting buiten de hoofdbundel); fase 1 telt gelezen secties. */
function useBloed(): Stand {
  const [s, setS] = useState<Stand>(null);
  useEffect(() => { void import("../vakken/bloedsomloop/stand").then((m) => m.laadStand()).then(setS); }, []);
  return s;
}

/** Een nieuw vak moet hier zijn stand aanleveren; TypeScript dwingt dat af. */
const STAND: Record<Vak, () => Stand> = { anatomie: useAnatomie, anatomie2: useAnatomie2, biochemie: useBio, celbiologie: useCel, histologie: useHisto, psychologie: usePsy, nefro: useNefro, adem: useAdem, biostatistiek: useBiostat, oncologie: useOnco, epidemiologie: useEpi, zorgtraject: useZorg, spijs: useSpijs, "thk-biostatistiek": useThkBiostat, "ontleedkunde-thk": useThk, "biologie-thk": useThkBio, morfologie: useMorf, mondzorg: useMondzorg, chemie: useChem, biofysica: useBiofys, mpv: useMpv, filosofie: useFilo, bloedsomloop: useBloed };

function VakKaart({ vak }: { vak: VakInfo }) {
  const useStand = STAND[vak.id];
  const s = useStand();
  const procent = s && s.totaal ? Math.round((s.gestart / s.totaal) * 100) : 0;
  const oefen = vak.paginas.find((p) => p.label === "Oefenen")?.to;
  const lees = vak.paginas.find((p) => p.label === "Lezen")?.to;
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
          <span>{s ? `${s.gestart} van ${s.totaal} ${s.eenheid ?? "gestart"}` : "Laden…"}</span>
          <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">{s ? `${procent} %` : ""}</span>
        </div>
        <div className="balk" role="progressbar" aria-valuenow={procent} aria-valuemin={0} aria-valuemax={100} aria-label={`Voortgang ${vak.naam}`}>
          <div className="vak-balk" style={{ width: `${procent}%` }} />
        </div>
      </div>
      <div className="relative z-10 flex gap-2">
        {vak.id === "anatomie2" ? (
          <Link to={vak.basis} className="btn flex-1">Flashcards openen</Link>
        ) : s?.zonderSessie ? (<>
          <Link to={vak.basis} className="btn btn-primary flex-1">Open vak</Link>
          {lees && <Link to={lees} className="btn">Lezen</Link>}
        </>) : (<>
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
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{!s ? "Laden…" : s.zonderSessie ? `Nog geen dagelijkse sessie · ${s.gestart} van ${s.totaal} ${s.eenheid ?? "gestart"}${s.dagen === null ? "" : ` · examen over ${s.dagen} dagen`}` : teDoen ? `${s.vandaag} kaarten klaar voor vandaag${s.dagen === null ? "" : ` · examen over ${s.dagen} dagen`}` : "Voor vandaag is alles gedaan"}</p>
      </div>
      <div className="flex gap-2">
        <Link to={vak.basis} className="btn">Open vak</Link>
        {teDoen && vak.id !== "anatomie2" && <Link to={vak.sessie} className="btn btn-primary">Start dagelijkse sessie<Icoon naam="ArrowRight" size={16} /></Link>}
      </div>
    </section>
  );
}

/** Aanvinken welke vakken je volgt: alleen die staan op het beginscherm en in de zijbalk. */
function KiesVakken({ opleiding, gevolgd, zet, klaar }: { opleiding: Opleiding; gevolgd: string[]; zet: (ids: string[]) => void; klaar: () => void }) {
  const eigen = VAKKEN.filter((v) => opleidingVan(v) === opleiding);
  const wissel = (ids: string[], aan: boolean) => zet(eigen.map((v) => v.id as string).filter((id) => (ids.includes(id) ? aan : gevolgd.includes(id))));
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Beginscherm</p>
          <h1 className="mt-1 text-3xl font-bold">Welke vakken volg je?</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Alleen de vakken die je aanvinkt staan op je beginscherm en in de zijbalk. Je voortgang in de andere vakken blijft bewaard.</p>
        </div>
        <button className="btn btn-primary" onClick={klaar}><Icoon naam="Check" size={16} />Klaar · {gevolgd.length} {gevolgd.length === 1 ? "vak" : "vakken"}</button>
      </header>
      <OpleidingSchakelaar />
      {groepeer(eigen, opleiding).map(({ label: jaar, vakken: lijst }) => {
        const ids = lijst.map((v) => v.id as string);
        const alles = ids.every((id) => gevolgd.includes(id));
        return (
          <section key={jaar} className="space-y-3" aria-label={jaar}>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold">{jaar}</h2>
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" aria-hidden />
              <button className="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => wissel(ids, !alles)}>{alles ? "Niets van dit jaar" : "Alles van dit jaar"}</button>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {lijst.map((v) => {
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
  // alleen de vakken van je opleiding (geneeskunde of tandheelkunde)
  const opleiding = useOpleiding();
  const naamOpleiding = OPLEIDINGEN.find((o) => o.id === opleiding)!.naam;
  const eigen = VAKKEN.filter((v) => opleidingVan(v) === opleiding);
  const alle = eigen.map((v) => v.id as string);
  const mijn = gevolgdeVakken(VAKKEN, opleiding, inst);
  const gevolgd = mijn.map((v) => v.id as string);
  const gekozen = keuzeGemaakt(inst, opleiding);
  const zet = (ids: string[]) => void setInst(zetKeuze(inst, opleiding, ids, VAKKEN));
  // verder waar je gebleven was (alleen als je dat vak volgt)
  const laatste = mijn.find((v) => v.id === (typeof localStorage === "undefined" ? null : localStorage.getItem("vak")));
  if (!klaar) return <p className="text-slate-500">Laden…</p>;
  if (kies) return <KiesVakken opleiding={opleiding} gevolgd={gevolgd} zet={zet} klaar={() => { if (!gekozen) zet(gevolgd); setParams({}); }} />;
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">{new Date().toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{groet()}</h1>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <OpleidingSchakelaar className="w-full sm:w-auto" />
          <Link to="/?kies=1" className="btn"><Icoon naam="SlidersHorizontal" size={16} />Vakken kiezen</Link>
        </div>
      </header>

      {laatste && <Verder key={laatste.id} vak={laatste} />}

      {!gekozen && eigen.length > 1 && (
        <section className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 dark:border-teal-500/30 dark:bg-teal-500/10 sm:flex-row sm:items-center">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white"><Icoon naam="SlidersHorizontal" size={18} /></span>
          <p className="min-w-0 flex-1 text-sm"><b>Je ziet nu alle {eigen.length} vakken{opleiding === "geneeskunde" ? "" : ` van ${naamOpleiding}`}.</b> Kies de vakken die je dit jaar volgt, dan blijven je beginscherm en de zijbalk overzichtelijk.</p>
          <div className="flex gap-2">
            <button className="btn" onClick={() => zet(alle)}>Alles houden</button>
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

      {groepeer(mijn, opleiding).map(({ label: jaar, vakken: lijst }) => {
        return (
          <section key={jaar} className="space-y-3" aria-label={jaar}>
            <div className="flex items-baseline gap-3">
              <h2 className="text-lg font-bold">{jaar}</h2>
              <span className="text-sm text-slate-500 dark:text-slate-400">{lijst.length} {lijst.length === 1 ? "vak" : "vakken"}</span>
              <span className="h-px flex-1 self-center bg-slate-200 dark:bg-slate-800" aria-hidden />
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{lijst.map((v) => <VakKaart key={v.id} vak={v} />)}</ul>
          </section>
        );
      })}

      <section className="space-y-3" aria-label="Meer">
        <div className="flex items-baseline gap-3"><h2 className="text-lg font-bold">Meer</h2><span className="h-px flex-1 self-center bg-slate-200 dark:bg-slate-800" aria-hidden /></div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {MEER.filter((m) => opleiding === "geneeskunde" || !m.to.startsWith("/examen")).map((m) => (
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
