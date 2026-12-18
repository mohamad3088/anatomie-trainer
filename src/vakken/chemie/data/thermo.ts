// GEGENEREERD door scripts/chem/data.mjs uit bronnen/chemie/vragen/DATA_thermo.json: niet met de hand aanpassen.
// Elk record heeft een `bron`; een gemarkeerd `teControleren` = twijfel (staat in TE_CONTROLEREN.md).
import type { DataRecord, Bindingsenergie, Brandstof, Proces, ReactieThermo, Vormingsenthalpie } from './typen'

export const BINDINGSENERGIE: Bindingsenergie[] = [
  { id: "th-be-H–H", soort: "bindingsenergie", binding: "H–H", kJ_mol: 432, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-O=O", soort: "bindingsenergie", binding: "O=O", kJ_mol: 494, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-O–H", soort: "bindingsenergie", binding: "O–H", kJ_mol: 460, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-C–H", soort: "bindingsenergie", binding: "C–H", kJ_mol: 410, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-C–O", soort: "bindingsenergie", binding: "C–O", kJ_mol: 360, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-C=O", soort: "bindingsenergie", binding: "C=O", kJ_mol: 799, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-C≡O", soort: "bindingsenergie", binding: "C≡O", kJ_mol: 1071, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-C–C", soort: "bindingsenergie", binding: "C–C", kJ_mol: 347, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-C=C", soort: "bindingsenergie", binding: "C=C", kJ_mol: 611, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-C⋯C", soort: "bindingsenergie", binding: "C⋯C (aromatisch, orde 1,5)", kJ_mol: 519, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-N=O", soort: "bindingsenergie", binding: "N=O", kJ_mol: 623, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-N≡N", soort: "bindingsenergie", binding: "N≡N", kJ_mol: 941, bron: "formularium p. 8 (Bindingsdissociatie-energieën, tabel 2.1)" },
  { id: "th-be-cc-ethaan", soort: "bindingsenergie", binding: "C–C in ethaan", orde: 1, kJ_mol: 376, bron: "H4 › 4.3 Koolstofverbindingen · dia H4_s23–s26", opmerking: "andere waarden dan in de formulariumtabel (347/611); gebruik de bron die de vraag noemt" },
  { id: "th-be-cc-etheen", soort: "bindingsenergie", binding: "C–C in etheen", orde: 2, kJ_mol: 728, bron: "H4 › 4.3 Koolstofverbindingen · dia H4_s23–s26", opmerking: "andere waarden dan in de formulariumtabel (347/611); gebruik de bron die de vraag noemt" },
  { id: "th-be-cc-ethyn", soort: "bindingsenergie", binding: "C–C in ethyn", orde: 3, kJ_mol: 965, bron: "H4 › 4.3 Koolstofverbindingen · dia H4_s23–s26", opmerking: "andere waarden dan in de formulariumtabel (347/611); gebruik de bron die de vraag noemt" },
]

export const VORMINGSENTHALPIE: Vormingsenthalpie[] = [
  { id: "th-hf-co2", soort: "vormingsenthalpie", stof: "CO2(g)", dHf_kJ_mol: -393.5, bron: "H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit vormingsenthalpieën / De wet van Hess" },
  { id: "th-hf-h2o", soort: "vormingsenthalpie", stof: "H2O(l)", dHf_kJ_mol: -285.8, bron: "H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit vormingsenthalpieën / De wet van Hess" },
  { id: "th-hf-c6h12o6", soort: "vormingsenthalpie", stof: "C6H12O6(s) glucose", dHf_kJ_mol: -1273.3, bron: "H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit vormingsenthalpieën / De wet van Hess" },
  { id: "th-hf-co", soort: "vormingsenthalpie", stof: "CO(g)", dHf_kJ_mol: -110.5, bron: "H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit vormingsenthalpieën / De wet van Hess" },
  { id: "th-hf-o2", soort: "vormingsenthalpie", stof: "O2(g)", dHf_kJ_mol: 0, bron: "H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit vormingsenthalpieën / De wet van Hess", opmerking: "elementen in hun meest stabiele vorm: per definitie 0" },
  { id: "th-hf-c", soort: "vormingsenthalpie", stof: "C(s, grafiet)", dHf_kJ_mol: 0, bron: "H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit vormingsenthalpieën / De wet van Hess", opmerking: "elementen in hun meest stabiele vorm: per definitie 0" },
  { id: "th-hf-h2", soort: "vormingsenthalpie", stof: "H2(g)", dHf_kJ_mol: 0, bron: "H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit vormingsenthalpieën / De wet van Hess", opmerking: "elementen in hun meest stabiele vorm: per definitie 0" },
]

export const BRANDSTOFFEN: Brandstof[] = [
  { id: "th-brandstof-waterstof", soort: "brandstof", naam: "waterstof", reactie: "2 H2 + O2 → 2 H2O", dH_kJ_vrij: 482, kJ_per_mol_brandstof: 241, kJ_per_g: 120, molCO2_per_1000kJ: 0, bron: "H6 › 6.3 › ΔH° uit bindingsenergieën (tabel brandstoffen)", opmerking: "ΔH als vrijgekomen warmte (positief getal in de tabel; reactie is exotherm)" },
  { id: "th-brandstof-aardgas", soort: "brandstof", naam: "aardgas", reactie: "CH4 + 2 O2 → CO2 + 2 H2O", dH_kJ_vrij: 810, kJ_per_mol_brandstof: 810, kJ_per_g: 51.6, molCO2_per_1000kJ: 1.2, bron: "H6 › 6.3 › ΔH° uit bindingsenergieën (tabel brandstoffen)", opmerking: "ΔH als vrijgekomen warmte (positief getal in de tabel; reactie is exotherm)" },
  { id: "th-brandstof-petroleum", soort: "brandstof", naam: "petroleum", reactie: "2 (–CH2–) + 3 O2 → 2 CO2 + 2 H2O", dH_kJ_vrij: 1220, kJ_per_mol_brandstof: 610, kJ_per_g: 43.6, molCO2_per_1000kJ: 1.6, bron: "H6 › 6.3 › ΔH° uit bindingsenergieën (tabel brandstoffen)", opmerking: "ΔH als vrijgekomen warmte (positief getal in de tabel; reactie is exotherm)" },
  { id: "th-brandstof-steenkool", soort: "brandstof", naam: "steenkool", reactie: "4 (–CH–) + 5 O2 → 4 CO2 + 2 H2O", dH_kJ_vrij: 2046, kJ_per_mol_brandstof: 512, kJ_per_g: 39.3, molCO2_per_1000kJ: 2, bron: "H6 › 6.3 › ΔH° uit bindingsenergieën (tabel brandstoffen)", opmerking: "ΔH als vrijgekomen warmte (positief getal in de tabel; reactie is exotherm)" },
  { id: "th-brandstof-ethanol", soort: "brandstof", naam: "ethanol", reactie: "C2H5OH + 3 O2 → 2 CO2 + 3 H2O", dH_kJ_vrij: 1257, kJ_per_mol_brandstof: 1257, kJ_per_g: 27.3, molCO2_per_1000kJ: 1.6, bron: "H6 › 6.3 › ΔH° uit bindingsenergieën (tabel brandstoffen)", opmerking: "ΔH als vrijgekomen warmte (positief getal in de tabel; reactie is exotherm)" },
  { id: "th-brandstof-cellulose", soort: "brandstof", naam: "cellulose", reactie: "(–CHOH–) + O2 → CO2 + H2O", dH_kJ_vrij: 447, kJ_per_mol_brandstof: 447, kJ_per_g: 14.9, molCO2_per_1000kJ: 2.2, bron: "H6 › 6.3 › ΔH° uit bindingsenergieën (tabel brandstoffen)", opmerking: "ΔH als vrijgekomen warmte (positief getal in de tabel; reactie is exotherm)" },
]

export const REACTIES_THERMO: ReactieThermo[] = [
  { id: "th-glucose-verbranding", soort: "reactie", reactie: "C6H12O6(s) + 6 O2(g) → 6 CO2(g) + 6 H2O(l)", dH_kJ: -2802.5, bron: "H6 › 6.3 › ΔH° uit vormingsenthalpieën · dia H6_s15" },
  { id: "th-ch4-verbranding", soort: "reactie", reactie: "CH4 + 2 O2 → CO2 + 2 H2O", dH_kJ: -810, berekening: "4·410 + 2·494 − (2·799 + 4·460) = 2628 − 3438", kJ_per_g: 51, molCO2_per_1000kJ: 1.2, bron: "H6 › 6.3 › ΔH° uit bindingsenergieën" },
  { id: "th-kw-dh", soort: "reactie", reactie: "2 H2O ⇌ H3O+ + OH-", dH_kJ_mol: 51, K25: 1e-14, K70: 1.5e-13, bron: "H7 › 7.2 › Invloed van de temperatuur" },
]

export const PROCESSEN: Proces[] = [
  { id: "th-haber-bosch", soort: "proces", naam: "Haber-Bosch", reactie: "N2 + 3 H2 ⇌ 2 NH3", dH_kJ_mol: -106.7, molGasLinks: 4, molGasRechts: 2, K: [{ T_K: 725, T_C: 451.85, K: 0.0000429 }, { T_K: 623.15, T_C: 350, K: 0.000774 }], X_NH3: [{ p: "200 bar (197 atm)", T_C: 350, X: 0.48 }], formuleX: "K = 256 X² / (27 (1 − X)⁴ p²)", praktijk: { T_C: "350–500 (typisch ± 400)", p: "100–1000 bar (typisch ± 200 atm)", NH3_condensatie_C: -25 }, katalysator: "vanadium (zoals in de cursus; Z3: industrieel meestal ijzer)", stappenKatalyse: 6, gunstig: "lage T (exotherm), hoge p (4 → 2 mol gas); NH₃ wegnemen (condensatie, H-bruggen → hoogste kookpunt)", bron: "H6 › 6.7 De synthese van ammoniak (Haber-Bosch) · dia H6_s48–s51" },
]

/** overige records (regels, tabellen, voorbeelden), op id */
export const OVERIG: Record<string, DataRecord> = {
  "th-mo-h2plus": { id: "th-mo-h2plus", soort: "MO-binding", molecule: "H2+", bindingsorde: 0.5, bron: "H4 › 4.5 De moleculaire-orbitaaltheorie · dia H4_s44–s50", lengte_pm: 106, kJ_mol: 269 },
  "th-mo-h2": { id: "th-mo-h2", soort: "MO-binding", molecule: "H2", bindingsorde: 1, bron: "H4 › 4.5 De moleculaire-orbitaaltheorie · dia H4_s44–s50", lengte_pm: 74, kJ_mol: 436, magnetisch: "diamagnetisch", opmerking: "formulariumtabel geeft H–H 432 kJ/mol" },
  "th-mo-he2plus": { id: "th-mo-he2plus", soort: "MO-binding", molecule: "He2+", bindingsorde: 0.5, bron: "H4 › 4.5 De moleculaire-orbitaaltheorie · dia H4_s44–s50", lengte_pm: 108, kJ_mol: 251 },
  "th-mo-he2": { id: "th-mo-he2", soort: "MO-binding", molecule: "He2", bindingsorde: 0, bron: "H4 › 4.5 De moleculaire-orbitaaltheorie · dia H4_s44–s50", opmerking: "niet waargenomen: bestaat niet" },
  "th-mo-f2": { id: "th-mo-f2", soort: "MO-binding", molecule: "F2", bindingsorde: 1, bron: "H4 › 4.5 De moleculaire-orbitaaltheorie · dia H4_s44–s50", lengte_pm: 142, kJ_mol: 158, magnetisch: "diamagnetisch" },
  "th-mo-o2": { id: "th-mo-o2", soort: "MO-binding", molecule: "O2", bindingsorde: 2, bron: "H4 › 4.5 De moleculaire-orbitaaltheorie · dia H4_s44–s50", lengte_pm: 121, kJ_mol: 498, magnetisch: "paramagnetisch", opmerking: "formulariumtabel geeft O=O 494 kJ/mol" },
  "th-mo-n2": { id: "th-mo-n2", soort: "MO-binding", molecule: "N2", bindingsorde: 3, bron: "H4 › 4.5 De moleculaire-orbitaaltheorie · dia H4_s44–s50", lengte_pm: 110, kJ_mol: 945, magnetisch: "diamagnetisch", opmerking: "formulariumtabel geeft N≡N 941 kJ/mol" },
  "th-ligging": { id: "th-ligging", soort: "tabel", naam: "ligging evenwicht ↔ ΔG° ↔ K (25 °C)", bron: "H6 › 6.5 De reactie Gibbs vrije energie ΔG° › Ligging van het evenwicht · dia H6_s32", rijen: [{ ligging: "reactie gaat weinig tot niet op", dG: "> +17 kJ/mol", K: "< 0,001" }, { ligging: "tussenliggend, verschoven naar reagentia", dG: "0 tot +17 kJ/mol", K: "0,001 – 1" }, { ligging: "tussenliggend, vergelijkbare hoeveelheden", dG: "≈ 0", K: "≈ 1" }, { ligging: "tussenliggend, verschoven naar producten", dG: "−17 tot 0 kJ/mol", K: "1 – 1000" }, { ligging: "sterk opgaand: aflopende reactie", dG: "< −17 kJ/mol", K: "> 1000" }], grenzen: [{ dG_kJ: 17, K: 0.001 }, { dG_kJ: 0, K: 1 }, { dG_kJ: -17, K: 1000 }], opmerking: "K = e^(−ΔG°/RT); 17 kJ/mol ↔ factor 1000 bij 298 K" },
  "th-mengentropie": { id: "th-mengentropie", soort: "voorbeeld", bron: "H6 › 6.5 › Mengentropie: waarom er altijd een evenwicht is · dia H6_s30–s31", reactie: "A → B", punten: [{ dG_kJ: -3.5, alfa: 0.8 }, { dG_kJ: 3.5, alfa: 0.2 }, { dG_kJ: 0, alfa: 0.5, K: 1 }], microtoestanden: { tweeGelijk_9plaatsen: 36, tweeVerschillend_9plaatsen: 72 } },
  "th-microtoestanden-volume": { id: "th-microtoestanden-volume", soort: "voorbeeld", bron: "H6 › 6.4 › De entropie van zuivere stoffen · dia H6_s23", omega_klein: 4, omega_groot: 9 },
  "th-R": { id: "th-R", soort: "constante", naam: "gasconstante R", waarden: [{ waarde: 8.3145, eenheid: "J K⁻¹ mol⁻¹" }, { waarde: 0.08206, eenheid: "atm L K⁻¹ mol⁻¹" }], afgerond: [8.31, 0.082], bron: "formularium p. 7; H5 › ideale gaswet; H6" },
  "th-kB": { id: "th-kB", soort: "constante", naam: "Boltzmannconstante", waarde: 1.38e-23, eenheid: "J/K", bron: "H6 › 6.4 › De entropie van zuivere stoffen; formularium p. 7" },
  "th-standaard": { id: "th-standaard", soort: "conventie", tekst: "standaardcondities: 1 atm, 25 °C (298 K); T altijd in kelvin", bron: "H6 › 6.2 Principes" },
  "th-druk": { id: "th-druk", soort: "regel", bron: "H6 › 6.6 › Invloed van de druk · dia H6_s40", gevallen: [{ reactie: "A + B ⇌ C", drukverhoging: "meer product", verdunning: "minder product" }, { reactie: "A + B ⇌ C + D", drukverhoging: "geen effect", verdunning: "geen effect" }, { reactie: "A ⇌ C + D", drukverhoging: "minder product", verdunning: "meer product" }], opmerking: "alleen T verandert K" },
  "th-associatie-voorbeeld": { id: "th-associatie-voorbeeld", soort: "voorbeeld", bron: "H6 › 6.6 › Invloed van de concentratie (verdunnen) · dia H6_s44", reactie: "A + B ⇌ D", K: 10, formule: "K = α/((1−α)² C0)" },
  "th-katalysator": { id: "th-katalysator", soort: "regel", tekst: "een katalysator verandert het evenwicht (K, opbrengst) niet; enkel een ander pad met lagere activeringsenergie, sneller evenwicht", bron: "H6 › 6.7" },
  "th-roosterenergie-ref": { id: "th-roosterenergie-ref", soort: "verwijzing", tekst: "roosterenergieën en Coulomb-energieën NaCl: zie DATA_atomen", bron: "H2" },
  "th-secundair-ref": { id: "th-secundair-ref", soort: "verwijzing", tekst: "sterkte secundaire interacties en kookpunten: zie DATA_metalen (tabellen H5)", bron: "H5" },
}
