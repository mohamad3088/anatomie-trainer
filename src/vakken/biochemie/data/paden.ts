// Metabole paden, overgenomen uit de samenvatting (H9 en H10).
// Aantallen (atp, nadh, …) gelden per doorgang van die stap; negatief = verbruikt.
// `dubbel`: de stap gebeurt twee keer per glucose.

export type Stap = {
  enzym: string
  van: string
  naar: string
  /** Wat er chemisch gebeurt. */
  type: string
  onomkeerbaar?: boolean
  /** Substraatniveaufosforylering. */
  sfn?: boolean
  /** Enzymklasse, enkel waar de samenvatting ze geeft of de naam ze vastlegt. */
  klasse?: string
  atp?: number
  gtp?: number
  nadh?: number
  fadh2?: number
  co2?: number
  /** H⁺ gepompt per elektronenpaar (elektronentransport). */
  protonen?: number
  dubbel?: boolean
  info?: string
}

export type Pad = {
  id: string
  naam: string
  plaats: string
  sectie: string
  cyclus?: boolean
  /** Namen van stappen en intermediairen zijn zelf leerstof (invulkaart, volgordevragen). */
  volgorde: boolean
  stappen: Stap[]
}

export const PADEN: Pad[] = [
  {
    id: 'glycolyse',
    naam: 'Glycolyse',
    plaats: 'cytosol',
    sectie: 'h9-s4',
    volgorde: true,
    stappen: [
      { enzym: 'Hexokinase', van: 'Glucose', naar: 'Glucose-6-fosfaat', type: 'fosforylering', onomkeerbaar: true, klasse: 'transferase', atp: -1 },
      { enzym: 'Fosfoglucose-isomerase', van: 'Glucose-6-fosfaat', naar: 'Fructose-6-fosfaat', type: 'isomerisatie (aldose → ketose)', klasse: 'isomerase' },
      { enzym: 'Fosfofructokinase-1', van: 'Fructose-6-fosfaat', naar: 'Fructose-1,6-bisfosfaat', type: 'fosforylering', onomkeerbaar: true, klasse: 'transferase', atp: -1, info: 'Belangrijkste controlestap.' },
      { enzym: 'Aldolase', van: 'Fructose-1,6-bisfosfaat', naar: 'Dihydroxyacetonfosfaat + glyceraldehyde-3-fosfaat', type: 'splitsing in twee C3', klasse: 'lyase' },
      { enzym: 'Triosefosfaatisomerase', van: 'Dihydroxyacetonfosfaat', naar: 'Glyceraldehyde-3-fosfaat', type: 'isomerisatie', klasse: 'isomerase' },
      { enzym: 'Glyceraldehyde-3-fosfaatdehydrogenase', van: 'Glyceraldehyde-3-fosfaat', naar: '1,3-Bisfosfoglyceraat', type: 'oxidatie met inbouw van Pᵢ', klasse: 'oxidoreductase', nadh: 1, dubbel: true, info: 'Enige oxidatiestap van de glycolyse.' },
      { enzym: 'Fosfoglyceraatkinase', van: '1,3-Bisfosfoglyceraat', naar: '3-Fosfoglyceraat', type: 'fosfaatoverdracht op ADP', sfn: true, klasse: 'transferase', atp: 1, dubbel: true },
      { enzym: 'Fosfoglyceraatmutase', van: '3-Fosfoglyceraat', naar: '2-Fosfoglyceraat', type: 'verplaatsing van de fosfaatgroep', klasse: 'isomerase', dubbel: true },
      { enzym: 'Enolase', van: '2-Fosfoglyceraat', naar: 'Fosfo-enolpyruvaat', type: 'dehydratatie', klasse: 'lyase', dubbel: true },
      { enzym: 'Pyruvaatkinase', van: 'Fosfo-enolpyruvaat', naar: 'Pyruvaat', type: 'fosfaatoverdracht op ADP', onomkeerbaar: true, sfn: true, klasse: 'transferase', atp: 1, dubbel: true },
    ],
  },
  {
    id: 'gluconeogenese',
    naam: 'Gluconeogenese',
    plaats: 'vooral lever (en nier); start in de mitochondriën',
    sectie: 'h9-s7',
    volgorde: true,
    stappen: [
      { enzym: 'Pyruvaatcarboxylase', van: 'Pyruvaat', naar: 'Oxaloacetaat', type: 'carboxylering (mitochondrion)', onomkeerbaar: true, klasse: 'ligase', atp: -1, co2: -1, dubbel: true },
      { enzym: 'PEP-carboxykinase', van: 'Oxaloacetaat', naar: 'Fosfo-enolpyruvaat', type: 'decarboxylering en fosforylering met GTP', onomkeerbaar: true, gtp: -1, co2: 1, dubbel: true },
      { enzym: 'Enolase', van: 'Fosfo-enolpyruvaat', naar: '2-Fosfoglyceraat', type: 'hydratatie', klasse: 'lyase', dubbel: true },
      { enzym: 'Fosfoglyceraatmutase', van: '2-Fosfoglyceraat', naar: '3-Fosfoglyceraat', type: 'verplaatsing van de fosfaatgroep', klasse: 'isomerase', dubbel: true },
      { enzym: 'Fosfoglyceraatkinase', van: '3-Fosfoglyceraat', naar: '1,3-Bisfosfoglyceraat', type: 'fosforylering', klasse: 'transferase', atp: -1, dubbel: true },
      { enzym: 'Glyceraldehyde-3-fosfaatdehydrogenase', van: '1,3-Bisfosfoglyceraat', naar: 'Glyceraldehyde-3-fosfaat', type: 'reductie', klasse: 'oxidoreductase', nadh: -1, dubbel: true },
      { enzym: 'Triosefosfaatisomerase', van: 'Glyceraldehyde-3-fosfaat', naar: 'Dihydroxyacetonfosfaat', type: 'isomerisatie', klasse: 'isomerase' },
      { enzym: 'Aldolase', van: 'Dihydroxyacetonfosfaat + glyceraldehyde-3-fosfaat', naar: 'Fructose-1,6-bisfosfaat', type: 'samenvoeging van twee C3', klasse: 'lyase' },
      { enzym: 'Fructose-1,6-bisfosfatase', van: 'Fructose-1,6-bisfosfaat', naar: 'Fructose-6-fosfaat', type: 'hydrolyse van een fosfaat', onomkeerbaar: true, klasse: 'hydrolase' },
      { enzym: 'Fosfoglucose-isomerase', van: 'Fructose-6-fosfaat', naar: 'Glucose-6-fosfaat', type: 'isomerisatie', klasse: 'isomerase' },
      { enzym: 'Glucose-6-fosfatase', van: 'Glucose-6-fosfaat', naar: 'Glucose', type: 'hydrolyse van een fosfaat', onomkeerbaar: true, klasse: 'hydrolase', info: 'Vooral in de lever; niet in spier en hersenen.' },
    ],
  },
  {
    id: 'pdh',
    naam: 'Oxidatieve decarboxylering van pyruvaat',
    plaats: 'mitochondriale matrix',
    sectie: 'h10-s4',
    volgorde: false,
    stappen: [
      { enzym: 'Pyruvaatdehydrogenasecomplex', van: 'Pyruvaat', naar: 'Acetyl-CoA', type: 'oxidatieve decarboxylering', onomkeerbaar: true, klasse: 'oxidoreductase', nadh: 1, co2: 1, dubbel: true },
    ],
  },
  {
    id: 'cac',
    naam: 'Citroenzuurcyclus',
    plaats: 'mitochondriale matrix (succinaatdehydrogenase in het binnenmembraan)',
    sectie: 'h10-s5',
    cyclus: true,
    volgorde: true,
    stappen: [
      { enzym: 'Citraatsynthase', van: 'Oxaloacetaat', naar: 'Citraat', type: 'condensatie met acetyl-CoA', klasse: 'transferase', dubbel: true },
      { enzym: 'Aconitase', van: 'Citraat', naar: 'Isocitraat', type: 'isomerisatie', dubbel: true },
      { enzym: 'Isocitraatdehydrogenase', van: 'Isocitraat', naar: 'α-Ketoglutaraat', type: 'oxidatieve decarboxylering', klasse: 'oxidoreductase', nadh: 1, co2: 1, dubbel: true, info: 'Snelheidsbepalende stap.' },
      { enzym: 'α-Ketoglutaraatdehydrogenase', van: 'α-Ketoglutaraat', naar: 'Succinyl-CoA', type: 'oxidatieve decarboxylering', klasse: 'oxidoreductase', nadh: 1, co2: 1, dubbel: true },
      { enzym: 'Succinyl-CoA-synthetase', van: 'Succinyl-CoA', naar: 'Succinaat', type: 'splitsing van de thio-ester', sfn: true, gtp: 1, dubbel: true },
      { enzym: 'Succinaatdehydrogenase', van: 'Succinaat', naar: 'Fumaraat', type: 'oxidatie met FAD', klasse: 'oxidoreductase', fadh2: 1, dubbel: true, info: 'Is tegelijk complex II.' },
      { enzym: 'Fumarase', van: 'Fumaraat', naar: 'L-Malaat', type: 'hydratatie', dubbel: true },
      { enzym: 'Malaatdehydrogenase', van: 'L-Malaat', naar: 'Oxaloacetaat', type: 'oxidatie', klasse: 'oxidoreductase', nadh: 1, dubbel: true, info: 'ΔG°′ = +7,1 kcal/mol, loopt toch.' },
    ],
  },
  {
    id: 'beta',
    naam: 'β-Oxidatie',
    plaats: 'mitochondriale matrix (activatie in het cytosol)',
    sectie: 'h10-s6',
    volgorde: true,
    stappen: [
      { enzym: 'Activatie', van: 'Vetzuur', naar: 'Acyl-CoA', type: 'ATP → AMP + PPᵢ (cytosol)', info: 'Kost twee fosfoanhydridebindingen; daarna carnitinetransport.' },
      { enzym: 'Eerste oxidatie', van: 'Acyl-CoA', naar: 'Acyl-CoA met C=C', type: 'oxidatie met FAD', fadh2: 1 },
      { enzym: 'Hydratatie', van: 'Acyl-CoA met C=C', naar: 'Acyl-CoA met OH-groep', type: 'opname van water' },
      { enzym: 'Tweede oxidatie', van: 'Acyl-CoA met OH-groep', naar: 'Acyl-CoA met ketogroep', type: 'oxidatie met NAD⁺', nadh: 1 },
      { enzym: 'Thiolyse', van: 'Acyl-CoA met ketogroep', naar: 'Acyl-CoA (2 C korter) + acetyl-CoA', type: 'afsplitsen van acetyl-CoA met CoA-SH' },
    ],
  },
  {
    id: 'etc',
    naam: 'Elektronentransportketen',
    plaats: 'binnenmembraan van het mitochondrion',
    sectie: 'h10-s8',
    volgorde: false,
    stappen: [
      { enzym: 'Complex I (NADH-dehydrogenase)', van: 'NADH', naar: 'Co-enzym Q', type: 'elektronenoverdracht', protonen: 4 },
      { enzym: 'Complex II (succinaatdehydrogenase)', van: 'FADH₂', naar: 'Co-enzym Q', type: 'elektronenoverdracht', protonen: 0 },
      { enzym: 'Complex III (cytochroom b/c₁)', van: 'CoQH₂', naar: 'Cytochroom c', type: 'elektronenoverdracht', protonen: 4 },
      { enzym: 'Complex IV (cytochroom c-oxidase)', van: 'Cytochroom c', naar: 'O₂ → H₂O', type: 'elektronenoverdracht', protonen: 2, info: 'Geblokkeerd door cyanide en azide.' },
    ],
  },
  {
    id: 'melkzuur',
    naam: 'Melkzuurfermentatie',
    plaats: 'cytosol',
    sectie: 'h9-s5',
    volgorde: false,
    stappen: [{ enzym: 'Lactaatdehydrogenase', van: 'Pyruvaat', naar: 'Lactaat', type: 'reductie', klasse: 'oxidoreductase', nadh: -1, dubbel: true }],
  },
  {
    id: 'alcohol',
    naam: 'Alcoholfermentatie',
    plaats: 'cytosol (gist)',
    sectie: 'h9-s5',
    volgorde: false,
    stappen: [
      { enzym: 'Pyruvaatdecarboxylase', van: 'Pyruvaat', naar: 'Aceetaldehyde', type: 'decarboxylering', klasse: 'lyase', co2: 1, dubbel: true },
      { enzym: 'Alcoholdehydrogenase', van: 'Aceetaldehyde', naar: 'Ethanol', type: 'reductie', klasse: 'oxidoreductase', nadh: -1, dubbel: true },
    ],
  },
  {
    id: 'glycogeen',
    naam: 'Glycogeenafbraak',
    plaats: 'cytosol',
    sectie: 'h9-s6',
    volgorde: false,
    stappen: [
      { enzym: 'Glycogeenfosforylase', van: 'Glycogeen', naar: 'Glucose-1-fosfaat', type: 'fosforolyse (met Pᵢ)', klasse: 'transferase' },
      { enzym: 'Fosfoglucomutase', van: 'Glucose-1-fosfaat', naar: 'Glucose-6-fosfaat', type: 'verplaatsing van de fosfaatgroep', klasse: 'isomerase' },
    ],
  },
]

export const pad = (id: string): Pad => {
  const p = PADEN.find((x) => x.id === id)
  if (!p) throw new Error(`Onbekend pad ${id}`)
  return p
}
