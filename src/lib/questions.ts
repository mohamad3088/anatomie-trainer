// Vraaggenerator: kaartspecificaties (stabiele id's, voor FSRS) -> concrete vragen (met afleiders).
import type { Structuur, Figuur, Functievraag, Casus, Volgorde, Hoofdstuk, Grotevraag } from "../content/schema";
import type { Vaardigheid, Visual } from "../vakken/biochemie/types";
import { woorden, controleerAntwoord, controleerMeervoud, controleerVolgorde, controleerKlik, type Oordeel } from "./check";

import type { CelVisual, Vaardigheid as CelVaardigheid } from "../vakken/celbiologie/types";
import type { HistoBeeld, Vaardigheid as HistoVaardigheid } from "../vakken/histologie/types";
import type { PsyType, PsyVisual } from "../vakken/psychologie/types";
import type { NefroBeeld, NefroSoort } from "../vakken/nefro/types";
import type { AdemBeeld, AdemSoort, AdemVisual } from "../vakken/adem/types";
import type { AdemModel } from "../vakken/adem/ui/Model";
import type { Concept } from "../vakken/biostatistiek/concepten";
import type { OncoSoort, OncoVisual } from "../vakken/oncologie/types";
import type { PmzVisual } from "../vakken/mondzorg/types";
import type { BsVisual } from "../vakken/biostatistiek/types";
import type { Blok as BloedBlok } from "../vakken/bloedsomloop/inhoud";
import type { Tag as EpiTag } from "../vakken/epidemiologie/concepten";
import type { ZorgVaardigheid } from "../vakken/zorgtraject/types";
import type { Vaardigheid as ChemVaardigheid } from "../vakken/chemie/types";
export type Vorm = "mc" | "typ" | "klik" | "kaart" | "multi" | "volgorde" | "open" | "serie" | "bespreek" | "matrix";
export type VraagType = "fig-benoem" | "fig-klik" | "eigenschap" | "omgekeerd" | "functioneel" | "casus" | "volgorde" | "etymologie" | "letop" | "verwar" | "open" | "inhoud" | "serie" | "bespreek" | "stelling" | "beschrijving" | "gov" | "tweestellingen" | "bio" | "cel" | "histo" | "psy" | "nefro" | "adem" | "biostat" | "onco" | "epi" | "zorg" | "spijs" | "thkbs" | "thk" | "morf" | "pmz" | "chem" | "biofys" | "mpv" | "filo" | "bloed";
export type Soort = "figuren" | "origo" | "insertie" | "innervatie" | "functie" | "klinisch" | "letop" | "overig" | Vaardigheid | CelVaardigheid | HistoVaardigheid | PsyType | NefroSoort | AdemSoort | Concept | OncoSoort | EpiTag | ZorgVaardigheid | ChemVaardigheid;
export const SOORTEN: Soort[] = ["origo", "insertie", "innervatie", "functie", "klinisch", "figuren", "letop", "overig"];
export const VRAAGTYPE_LABEL: Record<VraagType, string> = {
  "fig-benoem": "Figuur benoemen", "fig-klik": "Klik op de figuur", eigenschap: "Eigenschap", omgekeerd: "Omgekeerde eigenschap",
  functioneel: "Functioneel", casus: "Casus", volgorde: "Volgorde/lagen", etymologie: "Etymologie", letop: "Let op", verwar: "Verwarringspaar",
  open: "Open: benoem + functie", inhoud: "Kennis (kaart)",
  serie: "Examenstijl: benoem genummerde structuren", bespreek: "Examenstijl: bespreek (origo, bezenuwing, symptomen)",
  bio: "Biochemie", cel: "Celbiologie", histo: "Histologie", psy: "Psychologie", nefro: "Nier en urinewegen", adem: "Ademhalingsstelsel", biostat: "Biostatistiek", onco: "Oncologie", epi: "Epidemiologie", zorg: "Heelkundig zorgtraject", spijs: "Ziekteleer spijsvertering", chem: "Chemie (tandheelkunde)", thkbs: "Biostatistiek (tandheelkunde)", thk: "Ontleedkunde (tandheelkunde)", morf: "Morfologie der tanden", pmz: "Preventieve mondzorg", biofys: "Biofysica (tandheelkunde)", mpv: "Medische praktijkvoering", filo: "Filosofie (tandheelkunde)", bloed: "MFP bloedsomloop", tweestellingen: "Examenstijl: twee stellingen (juist/fout)", gov: "Examenstijl: grote open vraag (bespreek de anatomie van…)", stelling: "Examenstijl: welke stelling klopt niet?", beschrijving: "Examenstijl: herken uit beschrijving",
};

export type Ctx = {
  hoofdstukken: Hoofdstuk[];
  structuren: Structuur[];
  figuren: Figuur[];
  functievragen: Functievraag[];
  casussen: Casus[];
  volgordes: Volgorde[];
  grotevragen: Grotevraag[];
  byId: Map<string, Structuur>;
  figById: Map<string, Figuur>;
};

export function maakCtx(hs: Hoofdstuk[]): Ctx {
  const structuren = hs.flatMap((h) => h.structuren);
  const figuren = hs.flatMap((h) => h.figuren);
  return {
    hoofdstukken: hs, structuren, figuren,
    functievragen: hs.flatMap((h) => h.functievragen), casussen: hs.flatMap((h) => h.casussen), volgordes: hs.flatMap((h) => h.volgordes), grotevragen: hs.flatMap((h) => h.grotevragen ?? []),
    byId: new Map(structuren.map((s) => [s.id, s])), figById: new Map(figuren.map((f) => [f.id, f])),
  };
}

export type KaartSpec = {
  id: string;
  type: VraagType;
  hoofdstuk: string;
  prof: string;
  structuurType?: string;
  soort: Soort;
  structuurId?: string;
  ref?: string;          // figuur-/functie-/casus-/volgorde-id
  prop?: string;         // eigenschap
  extra?: string;
  fsrs: boolean;         // false = alleen voor oefenen/examen
};

// ---------- hulpfuncties ----------
export type Rng = () => number;
export function mulberry32(seed: number): Rng {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle<T>(a: T[], rng: Rng = Math.random): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const unique = <T,>(a: T[]) => [...new Set(a)];
const nz = (s?: string) => (s && s.trim() ? s.trim() : undefined);

export function eigenschapTekst(s: Structuur, prop: string): string | undefined {
  const e = s.eigenschappen as Record<string, unknown>;
  const v = e[prop];
  if (Array.isArray(v)) return v.length ? v.join("; ") : undefined;
  return typeof v === "string" ? nz(v) : undefined;
}
const PROP_LABEL: Record<string, string> = { origo: "origo", insertie: "insertie", innervatie: "innervatie", functie: "functie", segmenten: "segmenten", verloop: "verloop", inhoud: "kenmerken", klinisch: "klinische betekenis" };

function soortVan(prop: string): Soort {
  return prop === "origo" || prop === "insertie" || prop === "innervatie" || prop === "functie" || prop === "klinisch" ? (prop as Soort) : "overig";
}

export function namen(s: Structuur): string[] {
  return unique([s.naam, ...(s.synoniemen ?? [])]);
}

/** Bevat de tekst de structuurnaam (of synoniem) als hele woordreeks? */
export function noemt(tekst: string | undefined, s: Structuur): boolean {
  if (!tekst) return false;
  const hay = " " + woorden(tekst).join(" ") + " ";
  return namen(s).some((n) => {
    const w = woorden(n);
    if (w.length < 2 && !/^(vomer|maxilla|mandibula)$/.test(w[0] ?? "")) return false;
    return hay.includes(" " + w.join(" ") + " ");
  });
}

export function omgekeerdeTreffers(ctx: Ctx, doel: Structuur, prop: "origo" | "insertie"): Structuur[] {
  if (!["botonderdeel", "bot"].includes(doel.type)) return [];
  return ctx.structuren.filter((m) => m.type === "spier" && !m.id.includes("venter") && noemt(m.eigenschappen[prop], doel));
}
export function innervatieTreffers(ctx: Ctx, zenuw: Structuur): Structuur[] {
  if (zenuw.type !== "zenuw") return [];
  return ctx.structuren.filter((m) => m.type === "spier" && !m.id.includes("venter") && noemt(m.eigenschappen.innervatie, zenuw));
}

/** Parseer "Gr. kleis = sleutel" uit etymologie → [{woord, taal, betekenis}] */
export function parseEtymologie(et?: string): { woord: string; taal: string; betekenis: string }[] {
  if (!et) return [];
  const uit: { woord: string; taal: string; betekenis: string }[] = [];
  const re = /(Gr\.|Lat\.|Fr\.)\s+([\p{L}̀-ͯ-]+)\s*=\s*([^,;()+]+?)(?=\s*(?:[,;()+]|$|\s{2}))/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(et))) uit.push({ taal: m[1], woord: m[2], betekenis: m[3].trim().replace(/\.$/, "") });
  return uit;
}

// ---------- kaartspecificaties ----------
export function genereerKaarten(ctx: Ctx): KaartSpec[] {
  const out: KaartSpec[] = [];
  const base = (s: Structuur) => ({ hoofdstuk: s.hoofdstuk, prof: s.prof, structuurType: s.type });

  for (const f of ctx.figuren) {
    for (const l of f.labels) {
      const s = ctx.byId.get(l.structuurId); if (!s) continue;
      out.push({ id: `fig:${f.id}:${s.id}`, type: "fig-benoem", ...base(s), hoofdstuk: f.hoofdstuk, soort: "figuren", structuurId: s.id, ref: f.id, fsrs: true });
      out.push({ id: `klik:${f.id}:${s.id}`, type: "fig-klik", ...base(s), hoofdstuk: f.hoofdstuk, soort: "figuren", structuurId: s.id, ref: f.id, fsrs: true });
      if (s.eigenschappen.functie?.length || s.eigenschappen.inhoud) {
        out.push({ id: `open:${f.id}:${s.id}`, type: "open", ...base(s), hoofdstuk: f.hoofdstuk, soort: "figuren", structuurId: s.id, ref: f.id, fsrs: false });
      }
    }
  }

  for (const f of ctx.figuren) {
    if (f.labels.filter((l) => ctx.byId.has(l.structuurId)).length >= 3) {
      out.push({ id: `serie:${f.id}`, type: "serie", hoofdstuk: f.hoofdstuk, prof: ctx.byId.get(f.labels[0].structuurId)?.prof ?? "Moke", soort: "figuren", ref: f.id, fsrs: false });
    }
  }

  for (const s of ctx.structuren) {
    // examenstijl: bespreek / welke stelling klopt niet / herken uit beschrijving
    if (bespreekBelangrijk(ctx, s)) out.push({ id: `besp:${s.id}`, type: "bespreek", ...base(s), soort: "overig", structuurId: s.id, fsrs: false });
    if (s.type === "spier" && STELLING_PROPS.filter((p) => eigenschapTekst(s, p)).length >= 3) out.push({ id: `stel:${s.id}`, type: "stelling", ...base(s), soort: "overig", structuurId: s.id, fsrs: false });
    const inh = s.eigenschappen.inhoud;
    if (s.type !== "spier" && s.type !== "zenuw" && inh && inh.length >= 25 && inh.length <= 260 && !noemt(inh, s)) out.push({ id: `besch:${s.id}`, type: "beschrijving", ...base(s), soort: "overig", structuurId: s.id, fsrs: false });
    const props: string[] =
      s.type === "spier" ? ["origo", "insertie", "innervatie", "functie"] :
      s.type === "zenuw" ? ["segmenten", "functie"] : [];
    for (const p of props) {
      if (eigenschapTekst(s, p)) out.push({ id: `eig:${s.id}:${p}`, type: "eigenschap", ...base(s), soort: soortVan(p), structuurId: s.id, prop: p, fsrs: true });
    }
    // kaart voor kennis die niet als MC past
    const kaartProp = s.type === "zenuw" ? "verloop" : s.type === "spier" ? undefined : s.eigenschappen.inhoud ? "inhoud" : s.eigenschappen.verloop ? "verloop" : undefined;
    if (kaartProp && eigenschapTekst(s, kaartProp)) out.push({ id: `inh:${s.id}:${kaartProp}`, type: "inhoud", ...base(s), soort: "overig", structuurId: s.id, prop: kaartProp, fsrs: true });
    if (s.eigenschappen.klinisch?.length) out.push({ id: `inh:${s.id}:klinisch`, type: "inhoud", ...base(s), soort: "klinisch", structuurId: s.id, prop: "klinisch", fsrs: true });
    s.letOp?.forEach((_t, i) => out.push({ id: `letop:${s.id}:${i}`, type: "letop", ...base(s), soort: "letop", structuurId: s.id, extra: String(i), fsrs: true }));
    parseEtymologie(s.etymologie).forEach((e, i) => out.push({ id: `etym:${s.id}:${i}`, type: "etymologie", ...base(s), soort: "overig", structuurId: s.id, extra: String(i), fsrs: true }));

    // omgekeerde eigenschap
    for (const p of ["origo", "insertie"] as const) {
      if (omgekeerdeTreffers(ctx, s, p).length) out.push({ id: `rev:${s.id}:${p}`, type: "omgekeerd", ...base(s), soort: p, structuurId: s.id, prop: p, fsrs: true });
    }
    if (s.type === "zenuw") {
      const t = innervatieTreffers(ctx, s);
      if (t.length >= 1 && t.length <= 8) out.push({ id: `rev:${s.id}:innervatie`, type: "omgekeerd", ...base(s), soort: "innervatie", structuurId: s.id, prop: "innervatie", fsrs: true });
    }
    // verwarringsparen (ongeordend, één kaart per paar)
    for (const v of s.verwar ?? []) {
      const o = ctx.byId.get(v); if (!o) continue;
      const [a, b] = [s.id, o.id].sort();
      const id = `verw:${a}|${b}`;
      if (a === s.id && !out.some((k) => k.id === id) && contrastProps(s, o).length) out.push({ id, type: "verwar", ...base(s), soort: "overig", structuurId: a, extra: b, fsrs: true });
      const ia = s.eigenschappen.inhoud, ib = o.eigenschappen.inhoud, idd = `stel2:${a}|${b}`;
      if (a === s.id && !out.some((k) => k.id === idd) && s.type !== "spier" && s.type !== "zenuw" && ia && ib && ia !== ib && ia.length <= 220 && ib.length <= 220 && ia.length >= 20 && ib.length >= 20 && !noemt(ia, o) && !noemt(ib, s))
        out.push({ id: idd, type: "tweestellingen", ...base(s), soort: "overig", structuurId: a, extra: b, fsrs: false });
    }
  }
  for (const f of ctx.functievragen) out.push({ id: `func:${f.id}`, type: "functioneel", hoofdstuk: hoofdstukVanSpier(ctx, f.primair[0]), prof: ctx.byId.get(f.primair[0])?.prof ?? "Moke", structuurType: "spier", soort: "functie", ref: f.id, fsrs: true });
  for (const c of ctx.casussen) out.push({ id: `casus:${c.id}`, type: "casus", hoofdstuk: c.hoofdstuk ?? "H?", prof: profVanHoofdstuk(ctx, c.hoofdstuk), soort: "klinisch", ref: c.id, fsrs: true });
  for (const g of ctx.grotevragen) out.push({ id: `gov:${g.id}`, type: "gov", hoofdstuk: g.hoofdstuk ?? "H?", prof: profVanHoofdstuk(ctx, g.hoofdstuk), soort: "overig", ref: g.id, fsrs: false });
  for (const v of ctx.volgordes) out.push({ id: `volg:${v.id}`, type: "volgorde", hoofdstuk: v.hoofdstuk ?? "H?", prof: profVanHoofdstuk(ctx, v.hoofdstuk), soort: "overig", ref: v.id, fsrs: true });
  return out;
}

/** Een "bespreek"-vraag is examenwaardig bij ≥3 onderdelen, bij een zenuw met klinische uitval, of bij de m. levator ani (komt telkens terug). */
function bespreekBelangrijk(ctx: Ctx, s: Structuur): boolean {
  const n = bespreekDelen(ctx, s).length;
  return n >= 3 || (n >= 2 && s.type === "zenuw" && !!s.eigenschappen.klinisch?.length) || (n >= 2 && /levator ani/i.test(s.naam));
}
const STELLING_PROPS = ["origo", "insertie", "innervatie", "functie"];
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Onderdelen van een "bespreek"-vraag: wat de student moet kunnen opsommen (alles uit de eigen inhoud). */
export function bespreekDelen(ctx: Ctx, s: Structuur): { label: string; tekst: string }[] {
  const d: { label: string; tekst: string }[] = [];
  const add = (label: string, tekst?: string) => { if (tekst) d.push({ label, tekst }); };
  if (s.type === "zenuw") {
    add("Oorsprong (wortels/segmenten)", eigenschapTekst(s, "segmenten"));
    const t = innervatieTreffers(ctx, s); if (t.length) add("Bezenuwt", t.map((m) => m.naam).join(", "));
    if (typeof s.eigenschappen.inhoud === "string") add("Verloop en wat ze bezenuwt", s.eigenschappen.inhoud);
    add("Functie", eigenschapTekst(s, "functie"));
    add("Verloop", eigenschapTekst(s, "verloop"));
    add("Symptomen / klinische betekenis", eigenschapTekst(s, "klinisch"));
  } else if (s.type === "spier") {
    add("Origo", eigenschapTekst(s, "origo")); add("Insertie", eigenschapTekst(s, "insertie")); add("Innervatie", eigenschapTekst(s, "innervatie"));
    add("Functie", eigenschapTekst(s, "functie")); add("Klinisch", eigenschapTekst(s, "klinisch"));
  }
  return d;
}

function hoofdstukVanSpier(ctx: Ctx, id: string) { return ctx.byId.get(id)?.hoofdstuk ?? "H?"; }
function profVanHoofdstuk(ctx: Ctx, h?: string) { return ctx.structuren.find((s) => s.hoofdstuk === h)?.prof ?? "Moke"; }

const CONTRAST_PROPS = ["origo", "insertie", "innervatie", "inhoud", "segmenten", "verloop", "functie"];
export function contrastProps(a: Structuur, b: Structuur): string[] {
  return CONTRAST_PROPS.filter((p) => { const x = eigenschapTekst(a, p), y = eigenschapTekst(b, p); return x && y && x !== y; });
}

// ---------- vragen ----------
export type Optie = { id: string; tekst: string };
export type FiguurWeergave = { id: string; bestand: string; titel: string; map?: "figs" | "figs-bio" | "figs-cel" | "figs-spijs" | "figs-thk" | "figs-thk-vb" | "figs-thk-fc" | "figs-thk-dia"; maskers?: { x: number; y: number; w: number; h: number }[]; marker?: { x: number; y: number }; doel?: { x: number; y: number }; markers?: { x: number; y: number; label: string }[] };

export type Vraag = {
  kaartId: string;
  type: VraagType;
  vorm: Vorm;
  hoofdstuk: string;
  prof: string;
  soort: Soort;
  structuurId?: string;
  prompt: string;
  sub?: string;
  figuur?: FiguurWeergave;
  opties?: Optie[];
  juisteIds?: string[];
  toegestaanIds?: string[];
  geaccepteerd?: string[];
  antwoordTekst: string;
  items?: string[];
  juisteVolgorde?: string[];
  bron: string;
  letOp?: string[];
  ezelsbruggetje?: string;
  verwarIds?: string[];
  mcN?: number;
  functieTekst?: string; // open vraag: modelantwoord functie
  serieItems?: SerieItem[];
  /** `gewicht` telt zwaarder bij het afvinken (standaard 1) */
  checklist?: { label: string; tekst: string; gewicht?: number }[];
  ademBeeld?: AdemBeeld;
  ademVisual?: AdemVisual;
  ademModel?: AdemModel;
  /** Biostatistiek: SPSS-achtige tabellen, en de formule (TeX) die na het antwoord getoond wordt */
  bsVisual?: BsVisual;
  bsFormule?: string;
  /** Oncologie: eigen SVG-figuur */
  oncoVisual?: OncoVisual;
  /** MFP bloedsomloop: modelantwoord of uitwerking als blokken van de samenvatting (KaTeX, lijsten), getoond na het antwoord */
  bloedBlokken?: { titel: string; blokken: BloedBlok[] };
  /** Preventieve mondzorg: Stephan-curve of tabel (eigen SVG) */
  pmzVisual?: PmzVisual;
  // onderstaande velden worden door andere vakken dan anatomie gebruikt
  typeLabel?: string;
  hoofdstukLabel?: string;
  uitleg?: string;
  lees?: { sectie: string; zin?: string; basis?: string };
  visual?: Visual;
  teControleren?: string;
  /** Figuur of grafiek van celbiologie. */
  celVisual?: CelVisual;
  /** Preparaatfoto's van histologie. */
  histoBeelden?: HistoBeeld[];
  /** Diafiguur van nier en urinewegen, met afdekvlakken tot na het antwoord. */
  nefroBeeld?: NefroBeeld;
  /** Tabel of grafiek van psychologie. */
  psyVisual?: PsyVisual;
  /** Toon na het antwoorden waarom élke optie fout is. */
  toonAlleHints?: boolean;
  /** Gerichte uitleg per foute optie. */
  hints?: Record<string, string>;
  /** Misvatting die achter een foute optie zit (voor het rapport). */
  misvattingen?: Record<string, string>;
  matrix?: MatrixRij[];
};
export type MatrixRij = { label: string; opties: string[]; juist: string; uitleg?: string };
export type SerieItem = { nr: number; x: number; y: number; antwoord: string; geaccepteerd: string[]; functie?: string };

export type Invoer =
  | { soort: "tekst"; tekst: string }
  | { soort: "keuze"; id: string | null }
  | { soort: "keuzes"; ids: string[] }
  | { soort: "volgorde"; items: string[] }
  | { soort: "klik"; x: number; y: number; ratio: number }
  | { soort: "serie"; teksten: string[] }
  | { soort: "checklist"; gehaald: boolean[] }
  | { soort: "matrix"; keuzes: (string | null)[] }
  | { soort: "zelf"; punten: 0 | 0.5 | 1 };

export type Beoordeling = { punten: number; oordeel: Oordeel; blanco?: boolean; toelichting?: string };

export type MaakOpties = { vorm?: Vorm | "auto"; rng?: Rng; aantalOpties?: number; sterk?: boolean; aantalItems?: number; bioVorm?: "niet" | "klopt" | "stellingen" | "invul"; moeilijkheid?: 1 | 2 | 3; slepen?: boolean };

const eigenLabel = (p: string) => PROP_LABEL[p] ?? p;

function kiesAfleiders(ctx: Ctx, doel: Structuur, n: number, rng: Rng, filter?: (s: Structuur) => boolean, extraPool?: Structuur[]): Structuur[] {
  const ok = (s: Structuur) => s.id !== doel.id && (!filter || filter(s));
  const verwar = (doel.verwar ?? []).map((i) => ctx.byId.get(i)).filter((s): s is Structuur => !!s && ok(s));
  const pool = [...(extraPool ?? []), ...ctx.structuren].filter(ok);
  const zelfdeType = pool.filter((s) => s.type === doel.type && s.hoofdstuk === doel.hoofdstuk);
  const zelfdeTypeAnder = pool.filter((s) => s.type === doel.type && s.hoofdstuk !== doel.hoofdstuk);
  const rest = pool.filter((s) => s.type !== doel.type && s.hoofdstuk === doel.hoofdstuk);
  const gekozen: Structuur[] = [];
  for (const lijst of [shuffle(verwar, rng), shuffle(extraPool?.filter(ok) ?? [], rng), shuffle(zelfdeType, rng), shuffle(zelfdeTypeAnder, rng), shuffle(rest, rng)]) {
    for (const s of lijst) { if (gekozen.length >= n) break; if (!gekozen.some((g) => g.id === s.id)) gekozen.push(s); }
  }
  return gekozen;
}

function mcOpties(correct: Optie, fouten: Optie[], rng: Rng): Optie[] {
  return shuffle([correct, ...fouten], rng);
}

function figuurWeergave(f: Figuur, l?: { x: number; y: number }, mode: "marker" | "doel" = "marker"): FiguurWeergave {
  return { id: f.id, bestand: f.bestand, titel: f.titel, maskers: f.maskers, marker: mode === "marker" ? l : undefined, doel: mode === "doel" ? l : undefined };
}

function extras(s?: Structuur) {
  return { letOp: s?.letOp, ezelsbruggetje: s?.ezelsbruggetje };
}

export function maakVraag(spec: KaartSpec, ctx: Ctx, opt: MaakOpties = {}): Vraag | null {
  const rng = opt.rng ?? Math.random;
  const s = spec.structuurId ? ctx.byId.get(spec.structuurId) : undefined;
  const gewenstN = opt.aantalOpties ?? 4;
  const kader = { kaartId: spec.id, type: spec.type, hoofdstuk: spec.hoofdstuk, prof: spec.prof, soort: spec.soort, structuurId: spec.structuurId };

  switch (spec.type) {
    case "fig-benoem": {
      const f = ctx.figById.get(spec.ref!); const l = f?.labels.find((x) => x.structuurId === spec.structuurId);
      if (!f || !l || !s) return null;
      const vorm: Vorm = opt.vorm && opt.vorm !== "auto" ? opt.vorm : opt.sterk ? "typ" : "mc";
      const figStrs = f.labels.map((x) => ctx.byId.get(x.structuurId)).filter((x): x is Structuur => !!x);
      const afl = kiesAfleiders(ctx, s, gewenstN - 1, rng, undefined, figStrs.filter((x) => x.type === s.type));
      return { ...kader, vorm, prompt: "Welke structuur is aangeduid met de markering?", sub: f.titel, figuur: figuurWeergave(f, l), antwoordTekst: s.naam,
        geaccepteerd: namen(s), opties: vorm === "mc" ? mcOpties({ id: s.id, tekst: s.naam }, afl.map((a) => ({ id: a.id, tekst: a.naam })), rng) : undefined, juisteIds: [s.id],
        bron: f.bron, ...extras(s), verwarIds: s.verwar, mcN: gewenstN };
    }
    case "fig-klik": {
      const f = ctx.figById.get(spec.ref!); const l = f?.labels.find((x) => x.structuurId === spec.structuurId);
      if (!f || !l || !s) return null;
      return { ...kader, vorm: "klik", prompt: `Klik op: ${s.naam}`, sub: f.titel, figuur: figuurWeergave(f, l, "doel"), antwoordTekst: s.naam, bron: f.bron, ...extras(s), verwarIds: s.verwar };
    }
    case "open": {
      const f = ctx.figById.get(spec.ref!); const l = f?.labels.find((x) => x.structuurId === spec.structuurId);
      if (!f || !l || !s) return null;
      const functie = [s.eigenschappen.functie?.join("; "), s.eigenschappen.inhoud, s.eigenschappen.verloop].filter(Boolean).join(" — ");
      return { ...kader, vorm: "open", prompt: "Benoem de aangeduide structuur en geef de functie of betekenis (bv. welke zenuw, spier, doorgang).", sub: f.titel, figuur: figuurWeergave(f, l), antwoordTekst: s.naam,
        geaccepteerd: namen(s), functieTekst: functie, bron: f.bron, ...extras(s) };
    }
    case "serie": {
      const f = ctx.figById.get(spec.ref!); if (!f) return null;
      const kand = f.labels.filter((l) => ctx.byId.has(l.structuurId));
      const n = Math.min(kand.length, opt.aantalItems ?? 4 + Math.floor(rng() * 3));
      if (n < 3) return null;
      const items: SerieItem[] = shuffle(kand, rng).slice(0, n).map((l, i) => {
        const st = ctx.byId.get(l.structuurId)!;
        const functie = [st.eigenschappen.functie?.join("; "), st.eigenschappen.inhoud].filter(Boolean).join(" — ") || undefined;
        return { nr: i + 1, x: l.x, y: l.y, antwoord: st.naam, geaccepteerd: namen(st), functie };
      });
      return { ...kader, hoofdstuk: f.hoofdstuk, vorm: "serie", prompt: `Benoem de structuren ${items.map((i) => i.nr).join(", ")} op de figuur.`, sub: `${f.titel} — typ de Latijnse naam bij elk nummer.`,
        figuur: { id: f.id, bestand: f.bestand, titel: f.titel, maskers: f.maskers, markers: items.map((i) => ({ x: i.x, y: i.y, label: String(i.nr) })) },
        serieItems: items, antwoordTekst: items.map((i) => `${i.nr}. ${i.antwoord}`).join("   "), bron: f.bron };
    }
    case "bespreek": {
      if (!s) return null;
      const delen = bespreekDelen(ctx, s); if (delen.length < 2) return null;
      return { ...kader, vorm: "bespreek", prompt: `Bespreek de ${s.naam}: ${delen.map((d) => d.label.toLowerCase()).join(", ")}.`, sub: s.nederlands ? `(${s.nederlands})` : undefined,
        checklist: delen, antwoordTekst: delen.map((d) => `${d.label}: ${d.tekst}`).join("  |  "), bron: s.bron, ...extras(s), verwarIds: s.verwar };
    }
    case "tweestellingen": {
      const a = ctx.byId.get(spec.structuurId!), b = ctx.byId.get(spec.extra!); if (!a || !b) return null;
      const ia = a.eigenschappen.inhoud, ib = b.eigenschappen.inhoud; if (!ia || !ib) return null;
      // per stelling: juist (eigen kenmerk) of fout (kenmerk van het andere begrip)
      const eerste = rng() < 0.5 ? a : b, tweede = eerste === a ? b : a;
      const juist1 = rng() < 0.5, juist2 = rng() < 0.5;
      const tekst = (x: Structuur, ander: Structuur, juist: boolean) => `${cap(x.naam)}: ${juist ? x.eigenschappen.inhoud : ander.eigenschappen.inhoud}`;
      const t1 = tekst(eerste, tweede, juist1), t2 = tekst(tweede, eerste, juist2);
      const opties = [{ id: "1", tekst: "Enkel stelling 1 is juist" }, { id: "2", tekst: "Enkel stelling 2 is juist" }, { id: "12", tekst: "Beide stellingen zijn juist" }, { id: "0", tekst: "Geen enkele stelling is juist" }];
      const juistId = juist1 && juist2 ? "12" : juist1 ? "1" : juist2 ? "2" : "0";
      return { ...kader, vorm: "mc", prompt: "Welke van de volgende stellingen is/zijn juist?", sub: `Stelling 1 — ${t1}
Stelling 2 — ${t2}`, opties, juisteIds: [juistId], mcN: 4,
        antwoordTekst: `${opties.find((o) => o.id === juistId)!.tekst}. Stelling 1 is ${juist1 ? "juist" : `fout (dat hoort bij ${tweede.naam})`}; stelling 2 is ${juist2 ? "juist" : `fout (dat hoort bij ${eerste.naam})`}.`, bron: a.bron, ...extras(a) };
    }
    case "gov": {
      const g = ctx.grotevragen.find((x) => x.id === spec.ref); if (!g) return null;
      return { ...kader, vorm: "bespreek", prompt: g.vraag, sub: "Grote open vraag: werk schematisch en geordend, teken eventueel mee.", checklist: g.onderdelen, antwoordTekst: g.onderdelen.map((d) => `${d.label}: ${d.tekst}`).join("  |  "), bron: g.bron };
    }
    case "stelling": {
      if (!s || s.type !== "spier") return null;
      const props = STELLING_PROPS.filter((p) => eigenschapTekst(s, p)); if (props.length < 3) return null;
      const fout = props[Math.floor(rng() * props.length)];
      const juist = eigenschapTekst(s, fout)!;
      const sleutelWoorden = (t: string) => new Set(woorden(t).filter((w) => w.length >= 4));
      const lijkt = (a: string, b: string) => {
        if (a === b || a.includes(b) || b.includes(a)) return true;
        const x = sleutelWoorden(a), y = sleutelWoorden(b); const kleinste = Math.min(x.size, y.size);
        return kleinste > 0 && [...x].filter((w) => y.has(w)).length / kleinste > 0.34;
      };
      const ander = shuffle(ctx.structuren.filter((x) => x.type === "spier" && x.id !== s.id && !x.id.includes("venter") && (x.hoofdstuk === s.hoofdstuk || rng() < 0.3) && !!eigenschapTekst(x, fout) && !lijkt(eigenschapTekst(x, fout)!, juist)), rng)[0];
      if (!ander) return null;
      const fouteTekst = eigenschapTekst(ander, fout)!;
      const opties = shuffle(props.map((p) => ({ id: p, tekst: `${cap(eigenLabel(p))}: ${p === fout ? fouteTekst : eigenschapTekst(s, p)}` })), rng);
      return { ...kader, vorm: "mc", prompt: `Welke stelling over de ${s.naam} klopt NIET?`, sub: s.nederlands ? `(${s.nederlands})` : undefined, opties, juisteIds: [fout], mcN: opties.length,
        antwoordTekst: `Fout: “${cap(eigenLabel(fout))}: ${fouteTekst}” (dat hoort bij de ${ander.naam}). Juist: ${eigenLabel(fout)} = ${juist}`, bron: s.bron, ...extras(s), verwarIds: s.verwar };
    }
    case "beschrijving": {
      if (!s) return null;
      const inh = s.eigenschappen.inhoud; if (!inh) return null;
      const afl = kiesAfleiders(ctx, s, gewenstN - 1, rng, (x) => !!x.eigenschappen.inhoud && x.type === s.type);
      if (afl.length < 2) return null;
      return { ...kader, vorm: "mc", prompt: "Welke structuur/welk weefsel past bij deze beschrijving?", sub: `“${inh}”`, opties: mcOpties({ id: s.id, tekst: s.naam }, afl.map((a) => ({ id: a.id, tekst: a.naam })), rng), juisteIds: [s.id],
        antwoordTekst: s.naam, bron: s.bron, ...extras(s), verwarIds: s.verwar, mcN: afl.length + 1 };
    }
    case "eigenschap": {
      if (!s || !spec.prop) return null;
      const juist = eigenschapTekst(s, spec.prop); if (!juist) return null;
      const label = eigenLabel(spec.prop);
      const vraagTxt = spec.prop === "functie" ? `Wat is de functie van de ${s.naam}?` : spec.prop === "segmenten" ? `Welke segmenten (wortels) horen bij de ${s.naam}?` : `Wat is de ${label} van de ${s.naam}?`;
      const kort = juist.length <= 45 && spec.prop !== "functie";
      const vorm: Vorm = opt.vorm && opt.vorm !== "auto" ? opt.vorm : opt.sterk && kort ? "typ" : "mc";
      const afl = kiesAfleiders(ctx, s, 20, rng, (x) => { const t = eigenschapTekst(x, spec.prop!); return !!t && t !== juist; });
      const gezien = new Set<string>([juist]); const fouten: Optie[] = [];
      for (const a of afl) { const t = eigenschapTekst(a, spec.prop)!; if (!gezien.has(t)) { gezien.add(t); fouten.push({ id: a.id, tekst: t }); } if (fouten.length >= gewenstN - 1) break; }
      if (vorm === "mc" && fouten.length < 2) return null;
      return { ...kader, vorm, prompt: vraagTxt, sub: s.nederlands ? `(${s.nederlands})` : undefined, antwoordTekst: juist,
        geaccepteerd: innervatieVarianten(juist), opties: vorm === "mc" ? mcOpties({ id: "juist", tekst: juist }, fouten, rng) : undefined, juisteIds: ["juist"],
        bron: s.bron, ...extras(s), verwarIds: s.verwar, mcN: fouten.length + 1 };
    }
    case "inhoud": {
      if (!s || !spec.prop) return null;
      const tekst = eigenschapTekst(s, spec.prop); if (!tekst) return null;
      const prompt = spec.prop === "klinisch" ? `Klinische betekenis: wat moet je weten over ${s.naam}?` : spec.prop === "verloop" ? `Verloop/doorgang: wat weet je over ${s.naam}?` : `Wat weet je over ${s.naam}?`;
      return { ...kader, vorm: "kaart", prompt, sub: s.nederlands ? `(${s.nederlands})` : undefined, antwoordTekst: tekst, bron: s.bron, ...extras(s), verwarIds: s.verwar };
    }
    case "omgekeerd": {
      if (!s || !spec.prop) return null;
      if (spec.prop === "innervatie") {
        const juist = innervatieTreffers(ctx, s); if (!juist.length) return null;
        const fouten = shuffle(ctx.structuren.filter((m) => m.type === "spier" && !m.id.includes("venter") && !juist.includes(m) && m.hoofdstuk === s.hoofdstuk), rng).slice(0, Math.max(3, 6 - juist.length));
        const opties = shuffle([...juist, ...fouten].map((m) => ({ id: m.id, tekst: m.naam })), rng);
        return { ...kader, vorm: "multi", prompt: `Welke spieren worden bezenuwd door de ${s.naam}?`, sub: "Meerdere antwoorden mogelijk", opties, juisteIds: juist.map((m) => m.id), antwoordTekst: juist.map((m) => m.naam).join(", "), bron: s.bron, ...extras(s) };
      }
      const juist = omgekeerdeTreffers(ctx, s, spec.prop as "origo" | "insertie"); if (!juist.length) return null;
      const werkwoord = spec.prop === "origo" ? "ontspringt aan" : "hecht aan op";
      const vorm: Vorm = opt.vorm && opt.vorm !== "auto" ? opt.vorm : opt.sterk ? "typ" : "mc";
      const spieren = ctx.structuren.filter((m) => m.type === "spier" && !m.id.includes("venter"));
      const fouten = shuffle(spieren.filter((m) => !juist.includes(m) && m.hoofdstuk === s.hoofdstuk), rng).slice(0, gewenstN - 1);
      const correct = juist[Math.floor(rng() * juist.length)];
      return { ...kader, vorm, prompt: juist.length > 1 ? `Noem één spier die ${werkwoord} de ${s.naam}.` : `Welke spier ${werkwoord} de ${s.naam}?`, antwoordTekst: juist.map((m) => m.naam).join(" / "),
        geaccepteerd: juist.flatMap(namen), opties: vorm === "mc" ? mcOpties({ id: correct.id, tekst: correct.naam }, fouten.map((m) => ({ id: m.id, tekst: m.naam })), rng) : undefined, juisteIds: juist.map((m) => m.id), bron: s.bron, ...extras(s), mcN: gewenstN };
    }
    case "functioneel": {
      const f = ctx.functievragen.find((x) => x.id === spec.ref); if (!f) return null;
      const primair = f.primair.map((i) => ctx.byId.get(i)).filter((x): x is Structuur => !!x);
      const sec = (f.secundair ?? []).map((i) => ctx.byId.get(i)).filter((x): x is Structuur => !!x);
      const zelfde = primair[0];
      const fouten = shuffle(ctx.structuren.filter((m) => m.type === "spier" && !m.id.includes("venter") && !primair.includes(m) && !sec.includes(m) && m.hoofdstuk === zelfde.hoofdstuk), rng).slice(0, Math.max(3, 6 - primair.length - sec.length));
      const opties = shuffle([...primair, ...sec, ...fouten].map((m) => ({ id: m.id, tekst: m.naam })), rng);
      return { ...kader, vorm: "multi", prompt: `Welke spieren doen dit: ${f.beweging.charAt(0).toLowerCase() + f.beweging.slice(1)}?`, sub: `Regio: ${f.regio}. Meerdere antwoorden mogelijk.`, opties, juisteIds: primair.map((m) => m.id), toegestaanIds: sec.map((m) => m.id),
        antwoordTekst: primair.map((m) => m.naam).join(", ") + (sec.length ? ` (ook toegestaan: ${sec.map((m) => m.naam).join(", ")})` : ""), bron: f.bron };
    }
    case "casus": {
      const c = ctx.casussen.find((x) => x.id === spec.ref); if (!c) return null;
      return { ...kader, vorm: "kaart", prompt: c.vraag, sub: c.tekst, antwoordTekst: c.antwoord, bron: c.bron };
    }
    case "volgorde": {
      const v = ctx.volgordes.find((x) => x.id === spec.ref); if (!v) return null;
      return { ...kader, vorm: "volgorde", prompt: v.vraag, sub: v.titel, items: shuffle(v.items, rng), juisteVolgorde: v.items, antwoordTekst: v.items.map((x, i) => `${i + 1}. ${x}`).join("  "), bron: v.bron };
    }
    case "etymologie": {
      if (!s) return null;
      const e = parseEtymologie(s.etymologie)[Number(spec.extra)]; if (!e) return null;
      const alle = unique(ctx.structuren.flatMap((x) => parseEtymologie(x.etymologie).map((y) => y.betekenis)).filter((b) => b !== e.betekenis));
      const vorm: Vorm = opt.vorm && opt.vorm !== "auto" ? opt.vorm : opt.sterk ? "typ" : "mc";
      const fouten = shuffle(alle, rng).slice(0, gewenstN - 1);
      if (vorm === "mc" && fouten.length < 2) return null;
      const alt = e.betekenis.split(/\s*(?:\/| of )\s*/);
      return { ...kader, vorm, prompt: `Wat betekent '${e.woord}' (${e.taal})?`, sub: `Uit: ${s.naam}`, antwoordTekst: e.betekenis, geaccepteerd: alt,
        opties: vorm === "mc" ? mcOpties({ id: "juist", tekst: e.betekenis }, fouten.map((t) => ({ id: "f-" + t, tekst: t })), rng) : undefined, juisteIds: ["juist"], bron: s.bron, ...extras(s), mcN: fouten.length + 1 };
    }
    case "letop": {
      if (!s) return null;
      const t = s.letOp?.[Number(spec.extra)]; if (!t) return null;
      return { ...kader, vorm: "kaart", prompt: `Let op-kaart: welke valkuil of strikvraag hoort bij ${s.naam}?`, sub: "Denk eerst na, kijk dan of je het wist.", antwoordTekst: t, bron: s.bron, ezelsbruggetje: s.ezelsbruggetje };
    }
    case "verwar": {
      const a = ctx.byId.get(spec.structuurId!), b = ctx.byId.get(spec.extra!); if (!a || !b) return null;
      const props = contrastProps(a, b); if (!props.length) return null;
      const p = props[Math.floor(rng() * props.length)];
      const doel = rng() < 0.5 ? a : b, ander = doel === a ? b : a;
      const label = eigenLabel(p);
      return { ...kader, vorm: "mc", prompt: `Welke van de twee hoort bij deze ${label}? “${eigenschapTekst(doel, p)}”`, sub: "Verwarringspaar", opties: shuffle([{ id: doel.id, tekst: doel.naam }, { id: ander.id, tekst: ander.naam }], rng), juisteIds: [doel.id],
        antwoordTekst: `${doel.naam} — ${label}: ${eigenschapTekst(doel, p)}  |  ${ander.naam} — ${label}: ${eigenschapTekst(ander, p)}`, bron: doel.bron, ...extras(doel), mcN: 2 };
    }
  }
  return null;
}

export function innervatieVarianten(t: string): string[] {
  const zonderHaakjes = t.replace(/\s*\([^)]*\)/g, "").trim();
  const delen = zonderHaakjes.split(/\s+en\s+|;\s*/).map((x) => x.trim()).filter(Boolean);
  return unique([t, zonderHaakjes, ...(delen.length > 1 ? delen : [])]);
}

// ---------- beoordeling ----------
export function beoordeel(v: Vraag, inv: Invoer | null): Beoordeling {
  if (!inv) return { punten: 0, oordeel: "fout", blanco: true };
  switch (inv.soort) {
    case "tekst": {
      if (!inv.tekst.trim()) return { punten: 0, oordeel: "fout", blanco: true };
      if (v.vorm === "bespreek") return { punten: 0, oordeel: "fout" };
      const r = controleerAntwoord(inv.tekst, v.geaccepteerd ?? [v.antwoordTekst]);
      return { punten: r.punten, oordeel: r.oordeel, toelichting: r.oordeel === "bijna" ? `Bijna juist: let op de uitgang (${r.beste}).` : undefined };
    }
    case "keuze": {
      if (inv.id == null) return { punten: 0, oordeel: "fout", blanco: true };
      const j = v.juisteIds?.includes(inv.id) ?? false;
      return { punten: j ? 1 : 0, oordeel: j ? "juist" : "fout" };
    }
    case "keuzes": {
      const toegestaan = new Set(v.toegestaanIds ?? []);
      const gekozen = inv.ids.filter((i) => !toegestaan.has(i));
      if (inv.ids.length === 0) return { punten: 0, oordeel: "fout", blanco: true };
      const r = controleerMeervoud(gekozen, v.juisteIds ?? []);
      return { punten: r.punten, oordeel: r.volledig ? "juist" : r.punten > 0 ? "bijna" : "fout", toelichting: r.volledig ? undefined : `${r.juist} juist, ${r.fout} fout, ${r.gemist} gemist.` };
    }
    case "volgorde": {
      const r = controleerVolgorde(inv.items, v.juisteVolgorde ?? []);
      return { punten: r.punten, oordeel: r.volledig ? "juist" : r.punten > 0 ? "bijna" : "fout", toelichting: r.volledig ? undefined : `${r.juistePlaatsen} van ${(v.juisteVolgorde ?? []).length} op de juiste plaats.` };
    }
    case "klik": {
      const doel = v.figuur?.doel; if (!doel) return { punten: 0, oordeel: "fout" };
      const j = controleerKlik({ x: inv.x, y: inv.y }, doel, inv.ratio);
      return { punten: j ? 1 : 0, oordeel: j ? "juist" : "fout" };
    }
    case "serie": {
      const items = v.serieItems ?? [];
      if (!inv.teksten.some((t) => t.trim())) return { punten: 0, oordeel: "fout", blanco: true };
      const per = items.map((it, i) => (inv.teksten[i]?.trim() ? controleerAntwoord(inv.teksten[i], it.geaccepteerd).punten : 0));
      const punten = per.reduce((a, b) => a + b, 0) / Math.max(1, items.length);
      const volledig = per.every((x) => x >= 1);
      return { punten, oordeel: volledig ? "juist" : punten > 0 ? "bijna" : "fout", toelichting: volledig ? undefined : `${per.filter((x) => x >= 1).length} van ${items.length} juist.` };
    }
    case "checklist": {
      const gewichten = v.checklist?.map((c) => c.gewicht ?? 1) ?? inv.gehaald.map(() => 1);
      const n = Math.max(1, v.checklist?.length ?? inv.gehaald.length);
      const punten = inv.gehaald.reduce((som, g, i) => som + (g ? (gewichten[i] ?? 1) : 0), 0) / Math.max(1e-9, gewichten.reduce((a, b) => a + b, 0));
      return { punten, oordeel: punten >= 0.999 ? "juist" : punten > 0 ? "bijna" : "fout", toelichting: `${inv.gehaald.filter(Boolean).length} van ${n} onderdelen.` };
    }
    case "matrix": {
      const rijen = v.matrix ?? [];
      if (!inv.keuzes.some(Boolean)) return { punten: 0, oordeel: "fout", blanco: true };
      const n = rijen.filter((r, i) => inv.keuzes[i] === r.juist).length;
      const punten = n / Math.max(1, rijen.length);
      return { punten, oordeel: n === rijen.length ? "juist" : n > 0 ? "bijna" : "fout", toelichting: n === rijen.length ? undefined : `${n} van ${rijen.length} juist.` };
    }
    case "zelf":
      return { punten: inv.punten, oordeel: inv.punten === 1 ? "juist" : inv.punten === 0.5 ? "bijna" : "fout" };
  }
}

/** Voorstel voor FSRS-rating (1–4) op basis van de beoordeling. */
export function voorstelRating(b: Beoordeling): 1 | 2 | 3 | 4 {
  return b.oordeel === "juist" ? 3 : b.oordeel === "bijna" ? 2 : 1;
}
