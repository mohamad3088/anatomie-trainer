// Het register van alle vakken. Een vak toevoegen = hier een regel (en zijn routes in App.tsx);
// startpagina "Mijn vakken", zijbalk, vakkiezer, onderbalk en de tegels op de startpagina van het vak volgen vanzelf.
//
// Elk vak heeft DEZELFDE indeling, in dezelfde volgorde:
//   Start · Leren (Lezen eerst) · Oefenen (Oefenen eerst) · Examen (Proefexamen eerst) · Voortgang (Rapport eerst)
// Zet een nieuwe pagina dus in de juiste groep, achter de vaste pagina's van die groep.
import type { Vak } from "../lib/vakken";
import type { IcoonNaam } from "../components/Icoon";

export type Groep = "leren" | "oefenen" | "examen" | "voortgang";

export type Opleiding = "Geneeskunde" | "Tandheelkunde";

export const GROEPEN: { id: Groep; naam: string; uitleg: string }[] = [
  { id: "leren", naam: "Leren", uitleg: "De leerstof lezen en bekijken" },
  { id: "oefenen", naam: "Oefenen", uitleg: "Vragen en trainers" },
  { id: "examen", naam: "Examen", uitleg: "Het examen nabootsen" },
  { id: "voortgang", naam: "Voortgang", uitleg: "Waar sta je?" },
];

export type Pagina = {
  to: string;
  label: string;
  icon: IcoonNaam;
  /** geen groep = de startpagina van het vak */
  groep?: Groep;
  end?: boolean;
  alleenDev?: boolean;
  /** alleen als tegel op de startpagina, niet in de zijbalk (bv. een link met een filter) */
  alleenStart?: boolean;
};

export type VakInfo = {
  id: Vak;
  naam: string;
  /** korte naam voor smalle plaatsen */
  kort: string;
  icon: IcoonNaam;
  /** startpagina van het vak */
  basis: string;
  uitleg: string;
  /** alleen vermeld voor vakken buiten de eerste bachelor */
  jaar?: string;
  /** alleen vermeld voor vakken buiten Geneeskunde (standaard "Geneeskunde") */
  opleiding?: Opleiding;
  sessie: string;
  paginas: Pagina[];
};

// De vaste pagina's: overal dezelfde naam, hetzelfde icoon en dezelfde plaats.
const start = (to: string): Pagina => ({ to, label: "Start", icon: "House", end: true });
const lezen = (b: string): Pagina => ({ to: `${b}/lezen`, label: "Lezen", icon: "BookOpen", groep: "leren" });
const videos = (b: string): Pagina => ({ to: `${b}/videos`, label: "Video's", icon: "CirclePlay", groep: "leren" });
const groteLijn = (b: string): Pagina => ({ to: `${b}/grote-lijn`, label: "Grote lijn", icon: "Kaart", groep: "leren" });
const oefenen = (to: string): Pagina => ({ to, label: "Oefenen", icon: "Target", groep: "oefenen" });
const examen = (to: string): Pagina => ({ to, label: "Proefexamen", icon: "ClipboardCheck", groep: "examen" });
const rapport = (to: string): Pagina => ({ to, label: "Rapport", icon: "ChartColumn", groep: "voortgang" });

export const VAKKEN: VakInfo[] = [
  {
    id: "anatomie", naam: "Anatomie I", kort: "Anatomie", icon: "Bone", basis: "/anatomie", sessie: "/sessie",
    uitleg: "Structuren, figuren en open vragen",
    paginas: [
      start("/anatomie"),
      lezen("/anatomie"), videos("/anatomie"), groteLijn("/anatomie"),
      { to: "/leren", label: "Leerpad", icon: "Route", groep: "leren" },
      { to: "/overzicht", label: "Structuren", icon: "ListTree", groep: "leren" },
      oefenen("/oefenen"),
      { to: "/anatomie/flashcards", label: "Flashcards", icon: "Layers", groep: "oefenen" },
      examen("/examen"),
      rapport("/rapport"),
      { to: "/editor", label: "Labeleditor", icon: "PenLine", groep: "voortgang", alleenDev: true },
    ],
  },
  {
    id: "anatomie2", naam: "Anatomie II", kort: "Anatomie II", icon: "BicepsFlexed", basis: "/anatomie2", sessie: "/anatomie2",
    uitleg: "Flashcards over de ledematen",
    paginas: [{ to: "/anatomie2", label: "Flashcards", icon: "Layers", end: true }],
  },
  {
    id: "histologie", naam: "Histologie", kort: "Histo", icon: "Microscope", basis: "/histo", sessie: "/histo/sessie",
    uitleg: "Preparaten herkennen en stellingen",
    paginas: [
      start("/histo"),
      lezen("/histo"), videos("/histo"), groteLijn("/histo"),
      { to: "/histo/atlas", label: "Atlas", icon: "Microscope", groep: "leren" },
      { to: "/histo/kijkwijzer", label: "Kijkwijzer", icon: "Eye", groep: "leren" },
      oefenen("/histo/oefenen"),
      { to: "/histo/oefenen?soort=duel", label: "Lookalikes", icon: "Scale", groep: "oefenen", alleenStart: true },
      { to: "/histo/werkzitting", label: "Werkzitting", icon: "TestTubes", groep: "oefenen" },
      examen("/histo/examen"),
      rapport("/histo/rapport"),
      { to: "/histo/editor", label: "Labeleditor", icon: "PenLine", groep: "voortgang", alleenDev: true },
    ],
  },
  {
    id: "biochemie", naam: "Biochemie", kort: "Biochemie", icon: "FlaskConical", basis: "/bio", sessie: "/bio/sessie",
    uitleg: "Paden, regeling en rekenen",
    paginas: [
      start("/bio"),
      lezen("/bio"), videos("/bio"), groteLijn("/bio"),
      { to: "/bio/paden", label: "Padkaarten", icon: "Workflow", groep: "leren" },
      oefenen("/bio/oefenen"),
      { to: "/bio/reken", label: "Rekentrainer", icon: "Calculator", groep: "oefenen" },
      examen("/bio/examen"),
      rapport("/bio/rapport"),
    ],
  },
  {
    id: "celbiologie", naam: "Celbiologie", kort: "Celbio", icon: "Dna", basis: "/cel", sessie: "/cel/sessie",
    uitleg: "Examenvragen, trainers en netwerken",
    paginas: [
      start("/cel"),
      lezen("/cel"), videos("/cel"), groteLijn("/cel"),
      { to: "/cel/topologie", label: "Topologie en route", icon: "Route", groep: "leren" },
      { to: "/cel/vergelijk", label: "Vergelijken", icon: "Scale", groep: "leren" },
      { to: "/cel/netwerk", label: "Signaalnetwerk", icon: "Network", groep: "leren" },
      oefenen("/cel/oefenen"),
      { to: "/cel/trainer", label: "Trainers", icon: "Calculator", groep: "oefenen" },
      { to: "/cel/rekenaar", label: "Membraanrekenaar", icon: "Activity", groep: "oefenen" },
      { to: "/cel/casussen", label: "Werkzittingen", icon: "TestTubes", groep: "oefenen" },
      examen("/cel/examen"),
      rapport("/cel/rapport"),
    ],
  },
  {
    id: "psychologie", naam: "Psychologie", kort: "Psy", icon: "Brain", basis: "/psy", sessie: "/psy/sessie",
    uitleg: "Begrippen herkennen in situaties",
    paginas: [
      start("/psy"),
      lezen("/psy"), videos("/psy"), groteLijn("/psy"),
      { to: "/psy/begrippen", label: "Begrippenkaarten", icon: "Shuffle", groep: "leren" },
      oefenen("/psy/oefenen"),
      examen("/psy/examen"),
      rapport("/psy/rapport"),
    ],
  },
  {
    id: "nefro", naam: "Nier en urinewegen", kort: "Nier", icon: "Bean", basis: "/nefro", sessie: "/nefro/sessie", jaar: "2e bachelor",
    uitleg: "MFP: juist/fout, beelden en casussen",
    paginas: [
      start("/nefro"),
      lezen("/nefro"), videos("/nefro"), groteLijn("/nefro"),
      oefenen("/nefro/oefenen"),
      examen("/nefro/examen"),
      rapport("/nefro/rapport"),
    ],
  },
  {
    id: "adem", naam: "Ademhalingsstelsel", kort: "Adem", icon: "Wind", basis: "/adem", sessie: "/adem/sessie", jaar: "2e bachelor",
    uitleg: "MFP: meerkeuze, open vragen en tekenen",
    paginas: [
      start("/adem"),
      lezen("/adem"), videos("/adem"), groteLijn("/adem"),
      { to: "/adem/schuiven", label: "Grafieken", icon: "SlidersHorizontal", groep: "leren" },
      oefenen("/adem/oefenen"),
      { to: "/adem/tekenen", label: "Tekentraining", icon: "Pencil", groep: "oefenen" },
      examen("/adem/examen"),
      { to: "/adem/oud", label: "Oude vragen", icon: "Archive", groep: "examen" },
      rapport("/adem/rapport"),
    ],
  },
  {
    id: "biostatistiek", naam: "Biostatistiek", kort: "Biostat", icon: "ChartLine", basis: "/biostat", sessie: "/biostat/sessie", jaar: "2e bachelor",
    uitleg: "Techniekkeuze, SPSS-uitvoer en examenvragen",
    paginas: [
      start("/biostat"),
      lezen("/biostat"), groteLijn("/biostat"),
      { to: "/biostat/intuitie", label: "Intuïtie", icon: "Lightbulb", groep: "leren" },
      oefenen("/biostat/oefenen"),
      { to: "/biostat/keuzeboom", label: "Keuzeboom", icon: "GitFork", groep: "oefenen" },
      { to: "/biostat/uitvoer", label: "SPSS-uitvoer", icon: "Table2", groep: "oefenen" },
      { to: "/biostat/rekenen", label: "Rekenen", icon: "Calculator", groep: "oefenen" },
      { to: "/biostat/casussen", label: "Casussen", icon: "MessageSquareText", groep: "oefenen" },
      examen("/biostat/examen"),
      rapport("/biostat/rapport"),
      { to: "/biostat/info", label: "Bronnen", icon: "Info", groep: "voortgang" },
    ],
  },
  {
    id: "oncologie", naam: "Oncologie", kort: "Onco", icon: "Ribbon", basis: "/onco", sessie: "/onco/sessie", jaar: "3e bachelor",
    uitleg: "Begrippen, mechanismen en open vragen",
    paginas: [
      start("/onco"),
      lezen("/onco"), groteLijn("/onco"),
      { to: "/onco/leerpad", label: "Leerpad", icon: "Route", groep: "leren" },
      oefenen("/onco/oefenen"),
      { to: "/onco/begrippen", label: "Begrippen", icon: "Shuffle", groep: "oefenen" },
      { to: "/onco/matrices", label: "Matrices", icon: "Grid3x3", groep: "oefenen" },
      { to: "/onco/open", label: "Open vragen", icon: "MessageSquareText", groep: "oefenen" },
      examen("/onco/examen"),
      { to: "/onco/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      rapport("/onco/rapport"),
      { to: "/onco/planning", label: "Planning", icon: "CalendarDays", groep: "voortgang" },
    ],
  },
  {
    id: "epidemiologie", naam: "Epidemiologie en gezondheidsbeleid", kort: "Epi", icon: "Globe", basis: "/epi", sessie: "/epi/sessie", jaar: "3e bachelor",
    uitleg: "Studiedesigns, bias, Hill, rekenen en artikels lezen",
    paginas: [
      start("/epi"),
      lezen("/epi"), videos("/epi"), groteLijn("/epi"),
      { to: "/epi/schuifjes", label: "Schuifjes", icon: "SlidersHorizontal", groep: "leren" },
      oefenen("/epi/oefenen"),
      { to: "/epi/herkennen", label: "Herkennen", icon: "ScanSearch", groep: "oefenen" },
      { to: "/epi/rekenen", label: "Rekenen", icon: "Calculator", groep: "oefenen" },
      { to: "/epi/grafieken", label: "Grafieken", icon: "ChartSpline", groep: "oefenen" },
      { to: "/epi/artikel", label: "Artikels", icon: "Newspaper", groep: "oefenen" },
      { to: "/epi/hill", label: "Hill en Rothman", icon: "ChartPie", groep: "oefenen" },
      { to: "/epi/stellingen", label: "Stellingen", icon: "Layers", groep: "oefenen" },
      examen("/epi/examen"),
      { to: "/epi/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      rapport("/epi/rapport"),
    ],
  },
  {
    id: "zorgtraject", naam: "Heelkundig zorgtraject", kort: "HK·ANE·IZ", icon: "Hospital", basis: "/zorg", sessie: "/zorg/sessie", jaar: "3e bachelor",
    uitleg: "Casussen, hoofdvragen en klinisch redeneren",
    paginas: [
      start("/zorg"),
      lezen("/zorg"), videos("/zorg"), groteLijn("/zorg"),
      oefenen("/zorg/oefenen"),
      { to: "/zorg/casussen", label: "Casussen", icon: "Stethoscope", groep: "oefenen" },
      { to: "/zorg/hoofdvragen", label: "Hoofdvragen", icon: "MessageSquareText", groep: "oefenen" },
      { to: "/zorg/trainers", label: "Trainers", icon: "HeartPulse", groep: "oefenen" },
      { to: "/zorg/flashcards", label: "Flashcards", icon: "Layers", groep: "oefenen" },
      examen("/zorg/examen"),
      rapport("/zorg/rapport"),
    ],
  },
  {
    id: "spijs", naam: "ZL spijsvertering", kort: "Spijs", icon: "Soup", basis: "/spijs", sessie: "/spijs/sessie", jaar: "3e bachelor",
    uitleg: "Ziektebeelden herkennen: casussen, beelden en oude examens",
    paginas: [
      start("/spijs"),
      lezen("/spijs"), groteLijn("/spijs"),
      { to: "/spijs/fiches", label: "Ziektefiches", icon: "BookOpen", groep: "leren" },
      { to: "/spijs/matrix", label: "Tabellen", icon: "Table2", groep: "leren" },
      oefenen("/spijs/oefenen"),
      { to: "/spijs/trainen", label: "Trainers", icon: "Target", groep: "oefenen" },
      { to: "/spijs/beslissen", label: "Beslissen", icon: "GitFork", groep: "oefenen" },
      { to: "/spijs/oefenen?klassieker=1", label: "Klassiekers", icon: "Star", groep: "oefenen", alleenStart: true },
      examen("/spijs/proefexamen"),
      { to: "/spijs/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      rapport("/spijs/rapport"),
    ],
  },
  {
    id: "morfologie", naam: "Morfologie der tanden", kort: "Morfologie", icon: "Tand", basis: "/morf", sessie: "/morf/sessie", opleiding: "Tandheelkunde", jaar: "1e bachelor",
    uitleg: "Tanden herkennen, kenmerken, doorbraak en tekenen in kaders",
    paginas: [
      start("/morf"),
      lezen("/morf"),
      { to: "/morf/fiches", label: "Tandfiches", icon: "Tand", groep: "leren" },
      oefenen("/morf/oefenen"),
      { to: "/morf/herkennen", label: "Welke tand?", icon: "ScanSearch", groep: "oefenen" },
      { to: "/morf/stellingen", label: "Uitzonderingen", icon: "Scale", groep: "oefenen" },
      { to: "/morf/doorbraak", label: "Doorbraak en leeftijd", icon: "CalendarDays", groep: "oefenen" },
      { to: "/morf/tekenen", label: "Tekenen", icon: "PenLine", groep: "oefenen" },
      { to: "/morf/fdi", label: "FDI-nummering", icon: "Grid3x3", groep: "oefenen" },
      examen("/morf/examen"),
      rapport("/morf/rapport"),
    ],
  },
];

export const JAREN = ["1e bachelor", "2e bachelor", "3e bachelor"];
export const jaarVan = (v: VakInfo) => v.jaar ?? "1e bachelor";
export const OPLEIDINGEN: Opleiding[] = ["Geneeskunde", "Tandheelkunde"];
export const opleidingVan = (v: VakInfo): Opleiding => v.opleiding ?? "Geneeskunde";
/** Jaar zoals getoond bij een vak (kicker, vakkiezer): "Tandheelkunde · 1e bachelor" buiten Geneeskunde, anders alleen het jaar. */
export const jaarLabel = (v: VakInfo) => (opleidingVan(v) === "Geneeskunde" ? jaarVan(v) : `${opleidingVan(v)} · ${jaarVan(v)}`);

export type VakGroep = { opleiding: Opleiding | null; jaren: { jaar: string; vakken: VakInfo[] }[] };
/**
 * Een lijst vakken gegroepeerd voor "Mijn vakken", vakken kiezen en de zijbalk: per jaar, en als er vakken van
 * meer dan één opleiding in de lijst zitten eerst per opleiding (dan is `opleiding` ingevuld). Lege groepen vallen weg.
 * Met één opleiding is er één groep met `opleiding: null`: precies de indeling per jaar van vroeger.
 */
export function groepeerVakken(lijst: VakInfo[]): VakGroep[] {
  const per = (vakken: VakInfo[]) => JAREN.map((jaar) => ({ jaar, vakken: vakken.filter((v) => jaarVan(v) === jaar) })).filter((g) => g.vakken.length);
  const opl = OPLEIDINGEN.filter((o) => lijst.some((v) => opleidingVan(v) === o));
  if (opl.length <= 1) return [{ opleiding: null, jaren: per(lijst) }];
  return opl.map((o) => ({ opleiding: o, jaren: per(lijst.filter((v) => opleidingVan(v) === o)) }));
}
export const vakInfo = (id: Vak) => VAKKEN.find((v) => v.id === id)!;

/** De pagina's die je mag zien (de labeleditors bestaan alleen in `npm run dev`). */
export const zichtbaar = (p: Pagina[]) => p.filter((x) => !x.alleenDev || import.meta.env.DEV);

/** Onderbalk op gsm: voor elk vak dezelfde vier (Start, Lezen, Oefenen, Proefexamen). */
export function kernPaginas(v: VakInfo): Pagina[] {
  const eerste = (g: Groep) => v.paginas.find((p) => p.groep === g && !p.alleenStart);
  return [v.paginas[0], eerste("leren"), eerste("oefenen"), eerste("examen")].filter((p): p is Pagina => !!p);
}

/** Welk vak hoort bij deze route? null = geen vak (vakkenoverzicht of instellingen). */
export function vakVanRoute(pad: string): Vak | null {
  if (pad === "/" || pad === "/instellingen" || pad === "/analyse" || pad === "/login" || pad === "/zoek") return null;
  const onder = (basis: string) => pad === basis || pad.startsWith(basis + "/");
  // anatomie heeft geen eigen voorvoegsel en is dus de rest
  return VAKKEN.find((v) => v.id !== "anatomie" && onder(v.basis))?.id ?? "anatomie";
}
