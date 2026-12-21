// Vorm van een archiefbestand (src/vakken/archief/data/<vak>.json), gebouwd door scripts/oud-examen/bouw_archief.py.

export type Versie = {
  /** examen en vraagnummer, bv. "2024-2025 1e zit, vr. 12" */
  bron: string;
  vraag: string;
  opties: string[];
  /** antwoord zoals het in de studentenreconstructie staat ("" = niet gereconstrueerd) */
  antwoord: string;
  onvolledig?: boolean;
  nota?: string;
};

export type OudeVraag = {
  id: string;
  /** mc, juist-fout, open, afbeelding, rekenvraag, andere */
  type: string;
  partim: string;
  /** het onderwerp (concept) waartoe de vraag behoort */
  concept: string;
  /** niveau A–D uit de oud examen analyse ("" = niet ingedeeld) */
  niveau: string;
  /** op hoeveel verschillende examens deze vraag (letterlijk) stond */
  keer: number;
  /** op hoeveel verschillende examens het onderwerp gevraagd werd */
  conceptKeer: number;
  /** meest recente academiejaar */
  laatst: string;
  /** nieuwste versie eerst */
  versies: Versie[];
  juist: string;
  onzeker: boolean;
  waarom: string;
  fout: string[];
};

export type Archief = {
  vak: string;
  naam: string;
  opleiding: string;
  /** waar de vragen vandaan komen */
  bron: string;
  vragen: OudeVraag[];
};

/** Oefenresultaat per vraag (in db.kv onder "archief:<vak>"). */
export type Resultaat = Record<string, { s: "goed" | "fout"; t: number }>;
