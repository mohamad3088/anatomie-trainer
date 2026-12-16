// Het register van alle vakken. Een vak toevoegen = hier een regel (en zijn routes in App.tsx);
// startpagina "Mijn vakken", zijbalk, vakkiezer en onderbalk volgen vanzelf.
// De kleur van een vak staat in index.css onder [data-vak="…"].
import type { Vak } from "../lib/vakken";

export type Pagina = { to: string; label: string; icon: string; end?: boolean; alleenDev?: boolean };

export type VakInfo = {
  id: Vak;
  naam: string;
  /** korte naam voor smalle plaatsen */
  kort: string;
  icon: string;
  /** startpagina van het vak */
  basis: string;
  uitleg: string;
  /** alleen vermeld voor vakken buiten de eerste bachelor */
  jaar?: string;
  sessie: string;
  /** de eerste vier komen op gsm in de onderbalk, de rest onder "Meer" */
  paginas: Pagina[];
};

export const VAKKEN: VakInfo[] = [
  {
    id: "anatomie", naam: "Anatomie I", kort: "Anatomie", icon: "🦴", basis: "/anatomie", sessie: "/sessie",
    uitleg: "Structuren, figuren en open vragen",
    paginas: [
      { to: "/anatomie", label: "Start", icon: "🏠", end: true },
      { to: "/anatomie/lezen", label: "Lezen", icon: "📖" },
      { to: "/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/examen", label: "Examen", icon: "📝" },
      { to: "/anatomie/videos", label: "Video's", icon: "▶️" },
      { to: "/rapport", label: "Rapport", icon: "📊" },
      { to: "/anatomie/flashcards", label: "Flashcards", icon: "🃏" },
      { to: "/leren", label: "Leerpad", icon: "🪜" },
      { to: "/overzicht", label: "Structuren", icon: "🗂️" },
      { to: "/editor", label: "Labeleditor", icon: "✏️", alleenDev: true },
    ],
  },
  {
    id: "anatomie2", naam: "Anatomie II", kort: "Anatomie II", icon: "💪", basis: "/anatomie2", sessie: "/anatomie2",
    uitleg: "Flashcards over de ledematen",
    paginas: [{ to: "/anatomie2", label: "Flashcards", icon: "🃏", end: true }],
  },
  {
    id: "histologie", naam: "Histologie", kort: "Histo", icon: "🔬", basis: "/histo", sessie: "/histo/sessie",
    uitleg: "Preparaten herkennen en stellingen",
    paginas: [
      { to: "/histo", label: "Start", icon: "🏠", end: true },
      { to: "/histo/atlas", label: "Atlas", icon: "🔬" },
      { to: "/histo/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/histo/examen", label: "Examen", icon: "📝" },
      { to: "/histo/lezen", label: "Lezen", icon: "📖" },
      { to: "/histo/videos", label: "Video's", icon: "▶️" },
      { to: "/histo/rapport", label: "Rapport", icon: "📊" },
      { to: "/histo/werkzitting", label: "Werkzitting", icon: "🧫" },
      { to: "/histo/kijkwijzer", label: "Kijkwijzer", icon: "👁️" },
      { to: "/histo/editor", label: "Labeleditor", icon: "✏️", alleenDev: true },
    ],
  },
  {
    id: "biochemie", naam: "Biochemie", kort: "Biochemie", icon: "🧪", basis: "/bio", sessie: "/bio/sessie",
    uitleg: "Paden, regeling en rekenen",
    paginas: [
      { to: "/bio", label: "Start", icon: "🏠", end: true },
      { to: "/bio/lezen", label: "Lezen", icon: "📖" },
      { to: "/bio/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/bio/examen", label: "Examen", icon: "📝" },
      { to: "/bio/videos", label: "Video's", icon: "▶️" },
      { to: "/bio/rapport", label: "Rapport", icon: "📊" },
      { to: "/bio/reken", label: "Rekentrainer", icon: "🧮" },
      { to: "/bio/paden", label: "Padkaarten", icon: "🔁" },
    ],
  },
  {
    id: "celbiologie", naam: "Celbiologie", kort: "Celbio", icon: "🧬", basis: "/cel", sessie: "/cel/sessie",
    uitleg: "Examenvragen, trainers en netwerken",
    paginas: [
      { to: "/cel", label: "Start", icon: "🏠", end: true },
      { to: "/cel/lezen", label: "Lezen", icon: "📖" },
      { to: "/cel/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/cel/examen", label: "Examen", icon: "📝" },
      { to: "/cel/videos", label: "Video's", icon: "▶️" },
      { to: "/cel/rapport", label: "Rapport", icon: "📊" },
      { to: "/cel/trainer", label: "Trainers", icon: "🧮" },
    ],
  },
  {
    id: "psychologie", naam: "Psychologie", kort: "Psy", icon: "🧠", basis: "/psy", sessie: "/psy/sessie",
    uitleg: "Begrippen herkennen in situaties",
    paginas: [
      { to: "/psy", label: "Start", icon: "🏠", end: true },
      { to: "/psy/lezen", label: "Lezen", icon: "📖" },
      { to: "/psy/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/psy/examen", label: "Examen", icon: "📝" },
      { to: "/psy/videos", label: "Video's", icon: "▶️" },
      { to: "/psy/rapport", label: "Rapport", icon: "📊" },
      { to: "/psy/begrippen", label: "Begrippen", icon: "🔀" },
    ],
  },
  {
    id: "nefro", naam: "Nier en urinewegen", kort: "Nier", icon: "🫘", basis: "/nefro", sessie: "/nefro/sessie", jaar: "2e bachelor",
    uitleg: "MFP: juist/fout, beelden en casussen",
    paginas: [
      { to: "/nefro", label: "Start", icon: "🏠", end: true },
      { to: "/nefro/lezen", label: "Lezen", icon: "📖" },
      { to: "/nefro/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/nefro/examen", label: "Examen", icon: "📝" },
      { to: "/nefro/videos", label: "Video's", icon: "▶️" },
      { to: "/nefro/rapport", label: "Rapport", icon: "📊" },
    ],
  },
  {
    id: "adem", naam: "Ademhalingsstelsel", kort: "Adem", icon: "🫁", basis: "/adem", sessie: "/adem/sessie", jaar: "2e bachelor",
    uitleg: "MFP: meerkeuze, open vragen en tekenen",
    paginas: [
      { to: "/adem", label: "Start", icon: "🏠", end: true },
      { to: "/adem/lezen", label: "Lezen", icon: "📖" },
      { to: "/adem/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/adem/examen", label: "Examen", icon: "📝" },
      { to: "/adem/tekenen", label: "Tekenen", icon: "✏️" },
      { to: "/adem/oud", label: "Oude vragen", icon: "🗂️" },
      { to: "/adem/videos", label: "Video's", icon: "▶️" },
      { to: "/adem/rapport", label: "Rapport", icon: "📊" },
    ],
  },
  {
    id: "biostatistiek", naam: "Biostatistiek", kort: "Biostat", icon: "📈", basis: "/biostat", sessie: "/biostat/sessie", jaar: "2e bachelor",
    uitleg: "Techniekkeuze, SPSS-uitvoer en examenvragen",
    paginas: [
      { to: "/biostat", label: "Start", icon: "🏠", end: true },
      { to: "/biostat/lezen", label: "Lezen", icon: "📖" },
      { to: "/biostat/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/biostat/examen", label: "Examen", icon: "📝" },
      { to: "/biostat/keuzeboom", label: "Keuzeboom", icon: "🌳" },
      { to: "/biostat/uitvoer", label: "SPSS-uitvoer", icon: "🧾" },
      { to: "/biostat/rapport", label: "Rapport", icon: "📊" },
      { to: "/biostat/rekenen", label: "Rekenen", icon: "🧮" },
      { to: "/biostat/casussen", label: "Casussen", icon: "🩺" },
      { to: "/biostat/intuitie", label: "Intuïtie", icon: "🎚️" },
      { to: "/biostat/info", label: "Bronnen", icon: "ℹ️" },
    ],
  },
  {
    id: "oncologie", naam: "Oncologie", kort: "Onco", icon: "🎗️", basis: "/onco", sessie: "/onco/sessie", jaar: "3e bachelor",
    uitleg: "Begrippen, mechanismen en open vragen",
    paginas: [
      { to: "/onco", label: "Start", icon: "🏠", end: true },
      { to: "/onco/lezen", label: "Lezen", icon: "📖" },
      { to: "/onco/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/onco/examen", label: "Examen", icon: "📝" },
      { to: "/onco/leerpad", label: "Leerpad", icon: "🪜" },
      { to: "/onco/begrippen", label: "Begrippen", icon: "🔀" },
      { to: "/onco/matrices", label: "Matrices", icon: "🧮" },
      { to: "/onco/open", label: "Open vragen", icon: "✍️" },
      { to: "/onco/oud", label: "Oude examens", icon: "🗂️" },
      { to: "/onco/rapport", label: "Rapport", icon: "📊" },
      { to: "/onco/planning", label: "Planning", icon: "📅" },
    ],
  },
  {
    id: "epidemiologie", naam: "Epidemiologie en gezondheidsbeleid", kort: "Epi", icon: "🧫", basis: "/epi", sessie: "/epi/sessie", jaar: "3e bachelor",
    uitleg: "Studiedesigns, bias, Hill, rekenen en artikels lezen",
    paginas: [
      { to: "/epi", label: "Start", icon: "🏠", end: true },
      { to: "/epi/lezen", label: "Lezen", icon: "📖" },
      { to: "/epi/oefenen", label: "Oefenen", icon: "🎯" },
      { to: "/epi/examen", label: "Examen", icon: "📝" },
      { to: "/epi/herkennen", label: "Herkennen", icon: "🔎" },
      { to: "/epi/rekenen", label: "Rekenen", icon: "🧮" },
      { to: "/epi/grafieken", label: "Grafieken", icon: "📉" },
      { to: "/epi/artikel", label: "Artikels", icon: "📰" },
      { to: "/epi/hill", label: "Hill en Rothman", icon: "🥧" },
      { to: "/epi/stellingen", label: "Stellingen", icon: "🃏" },
      { to: "/epi/schuifjes", label: "Schuifjes", icon: "🎚️" },
      { to: "/epi/oud", label: "Oude examens", icon: "🗂️" },
      { to: "/epi/videos", label: "Video's", icon: "▶️" },
      { to: "/epi/rapport", label: "Rapport", icon: "📊" },
    ],
  },
];

/** Welk vak hoort bij deze route? null = geen vak (vakkenoverzicht of instellingen). */
export function vakVanRoute(pad: string): Vak | null {
  if (pad === "/" || pad === "/instellingen" || pad === "/analyse" || pad === "/login") return null;
  const onder = (basis: string) => pad === basis || pad.startsWith(basis + "/");
  // anatomie heeft geen eigen voorvoegsel en is dus de rest
  return VAKKEN.find((v) => v.id !== "anatomie" && onder(v.basis))?.id ?? "anatomie";
}
