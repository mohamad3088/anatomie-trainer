// GEGENEREERD door scripts/chem/data.mjs uit bronnen/chemie/vragen/DATA_oplosbaarheid.json: niet met de hand aanpassen.
// Elk record heeft een `bron`; een gemarkeerd `teControleren` = twijfel (staat in TE_CONTROLEREN.md).
import type { DataRecord, Constante, HenryRecord, KsRecord, MolaireMassa, Osmose } from './typen'

export const KS: KsRecord[] = [
  { id: "op-ks-agcl", soort: "Ks", zout: "AgCl", evenwicht: "AgCl(s) ⇌ Ag⁺ + Cl⁻", ionen: [{ ion: "Ag+", coef: 1 }, { ion: "Cl-", coef: 1 }], Ks: 1.6e-10, S_molL: 0.00001265, S_mgL: 1.8, uitdrukking: "Ks = S²", bron: "H8 › 8.4 Neerslagvorming › Neerslag als evenwicht / Maximale oplosbaarheid", opmerking: "met 0,1 M NaCl daalt S van 1,8 mg/L naar 0,2 µg/L (gemeenschappelijk ion); met 0,1 M KCN stijgt S tot 0,05 mol/L (complexatie Ag(CN)₂⁻)" },
  { id: "op-ks-caf2", soort: "Ks", zout: "CaF2", evenwicht: "CaF₂(s) ⇌ Ca²⁺ + 2 F⁻", ionen: [{ ion: "Ca2+", coef: 1 }, { ion: "F-", coef: 2 }], Ks: 4e-11, S_molL: 0.0002154, uitdrukking: "Ks = S(2S)² = 4S³", bron: "H8 › 8.4 Neerslagvorming › Maximale oplosbaarheid", opmerking: "mineraal fluoriet; minder stabiel dan FAP als PO₄³⁻ aanwezig" },
  { id: "op-ks-hap", soort: "Ks", zout: "hydroxyapatiet (HAP)", formule: "Ca5(PO4)3OH", evenwicht: "Ca₅(PO₄)₃OH(s) ⇌ 5 Ca²⁺ + 3 PO₄³⁻ + OH⁻", ionen: [{ ion: "Ca2+", coef: 5 }, { ion: "PO4 3-", coef: 3 }, { ion: "OH-", coef: 1 }], Ks: 3.9810717055349856e-59, logKs: -58.4, bron: "H8 › 8.6 Dentale erosie › De erosie van hydroxyapatiet", opmerking: "les: 'orde 10⁻⁵⁸'" },
  { id: "op-ks-fap", soort: "Ks", zout: "fluorapatiet (FAP)", formule: "Ca5(PO4)3F", evenwicht: "Ca₅(PO₄)₃F(s) ⇌ 5 Ca²⁺ + 3 PO₄³⁻ + F⁻", ionen: [{ ion: "Ca2+", coef: 5 }, { ion: "PO4 3-", coef: 3 }, { ion: "F-", coef: 1 }], Ks: 3.162277660168379e-61, logKs: -60.5, bron: "H8 › 8.6 Dentale erosie › Het positieve effect van fluoride", opmerking: "minder oplosbaar dan HAP: F⁻ kleiner dan OH⁻ (hogere roosterenergie) en F⁻ zwakkere base dan OH⁻" },
  { id: "op-ks-baio3", soort: "Ks", zout: "Ba(IO3)2", ionen: [{ ion: "Ba2+", coef: 1 }, { ion: "IO3-", coef: 2 }], Ks: 1.57e-9, bron: "H8 › 8.4 Neerslagvorming › Maximale oplosbaarheid (opgave)", voorbeeld: "200 mL 0,01 M Ba(NO₃)₂ + 100 mL 0,1 M NaIO₃ → [Ba²⁺] = 0,006667, [IO₃⁻] = 0,0333, ionenproduct 7,4·10⁻⁶ > Ks → neerslag" },
]

export const MOLAIRE_MASSA: MolaireMassa[] = [
  { id: "op-M-cu", soort: "molaireMassa", stof: "Cu", M_gmol: 63.54, bron: "H3 › 3.1 › De dichtheid berekenen uit de eenheidscel" },
  { id: "op-M-h2o", soort: "molaireMassa", stof: "H2O", M_gmol: 18, bron: "H5 (badkameroefening); H8 › 8.7 (1000/18 = 55,51 mol)" },
  { id: "op-M-ch4", soort: "molaireMassa", stof: "CH4", M_gmol: 16, bron: "H6 (verbranding methaan)" },
  { id: "op-M-nacl", soort: "molaireMassa", stof: "NaCl", M_gmol: 58.5, bron: "H8 › 8.8 Kookpuntsverhoging; 8.10 (omgekeerde osmose)" },
  { id: "op-M-na", soort: "molaireMassa", stof: "Na", M_gmol: 22.99, bron: "H8 › 8.10 Osmotische druk (dia gebruikt 22,9; Z3)" },
  { id: "op-M-cl", soort: "molaireMassa", stof: "Cl", M_gmol: 35.45, bron: "H8 › 8.10 Osmotische druk" },
  { id: "op-M-sucrose", soort: "molaireMassa", stof: "sucrose", M_gmol: 342, bron: "Z2 vraag 8" },
  { id: "op-M-sucralose", soort: "molaireMassa", stof: "sucralose", M_gmol: 397, bron: "Z2 vraag 8 (± 397)" },
  { id: "op-M-oh-groep", soort: "molaireMassa", stof: "OH (groep)", M_gmol: 17, bron: "Z2 vraag 8" },
  { id: "op-M-cl-afgerond", soort: "molaireMassa", stof: "Cl (afgerond)", M_gmol: 35.5, bron: "Z2 vraag 8; H8 › 8.8" },
]

export const HENRY: HenryRecord[] = [
  { id: "op-kh-water-h2", soort: "Henry", solvent: "water", gas: "H2", KH_mmHg: 53400000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33" },
  { id: "op-kh-water-n2", soort: "Henry", solvent: "water", gas: "N2", KH_mmHg: 65100000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33" },
  { id: "op-kh-water-o2", soort: "Henry", solvent: "water", gas: "O2", KH_mmHg: 33000000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33" },
  { id: "op-kh-water-co2", soort: "Henry", solvent: "water", gas: "CO2", KH_mmHg: 1250000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33" },
  { id: "op-kh-water-ch4", soort: "Henry", solvent: "water", gas: "CH4", KH_mmHg: 314000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33", twijfel: "tabel noemt waarden 'zoals op de dia'; CH₄/C₂H₆/C₂H₂ volgen niet de verwachte trend", teControleren: true },
  { id: "op-kh-water-c2h6", soort: "Henry", solvent: "water", gas: "C2H6", KH_mmHg: 230000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33", twijfel: "tabel noemt waarden 'zoals op de dia'; CH₄/C₂H₆/C₂H₂ volgen niet de verwachte trend", teControleren: true },
  { id: "op-kh-water-c2h4", soort: "Henry", solvent: "water", gas: "C2H4", KH_mmHg: 867000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33", twijfel: "tabel noemt waarden 'zoals op de dia'; CH₄/C₂H₆/C₂H₂ volgen niet de verwachte trend", teControleren: true },
  { id: "op-kh-water-c2h2", soort: "Henry", solvent: "water", gas: "C2H2", KH_mmHg: 1010000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33", twijfel: "tabel noemt waarden 'zoals op de dia'; CH₄/C₂H₆/C₂H₂ volgen niet de verwachte trend", teControleren: true },
  { id: "op-kh-benzeen-h2", soort: "Henry", solvent: "benzeen", gas: "H2", KH_mmHg: 2750000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33" },
  { id: "op-kh-benzeen-n2", soort: "Henry", solvent: "benzeen", gas: "N2", KH_mmHg: 1790000, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33" },
  { id: "op-kh-benzeen-co2", soort: "Henry", solvent: "benzeen", gas: "CO2", KH_mmHg: 85700, T_C: 25, bron: "H8 › 8.7 De dampspanning van oplossingen › Geval 1: de wet van Henry · dia H8_s33" },
]

export const OSMOSE: Osmose[] = [
  { id: "op-osmose-rbc", soort: "osmose", naam: "rode bloedcellen", pi_atm: 6.6, T_K: 273.15, C_isotoon_molL: 0.294, bron: "H8 › 8.10 Osmotische druk › Osmotische druk in medische context", voorbeeld: "17,2 g/L NaCl = 0,2948 M → 0,59 M deeltjes → hypertoon" },
  { id: "op-fysiologisch", soort: "osmose", naam: "fysiologische zoutoplossing", NaCl_massaPct: 0.9, tekst: "isotoon met weefselvochten", bron: "H8 › 8.10 Osmotische druk › Osmotische druk in medische context" },
  { id: "op-zeewater", soort: "osmose", naam: "zeewater (omgekeerde osmose)", pi_atm: 60, T_K: 288.15, Mt_aangerijkt: 2.539, Mt_zeewater_ionen: 1.27, c_NaCl_molL: 0.6348, g_NaCl_per_L: 37.14, bron: "H8 › 8.10 Osmotische druk › Omgekeerde osmose; Z2 vraag 14", opmerking: "1 L → 0,5 L drinkwater: druk = π van de verdubbelde oplossing" },
]

export const CONSTANTEN_OPL: Constante[] = [
  { id: "op-ke-water", soort: "constante", naam: "ebullioscopische constante water", Ke: 0.512, eenheid: "°C kg/mol", bron: "H8 › 8.8 Kookpuntsverhoging", opmerking: "formule ΔT_e = (m_d)_t K_e krijg je op het examen" },
  { id: "op-kc-benzeen", soort: "constante", naam: "cryoscopische constante benzeen", Kc: 5.07, eenheid: "°C kg/mol", smeltpunt_C: 5.45, bron: "H8 › 8.9 Smeltpuntsverlaging", voorbeeld: "22 g in 500 g benzeen smelt bij 3,22 °C → M = 100 g/mol" },
  { id: "op-R", soort: "constante", R: [{ waarde: 0.08206, eenheid: "atm L K⁻¹ mol⁻¹" }, { waarde: 8.3145, eenheid: "J K⁻¹ mol⁻¹" }], afgerond: [0.082, 8.31], bron: "formularium p. 7; H8 › 8.10" },
]

/** overige records (regels, tabellen, voorbeelden), op id */
export const OVERIG: Record<string, DataRecord> = {
  "op-oplosbaarheid-nacl": { id: "op-oplosbaarheid-nacl", soort: "oplosbaarheid", zout: "NaCl", waarde: "36 g per 100 mL water", T_C: 25, bron: "H8 › 8.4 Neerslagvorming › Maximale oplosbaarheid" },
  "op-glazuur-volgorde": { id: "op-glazuur-volgorde", soort: "rangorde", tekst: "oplosbaarheid bij gegeven pH: glazuur > HAP > FAP; stijgt bij dalende pH", bron: "H8 › 8.6 Dentale erosie › Demineralisatie en remineralisatie · dia H8_s26" },
  "op-hap-zuur": { id: "op-hap-zuur", soort: "reactieschema", bron: "H8 › 8.6 Dentale erosie › De erosie van hydroxyapatiet · dia H8_s21", stappen: ["oplosevenwicht HAP", "OH⁻ + H₃O⁺ → 2 H₂O (K = 1/Kw = 10¹⁴)", "PO₄³⁻ → HPO₄²⁻ → H₂PO₄⁻ → H₃PO₄ (afhankelijk van pH)", "Ca²⁺ complexeert met HPO₄²⁻ (CaHPO₄) of H₂PO₄⁻ (CaH₂PO₄⁺)"] },
  "op-f-oh": { id: "op-f-oh", soort: "evenwicht", reactie: "F⁻ + H₃O⁺ ⇌ HF + H₂O", K: 1500, vergelijk: "OH⁻ + H₃O⁺: K = 10¹⁴", bron: "H8 › 8.6 Dentale erosie › Het positieve effect van fluoride" },
  "op-M-pse": { id: "op-M-pse", soort: "verwijzing", tekst: "alle relatieve atoommassa's: zie DATA_atomen (periodiek systeem van het formularium)", bron: "formularium p. 9" },
  "op-kc-water": { id: "op-kc-water", soort: "ontbreekt", naam: "cryoscopische constante water", opmerking: "staat niet in de bronnen: niet gebruiken", bron: "H8 › 8.9 Smeltpuntsverlaging" },
  "op-spaghetti": { id: "op-spaghetti", soort: "voorbeeld", bron: "H8 › 8.8 Kookpuntsverhoging", n_NaCl: 0.0171, md_t: 0.0342, dTe: 0.0175, opmerking: "1 g NaCl per kg water; 58 g zout per liter nodig voor +1 °C; zout is voor de smaak" },
  "op-henry-o2": { id: "op-henry-o2", soort: "voorbeeld", bron: "H8 › 8.7 › Geval 1: de wet van Henry", pO2_torr: 160, KH_torr: 33000000, X_O2: 0.0000048, mol_water_per_L: 55.51, c_O2_molL: 0.00027 },
  "op-henry-regels": { id: "op-henry-regels", soort: "regels", bron: "H8 › 8.7 › Geval 1: de wet van Henry", regels: ["K_H kleiner = beter oplosbaar", "K_H stijgt met T: gassen lossen slechter op bij hogere T", "apolaire gassen: K_H kleiner in benzeen dan in water", "geldt niet voor O₂ in bloed (hemoglobine) en HCl in water; wel voor N₂ in bloed (caissonziekte; He in duikflessen)"] },
  "op-raoult-benzeen-tolueen": { id: "op-raoult-benzeen-tolueen", soort: "voorbeeld", bron: "H8 › 8.7 › Geval 2: de wet van Raoult", T_C: 95, p0_benzeen_torr: 1168, p0_tolueen_torr: 475, X_benzeen_vloeistof: 0.41, X_benzeen_damp: 0.63 },
  "op-raoult-sucrose": { id: "op-raoult-sucrose", soort: "voorbeeld", bron: "H8 › 8.7 › Geval 3: de beperkte wet van Raoult", T_C: 20, p0_water_torr: 17.4, mol_sucrose_per_kg: 2, mol_water_per_kg: 55.56, p_oplossing_torr: 16.79 },
  "op-raoult-nacl": { id: "op-raoult-nacl", soort: "voorbeeld", bron: "H8 › 8.7 › Geval 3: de beperkte wet van Raoult", T_C: 100, c_NaCl: 0.1, dichtheid_kgL: 1.02, mol_deeltjes: 0.2, mol_water: 56.34, dp_atm: 0.0035 },
  "op-osmolariteit": { id: "op-osmolariteit", soort: "ontbreekt", opmerking: "het woord osmolariteit en een osmolariteit van bloed/zeewater in mOsm komen niet in de bronnen voor; enkel π en molariteiten hierboven", bron: "H8 › 8.10" },
  "op-concentratie": { id: "op-concentratie", soort: "voorbeeld", bron: "H8 › 8.2 Concentraties", tekst: "1 mol NaCl in 1 L: 1 M formeel, 2 M reëel (totaal)" },
  "op-complex-agcn": { id: "op-complex-agcn", soort: "complex", complex: "Ag(CN)2-", bron: "H8 › 8.5 Complexatiereacties", tekst: "lineair, oplosbaar; K_compl zeer groot (geen getal in de bron)" },
}
