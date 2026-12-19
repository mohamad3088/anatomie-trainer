// Gedeelde laag voor meerdere vakken. Anatomie houdt haar eigen generator;
// andere vakken herkent men aan het id-voorvoegsel.
import { maakVraag, type Ctx, type KaartSpec, type MaakOpties, type Vraag } from "./questions";
import { maakBioVraag } from "../vakken/biochemie/kaarten";
import { maakCelVraag } from "../vakken/celbiologie/kaarten";
import { maakHistoVraag } from "../vakken/histologie/kaarten";
import { maakPsyVraag } from "../vakken/psychologie/kaarten";
import { maakNefroVraag } from "../vakken/nefro/kaarten";
import { maakAdemVraag } from "../vakken/adem/kaarten";
import { maakBiostatVraag } from "../vakken/biostatistiek/kaarten";
import { maakOncoVraag } from "../vakken/oncologie/kaarten";
import { maakBloedVraag } from "../vakken/bloedsomloop/bouwer";

export type Vak = "anatomie" | "anatomie2" | "biochemie" | "celbiologie" | "histologie" | "psychologie" | "nefro" | "adem" | "biostatistiek" | "oncologie" | "epidemiologie" | "zorgtraject" | "spijs" | "thk-biostatistiek" | "ontleedkunde-thk" | "biologie-thk" | "morfologie" | "mondzorg" | "chemie" | "biofysica" | "mpv" | "filosofie" | "bloedsomloop";

export const BIO_PREFIX = "bc:";
export const isBioKaart = (id: string) => id.startsWith(BIO_PREFIX);
export const CEL_PREFIX = "cb:";
export const isCelKaart = (id: string) => id.startsWith(CEL_PREFIX);
export const HISTO_PREFIX = "hs:";
export const isHistoKaart = (id: string) => id.startsWith(HISTO_PREFIX);
export const PSY_PREFIX = "ps:";
export const isPsyKaart = (id: string) => id.startsWith(PSY_PREFIX);
export const NEFRO_PREFIX = "nu:";
export const isNefroKaart = (id: string) => id.startsWith(NEFRO_PREFIX);
export const ADEM_PREFIX = "ad:";
export const isAdemKaart = (id: string) => id.startsWith(ADEM_PREFIX);
export const BIOSTAT_PREFIX = "bs:";
export const isBiostatKaart = (id: string) => id.startsWith(BIOSTAT_PREFIX);
export const ONCO_PREFIX = "on:";
export const isOncoKaart = (id: string) => id.startsWith(ONCO_PREFIX);
export const EPI_PREFIX = "ep:";
export const isEpiKaart = (id: string) => id.startsWith(EPI_PREFIX);
export const ZORG_PREFIX = "zt:";
export const isZorgKaart = (id: string) => id.startsWith(ZORG_PREFIX);
export const SPIJS_PREFIX = "sp:";
export const isSpijsKaart = (id: string) => id.startsWith(SPIJS_PREFIX);
/** Medische praktijkvoering (2e bachelor): alle kaarten beginnen met "mp:". */
export const MPV_PREFIX = "mp:";
export const isMpvKaart = (id: string) => id.startsWith(MPV_PREFIX);
export const MONDZORG_PREFIX = "pm:";
export const isMondzorgKaart = (id: string) => id.startsWith(MONDZORG_PREFIX);
/** Biologie (1e bachelor tandheelkunde): alle kaarten beginnen met "bt:". */
export const THKBIO_PREFIX = "bt:";
export const isThkBioKaart = (id: string) => id.startsWith(THKBIO_PREFIX);
export const BIOFYS_PREFIX = "bf:";
export const isBiofysKaart = (id: string) => id.startsWith(BIOFYS_PREFIX);
/** Ontleedkunde (1e bachelor tandheelkunde): alle kaarten beginnen met "ok:" (vakken/ontleedkunde-thk/kaarten.ts). */
export const THK_PREFIX = "ok:";
export const isThkKaart = (id: string) => id.startsWith(THK_PREFIX);
/** Tandheelkunde – Biostatistiek (staat los van het geneeskundevak biostatistiek met "bs:") */
export const THK_BIOSTAT_PREFIX = "tbs:";
export const isThkBiostatKaart = (id: string) => id.startsWith(THK_BIOSTAT_PREFIX);
export const CHEM_PREFIX = "ch:";
export const isChemKaart = (id: string) => id.startsWith(CHEM_PREFIX);
/** Morfologie der tanden (1e bachelor tandheelkunde): kaarten beginnen met "mo:". */
export const MORF_PREFIX = "mo:";
export const isMorfKaart = (id: string) => id.startsWith(MORF_PREFIX);
/** Filosofie (1e bachelor tandheelkunde): kaart-id's beginnen met "fi:". */
export const FILO_PREFIX = "fi:";
export const isFiloKaart = (id: string) => id.startsWith(FILO_PREFIX);
/** MFP bloedsomloop (2e bachelor): kaart-id's beginnen met "bl:". */
export const BLOED_PREFIX = "bl:";
export const isBloedKaart = (id: string) => id.startsWith(BLOED_PREFIX);
export const vakVan = (id: string): Vak => (isBloedKaart(id) ? "bloedsomloop" : isFiloKaart(id) ? "filosofie" : isMpvKaart(id) ? "mpv" : isBiofysKaart(id) ? "biofysica" : isChemKaart(id) ? "chemie" : isMondzorgKaart(id) ? "mondzorg" : isMorfKaart(id) ? "morfologie" : isThkBioKaart(id) ? "biologie-thk" : isThkBiostatKaart(id) ? "thk-biostatistiek" : isThkKaart(id) ? "ontleedkunde-thk" : isSpijsKaart(id) ? "spijs" : isZorgKaart(id) ? "zorgtraject" : isEpiKaart(id) ? "epidemiologie" : isOncoKaart(id) ? "oncologie" : isBiostatKaart(id) ? "biostatistiek" : isAdemKaart(id) ? "adem" : isNefroKaart(id) ? "nefro" : isBioKaart(id) ? "biochemie" : isCelKaart(id) ? "celbiologie" : isHistoKaart(id) ? "histologie" : isPsyKaart(id) ? "psychologie" : "anatomie");

export const isThkBiostatExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "thk-biostatistiek";

export const isNefroExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "nefro";

export const isAdemExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "adem";

export const isZorgExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "zorgtraject";

export const isChemExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "chemie";
export const isMorfExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "morfologie";

export const isThkExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "ontleedkunde-thk";
export const isThkBioExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "biologie-thk";
export const isBiofysExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "biofysica";

export const isFiloExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "filosofie";
export const isBloedExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "bloedsomloop";

export const isSpijsExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "spijs";

export const isMpvExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "mpv";

export const isMondzorgExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "mondzorg";

export const isEpiExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "epidemiologie";

export const isOncoExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "oncologie";

export const isBiostatExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "biostatistiek";

export const isPsyExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "psychologie";

export const isHistoExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "histologie";

export const isCelExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "celbiologie";
/** Examens van biochemie en celbiologie dragen hun vak in de configuratie; oudere (anatomie) niet. */
export const isBioExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "biochemie";

export function maakVraagVoor(spec: KaartSpec, ctx: Ctx, opt: MaakOpties = {}): Vraag | null {
  // Epidemiologie heeft een eigen vraagvorm en runner (vakken/epidemiologie/ui/Runner.tsx)
  if (spec.type === "epi") return null;
  // Heelkundig zorgtraject heeft eigen trainers en runners (vakken/zorgtraject/ui)
  if (spec.type === "zorg") return null;
  // Ziekteleer spijsvertering heeft een eigen runner (vakken/spijs/ui/Reeks.tsx)
  if (spec.type === "spijs") return null;
  // Tandheelkunde – Biostatistiek krijgt een eigen weergave (vakken/thk-biostatistiek)
  if (spec.type === "thkbs") return null;
  // Ontleedkunde THK heeft een eigen runner (vakken/ontleedkunde-thk/ui/Reeks.tsx)
  if (spec.type === "thk") return null;
  // Chemie heeft een eigen weergave met verantwoording (vakken/chemie/ui/OpgaveKaart.tsx)
  if (spec.type === "chem") return null;
  // Morfologie der tanden heeft een eigen weergave (vakken/morfologie)
  if (spec.type === "morf") return null;
  // Preventieve mondzorg heeft een eigen reeks (vakken/mondzorg/ui/Reeks.tsx)
  if (spec.type === "pmz") return null;
  // Medische praktijkvoering heeft een eigen weergave (vakken/mpv/ui)
  if (spec.type === "mpv") return null;
  // Biofysica heeft een eigen weergave (vakken/biofysica/ui/Vraag.tsx)
  if (spec.type === "biofys") return null;
  // Filosofie heeft een eigen weergave (vakken/filosofie/ui)
  if (spec.type === "filo") return null;
  // MFP bloedsomloop: de kaarten registreren zich bij het laden van vakken/bloedsomloop/kaarten.ts (luie chunk)
  if (spec.type === "bloed") return maakBloedVraag(spec, opt);
  if (spec.type === "onco") return maakOncoVraag(spec, opt);
  if (spec.type === "biostat") return maakBiostatVraag(spec, opt);
  if (spec.type === "adem") return maakAdemVraag(spec, opt);
  if (spec.type === "nefro") return maakNefroVraag(spec, opt);
  if (spec.type === "psy") return maakPsyVraag(spec, opt);
  if (spec.type === "cel") return maakCelVraag(spec, opt);
  if (spec.type === "histo") return maakHistoVraag(spec, opt);
  return spec.type === "bio" ? maakBioVraag(spec, opt) : maakVraag(spec, ctx, opt);
}
