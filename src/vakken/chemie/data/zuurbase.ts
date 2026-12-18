// GEGENEREERD door scripts/chem/data.mjs uit bronnen/chemie/vragen/DATA_zuurbase.json: niet met de hand aanpassen.
// Elk record heeft een `bron`; een gemarkeerd `teControleren` = twijfel (staat in TE_CONTROLEREN.md).
import type { DataRecord, Aminozuur, Base, Buffer, Drank, Indicator, Ionengedrag, Kw, Titratie, Zuur } from './typen'

export const ZUREN: Zuur[] = [
  { id: "zb-azijnzuur", soort: "zuur", naam: "azijnzuur", formule: "CH3COOH", geconjugeerd: "CH3COO-", Ka: 0.000018, pKa: 4.74, afgeleid_pKa: true, T_C: 25, bron: "H7 › 7.4 Evenwichtsberekeningen: de SLIM-methode" },
  { id: "zb-hf", soort: "zuur", naam: "waterstoffluoride", formule: "HF", geconjugeerd: "F-", Ka: 0.00066, sterkte: "zwak", bron: "H8 › 8.6 Dentale erosie › Het positieve effect van fluoride; H7 › 7.3 De sterkte van zuren en basen", opmerking: "F⁻ is een zwakke base (in tegenstelling tot Cl⁻, Br⁻, I⁻); K(F⁻ + H₃O⁺) = 1/K_a = 1,5·10³" },
  { id: "zb-h2so4", soort: "zuur", naam: "zwavelzuur", formule: "H2SO4", geconjugeerd: "HSO4-", sterkte: "sterk", Ka1: "zeer groot (volledige dissociatie)", Ka2: 0.012, bron: "H7 › 7.10 Polyprotische zuren", voorbeeld: "0,01 M H₂SO₄ → [H₃O⁺] = 0,014524, pH = 1,838" },
  { id: "zb-h3po4", soort: "zuur", naam: "fosforzuur", formule: "H3PO4", vormen: ["H3PO4", "H2PO4-", "HPO4 2-", "PO4 3-"], Ka1: 0.00759, pKa1: 2.12, afgeleid_pKa1: true, pKa2: 7.2, bron: "H7 › 7.10 Polyprotische zuren; H8 › 8.6 Dentale erosie › De herstellende werking van speeksel", opmerking: "pK_a3 staat niet als getal in de bronnen (enkel op de titratiecurve dia H7_s66, plateau ± 12); bij pH 2: fractie H₃PO₄ 0,56, H₂PO₄⁻ 0,44", afgelezen_pKa3: 12, teControleren: true, twijfel: "pK_a3 ≈ 12 afgelezen op dia H7_s66 (pH-as), niet als getal genoemd" },
  { id: "zb-h2co3", soort: "zuur", naam: "koolzuur", formule: "H2CO3", geconjugeerd: "HCO3-", pKa1: 6.1, T_C: 37, bron: "H7 › 7.9 Buffers › Buffers in biologische context; H8 › 8.6 Dentale erosie", opmerking: "evenwicht met CO₂ + H₂O (zuuranhydride)" },
  { id: "zb-melkzuur", soort: "zuur", naam: "melkzuur", pKa: 3.83, bron: "H7 › 7.9 Buffers › Buffers in biologische context", opmerking: "sterker dan H₂CO₃" },
  { id: "zb-h3o", soort: "zuur", naam: "hydronium", formule: "H3O+", Ka: 1, bron: "H7 › 7.3 De sterkte van zuren en basen · dia H7_s10", opmerking: "sterkste zuur dat in water in zure vorm kan bestaan" },
  { id: "zb-h2o", soort: "zuur", naam: "water (als zuur)", formule: "H2O", Ka: 1e-14, bron: "H7 › 7.3 De sterkte van zuren en basen" },
  { id: "zb-nh4", soort: "zuur", naam: "ammonium", formule: "NH4+", geconjugeerd: "NH3", sterkte: "zwak", bron: "H7 › 7.7 Zouten", opmerking: "geen K_a-getal in de bronnen; NH₄Cl in drop draagt bij tot erosie" },
  { id: "zb-citroenzuur", soort: "zuur", naam: "citroenzuur", sterkte: "zwak, polyprotisch (3 COOH)", bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s28", opmerking: "verlaagt pH én complexeert Ca²⁺; vormen met 2 of 3 gedissocieerde COOH zijn de beste complexvormers; pK_a-getallen niet in de bronnen" },
]

export const BASEN: Base[] = [
  { id: "zb-acetaat", soort: "base", naam: "acetaat", formule: "CH3COO-", geconjugeerd: "CH3COOH", Kb: 5.6e-10, bron: "H7 › 7.7 Zouten › pH van een basisch zout", voorbeeld: "0,083 M natriumacetaat → pH 8,83" },
  { id: "zb-methylamine", soort: "base", naam: "methylamine", formule: "CH3NH2", geconjugeerd: "CH3NH3+", sterkte: "zwak", bron: "H7 › 7.6 Enkelvoudige basen", opmerking: "geen K_b-getal in de bronnen" },
]

export const AMINOZUREN: Aminozuur[] = [
  { id: "zb-ala", soort: "aminozuur", naam: "alanine", afk: "Ala", protisch: 2, pKa: [{ waarde: 2.4, groep: "α-COOH" }, { waarde: 9.9, groep: "α-NH3+" }], pI: 6.15, vormen: [{ naam: "kation", lading: 1 }, { naam: "zwitterion", lading: 0 }, { naam: "anion", lading: -1 }], voorbeeld: "pH 3: kation/zwitterion = 0,25 → fractie kation 0,2, zwitterion 0,8, nettolading +0,2", bron: "H7 › 7.11 Aminozuren › Diprotische aminozuren: alanine · dia H7_s69" },
  { id: "zb-cys", soort: "aminozuur", naam: "cysteïne", afk: "Cys", protisch: 3, pKa: [{ waarde: 1.96, groep: "α-COOH" }, { waarde: 8.18, groep: "tweede deprotonering", afgeleid: true }, { waarde: 10.28, groep: "derde deprotonering", afgeleid: true }], pI: 5.07, vormen: [{ naam: "I", lading: 1 }, { naam: "II (zwitterion)", lading: 0 }, { naam: "III", lading: -1 }, { naam: "IV", lading: -2 }], voorbeeld: "pH 10,28: [III]/[IV] = 1, nettolading −1,5", bron: "H7 › 7.11 Aminozuren › Triprotische aminozuren: cysteïne · dia H7_s71", twijfel: "de bron koppelt pK_a2 en pK_a3 niet expliciet aan SH- of NH₃⁺-groep", teControleren: true },
  { id: "zb-tyr", soort: "aminozuur", naam: "tyrosine", afk: "Tyr", protisch: 3, pKa: [{ waarde: 2.17, groep: "α-COOH" }, { waarde: 9.19, groep: "tweede deprotonering", afgeleid: true }, { waarde: 10.47, groep: "derde deprotonering", afgeleid: true }], pI: 5.68, afgeleid_pI: true, opmerking: "pK_a2 en pK_a3 liggen < 2 eenheden uit elkaar: bufferformule niet bruikbaar voor de fracties (wel voor plateaus en equivalentiepunten)", bron: "H7 › 7.11 Aminozuren · dia H7_s73", twijfel: "groepen van pK_a2/pK_a3 niet benoemd in de bron; pI = (2,17+9,19)/2 zelf berekend", teControleren: true },
  { id: "zb-asp", soort: "aminozuur", naam: "asparaginezuur", afk: "Asp", protisch: 3, pKa: [{ waarde: 1.99, groep: "α-COOH" }, { waarde: 3.9, groep: "zijketen-COOH" }, { waarde: 10, groep: "NH3+" }], pI: 2.9, equivalentiepunt2: 6.95, inEiwit: { pKa_zijketen: 4, pH7_fractie_zuur: 0.001, lading: "negatief (99,9 %)" }, bron: "H7 › 7.11 Aminozuren › Asparaginezuur · dia H7_s74; Z2 (examen 2024-2025)" },
]

export const KW: Kw[] = [
  { id: "zb-kw-25", soort: "Kw", T_C: 25, Kw: 1e-14, pKw: 14, neutraalPH: 7, bron: "H7 › 7.2 De zuurtegraad in waterige oplossingen › De autoprotolyse van water" },
  { id: "zb-kw-70", soort: "Kw", T_C: 70, Kw: 1.5e-13, neutraalPH: 6.41, dH_kJ_per_mol: 51, bron: "H7 › 7.2 De zuurtegraad in waterige oplossingen › Invloed van de temperatuur", opmerking: "autoprotolyse endotherm (ΔH° = 51 kJ/mol): bij hogere T dalen pH én pOH; water is niet zuurder" },
]

export const INDICATOREN: Indicator[] = [
  { id: "zb-ind-methylviolet", soort: "indicator", naam: "methylviolet", omslagVan: 0, omslagTot: 1.6, pKIn: 0.8, kleurZuur: "geel", kleurBase: "blauw", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-thymolblauw", soort: "indicator", naam: "thymolblauw (1e omslag)", omslagVan: 1.2, omslagTot: 2.8, pKIn: 1.9, kleurZuur: "rood", kleurBase: "geel", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-thymolblauw-2", soort: "indicator", naam: "thymolblauw (2e omslag)", omslagVan: 8, omslagTot: 9.6, pKIn: 8.8, kleurZuur: "geel", kleurBase: "blauw", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-methyloranje", soort: "indicator", naam: "methyloranje", omslagVan: 3.1, omslagTot: 4.4, pKIn: 3.7, kleurZuur: "rood", kleurBase: "geel", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-broomfenolblauw", soort: "indicator", naam: "broomfenolblauw", omslagVan: 3, omslagTot: 4.6, pKIn: 3.9, kleurZuur: "geel", kleurBase: "paars", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-methylrood", soort: "indicator", naam: "methylrood", omslagVan: 4.3, omslagTot: 6.3, pKIn: 5.1, kleurZuur: "rood", kleurBase: "geel", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren › Methylrood · dia H7_s77, H7_s79", omslagLes: [4.1, 6.1], kleurMidden: "oranje", opmerking: "dia 77: 4,3–6,3; les en dia 79 rekenen met pK_In ± 1 = 4,1–6,1 (Z3); rood = geprotoneerd, geel = gedissocieerd; histopathologie" },
  { id: "zb-ind-lakmoes", soort: "indicator", naam: "lakmoes", omslagVan: 5, omslagTot: 8, pKIn: 6.5, kleurZuur: "rood", kleurBase: "blauw", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-broomthymolblauw", soort: "indicator", naam: "broomthymolblauw", omslagVan: 6, omslagTot: 7.6, pKIn: 6.9, kleurZuur: "geel", kleurBase: "blauw", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-neutraalrood", soort: "indicator", naam: "neutraalrood", omslagVan: 6.8, omslagTot: 8.4, pKIn: 7.6, kleurZuur: "rood", kleurBase: "geel", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-fenolftaleïne", soort: "indicator", naam: "fenolftaleïne", omslagVan: 8.2, omslagTot: 9.8, pKIn: 9, kleurZuur: "kleurloos", kleurBase: "paars", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-alizarinegeel", soort: "indicator", naam: "alizarinegeel", omslagVan: 10.2, omslagTot: 12, pKIn: 11.1, kleurZuur: "geel", kleurBase: "rood", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-litmus", soort: "indicator", naam: "litmus", omslagVan: 4.5, omslagTot: 8.3, pKIn: 6.5, kleurZuur: "rood", kleurBase: "blauw", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
  { id: "zb-ind-thymolftaleïne", soort: "indicator", naam: "thymolftaleïne", omslagVan: 9.3, omslagTot: 10.5, pKIn: 9.5, kleurZuur: "kleurloos", kleurBase: "blauw", kleurenAfgelezen: true, bron: "H7 › 7.12 Indicatoren · dia H7_s77" },
]

export const BUFFERS: Buffer[] = [
  { id: "zb-bloed", soort: "buffer", naam: "bloed: koolzuur/bicarbonaat", pHbereik: [7.35, 7.45], pH: 7.4, pKa: 6.1, T_C: 37, verhouding_zout_zuur: 20, bron: "H7 › 7.9 Buffers › Buffers in biologische context", opmerking: "overmaat bicarbonaat: vooral buffercapaciteit tegen zuur; zuur wordt als CO₂ afgevoerd" },
  { id: "zb-speeksel", soort: "buffer", naam: "speeksel", bron: "H8 › 8.6 Dentale erosie › De herstellende werking van speeksel; H7 › 7.9", fosfaat_molL: 0.005, fosfaat_pKa2: 7.2, carbonaat_pKa1: 6.1, Ca_molL: 0.0001, normaal: { pH: 7, ionenproduct: 1e-7, fosfaat_molL: 0.001, Ca_molL: 0.0001 }, buffers: ["fosfaat (rond pK_a2 = 7,2)", "bicarbonaat/koolzuur (rond 6,1)", "peptiden/aminozuren"], opmerking: "punt A op dia H8_s26: pH ≈ 7, 10⁻⁴ M Ca²⁺, 10⁻³ fosfaat" },
]

export const DRANKEN: Drank[] = [
  { id: "zb-drank-coca-cola", soort: "drank", naam: "Coca-Cola", pH: 2.7, bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27" },
  { id: "zb-drank-diet-coke", soort: "drank", naam: "Diet Coke", pH: 3.14, bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27" },
  { id: "zb-drank-pepsi-cola", soort: "drank", naam: "Pepsi Cola", pH: 2.53, bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27" },
  { id: "zb-drank-diet-pepsi", soort: "drank", naam: "Diet Pepsi", pH: 2.78, bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27" },
  { id: "zb-drank-cola-selection", soort: "drank", naam: "Cola selection", pH: 2.72, bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27" },
  { id: "zb-drank-diet-cola-selection", soort: "drank", naam: "Diet Cola selection", pH: 3.4, bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27" },
]

export const TITRATIES: Titratie[] = [
  { id: "zb-titratie-zwak", soort: "titratie", naam: "zwak zuur (1 M) met 1 M NaOH", bron: "H7 › 7.8 Titraties › Titratie van een zwak zuur met een sterke base", punten: [{ pKa: 3, startPH: 1.5, eqPH: 8.35 }, { pKa: 6, startPH: 3, eqPH: 9.85 }, { pKa: 9, startPH: 4.5, eqPH: 11.35 }, { pKa: 12, startPH: 6, eqPH: 12.85 }] },
]

export const IONENGEDRAG: Ionengedrag[] = [
  { id: "zb-zouten-ionen", soort: "ionengedrag", bron: "H7 › 7.7 Zouten", zureKationen: ["NH4+", "Al3+", "Fe3+"], neutraleKationen: ["Na+", "K+", "Be2+", "Mg2+", "Ca2+"], basischeAnionen: ["CH3COO-", "F-", "HCO3-"], neutraleAnionen: ["Cl-", "Br-", "I-", "NO3-", "SO4 2- (nagenoeg)"], zureAnionen: ["HSO4-", "HCO3-"], opmerking: "SO₄²⁻: base van HSO₄⁻ (K_a2 = 1,2·10⁻²) → heel zwakke base, nagenoeg neutraal (Z2). HCO₃⁻ kan zowel zuur als base zijn.", voorbeelden: [{ zout: "NH4Cl", pH: "zuur" }, { zout: "AlCl3", pH: "zuur" }, { zout: "CH3COONa", pH: "basisch" }, { zout: "NaHCO3", pH: "basisch (neutraliseert maagzuur, Z2)" }, { zout: "NaCl", pH: "neutraal" }, { zout: "K2SO4", pH: "(nagenoeg) neutraal" }, { zout: "Na2SO4", pH: "(nagenoeg) neutraal" }] },
]

/** overige records (regels, tabellen, voorbeelden), op id */
export const OVERIG: Record<string, DataRecord> = {
  "zb-sterkte-grenzen": { id: "zb-sterkte-grenzen", soort: "indeling", bron: "H7 › 7.3 De sterkte van zuren en basen · dia H7_s10", zuur: [{ Ka: "< 1e-14", betekenis: "geen zure eigenschap" }, { Ka: "1e-14 – 1", betekenis: "zwak zuur" }, { Ka: "> 1", betekenis: "sterk zuur (sterker dan H₃O⁺)" }], base: [{ Kb: "< 1e-14", betekenis: "geen basische eigenschap" }, { Kb: "1e-14 – 1", betekenis: "zwakke base" }, { Kb: "> 1", betekenis: "sterke base (sterker dan OH⁻)" }] },
  "zb-sterke-zuren": { id: "zb-sterke-zuren", soort: "lijst", naam: "sterke zuren (volledig gedissocieerd in water)", leden: ["HClO4", "H2SO4", "HI", "HBr", "HCl", "HNO3"], neutraleBasen: ["ClO4-", "HSO4-", "I-", "Br-", "Cl-", "NO3-"], bron: "formularium p. 9 (tabel zuren naar dalende sterkte, boven H₃O⁺); H7 › 7.3 (Cl⁻, Br⁻, I⁻, NO₃⁻ zijn geen base)", opmerking: "CH₃COOH₂⁺ en C₂H₅OH₂⁺ staan ook boven H₃O⁺ in de tabel; de volgorde van de tabel is geen examenstof (rood, Z3)" },
  "zb-sterke-basen": { id: "zb-sterke-basen", soort: "lijst", naam: "sterke basen", leden: ["NaOH (→ OH⁻)", "O2-", "NH2-", "C2H5O-"], bron: "H7 › 7.3; formularium p. 9 (basen onder OH⁻)", opmerking: "sterkste base die in water bestaat is OH⁻" },
  "zb-formularium-tabel": { id: "zb-formularium-tabel", soort: "tabel", naam: "zuren en geconjugeerde basen naar dalende zuursterkte", bron: "formularium p. 9", opmerking: "volgorde geen examenstof (H7 dia 14 rood); enkele rijen staan dubbel in het formularium", paren: [["CH3COOH2+", "CH3COOH"], ["HClO4", "ClO4-"], ["H2SO4", "HSO4-"], ["HI", "I-"], ["HBr", "Br-"], ["HCl", "Cl-"], ["HNO3", "NO3-"], ["C2H5OH2+", "C2H5OH"], ["H3O+", "H2O"], ["H2SO3", "HSO3-"], ["HSO4-", "SO4 2-"], ["H3PO4", "H2PO4-"], ["HNO2", "NO2-"], ["HF", "F-"], ["CH3COOH", "CH3COO-"], ["H2CO3", "HCO3-"], ["HSO3-", "SO3 2-"], ["H2S", "HS-"], ["H2PO4-", "HPO4 2-"], ["NH4+", "NH3"], ["HCO3-", "CO3 2-"], ["H2O2", "HO2-"], ["HPO4 2-", "PO4 3-"], ["HS-", "S2-"], ["H2O", "OH-"], ["C2H5OH", "C2H5O-"], ["NH3", "NH2-"], ["OH-", "O2-"]] },
  "zb-ind-keuze": { id: "zb-ind-keuze", soort: "regel", bron: "H7 › 7.12 Indicatoren", tekst: "kies de indicator met omslag bij de pH van het equivalentiepunt: sterk zuur + sterke base (pH 7) → broomthymolblauw; zwak zuur + sterke base (basisch) → fenolftaleïne" },
  "zb-kritische-ph": { id: "zb-kritische-ph", soort: "drempel", naam: "kritische pH glazuur", pH: 5.5, bron: "H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27", opmerking: "vanaf hier kan ook FAP oplossen" },
  "zb-iso-ph": { id: "zb-iso-ph", soort: "voorbeeld", bron: "H7 › 7.5 Enkelvoudige zuren › Geldigheidsgebieden", pKa: 6, pCa: 4, pH: 5 },
}
