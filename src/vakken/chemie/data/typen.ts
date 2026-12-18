// Types van de datatabellen (zuurbase.ts, oplosbaarheid.ts, thermo.ts worden gegenereerd door scripts/chem/data.mjs).
// Alleen de velden die de generatoren gebruiken staan uitgeschreven; de rest blijft als extra veld bewaard.

export type DataRecord = {
  id: string
  soort: string
  /** "H7 › 7.9 Buffers · dia H7_s61", "formularium p. 8 …" */
  bron: string
  teControleren?: boolean
  twijfel?: string
  opmerking?: string
  [veld: string]: unknown
}

// ---------- zuur-base (H7, H8) ----------
export type Zuur = DataRecord & { naam: string; formule?: string; geconjugeerd?: string; Ka?: number; pKa?: number; Ka1?: number | string; pKa1?: number; pKa2?: number; Ka2?: number; sterkte?: string; T_C?: number }
export type Base = DataRecord & { naam: string; formule?: string; geconjugeerd?: string; Kb?: number; sterkte?: string }
export type Aminozuur = DataRecord & { naam: string; afk: string; protisch: number; pKa: { waarde: number; groep: string; afgeleid?: boolean }[]; pI: number; vormen?: { naam: string; lading: number }[] }
export type Kw = DataRecord & { T_C: number; Kw: number; pKw?: number; neutraalPH: number; dH_kJ_per_mol?: number }
export type Indicator = DataRecord & { naam: string; omslagVan: number; omslagTot: number; pKIn: number; kleurZuur: string; kleurBase: string; kleurenAfgelezen?: boolean; omslagLes?: number[]; kleurMidden?: string }
export type Buffer = DataRecord & { naam: string; pH?: number; pKa?: number; pHbereik?: number[]; verhouding_zout_zuur?: number; T_C?: number }
export type Drank = DataRecord & { naam: string; pH: number }
export type Titratie = DataRecord & { naam: string; punten: { pKa: number; startPH: number; eqPH: number }[] }
export type Ionengedrag = DataRecord & { zureKationen: string[]; neutraleKationen: string[]; basischeAnionen: string[]; neutraleAnionen: string[]; zureAnionen: string[] }

// ---------- oplosbaarheid en colligatief (H8) ----------
export type KsRecord = DataRecord & { zout: string; formule?: string; evenwicht?: string; ionen: { ion: string; coef: number }[]; Ks: number; logKs?: number; S_molL?: number; S_mgL?: number }
export type MolaireMassa = DataRecord & { stof: string; M_gmol: number }
export type HenryRecord = DataRecord & { solvent: string; gas: string; KH_mmHg: number; T_C: number }
export type Osmose = DataRecord & { naam: string; pi_atm?: number; T_K?: number; C_isotoon_molL?: number; NaCl_massaPct?: number }
export type Constante = DataRecord & { naam?: string; Ke?: number; Kc?: number; eenheid?: string }

// ---------- thermodynamica (H4, H6, H7) ----------
export type Bindingsenergie = DataRecord & { binding: string; kJ_mol: number; orde?: number }
export type Vormingsenthalpie = DataRecord & { stof: string; dHf_kJ_mol: number }
export type Brandstof = DataRecord & { naam: string; reactie: string; dH_kJ_vrij: number; kJ_per_mol_brandstof: number; kJ_per_g: number; molCO2_per_1000kJ: number }
export type ReactieThermo = DataRecord & { reactie: string; dH_kJ?: number; dH_kJ_mol?: number; K25?: number; K70?: number }
export type Proces = DataRecord & { naam: string; reactie: string; dH_kJ_mol: number; molGasLinks: number; molGasRechts: number; K: { T_K: number; T_C: number; K: number }[] }
