// Onderzoek lezen: verzonnen (en zo benoemde) studies; de juiste conclusie volgt uit de getallen.
import type { Rng } from '../../../lib/questions'
import { geheel, husselen, kies, neem, nl, opgave } from '../basis'
import type { Generator, Opgave, PsyVisual } from '../types'

export type Effect = 'risico' | 'beschermend' | 'ns-hoog' | 'ns-laag'
export type Rij = { label: string; schatting: number; onder: number; boven: number; effect: Effect }
export const effectVan = (r: { schatting: number; onder: number; boven: number }): Effect => (r.onder > 1 ? 'risico' : r.boven < 1 ? 'beschermend' : r.schatting >= 1 ? 'ns-hoog' : 'ns-laag')

const r2 = (x: number) => Math.round(x * 100) / 100
const uit = (rng: Rng, min: number, max: number) => r2(min + rng() * (max - min))

export function maakRij(rng: Rng, label: string, effect: Effect): Rij {
  let schatting: number, onder: number, boven: number
  if (effect === 'risico') {
    onder = uit(rng, 1.05, 1.9)
    schatting = r2(onder * uit(rng, 1.2, 1.7))
    boven = r2((schatting * schatting) / onder)
  } else if (effect === 'beschermend') {
    boven = uit(rng, 0.6, 0.96)
    schatting = r2(boven * uit(rng, 0.55, 0.8))
    onder = r2((schatting * schatting) / boven)
  } else {
    schatting = effect === 'ns-hoog' ? uit(rng, 1.1, 2.4) : uit(rng, 0.45, 0.9)
    const f = effect === 'ns-hoog' ? schatting * uit(rng, 1.15, 1.8) : (1 / schatting) * uit(rng, 1.15, 1.8)
    onder = r2(schatting / f)
    boven = r2(schatting * f)
  }
  return { label, schatting, onder, boven, effect: effectVan({ schatting, onder, boven }) }
}

// Per factor de geloofwaardige richting: een verzonnen studie mag geen onzin suggereren.
const STUDIES = [
  { uitkomst: 'een nieuw hartinfarct', risico: ['Werkstress', 'Weinig sociale steun', 'Vijandigheid', 'Slecht slapen'], beschermend: ['Wekelijks sporten', 'Groenten en fruit eten', 'Vrijwilligerswerk'] },
  { uitkomst: 'herval van een depressie', risico: ['Ruzie thuis', 'Alleen wonen', 'Slaaptekort', 'Hoge werkdruk', 'Verlieservaring'], beschermend: ['Mindfulnesstraining', 'Sportclublidmaatschap'] },
  { uitkomst: 'chronische lage rugpijn', risico: ['Catastroferen', 'Zwaar tilwerk', 'Pijnvermijding', 'Somberheid', 'Zittend werk'], beschermend: ['Dagelijks wandelen', 'Jobtevredenheid'] },
  { uitkomst: 'therapieontrouw', risico: ['Depressieve klachten', 'Drie of meer innames per dag', 'Wantrouwen in medicatie', 'Korte consultaties'], beschermend: ['Gebruik van een pillendoos', 'Inwonende partner', 'Schriftelijk schema'] },
  { uitkomst: 'rookstopmislukking', risico: ['Rokende partner', 'Hoge nicotineafhankelijkheid', 'Alcoholgebruik', 'Stressvol werk'], beschermend: ['Groepsbegeleiding', 'Hoge zelfeffectiviteit'] },
  { uitkomst: 'een verkoudheid na blootstelling', risico: ['Hoge ervaren stress', 'Weinig slaap', 'Roken', 'Eenzaamheid'], beschermend: ['Positieve stemming', 'Veel sociale rollen'] },
  { uitkomst: 'een burn-out', risico: ['Weinig autonomie', 'Veel overuren', 'Rolconflict', 'Piekeren'], beschermend: ['Steun van collega’s', 'Duidelijke planning'] },
]

/** Kiest bij elk gevraagd effect een passende factor; niet-significante rijen mogen elke factor zijn. */
function labelsVoor(rng: Rng, studie: (typeof STUDIES)[number], effecten: Effect[]): string[] {
  const risico = husselen(rng, studie.risico)
  const beschermend = husselen(rng, studie.beschermend)
  const gekozen = effecten.map((e) => (e === 'risico' ? risico.pop()! : e === 'beschermend' ? beschermend.pop()! : ''))
  const rest = husselen(rng, [...risico, ...beschermend])
  return gekozen.map((l) => l || rest.pop()!)
}
const MATEN = ['OR', 'HR', 'RR'] as const
const EFFECT_ZIN: Record<Effect, string> = {
  risico: 'significant verhoogd risico (het hele interval ligt boven 1)',
  beschermend: 'significant verlaagd risico (het hele interval ligt onder 1)',
  'ns-hoog': 'niet significant: 1 ligt in het interval, ook al is de puntschatting boven 1',
  'ns-laag': 'niet significant: 1 ligt in het interval, ook al is de puntschatting onder 1',
}
const intervalTekst = (r: Rij) => `${nl(r.schatting, 2)} (${nl(r.onder, 2)}–${nl(r.boven, 2)})`

function visueel(rng: Rng, rijen: Rij[], maat: string): PsyVisual {
  return rng() < 0.4
    ? { soort: 'forest', maat: `adjusted ${maat}`, rijen: rijen.map(({ label, schatting, onder, boven }) => ({ label, schatting, onder, boven })), bijschrift: `95%-betrouwbaarheidsintervallen: ${rijen.map((r) => `${r.label} ${intervalTekst(r)}`).join('; ')}` }
    : { soort: 'tabel', rijen: [['Factor', `Adjusted ${maat} (95%-BI)`], ...rijen.map((r) => [r.label, intervalTekst(r)])] }
}

function tabel(rng: Rng): Opgave {
  const studie = kies(rng, STUDIES)
  const maat = kies(rng, MATEN)
  const vraagSoort = kies(rng, ['risico', 'beschermend', 'ns', 'niet', 'klopt'] as const)
  const inleiding = `Fictieve ${kies(rng, ['prospectieve studie', 'cohortstudie', 'opvolgstudie van vijf jaar'])} naar ${studie.uitkomst}. Multivariate analyse; elke factor is gecorrigeerd voor de andere, leeftijd en geslacht.`
  const regel = 'Ligt 1 in het 95%-BI, dan is het verband niet significant; anders geeft de kant van 1 de richting.'

  if (vraagSoort === 'niet' || vraagSoort === 'klopt') {
    const effecten = husselen(rng, ['risico', 'beschermend', 'ns-hoog', 'ns-laag'] as Effect[])
    const rijen = labelsVoor(rng, studie, effecten).map((l, i) => maakRij(rng, l, effecten[i]))
    const zin = (r: Rij, e: Effect) =>
      e === 'risico' ? `${r.label} verhoogt het risico significant.` : e === 'beschermend' ? `${r.label} verlaagt het risico significant.` : `Voor ${r.label.toLowerCase()} is er geen significant verband aangetoond.`
    const waar = rijen.map((r) => ({ t: zin(r, r.effect), r }))
    const onwaar = rijen.map((r) => ({
      t: zin(r, r.effect === 'risico' ? kies(rng, ['beschermend', 'ns-hoog'] as const) : r.effect === 'beschermend' ? kies(rng, ['risico', 'ns-laag'] as const) : r.effect === 'ns-hoog' ? 'risico' : 'beschermend'),
      r,
    }))
    const uitleg = [regel, ...rijen.map((r) => `${r.label}: ${intervalTekst(r)} → ${EFFECT_ZIN[r.effect]}.`)]
    const visual = visueel(rng, rijen, maat)
    if (vraagSoort === 'niet') {
      const i = geheel(rng, 0, 3)
      return opgave('onderzoek', `${inleiding}\n\nWat klopt NIET?`, onwaar[i].t, uitleg, waar.filter((_w, j) => j !== i).map((w) => [w.t, `Dit klopt: ${intervalTekst(w.r)} → ${EFFECT_ZIN[w.r.effect]}.`]), { visual })
    }
    const i = geheel(rng, 0, 3)
    return opgave('onderzoek', `${inleiding}\n\nWelke conclusie klopt?`, waar[i].t, uitleg, onwaar.filter((_w, j) => j !== i).map((w) => [w.t, `Fout: ${w.r.label.toLowerCase()} heeft ${intervalTekst(w.r)} → ${EFFECT_ZIN[w.r.effect]}.`]), { visual })
  }

  const doel: Effect = vraagSoort === 'ns' ? 'ns-hoog' : vraagSoort
  const andere: Effect[] =
    doel === 'risico' ? ['beschermend', 'ns-hoog', 'ns-laag'] : doel === 'beschermend' ? ['risico', 'ns-hoog', 'ns-laag'] : ['risico', 'beschermend', 'risico']
  const effecten: Effect[] = [doel, ...andere]
  const labels = labelsVoor(rng, studie, effecten)
  const rijen = effecten.map((e, i) => maakRij(rng, labels[i], e))
  // Bij "niet significant" mag de puntschatting niet de kleinste zijn: de valkuil is dat ze groot lijkt.
  const vraag =
    doel === 'risico' ? 'Welke factor is een significante risicofactor?' : doel === 'beschermend' ? 'Welke factor is significant beschermend?' : 'Voor welke factor is er GEEN significant verband?'
  const getoond = husselen(rng, rijen)
  return opgave(
    'onderzoek',
    `${inleiding}\n\n${vraag}`,
    labels[0],
    [regel, ...getoond.map((r) => `${r.label}: ${intervalTekst(r)} → ${EFFECT_ZIN[r.effect]}.`)],
    rijen.slice(1).map((r) => [r.label, `${intervalTekst(r)}: ${EFFECT_ZIN[r.effect]}.`]),
    { visual: visueel(rng, getoond, maat) },
  )
}

// ---------- ongecorrigeerd versus gecorrigeerd ----------

const PAREN = [
  { f: 'chronische werkstress', u: 'een hartinfarct', c: 'roken, beweging en gewicht', r: 'risico' as const },
  { f: 'depressie', u: 'cardiale sterfte', c: 'leeftijd, geslacht en ernst van het infarct', r: 'risico' as const },
  { f: 'koffiedrinken', u: 'longkanker', c: 'roken', r: 'risico' as const },
  { f: 'alleen wonen', u: 'ziekenhuisopname', c: 'leeftijd en gezondheidstoestand', r: 'risico' as const },
  { f: 'meditatie', u: 'chronische pijn', c: 'leeftijd, opleiding en pijnduur', r: 'beschermend' as const },
  { f: 'weinig sociale steun', u: 'therapieontrouw', c: 'depressieve klachten en leeftijd', r: 'risico' as const },
  { f: 'een positieve levenshouding', u: 'vroegtijdig overlijden', c: 'inkomen, roken en bloeddruk', r: 'beschermend' as const },
  { f: 'ploegenarbeid', u: 'diabetes', c: 'gewicht, beweging en voeding', r: 'risico' as const },
]

function adjusted(rng: Rng): Opgave {
  const p = kies(rng, PAREN)
  const richting: 'risico' | 'beschermend' = p.r
  const blijft = rng() < 0.55
  const ruw = richting === 'risico' ? maakRij(rng, 'Ongecorrigeerd', 'risico') : maakRij(rng, 'Ongecorrigeerd', 'beschermend')
  const cor = maakRij(rng, 'Gecorrigeerd', blijft ? richting : richting === 'risico' ? 'ns-hoog' : 'ns-laag')
  const woord = richting === 'risico' ? 'hoger' : 'lager'
  const opties = {
    blijft: `Ook na correctie voor ${p.c} blijft er een significant ${woord} risico: het verband is minstens deels onafhankelijk van die factoren.`,
    weg: `Na correctie voor ${p.c} is het verband niet meer significant: die factoren kunnen het ruwe verband (deels) verklaren.`,
    bewijs: `Dit bewijst dat ${p.f} de oorzaak is van ${p.u}.`,
    confound: `Het resterende verband wordt volledig verklaard door ${p.c}.`,
    niets: `Corrigeren verandert nooit iets aan de interpretatie; alleen het ongecorrigeerde cijfer telt.`,
    om: `Na correctie is er een significant ${richting === 'risico' ? 'lager' : 'hoger'} risico.`,
  }
  const juist = blijft ? opties.blijft : opties.weg
  const fouten: [string, string][] = [
    [blijft ? opties.weg : opties.blijft, blijft ? '1 ligt niet in het gecorrigeerde interval.' : '1 ligt in het gecorrigeerde interval.'],
    [opties.bewijs, 'Een observationele studie met correctie bewijst geen causaliteit.'],
    kies(rng, [
      [opties.confound, 'Voor die factoren is net gecorrigeerd; ze kunnen het resterende cijfer niet verklaren.'],
      [opties.niets, 'Het gecorrigeerde cijfer filtert verstorende variabelen weg en is informatiever.'],
      [opties.om, 'De richting klopt niet met de cijfers.'],
    ] as [string, string][]),
  ]
  return opgave(
    'onderzoek',
    `Fictieve studie over ${p.f} en ${p.u}.\n\nWat mag je besluiten?`,
    juist,
    [
      `Gecorrigeerd: ${intervalTekst(cor)}. 1 ligt ${blijft ? 'niet' : 'wel'} in het interval.`,
      'Adjusted = statistisch gecorrigeerd voor de genoemde covariaten; die kunnen het gecorrigeerde cijfer dus niet meer verklaren.',
    ],
    fouten,
    { visual: { soort: 'tabel', rijen: [['Analyse', 'OR (95%-BI)'], ['Ongecorrigeerd', intervalTekst(ruw)], [`Gecorrigeerd voor ${p.c}`, intervalTekst(cor)]] } },
  )
}

// ---------- onafhankelijke en afhankelijke variabele ----------

const MANIPULATIES = [
  { a: 'acht weken lang mediteert', b: 'acht weken op een wachtlijst staat', ov: 'Wel of niet mediteren' },
  { a: 'aan zes ademhalingen per minuut ademt', b: 'in eigen tempo ademt', ov: 'Het opgelegde ademritme' },
  { a: 'een empathische proefleider krijgt', b: 'een neutrale proefleider krijgt', ov: 'De houding van de proefleider' },
  { a: 'vooraf een geruststellende uitleg krijgt', b: 'geen uitleg krijgt', ov: 'De uitleg vooraf' },
  { a: 'rustgevende muziek hoort', b: 'in stilte wacht', ov: 'Wel of geen muziek' },
  { a: 'een nacht niet slaapt', b: 'normaal doorslaapt', ov: 'De hoeveelheid slaap' },
  { a: 'dagelijks expressief schrijft', b: 'dagelijks zakelijke notities maakt', ov: 'De soort schrijfopdracht' },
  { a: 'te horen krijgt dat de pil zeer sterk is', b: 'te horen krijgt dat de pil zwak is', ov: 'De opgewekte verwachting' },
]
const METINGEN = ['de pijntolerantie in ijswater', 'de ervaren angst op een schaal van 0 tot 10', 'het aantal onthouden woorden', 'de hartritmevariabiliteit', 'de speekselcortisolspiegel', 'het aantal fouten in een aandachtstaak', 'de gerapporteerde ademnood', 'de tevredenheid na het consult']
const POPULATIES = ['studenten geneeskunde', 'patiënten voor een kleine ingreep', 'gezonde vrijwilligers', 'verpleegkundigen', 'recreatieve lopers', 'mensen met chronische rugpijn']

function variabelen(rng: Rng): Opgave {
  const m = kies(rng, MANIPULATIES)
  const [av, andereAv] = neem(rng, METINGEN, 2)
  const pop = kies(rng, POPULATIES)
  const constant = kies(rng, ['de kamertemperatuur', 'het tijdstip van de test', 'de duur van de sessie', 'de leeftijdscategorie'])
  const tekst = `Onderzoekers verdelen ${pop} door loting in twee groepen: een groep die ${m.a} en een groep die ${m.b}. Daarna meten ze ${av}. ${constant[0].toUpperCase()}${constant.slice(1)} is voor iedereen gelijk.`
  const hoofd = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`
  const gevraagd = rng() < 0.5
  const uitleg = [`Onafhankelijke variabele (gemanipuleerd): ${m.ov.toLowerCase()}. Afhankelijke variabele (gemeten): ${av}.`]
  return opgave(
    'onderzoek',
    `${tekst}\n\nWat is de ${gevraagd ? 'onafhankelijke' : 'afhankelijke'} variabele?`,
    gevraagd ? m.ov : hoofd(av),
    uitleg,
    [
      [gevraagd ? hoofd(av) : m.ov, gevraagd ? 'Dat is wat gemeten wordt (AV).' : 'Dat is wat gemanipuleerd wordt (OV).', 'methodiek:ov>av'],
      [hoofd(constant), 'Dit wordt constant gehouden en is geen van beide.'],
      [kies(rng, [`Het feit dat het om ${pop} gaat`, hoofd(andereAv)]), 'Dit wordt niet gemanipuleerd en niet als uitkomst gemeten.'],
    ],
  )
}

// ---------- correlatie ----------

/** [variabele x, variabele y, "hoe …" voor meer x, gevolg bij positief verband, gevolg bij negatief verband] */
const KOPPELS: [string, string, string, string, string][] = [
  ['het aantal uren slaap', 'de ervaren stress', 'meer uren men slaapt', 'meer stress men ervaart', 'minder stress men ervaart'],
  ['de sportfrequentie', 'sombere stemming', 'vaker men sport', 'somberder men is', 'minder somber men is'],
  ['schermtijd', 'slaapkwaliteit', 'meer schermtijd men heeft', 'beter men slaapt', 'slechter men slaapt'],
  ['negatieve affectiviteit', 'het aantal gerapporteerde klachten', 'hoger de negatieve affectiviteit', 'meer klachten men meldt', 'minder klachten men meldt'],
  ['het aantal sociale contacten', 'eenzaamheid', 'meer sociale contacten men heeft', 'eenzamer men is', 'minder eenzaam men is'],
  ['het aantal studie-uren', 'het examenresultaat', 'meer uren men studeert', 'hoger het examenresultaat', 'lager het examenresultaat'],
  ['huwelijkstevredenheid', 'het aantal kinderen', 'tevredener men is met het huwelijk', 'meer kinderen men heeft', 'minder kinderen men heeft'],
  ['koffieverbruik', 'angstklachten', 'meer koffie men drinkt', 'meer angst men meldt', 'minder angst men meldt'],
]

function correlatie(rng: Rng): Opgave {
  const [x, y, hoeX, hoger, lager] = kies(rng, KOPPELS)
  const positief = rng() < 0.5
  const r = r2(0.25 + rng() * 0.45) * (positief ? 1 : -1)
  const rt = `${r > 0 ? '+' : '−'}${nl(Math.abs(r), 2)}`
  if (rng() < 0.35) {
    const waarden = neem(rng, [0.05, 0.12, 0.2, 0.31, 0.38, 0.47, 0.55, 0.64, 0.72, 0.81], 4).map((v) => v * (rng() < 0.5 ? -1 : 1))
    const sterkst = [...waarden].sort((a, b) => Math.abs(b) - Math.abs(a))[0]
    const toon = (v: number) => `r = ${v > 0 ? '+' : '−'}${nl(Math.abs(v), 2)}`
    return opgave(
      'onderzoek',
      `Vier fictieve studies vinden een correlatie tussen ${x} en ${y}. Welke wijst op het sterkste lineaire verband?`,
      toon(sterkst),
      ['De sterkte volgt uit de absolute waarde; het teken geeft alleen de richting.'],
      waarden.filter((v) => v !== sterkst).map((v) => [toon(v), 'In absolute waarde kleiner.']),
    )
  }
  const zin = (p: boolean) => `Hoe ${hoeX}, hoe ${p ? hoger : lager}; over oorzaak en gevolg zegt dit niets.`
  return opgave(
    'onderzoek',
    `In een fictieve bevraging is de correlatie tussen ${x} en ${y} r = ${rt}.\n\nWelke conclusie is correct?`,
    zin(positief),
    ['Het teken geeft de richting; een correlatie laat geen causale conclusie toe (omgekeerde causaliteit of een derde variabele blijven mogelijk).'],
    [
      [zin(!positief), 'De richting klopt niet met het teken van r.'],
      [`Dit toont dat ${x} de oorzaak is van veranderingen in ${y}.`, 'Correlatie is geen causaliteit.', 'methodiek:correlatie>causaal'],
      [`${nl(Math.abs(r) * 100)}% van de deelnemers vertoont dit verband.`, 'Een correlatiecoëfficiënt is geen percentage mensen.'],
    ],
  )
}

// ---------- wat mag je besluiten uit dit design? ----------

const THEMAS = [
  { f: 'veel stress', u: 'een kleinere hippocampus' },
  { f: 'weinig beweging', u: 'depressieve klachten' },
  { f: 'slecht slapen', u: 'geheugenklachten' },
  { f: 'eenzaamheid', u: 'een hoge bloeddruk' },
  { f: 'piekeren', u: 'maagklachten' },
  { f: 'werkdruk', u: 'rugpijn' },
]
type Design = 'cross' | 'case' | 'pros' | 'rct'
const DESIGN: Record<Design, { opzet: (f: string, u: string) => string; besluit: string; naam: string }> = {
  cross: { naam: 'cross-sectioneel', opzet: (f, u) => `meten eenmalig bij 800 mensen zowel ${f} als ${u}`, besluit: 'Er is een samenhang, maar volgorde en oorzaak kunnen niet vastgesteld worden.' },
  case: { naam: 'case-control', opzet: (f, u) => `vergelijken mensen met ${u} met mensen zonder, en vragen achteraf naar ${f}`, besluit: 'Er is een samenhang; de terugblik kan vertekend zijn en causaliteit is niet bewezen.' },
  pros: { naam: 'prospectief', opzet: (f, u) => `meten ${f} bij mensen die nog geen ${u} hebben en volgen hen vijf jaar op`, besluit: 'De factor gaat in de tijd vooraf aan de uitkomst; sterker bewijs, maar storende variabelen blijven mogelijk.' },
  rct: { naam: 'gerandomiseerd experiment', opzet: (f, u) => `loten wie een programma tegen ${f} krijgt en wie niet, en meten daarna ${u}`, besluit: 'Een verschil tussen de groepen mag je causaal aan het programma toeschrijven.' },
}

function design(rng: Rng): Opgave {
  const t = kies(rng, THEMAS)
  const d = kies(rng, ['cross', 'case', 'pros', 'rct'] as Design[])
  const wie = kies(rng, ['Onderzoekers in Leuven', 'Nederlandse onderzoekers', 'Huisartsen uit een netwerk', 'Artsen van een ziekenhuis', 'Twee arbeidsartsen'])
  const andere = (Object.keys(DESIGN) as Design[]).filter((k) => k !== d)
  if (rng() < 0.4)
    return opgave(
      'onderzoek',
      `${wie} ${DESIGN[d].opzet(t.f, t.u)}.\n\nWelk onderzoeksdesign is dit?`,
      DESIGN[d].naam,
      [`${DESIGN[d].naam}: ${DESIGN[d].besluit}`],
      andere.map((k) => [DESIGN[k].naam, `Bij ${DESIGN[k].naam} zou men: ${DESIGN[k].opzet(t.f, t.u)}.`, `studiedesign:${d}>${k}`]),
    )
  return opgave(
    'onderzoek',
    `${wie} ${DESIGN[d].opzet(t.f, t.u)} en vinden een duidelijk verband.\n\nWat is de beste conclusie?`,
    DESIGN[d].besluit,
    [`Design: ${DESIGN[d].naam}.`, DESIGN[d].besluit],
    andere.map((k) => [DESIGN[k].besluit, `Die conclusie hoort bij een ander design: ${DESIGN[k].naam}.`]),
  )
}

export const ONDERZOEK: Generator[] = [
  { id: 'ps:gen:citabel', titel: 'Tabel met betrouwbaarheidsintervallen', hoofdstuk: 10, type: 'onderzoek', sectie: 'ps10-therapietrouw', klassieker: 'or', maak: tabel },
  { id: 'ps:gen:adjusted', titel: 'Gecorrigeerd of niet', hoofdstuk: 10, type: 'onderzoek', sectie: 'ps10-kracht-psyche-mind-body', klassieker: 'adjusted', maak: adjusted },
  { id: 'ps:gen:variabelen', titel: 'Onafhankelijk en afhankelijk', hoofdstuk: 1, type: 'onderzoek', sectie: 'ps1-onderzoeksmethoden-psychologie', klassieker: 'ovav', maak: variabelen },
  { id: 'ps:gen:correlatie', titel: 'Correlaties lezen', hoofdstuk: 1, type: 'onderzoek', sectie: 'ps1-onderzoeksmethoden-psychologie', maak: correlatie },
  { id: 'ps:gen:design', titel: 'Wat mag je besluiten?', hoofdstuk: 10, type: 'onderzoek', sectie: 'ps10-kracht-psyche-mind-body', klassieker: 'design', maak: design },
]
