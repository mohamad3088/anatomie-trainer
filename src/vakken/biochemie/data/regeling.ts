// Regulatoren en oorzaak-gevolgnetwerken uit de samenvatting.
// De richting van elk gevolg wordt in code berekend (zie ../netwerk.ts).

export type Regulator = {
  doel: string
  stof: string
  effect: 1 | -1
  sectie: string
}

const r = (doel: string, sectie: string, activeert: string[], remt: string[]): Regulator[] => [
  ...activeert.map((stof) => ({ doel, stof, effect: 1 as const, sectie })),
  ...remt.map((stof) => ({ doel, stof, effect: -1 as const, sectie })),
]

export const REGULATOREN: Regulator[] = [
  ...r('fosfofructokinase-1', 'h9-s8', ['AMP', 'fructose-2,6-bisfosfaat'], ['ATP', 'citraat']),
  ...r('fructose-1,6-bisfosfatase', 'h9-s8', [], ['AMP', 'fructose-2,6-bisfosfaat']),
  ...r('pyruvaatkinase', 'h9-s8', [], ['ATP', 'acetyl-CoA']),
  ...r('pyruvaatcarboxylase', 'h9-s8', ['acetyl-CoA'], []),
  ...r('PDH-kinase', 'h10-s4', ['acetyl-CoA', 'ATP', 'NADH'], ['CoA-SH', 'AMP', 'ADP', 'NAD⁺', 'Ca²⁺']),
  ...r('isocitraatdehydrogenase', 'h10-s5', ['ADP', 'Ca²⁺'], ['ATP', 'NADH']),
  ...r('glycogeenfosforylase', 'h6-s10', ['AMP'], ['ATP', 'glucose']),
]

export type Pijl = [van: string, naar: string, teken: 1 | -1, waarom: string]

export type Netwerk = {
  id: string
  titel: string
  sectie: string
  /** Wat de vraag als gegeven stelt; ontbreekt een knoop, dan blijft ze onveranderd. */
  start: Record<string, 1 | -1>
  /** Mag de beginverandering omgedraaid worden (keten die in beide richtingen klopt)? */
  omkeerbaar?: boolean
  situatie: string
  /** Tekst bij omgekeerde startrichting. */
  omgekeerdeSituatie?: string
  pijlen: Pijl[]
}

export const NETWERKEN: Netwerk[] = [
  {
    id: 'glucagon',
    titel: 'Hormonale regeling in de lever',
    sectie: 'h9-s8',
    start: { glucose: -1 },
    omkeerbaar: true,
    situatie: 'De bloedglucose daalt. Volg de keten in de lever.',
    omgekeerdeSituatie: 'De bloedglucose stijgt. Volg de keten in de lever.',
    pijlen: [
      ['glucose', 'glucagon', -1, 'Weinig bloedglucose zet glucagon vrij.'],
      ['glucagon', 'cAMP', 1, 'Glucagon doet cAMP stijgen.'],
      ['cAMP', 'PKA-activiteit', 1, 'cAMP activeert PKA.'],
      ['PKA-activiteit', 'kinasedomein (PFK-2)', -1, 'Fosforylering door PKA zet het kinasedomein uit.'],
      ['kinasedomein (PFK-2)', '[fructose-2,6-bisfosfaat]', 1, 'Het kinasedomein maakt F2,6BP.'],
      ['[fructose-2,6-bisfosfaat]', 'glycolyse', 1, 'F2,6BP activeert PFK-1.'],
      ['[fructose-2,6-bisfosfaat]', 'gluconeogenese', -1, 'F2,6BP remt fructose-1,6-bisfosfatase.'],
    ],
  },
  {
    id: 'vasten',
    titel: 'Vasten (lever)',
    sectie: 'h10-s6',
    start: { vetafbraak: 1 },
    situatie: 'Na lang vasten breekt de lever veel vet af.',
    pijlen: [
      ['vetafbraak', '[acetyl-CoA]', 1, 'β-oxidatie levert veel acetyl-CoA.'],
      ['[acetyl-CoA]', 'pyruvaatcarboxylase', 1, 'Acetyl-CoA activeert pyruvaatcarboxylase.'],
      ['pyruvaatcarboxylase', 'gluconeogenese', 1, 'Het oxaloacetaat gaat naar de gluconeogenese.'],
      ['gluconeogenese', 'oxaloacetaat beschikbaar voor de CAC', -1, 'Oxaloacetaat wordt weggetrokken voor gluconeogenese.'],
      ['oxaloacetaat beschikbaar voor de CAC', 'aanmaak van ketonlichamen', -1, 'Acetyl-CoA dat de CAC niet in kan, wordt ketonlichamen.'],
      ['aanmaak van ketonlichamen', 'pH van het bloed', -1, 'Ketonlichamen zijn zuren (keto-acidose).'],
    ],
  },
  {
    id: 'diabetes1',
    titel: 'Onbehandelde type 1-diabetes (lever)',
    sectie: 'h10-s6',
    start: { vetafbraak: 1 },
    situatie: 'Bij onbehandelde type 1-diabetes breekt de lever veel vet af. Volg de keten.',
    pijlen: [
      ['vetafbraak', 'opstapeling van acetyl-CoA', 1, 'De lever breekt veel vet af en acetyl-CoA stapelt zich op.'],
      ['opstapeling van acetyl-CoA', 'pyruvaatcarboxylase', 1, 'Acetyl-CoA activeert pyruvaatcarboxylase.'],
      ['pyruvaatcarboxylase', 'oxaloacetaat naar gluconeogenese', 1, 'Het oxaloacetaat wordt gebruikt voor gluconeogenese.'],
      ['oxaloacetaat naar gluconeogenese', 'oxaloacetaat voor de CAC', -1, 'Er is te weinig oxaloacetaat om acetyl-CoA in de CAC op te nemen.'],
      ['oxaloacetaat voor de CAC', 'ketonlichamen', -1, 'De levermitochondriën maken van het overschot acetyl-CoA ketonlichamen.'],
      ['ketonlichamen', 'pH van het bloed', -1, 'Ketonlichamen zijn zuren: te veel geeft keto-acidose.'],
    ],
  },
  {
    id: 'cyanide',
    titel: 'Cyanidevergiftiging',
    sectie: 'h10-s8',
    start: { 'activiteit van complex IV': -1 },
    situatie: 'Cyanide bindt cytochroom c-oxidase.',
    pijlen: [
      ['activiteit van complex IV', 'elektronentransport', 1, 'De keten blokkeert.'],
      ['elektronentransport', 'O₂-verbruik', 1, 'Zonder elektronenstroom wordt geen O₂ gereduceerd.'],
      ['elektronentransport', 'protonengradiënt', 1, 'Alleen elektronentransport pompt protonen.'],
      ['protonengradiënt', 'ATP-synthese door ATP-synthase', 1, 'ATP-synthase draait op de gradiënt.'],
      ['elektronentransport', '[NADH] in de matrix', -1, 'NADH kan zijn elektronen niet meer kwijt.'],
      ['[NADH] in de matrix', 'citroenzuurcyclus', -1, 'Zonder NAD⁺ valt de cyclus stil.'],
      ['ATP-synthese door ATP-synthase', '[AMP]', -1, 'Weinig energie: AMP stijgt.'],
      ['[AMP]', 'glycolyse', 1, 'AMP activeert PFK-1.'],
      ['glycolyse', 'lactaatproductie', 1, 'Fermentatie regenereert NAD⁺ voor de glycolyse.'],
    ],
  },
  {
    id: 'dnp',
    titel: 'Ontkoppelaar (dinitrofenol)',
    sectie: 'h10-s9',
    start: { 'protonlek door het binnenmembraan': 1 },
    situatie: 'Dinitrofenol laat protonen terugvloeien buiten ATP-synthase om.',
    pijlen: [
      ['protonlek door het binnenmembraan', 'protonengradiënt', -1, 'De gradiënt lekt weg.'],
      ['protonengradiënt', 'ATP-synthese door ATP-synthase', 1, 'ATP-synthase draait op de gradiënt.'],
      ['protonengradiënt', 'elektronentransport', -1, 'Zonder tegendruk draait de keten op volle toeren.'],
      ['elektronentransport', 'O₂-verbruik', 1, 'Meer elektronen komen bij O₂ aan.'],
      ['elektronentransport', 'brandstofverbruik', 1, 'Er wordt meer brandstof verbrand.'],
      ['protonlek door het binnenmembraan', 'warmteproductie', 1, 'De energie komt vrij als warmte.'],
    ],
  },
  {
    id: 'inspanning',
    titel: 'Intense inspanning (skeletspier)',
    sectie: 'h10-s4',
    start: { 'ATP-verbruik': 1, '[Ca²⁺]': 1 },
    situatie: 'Een skeletspier trekt hevig samen: het ATP-verbruik en de [Ca²⁺] stijgen.',
    pijlen: [
      ['ATP-verbruik', '[AMP]', 1, 'Meer ATP-verbruik doet AMP stijgen.'],
      ['[AMP]', 'PFK-1-activiteit', 1, 'AMP activeert PFK-1.'],
      ['[AMP]', 'glycogeenfosforylase-activiteit', 1, 'AMP activeert glycogeenfosforylase.'],
      ['[Ca²⁺]', 'PDH-kinase-activiteit', -1, 'Ca²⁺ remt PDH-kinase.'],
      ['PDH-kinase-activiteit', 'PDH-activiteit', -1, 'Het kinase inactiveert PDH door fosforylering.'],
      ['[Ca²⁺]', 'isocitraatdehydrogenase-activiteit', 1, 'Ca²⁺ activeert isocitraatdehydrogenase.'],
    ],
  },
  {
    id: 'lac',
    titel: 'Katabolietrepressie van het lac-operon',
    sectie: 'h20-s2',
    start: { '[glucose] in het medium': 1 },
    omkeerbaar: true,
    situatie: 'E. coli heeft lactose, en er komt veel glucose bij.',
    omgekeerdeSituatie: 'E. coli heeft lactose, en de glucose raakt op.',
    pijlen: [
      ['[glucose] in het medium', 'adenylaatcyclase-activiteit', -1, 'Glucose remt adenylaatcyclase.'],
      ['adenylaatcyclase-activiteit', '[cAMP]', 1, 'Adenylaatcyclase maakt cAMP.'],
      ['[cAMP]', 'hoeveelheid actief CAP-cAMP', 1, 'CAP is alleen actief met cAMP.'],
      ['hoeveelheid actief CAP-cAMP', 'transcriptie van het lac-operon', 1, 'CAP-cAMP helpt RNA-polymerase binden.'],
    ],
  },
  {
    id: 'trp',
    titel: 'Het trp-operon',
    sectie: 'h20-s2',
    start: { '[tryptofaan]': 1 },
    omkeerbaar: true,
    situatie: 'Er komt veel tryptofaan in het medium.',
    omgekeerdeSituatie: 'Het tryptofaan raakt op.',
    pijlen: [
      ['[tryptofaan]', 'repressor gebonden op de operator', 1, 'Tryptofaan is de corepressor.'],
      ['repressor gebonden op de operator', 'transcriptie van het trp-operon', -1, 'De gebonden repressor blokkeert de transcriptie.'],
    ],
  },
  {
    id: 'ijzer',
    titel: 'Ferritine en ijzer',
    sectie: 'h20-s7',
    start: { '[ijzer]': 1 },
    omkeerbaar: true,
    situatie: 'De ijzerconcentratie in de cel stijgt.',
    omgekeerdeSituatie: 'De ijzerconcentratie in de cel daalt.',
    pijlen: [
      ['[ijzer]', 'IRE-bindend eiwit op het ferritine-mRNA', -1, 'IJzer bindt het eiwit, dat loslaat.'],
      ['IRE-bindend eiwit op het ferritine-mRNA', 'translatie van ferritine', -1, 'Het gebonden eiwit blokkeert de translatie.'],
    ],
  },
  {
    id: 'heem',
    titel: 'Heem en globinesynthese',
    sectie: 'h20-s7',
    start: { '[heem]': -1 },
    omkeerbaar: true,
    situatie: 'Een rode bloedcel heeft een tekort aan heem.',
    omgekeerdeSituatie: 'Een rode bloedcel heeft ruim voldoende heem.',
    pijlen: [
      ['[heem]', 'HCI-kinaseactiviteit', -1, 'HCI wordt actief als er geen heem is.'],
      ['HCI-kinaseactiviteit', 'gefosforyleerd eIF2', 1, 'HCI fosforyleert eIF2.'],
      ['gefosforyleerd eIF2', 'translatie van globine', -1, 'Gefosforyleerd eIF2 remt de initiatie.'],
    ],
  },
  {
    id: 'p53',
    titel: 'DNA-schadecontrolepunt',
    sectie: 'h24-s5',
    start: { 'DNA-schade': 1 },
    situatie: 'Een cel in G1 loopt DNA-schade op.',
    pijlen: [
      ['DNA-schade', 'ATM/ATR-activiteit', 1, 'ATM of ATR herkennen de schade.'],
      ['ATM/ATR-activiteit', 'stabiliteit van p53', 1, 'Fosforylering stabiliseert p53.'],
      ['stabiliteit van p53', '[p21]', 1, 'p53 zet p21 aan.'],
      ['[p21]', 'Cdk-activiteit', -1, 'p21 is een Cdk-remmer.'],
      ['Cdk-activiteit', 'fosforylering van Rb', 1, 'Het G1-Cdk fosforyleert Rb.'],
      ['fosforylering van Rb', 'vrij E2F', 1, 'Gefosforyleerd Rb laat E2F los.'],
      ['vrij E2F', 'expressie van replicatiegenen', 1, 'E2F zet de genen voor replicatie aan.'],
    ],
  },
  {
    id: 'spindle',
    titel: 'Mid-mitosecontrolepunt',
    sectie: 'h24-s5',
    start: { 'niet-gehechte kinetochoren': 1 },
    situatie: 'Eén kinetochoor zit nog niet vast aan de spoel.',
    pijlen: [
      ['niet-gehechte kinetochoren', 'Mad-Bub-remming van Cdc20', 1, 'Mad-Bub remt Cdc20.'],
      ['Mad-Bub-remming van Cdc20', 'APC-activiteit', -1, 'Cdc20 is de activator van het APC.'],
      ['APC-activiteit', 'afbraak van securine', 1, 'Het APC ubiquitineert securine.'],
      ['afbraak van securine', 'separase-activiteit', 1, 'Securine houdt separase gevangen.'],
      ['separase-activiteit', 'splitsing van cohesine', 1, 'Separase knipt cohesine.'],
    ],
  },
  {
    id: 'methylering',
    titel: 'DNA-methylering van een promotor',
    sectie: 'h20-s4',
    start: { 'methylering van het CpG-eiland': 1 },
    omkeerbaar: true,
    situatie: 'Het CpG-eiland van een promotor wordt gemethyleerd.',
    omgekeerdeSituatie: 'Het CpG-eiland van een promotor wordt gedemethyleerd.',
    pijlen: [
      ['methylering van het CpG-eiland', 'binding van transcriptiefactoren', -1, 'Transcriptiefactoren binden niet op gemethyleerd DNA.'],
      ['methylering van het CpG-eiland', 'binding van MeCP2', 1, 'Methylbindende eiwitten herkennen het.'],
      ['binding van transcriptiefactoren', 'transcriptie van het gen', 1, 'Zonder factoren geen transcriptie.'],
    ],
  },
]
