// Het oude-vragenarchief per vak (zoals /adem/oud): de lijst van vakken met een archief.
// Licht bestand (geen vragen): het register, het beginscherm en de routes lezen dit; de vragen zelf staan in
// ./data/<vak>.json en worden pas geladen als je het archief opent (gebouwd met scripts/oud-examen/bouw_archief.py).
import type { IcoonNaam } from "../../components/Icoon";
import META from "./data/meta.json";

/** Vakken die (nog) alleen een archief hebben: de samenvatting, oefeningen enz. volgen later. */
export const ARCHIEF_VAKKEN = [
  { id: "zlhart", naam: "Ziekteleer bloedvaten en hart", kort: "ZL hart", icon: "HeartPulse", opleiding: "geneeskunde", jaar: "3e bachelor", kleur: ["#be123c", "#fb7185"] },
  { id: "thk-weefsel", naam: "Algemene weefselleer en weefselleer van de kauworganen", kort: "Weefselleer", icon: "Microscope", opleiding: "tandheelkunde", jaar: "1e bachelor", kleur: ["#7c3aed", "#c4b5fd"] },
  { id: "thk-biochem", naam: "Biochemie en moleculaire biologie", kort: "Biochemie", icon: "FlaskConical", opleiding: "tandheelkunde", jaar: "1e bachelor", kleur: ["#059669", "#6ee7b7"] },
  { id: "thk-cario", naam: "Cariologie", kort: "Cariologie", icon: "Tand", opleiding: "tandheelkunde", jaar: "1e bachelor", kleur: ["#d97706", "#fcd34d"] },
  { id: "thk-embryo", naam: "Embryologie en embryologie van hoofd en hals", kort: "Embryologie", icon: "Sparkles", opleiding: "tandheelkunde", jaar: "1e bachelor", kleur: ["#db2777", "#f9a8d4"] },
  { id: "thk-topo", naam: "Topografie van hoofd en hals", kort: "Topografie", icon: "Skull", opleiding: "tandheelkunde", jaar: "1e bachelor", kleur: ["#57534e", "#a8a29e"] },
  { id: "thk-micro", naam: "Algemene microbiologie", kort: "Microbiologie", icon: "TestTubes", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#65a30d", "#bef264"] },
  { id: "thk-celfys", naam: "Celfysiologie", kort: "Celfysiologie", icon: "Activity", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#0891b2", "#67e8f9"] },
  { id: "thk-drb", naam: "Directe restauratieve biomaterialen en procedures", kort: "Directe restauratie", icon: "Pencil", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#2563eb", "#93c5fd"] },
  { id: "thk-kaak", naam: "Functie en dysfunctie van het kaakstelsel", kort: "Kaakstelsel", icon: "Smile", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#c2410c", "#fdba74"] },
  { id: "thk-fysio", naam: "Fysiologie van de mens", kort: "Fysiologie", icon: "HeartPulse", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#dc2626", "#fca5a5"] },
  { id: "thk-heelk", naam: "Heelkundige basisbegrippen voor de tandarts", kort: "Heelkunde", icon: "Hospital", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#4d7c0f", "#a3e635"] },
  { id: "thk-immuno", naam: "Immunologie", kort: "Immunologie", icon: "Shapes", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#9333ea", "#d8b4fe"] },
  { id: "thk-metab", naam: "Metabolisme", kort: "Metabolisme", icon: "Atom", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#0d9488", "#5eead4"] },
  { id: "thk-neuro", naam: "Neurowetenschappen", kort: "Neuro", icon: "Brain", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#4f46e5", "#a5b4fc"] },
  { id: "thk-weefselmond", naam: "Weefselleer van de mondholte", kort: "Weefselleer mond", icon: "Microscope", opleiding: "tandheelkunde", jaar: "2e bachelor", kleur: ["#a21caf", "#f0abfc"] },
  { id: "thk-radio", naam: "Dentomaxillofaciale radiologie en radioprotectie", kort: "Radiologie", icon: "ScanSearch", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#475569", "#94a3b8"] },
  { id: "thk-endo", naam: "Endodontologie", kort: "Endodontologie", icon: "Tand", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#b91c1c", "#f87171"] },
  { id: "thk-farma", naam: "Farmacologie", kort: "Farmacologie", icon: "Pill", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#0284c7", "#7dd3fc"] },
  { id: "thk-irb", naam: "Indirecte restauratieve biomaterialen", kort: "Indirecte restauratie", icon: "Layers", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#1d4ed8", "#93c5fd"] },
  { id: "thk-izl", naam: "Inwendige ziekteleer", kort: "Inwendige ziekteleer", icon: "Stethoscope", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#0f766e", "#5eead4"] },
  { id: "thk-mondz", naam: "Mondziekten en mondheelkunde", kort: "Mondziekten", icon: "Smile", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#be185d", "#f9a8d4"] },
  { id: "thk-ortho", naam: "Orthodontie en dentofaciale orthopedie", kort: "Orthodontie", icon: "Spline", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#ca8a04", "#fde047"] },
  { id: "thk-paro", naam: "Parodontologie m.i.v. microbiologie van mond en tanden", kort: "Parodontologie", icon: "Toothbrush", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#e11d48", "#fda4af"] },
  { id: "thk-patfys", naam: "Pathologische fysiologie en pathologische biochemie", kort: "Pathofysiologie", icon: "Activity", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#ea580c", "#fdba74"] },
  { id: "thk-pato", naam: "Pathologische ontleedkunde", kort: "Pathologie", icon: "Microscope", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#7e22ce", "#d8b4fe"] },
  { id: "thk-prothese", naam: "Uitneembare prothetische tandheelkunde", kort: "Prothese", icon: "Tand", opleiding: "tandheelkunde", jaar: "3e bachelor", kleur: ["#0369a1", "#7dd3fc"] },
] as const satisfies readonly { id: string; naam: string; kort: string; icon: IcoonNaam; opleiding: "geneeskunde" | "tandheelkunde"; jaar: string; kleur: readonly [string, string] }[];

export type ArchiefVakId = (typeof ARCHIEF_VAKKEN)[number]["id"];

/** Bestaande vakken die er een archief bij krijgen: vak-id → route van het archief. */
export const ARCHIEF_BIJ: Record<string, string> = {
  anatomie: "/anatomie/oud", histologie: "/histo/oud", biochemie: "/bio/oud", celbiologie: "/cel/oud", psychologie: "/psy/oud",
  biostatistiek: "/biostat/oud", nefro: "/nefro/oud", zorgtraject: "/zorg/oud", morfologie: "/morf/oud", chemie: "/chem/oud", biofysica: "/biofys/oud",
};

export const archiefBasis = (id: ArchiefVakId) => `/${id}`;

/** Alle archiefroutes: route → vak. */
export const ARCHIEF_ROUTES: { pad: string; vak: string }[] = [
  ...Object.entries(ARCHIEF_BIJ).map(([vak, pad]) => ({ pad, vak })),
  ...ARCHIEF_VAKKEN.map((v) => ({ pad: `${archiefBasis(v.id)}/oud`, vak: v.id as string })),
];

/** Aantallen per archief (vragen, klassiekers), zonder de vragen te laden. */
export const ARCHIEF_META = META as Record<string, { vragen: number; versies: number; klassiekers: number; naam: string; bron: string }>;
