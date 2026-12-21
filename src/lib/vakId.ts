// Lichte helpers over vakken (id-voorvoegsels, vakVan, examens per vak) zonder vraaggeneratoren:
// importeer deze in plaats van lib/vakken als je maakVraagVoor niet nodig hebt (de generatoren zijn groot).
import type { ArchiefVakId } from "../vakken/archief/lijst";
export type Vak = "anatomie" | "anatomie2" | "biochemie" | "celbiologie" | "histologie" | "psychologie" | "nefro" | "adem" | "biostatistiek" | "oncologie" | "epidemiologie" | "zorgtraject" | "spijs" | "thk-biostatistiek" | "ontleedkunde-thk" | "biologie-thk" | "morfologie" | "mondzorg" | "chemie" | "biofysica" | "mpv" | "filosofie" | "bloedsomloop" | ArchiefVakId;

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
