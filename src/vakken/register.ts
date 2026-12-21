// Het register van alle vakken. Een vak toevoegen = hier een regel (en zijn routes in App.tsx);
// startpagina "Mijn vakken", zijbalk, vakkiezer, onderbalk en de tegels op de startpagina van het vak volgen vanzelf.
//
// Elk vak heeft DEZELFDE indeling, in dezelfde volgorde:
//   Start · Leren (Lezen eerst) · Oefenen (Oefenen eerst) · Examen (Proefexamen eerst) · Voortgang (Rapport eerst)
// Zet een nieuwe pagina dus in de juiste groep, achter de vaste pagina's van die groep.
import type { Vak } from "../lib/vakken";
import type { IcoonNaam } from "../components/Icoon";
import { ARCHIEF_BIJ, ARCHIEF_VAKKEN, archiefBasis } from "./archief/lijst";

/** Geneeskunde en tandheelkunde staan volledig los van elkaar: elk hun eigen vakken. */
export type Opleiding = "geneeskunde" | "tandheelkunde";

export type Groep = "leren" | "oefenen" | "examen" | "voortgang";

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
  /** alleen vermeld voor vakken buiten de eerste bachelor geneeskunde; een waarde uit JAREN */
  jaar?: string;
  /** weglaten = geneeskunde */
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

const EIGEN_VAKKEN: VakInfo[] = [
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
    id: "mpv", naam: "Medische praktijkvoering", kort: "MPV", icon: "Stethoscope", basis: "/mpv", sessie: "/mpv/sessie", jaar: "2e bachelor",
    uitleg: "Modellen toepassen: consult, redeneren, EMD, veiligheid, palliatieve zorg",
    paginas: [
      start("/mpv"),
      lezen("/mpv"), videos("/mpv"), groteLijn("/mpv"),
      { to: "/mpv/modellen", label: "Modelkaarten", icon: "Lightbulb", groep: "leren" },
      { to: "/mpv/diagram", label: "Diagnostisch diagram", icon: "SlidersHorizontal", groep: "leren" },
      oefenen("/mpv/oefenen"),
      { to: "/mpv/open", label: "Open vragen", icon: "MessageSquareText", groep: "oefenen" },
      { to: "/mpv/trainers", label: "Trainers", icon: "Calculator", groep: "oefenen" },
      { to: "/mpv/flashcards", label: "Flashcards", icon: "Layers", groep: "oefenen" },
      examen("/mpv/examen"),
      { to: "/mpv/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      rapport("/mpv/rapport"),
    ],
  },
  {
    id: "bloedsomloop", naam: "MFP bloedsomloop", kort: "Bloed", icon: "HeartPulse", basis: "/bloed", sessie: "/bloed/sessie", jaar: "2e bachelor",
    uitleg: "ECG, hartcyclus, functiecurves, rekenen, vaten en hemostase",
    paginas: [
      start("/bloed"),
      lezen("/bloed"), videos("/bloed"), groteLijn("/bloed"),
      oefenen("/bloed/oefenen"),
      // de zeven trainers (titel en icoon zoals in vakken/bloedsomloop/trainers/trainers.ts)
      { to: "/bloed/ecg", label: "ECG", icon: "Activity", groep: "oefenen" },
      { to: "/bloed/hartcyclus", label: "Wiggers en PV-lus", icon: "HeartPulse", groep: "oefenen" },
      { to: "/bloed/functiecurves", label: "Functiecurves", icon: "ChartSpline", groep: "oefenen" },
      { to: "/bloed/rekenen", label: "Biofysica rekenen", icon: "Calculator", groep: "oefenen" },
      { to: "/bloed/pijltjes", label: "Pijltjes", icon: "Workflow", groep: "oefenen" },
      { to: "/bloed/hemostase", label: "Hemostase en bloed", icon: "TestTubes", groep: "oefenen" },
      { to: "/bloed/anatomie", label: "Vaatboom en hart", icon: "Route", groep: "oefenen" },
      examen("/bloed/examen"),
      { to: "/bloed/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      rapport("/bloed/rapport"),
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
    // Tandheelkunde, 1e bachelor: staat volledig los van de geneeskundevakken (eigen map, eigen kaart-id's "tbs:", kv "thkbs:*")
    id: "thk-biostatistiek", naam: "Biostatistiek", kort: "Biostat", icon: "Sigma", basis: "/thk/biostat", sessie: "/thk/biostat/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
    uitleg: "Evidence-based tandheelkunde, statistiek en SPSS-uitvoer",
    paginas: [
      start("/thk/biostat"),
      lezen("/thk/biostat"), groteLijn("/thk/biostat"),
      oefenen("/thk/biostat/oefenen"),
      { to: "/thk/biostat/oefenen?klassieker=1", label: "Klassiekers", icon: "Star", groep: "oefenen", alleenStart: true },
      { to: "/thk/biostat/trainers", label: "Trainers", icon: "Target", groep: "oefenen" },
      { to: "/thk/biostat/pico", label: "PICO-bouwer", icon: "Puzzle", groep: "oefenen" },
      { to: "/thk/biostat/designs", label: "Design-herkenner", icon: "ScanSearch", groep: "oefenen" },
      { to: "/thk/biostat/diagnostiek", label: "Diagnostiek", icon: "Stethoscope", groep: "oefenen" },
      { to: "/thk/biostat/homeopathie", label: "Homeopathietest", icon: "FlaskConical", groep: "oefenen" },
      { to: "/thk/biostat/intuitie", label: "Intuïtie", icon: "SlidersHorizontal", groep: "oefenen" },
      { to: "/thk/biostat/misvattingen", label: "Misvattingen", icon: "Lightbulb", groep: "oefenen" },
      examen("/thk/biostat/examen"),
      { to: "/thk/biostat/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      { to: "/thk/biostat/examenkaart", label: "Examenkaart", icon: "ClipboardCheck", groep: "examen" },
      rapport("/thk/biostat/rapport"),
      { to: "/thk/biostat/bronnen", label: "Bronnen", icon: "Info", groep: "voortgang" },
    ],
  },
  {
    id: "ontleedkunde-thk", naam: "Ontleedkunde", kort: "Ontleedkunde", icon: "Skull", basis: "/thk-ontleed", sessie: "/thk-ontleed/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
    uitleg: "Osteologie, spieren, vaten en zenuwen: relaties en benoemen",
    paginas: [
      start("/thk-ontleed"),
      lezen("/thk-ontleed"), groteLijn("/thk-ontleed"),
      { to: "/thk-ontleed/structuren", label: "Structuren", icon: "ListTree", groep: "leren" },
      oefenen("/thk-ontleed/oefenen"),
      { to: "/thk-ontleed/flashcards", label: "Flashcards", icon: "Layers", groep: "oefenen" },
      { to: "/thk-ontleed/benoemen", label: "Benoem op beeld", icon: "Image", groep: "oefenen" },
      { to: "/thk-ontleed/foramina", label: "Foramenkaart", icon: "Crosshair", groep: "oefenen" },
      { to: "/thk-ontleed/routes", label: "Routepuzzels", icon: "Waypoints", groep: "oefenen" },
      { to: "/thk-ontleed/innervatie", label: "Innervatie sorteren", icon: "Split", groep: "oefenen" },
      { to: "/thk-ontleed/spierlogica", label: "Spierlogica", icon: "BicepsFlexed", groep: "oefenen" },
      { to: "/thk-ontleed/detective", label: "Wervel- en botdetective", icon: "Bone", groep: "oefenen" },
      { to: "/thk-ontleed/strikvragen", label: "Strikvragen", icon: "TriangleAlert", groep: "oefenen" },
      examen("/thk-ontleed/examen"),
      { to: "/thk-ontleed/oud", label: "Oude examenvragen", icon: "Archive", groep: "examen" },
      rapport("/thk-ontleed/rapport"),
    ],
  },
  {
    id: "morfologie", naam: "Morfologie der tanden", kort: "Morfologie", icon: "Tand", basis: "/morf", sessie: "/morf/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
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
  {
    id: "biologie-thk", naam: "Biologie", kort: "Biologie", icon: "Leaf", basis: "/thk-bio", sessie: "/thk-bio/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
    uitleg: "Van molecule tot organisme: fysiologie, stamcellen en afweer",
    paginas: [
      start("/thk-bio"),
      lezen("/thk-bio"), videos("/thk-bio"), groteLijn("/thk-bio"),
      { to: "/thk-bio/vergelijken", label: "Vergelijken", icon: "Scale", groep: "leren" },
      { to: "/thk-bio/wat-als", label: "Wat als?", icon: "Network", groep: "leren" },
      oefenen("/thk-bio/oefenen"),
      { to: "/thk-bio/begrippen", label: "Begrippen", icon: "Layers", groep: "oefenen" },
      { to: "/thk-bio/oefenen?tand=1", label: "Tandarts", icon: "Stethoscope", groep: "oefenen", alleenStart: true },
      examen("/thk-bio/examen"),
      { to: "/thk-bio/oud", label: "Oude vragen", icon: "Archive", groep: "examen" },
      rapport("/thk-bio/rapport"),
    ],
  },
  {
    id: "mondzorg", naam: "Preventieve mondzorg", kort: "PMZ", icon: "Toothbrush", basis: "/pmz", sessie: "/pmz/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
    uitleg: "Biofilm, fluoride, voeding en het individuele zorgplan",
    paginas: [
      start("/pmz"),
      lezen("/pmz"), groteLijn("/pmz"),
      { to: "/pmz/patienten", label: "Patiënten", icon: "Stethoscope", groep: "leren" },
      { to: "/pmz/stephan", label: "Stephan-curve", icon: "ChartSpline", groep: "leren" },
      { to: "/pmz/leerpad", label: "Leerpad", icon: "ListTree", groep: "leren" },
      { to: "/pmz/begrippen", label: "Begrippen", icon: "Layers", groep: "leren" },
      oefenen("/pmz/oefenen"),
      { to: "/pmz/zorgplan", label: "Zorgplan", icon: "Route", groep: "oefenen" },
      { to: "/pmz/rekenen", label: "Rekenen", icon: "Calculator", groep: "oefenen" },
      examen("/pmz/examen"),
      { to: "/pmz/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      rapport("/pmz/rapport"),
      { to: "/pmz/planning", label: "Planning", icon: "CalendarDays", groep: "voortgang" },
    ],
  },
  {
    id: "chemie", naam: "Chemie", kort: "Chemie", icon: "Atom", basis: "/chem", sessie: "/chem/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
    uitleg: "Wetenschappelijke fundamenten: kiezen en verantwoorden",
    paginas: [
      start("/chem"),
      lezen("/chem"), groteLijn("/chem"),
      { to: "/chem/formules", label: "Formulekaarten", icon: "Sigma", groep: "leren" },
      { to: "/chem/reken", label: "Rekenwerkplaats", icon: "Calculator", groep: "leren" },
      oefenen("/chem/oefenen"),
      { to: "/chem/flashcards", label: "Flashcards", icon: "Layers", groep: "oefenen" },
      { to: "/chem/fasediagram", label: "Fasediagrammen", icon: "ChartSpline", groep: "oefenen" },
      { to: "/chem/moleculen", label: "Moleculen", icon: "Shapes", groep: "oefenen" },
      { to: "/chem/mo", label: "MO-diagrammen", icon: "ListOrdered", groep: "oefenen" },
      examen("/chem/examen"),
      rapport("/chem/rapport"),
    ],
  },
  {
    id: "filosofie", naam: "Antropologische thema's uit de hedendaagse filosofie", kort: "Filosofie", icon: "Lightbulb", basis: "/filo", sessie: "/filo/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
    uitleg: "Wetenschap en zorg: begrippen, stellingen en essays",
    paginas: [
      start("/filo"),
      lezen("/filo"), groteLijn("/filo"),
      { to: "/filo/denkers", label: "Wie zegt wat", icon: "Users", groep: "leren" },
      { to: "/filo/families", label: "Families", icon: "Network", groep: "leren" },
      oefenen("/filo/oefenen"),
      { to: "/filo/trainers", label: "Trainers", icon: "Calculator", groep: "oefenen" },
      { to: "/filo/argumenten", label: "Argumenten", icon: "Puzzle", groep: "oefenen" },
      { to: "/filo/experimenten", label: "Gedachte-experimenten", icon: "FlaskConical", groep: "oefenen" },
      { to: "/filo/essays", label: "Essays", icon: "PenLine", groep: "oefenen" },
      examen("/filo/examen"),
      { to: "/filo/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
      rapport("/filo/rapport"),
      { to: "/filo/planning", label: "Planning", icon: "CalendarDays", groep: "voortgang" },
    ],
  },
  {
    id: "biofysica", naam: "Biofysica", kort: "Biofysica", icon: "Magnet", basis: "/biofys", sessie: "/biofys/sessie", opleiding: "tandheelkunde", jaar: "1e bachelor",
    uitleg: "Rotaties, elasticiteit, fluïda, golven en elektriciteit: rekenen en argumenteren",
    paginas: [
      start("/biofys"),
      lezen("/biofys"), groteLijn("/biofys"), videos("/biofys"),
      { to: "/biofys/flashcards", label: "Flashcards", icon: "Layers", groep: "leren" },
      { to: "/biofys/intuitie", label: "Intuïtie", icon: "SlidersHorizontal", groep: "leren" },
      { to: "/biofys/formularium", label: "Formularium", icon: "FileText", groep: "leren" },
      oefenen("/biofys/oefenen"),
      { to: "/biofys/argumentatie", label: "Argumentatie", icon: "Puzzle", groep: "oefenen" },
      { to: "/biofys/rekenen", label: "Rekentrainer", icon: "Calculator", groep: "oefenen" },
      { to: "/biofys/rangschikken", label: "Rangschikken", icon: "ListOrdered", groep: "oefenen" },
      { to: "/biofys/juist-fout", label: "Juist/fout", icon: "Check", groep: "oefenen" },
      { to: "/biofys/grafieken", label: "Grafieken", icon: "ChartLine", groep: "oefenen" },
      { to: "/biofys/formularium-trainer", label: "Formulariumtrainer", icon: "Sigma", groep: "oefenen" },
      examen("/biofys/proefexamen"),
      { to: "/biofys/oefenvragen", label: "Oefenvragen (uitgewerkt)", icon: "MessageSquareText", groep: "examen" },
      rapport("/biofys/rapport"),
    ],
  },
];

/** Het oude-vragenarchief: bij de bestaande vakken een pagina "Oude examens" in de groep Examen. */
const oudeExamens = (to: string): Pagina => ({ to, label: "Oude examens", icon: "Archive", groep: "examen" });
function metArchief(v: VakInfo): VakInfo {
  const pad = ARCHIEF_BIJ[v.id];
  if (!pad || v.paginas.some((p) => p.to === pad)) return v;
  const na = v.paginas.map((p) => p.groep).lastIndexOf("examen");
  const plaats = na >= 0 ? na + 1 : v.paginas.findIndex((p) => p.groep === "voortgang");
  const paginas = [...v.paginas];
  paginas.splice(plaats >= 0 ? plaats : paginas.length, 0, oudeExamens(pad));
  return { ...v, paginas };
}

export const VAKKEN: VakInfo[] = [
  ...EIGEN_VAKKEN.map(metArchief),
  // vakken die voorlopig alleen het archief hebben; de samenvatting en oefeningen komen later
  ...ARCHIEF_VAKKEN.map((a): VakInfo => {
    const b = archiefBasis(a.id);
    return {
      id: a.id, naam: a.naam, kort: a.kort, icon: a.icon, basis: b, sessie: `${b}/oud`, opleiding: a.opleiding, jaar: a.jaar,
      uitleg: "Oude examenvragen: klassiekers, antwoorden en uitleg",
      paginas: [start(b), oudeExamens(`${b}/oud`)],
    };
  }),
];

export const JAREN = ["1e bachelor", "2e bachelor", "3e bachelor"];

/** De opleidingen met hun jaren. Een volgend tandheelkundevak = een registerregel met `opleiding: "tandheelkunde", jaar: "…"`. */
export const OPLEIDINGEN: { id: Opleiding; naam: string; jaren: string[] }[] = [
  { id: "geneeskunde", naam: "Geneeskunde", jaren: JAREN },
  { id: "tandheelkunde", naam: "Tandheelkunde", jaren: ["1e bachelor", "2e bachelor", "3e bachelor"] },
];

// Andere chats voegen soms tandheelkundevakken toe met het jaar als "1e bachelor THK" of "Tandheelkunde – 1e bachelor".
const THK_IN_JAAR = /\bTHK\b|tandheelkunde/i;

/** Bij welke opleiding hoort dit vak? `opleiding` wint; anders verraadt het jaar "THK"/"Tandheelkunde" het; anders geneeskunde. */
export const opleidingVan = (v: Pick<VakInfo, "opleiding" | "jaar">): Opleiding =>
  v.opleiding ?? (v.jaar && THK_IN_JAAR.test(v.jaar) ? "tandheelkunde" : "geneeskunde");

/** Het zuivere jaar ("1e bachelor"), ook als de jaartekst de opleiding bevat. */
export const jaarVan = (v: Pick<VakInfo, "jaar">): string => {
  if (!v.jaar) return "1e bachelor";
  const m = /\d+e\s+bachelor|master/i.exec(v.jaar);
  return m ? m[0].replace(/\s+/, " ") : v.jaar.replace(THK_IN_JAAR, "").replace(/^[\s–—·:-]+|[\s–—·:-]+$/g, "") || "1e bachelor";
};

/** Groepslabel in lijsten: geneeskunde ongewijzigd ("1e bachelor"), tandheelkunde "Tandheelkunde · 1e bachelor". */
export const groepLabel = (opleiding: Opleiding, jaar: string) => (opleiding === "geneeskunde" ? jaar : `${OPLEIDINGEN.find((o) => o.id === opleiding)!.naam} · ${jaar}`);
export const jaarLabel = (v: VakInfo) => groepLabel(opleidingVan(v), jaarVan(v));

/** Vakken gegroepeerd per opleiding en jaar (volgorde: OPLEIDINGEN, hun jaren, dan het register). Lege groepen vallen weg. */
export function groepeer(lijst: VakInfo[], opleiding?: Opleiding): { opleiding: Opleiding; jaar: string; label: string; vakken: VakInfo[] }[] {
  return OPLEIDINGEN.filter((o) => !opleiding || o.id === opleiding).flatMap((o) => {
    const eigen = lijst.filter((v) => opleidingVan(v) === o.id);
    // jaren die niet in de lijst van de opleiding staan (bv. "master") komen achteraan
    const jaren = [...o.jaren, ...new Set(eigen.map(jaarVan).filter((j) => !o.jaren.includes(j)))];
    return jaren.map((jaar) => ({ opleiding: o.id, jaar, label: groepLabel(o.id, jaar), vakken: eigen.filter((v) => jaarVan(v) === jaar) }));
  }).filter((g) => g.vakken.length > 0);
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

// ---------- welke vakken volg je? (per opleiding) ----------
/** Het deel van de instellingen dat bepaalt welke vakken je volgt. */
export type Keuze = {
  /** gekozen vak-id's over alle opleidingen; null = nog niets gekozen */
  gevolgd: string[] | null;
  /** voor welke opleidingen je al koos. Ontbreekt het (oudere instellingen), dan gold de keuze voor geneeskunde. */
  gekozenVoor?: string[];
};

/** Heb je voor deze opleiding al vakken gekozen? Zo niet, dan zie je alle vakken van die opleiding. */
export const keuzeGemaakt = (k: Keuze, o: Opleiding) => k.gevolgd !== null && (k.gekozenVoor ?? ["geneeskunde"]).includes(o);

/** De vakken van een opleiding die je volgt (in de volgorde van de lijst). */
export function gevolgdeVakken(lijst: VakInfo[], o: Opleiding, k: Keuze): VakInfo[] {
  const eigen = lijst.filter((v) => opleidingVan(v) === o);
  return keuzeGemaakt(k, o) ? eigen.filter((v) => k.gevolgd!.includes(v.id)) : eigen;
}

/** Nieuwe keuze na het aanvinken van `ids` binnen opleiding `o`; de keuze voor de andere opleiding blijft zoals ze was. */
export function zetKeuze(k: Keuze, o: Opleiding, ids: string[], lijst: VakInfo[]): Required<Keuze> {
  const vanO = new Set(lijst.filter((v) => opleidingVan(v) === o).map((v) => v.id as string));
  const anderen = (k.gevolgd ?? []).filter((id) => !vanO.has(id));
  const voor = k.gevolgd === null ? [] : (k.gekozenVoor ?? ["geneeskunde"]);
  return { gevolgd: [...anderen, ...ids.filter((id) => vanO.has(id))], gekozenVoor: [...new Set([...voor, o])] };
}

/** De opleidingen waarvan er vakken zijn (na de toegangspoort kan dat er één zijn). */
export const opleidingenMetVakken = (lijst: VakInfo[] = VAKKEN) => OPLEIDINGEN.filter((o) => lijst.some((v) => opleidingVan(v) === o.id));
/** De opleiding die je ziet: je keuze, of de eerste die vakken heeft als je keuze er geen (meer) heeft. */
export function toonOpleiding(gekozen: Opleiding | undefined, lijst: VakInfo[] = VAKKEN): Opleiding {
  const met = opleidingenMetVakken(lijst);
  return met.some((o) => o.id === gekozen) ? gekozen! : (met[0]?.id ?? "geneeskunde");
}
