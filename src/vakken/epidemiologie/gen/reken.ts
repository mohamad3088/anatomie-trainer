// Rekentrainer (H2, H5, H8): ronde getallen, geen rekenmachine. De waarheid komt uit de formules van de
// samenvatting (H2 › Relatief risico, Odds en odds ratio, Incidentie rate; H5 › Hoe herken je confounding in de cijfers?,
// Misclassificatie; H8 › Sensitiviteit, specificiteit en voorspellende waarden). Foute opties zijn benoemde rekenfouten.
// De getallen en de combinaties blootstelling/uitkomst zijn verzonnen (zo vermeld in de vraag).
import type { Rng } from '../../../lib/questions'
import type { Generator, Opgave, Optie, Tabel } from '../types'
import { eis, geheel, isGeheel, kies, metHerkansing, neem, nl, pct, schud, tabel2x2, tex, vier } from './basis'

/** Voorbeelden van blootstelling en uitkomst (alleen als decor; de getallen zijn verzonnen). */
const PAREN = [
  { bl: 'koffiedrinkers', nbl: 'niet-koffiedrinkers', blootstelling: 'veel koffie', uitkomst: 'een hartinfarct', ziek: 'Hartinfarct' },
  { bl: 'rokers', nbl: 'niet-rokers', blootstelling: 'roken', uitkomst: 'longkanker', ziek: 'Longkanker' },
  { bl: 'nachtwerkers', nbl: 'dagwerkers', blootstelling: 'nachtwerk', uitkomst: 'borstkanker', ziek: 'Borstkanker' },
  { bl: 'mensen met hypertensie', nbl: 'mensen zonder hypertensie', blootstelling: 'hypertensie', uitkomst: 'een beroerte', ziek: 'Beroerte' },
  { bl: 'zware drinkers', nbl: 'niet-drinkers', blootstelling: 'alcohol', uitkomst: 'mondkanker', ziek: 'Mondkanker' },
  { bl: 'mensen met veel schermtijd', nbl: 'mensen met weinig schermtijd', blootstelling: 'veel schermtijd', uitkomst: 'obesitas', ziek: 'Obesitas' },
  { bl: 'wie dicht bij een drukke weg woont', nbl: 'wie ver van een drukke weg woont', blootstelling: 'verkeerslawaai', uitkomst: 'hypertensie', ziek: 'Hypertensie' },
]

const H2 = (kop: string) => `H2 › ${kop}`
const verhouding = (x: number) => nl(x, 2)

// ---------------------------------------------------------------- RR in een cohort
function rrCohort(rng: Rng): Opgave {
  const p = kies(PAREN, rng)
  const n1 = kies([100, 200, 250, 400, 500, 1000], rng)
  const n0 = kies([100, 200, 400, 500, 1000, 2000], rng)
  const r0 = kies([0.02, 0.04, 0.05, 0.1, 0.2], rng)
  const RR = kies([1.5, 2, 2.5, 3, 4, 0.5], rng)
  const r1 = r0 * RR
  const a = r1 * n1
  const c = r0 * n0
  eis(r1 < 0.8 && isGeheel(a) && isGeheel(c) && a > 0 && c > 0)
  const b = n1 - a
  const d = n0 - c
  const OR = (a * d) / (b * c)
  const omgewisseld = rng() < 0.35
  const t: Tabel = omgewisseld
    ? { kop: ['', p.ziek, 'Geen ' + p.ziek.toLowerCase(), 'Totaal'], rijen: [['Niet blootgesteld (' + p.nbl + ')', nl(c), nl(d), nl(n0)], ['Blootgesteld (' + p.bl + ')', nl(a), nl(b), nl(n1)]] }
    : { kop: ['', p.ziek, 'Geen ' + p.ziek.toLowerCase(), 'Totaal'], rijen: [['Blootgesteld (' + p.bl + ')', nl(a), nl(b), nl(n1)], ['Niet blootgesteld (' + p.nbl + ')', nl(c), nl(d), nl(n0)]] }
  const opties = vier({ tekst: verhouding(RR), waarom: `Juist: (${nl(a)}/${nl(n1)}) / (${nl(c)}/${nl(n0)}) = ${pct(r1)} / ${pct(r0)} = ${verhouding(RR)}.` }, [
    { tekst: verhouding(OR), fout: 'or-ipv-rr', waarom: `Dat is de OR = ad/bc. In een cohort met totalen bereken je het RR.` },
    { tekst: verhouding(1 / RR), fout: 'omgekeerd', waarom: 'Dat is het omgekeerde: je deelde het risico van de niet-blootgestelden door dat van de blootgestelden.' },
    { tekst: verhouding(a / c), fout: 'aantallen-ipv-risicos', waarom: 'Je deelde de aantallen zieken zonder rekening te houden met de grootte van elke groep.' },
    { tekst: verhouding(b / n1 / (d / n0)), fout: 'verkeerde-kolom', waarom: 'Je nam de kolom "geen ziekte" in plaats van de zieken.' },
  ])
  return {
    vraag: `In een (verzonnen) cohortstudie volgt men ${p.bl} en ${p.nbl} en telt wie ${p.uitkomst} krijgt.${omgewisseld ? ' Let op de volgorde van de rijen.' : ''}\n\nWat is het relatief risico (RR) op ${p.uitkomst} bij blootstelling aan ${p.blootstelling}?`,
    opties,
    vast: false,
    visual: { tabellen: [t] },
    uitwerking: {
      tabellen: [tabel2x2(a, b, c, d, { letters: true, kol: [p.ziek, 'Geen ' + p.ziek.toLowerCase()] })],
      formule: `RR = \\frac{a/(a+b)}{c/(c+d)} = \\frac{${tex(a)}/${tex(n1)}}{${tex(c)}/${tex(n0)}} = \\frac{${tex(r1, 3)}}{${tex(r0, 3)}} = ${tex(RR)}`,
    },
    uitleg: `Zet de tabel eerst in standaardvorm (blootgesteld boven, ziek links). Het RR deelt het risico bij de blootgestelden door het risico bij de niet-blootgestelden. ${RR > 1 ? `RR = ${verhouding(RR)}: ${nl((RR - 1) * 100, 0)} % meer risico.` : `RR = ${verhouding(RR)}: een verlaagd risico (${nl((1 - RR) * 100, 0)} % minder).`}`,
    hoofdstuk: 2,
    kop: 'Relatief risico (RR)',
    bron: H2('Relatief risico (RR)'),
    tags: ['rr', '2x2-opbouw'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- OR in een case-controlestudie, soms met een andere tabelvorm
function orCaseControle(rng: Rng): Opgave {
  const p = kies(PAREN, rng)
  const OR = kies([2, 3, 4, 0.5, 1.5, 6], rng)
  const c = kies([20, 40, 50, 60, 80, 100, 150, 200], rng)
  const d = kies([100, 150, 200, 250, 300, 400], rng)
  const b = kies([20, 40, 50, 60, 100, 120, 150, 200], rng)
  const a = (OR * b * c) / d
  eis(isGeheel(a) && a >= 10 && a <= 600)
  const vorm = geheel(0, 3, rng) // 0 standaard, 1 kolommen omgewisseld, 2 rijen omgewisseld, 3 getransponeerd
  const cases = `Cases (${p.ziek.toLowerCase()})`
  const ctrl = 'Controles'
  const bl = `Blootgesteld (${p.blootstelling})`
  const nbl = 'Niet blootgesteld'
  let t: Tabel
  if (vorm === 0) t = { kop: ['', cases, ctrl], rijen: [[bl, nl(a), nl(b)], [nbl, nl(c), nl(d)]] }
  else if (vorm === 1) t = { kop: ['', ctrl, cases], rijen: [[bl, nl(b), nl(a)], [nbl, nl(d), nl(c)]] }
  else if (vorm === 2) t = { kop: ['', cases, ctrl], rijen: [[nbl, nl(c), nl(d)], [bl, nl(a), nl(b)]] }
  else t = { kop: ['', bl, nbl], rijen: [[cases, nl(a), nl(c)], [ctrl, nl(b), nl(d)]] }
  const rrFout = a / (a + b) / (c / (c + d))
  const opties = vier({ tekst: verhouding(OR), waarom: `Juist: OR = ad/bc = (${nl(a)} × ${nl(d)}) / (${nl(b)} × ${nl(c)}) = ${verhouding(OR)}.` }, [
    { tekst: verhouding(1 / OR), fout: 'omgekeerd', waarom: 'Dat is 1/OR: de tabel stond anders dan de standaardvorm en je las de cellen in de verkeerde volgorde.' },
    { tekst: verhouding(rrFout), fout: 'rr-in-case-controle', waarom: 'Dat is een "RR" met de rijtotalen. In een case-controlestudie kiest de onderzoeker zelf hoeveel cases en controles hij neemt: een RR is daar zinloos.' },
    { tekst: verhouding(a / (a + c) / (b / (b + d))), fout: 'kans-ipv-odds', waarom: 'Je deelde de proporties blootgestelden (a/(a+c) en b/(b+d)) in plaats van de odds (a/c en b/d).' },
    { tekst: verhouding((a * c) / (b * d)), fout: 'verkeerde-cellen', waarom: 'Je vermenigvuldigde de verkeerde cellen (ac/bd in plaats van ad/bc).' },
  ])
  return {
    vraag: `Een (verzonnen) case-controlestudie onderzoekt ${p.blootstelling} bij patiënten met ${p.uitkomst} en controles zonder ${p.uitkomst}.${vorm ? ' Kijk goed hoe de tabel opgebouwd is.' : ''}\n\nWat is de odds ratio?`,
    opties,
    visual: { tabellen: [t] },
    uitwerking: {
      tabellen: [tabel2x2(a, b, c, d, { letters: true, totalen: false, kol: ['Cases', 'Controles'] })],
      formule: `OR = \\frac{a/b}{c/d} = \\frac{a \\cdot d}{b \\cdot c} = \\frac{${tex(a)} \\cdot ${tex(d)}}{${tex(b)} \\cdot ${tex(c)}} = ${tex(OR)}`,
    },
    uitleg: `${vorm ? 'De tabel stond niet in de standaardvorm: zet eerst de blootstelling in de rijen (blootgesteld boven) en de cases links. ' : ''}In een case-controlestudie bereken je de OR, nooit een RR: de verhouding cases/controles heb je zelf gekozen. Exposure-OR = disease-OR = ad/bc.`,
    hoofdstuk: 2,
    kop: 'Odds en odds ratio (OR)',
    bron: `${H2('Odds en odds ratio (OR)')}; ${H2('Groepen vergelijken: de 2×2-tabel')}`,
    tags: ['or', '2x2-opbouw'],
    vaardigheid: 'rekenen',
    letop: vorm ? 'EP2-LO4' : undefined,
  }
}

// ---------------------------------------------------------------- welke maat mag?
const MATEN = {
  or: 'De odds ratio (OR)',
  rr: 'Het relatief risico (RR)',
  prev: 'De prevalentie',
  ci: 'De cumulatieve incidentie (risico over de periode)',
  ir: 'Een incidentie rate met persoonsjaren',
  inc: 'De incidentie bij blootgestelden en niet-blootgestelden',
} as const
type Maat = keyof typeof MATEN

function welkeMaat(rng: Rng): Opgave {
  const p = kies(PAREN, rng)
  const n = kies([400, 600, 800, 1000, 2000], rng)
  const geval = kies(['cc', 'cs', 'open', 'gesloten'] as const, rng)
  let tekst: string
  let juist: Maat
  let vraag: string
  let fout: Maat[]
  const reden: Partial<Record<Maat, string>> = {}
  if (geval === 'cc') {
    tekst = `Onderzoekers verzamelen ${n} patiënten met ${p.uitkomst} en ${2 * n} controles zonder ${p.uitkomst}, en vragen naar ${p.blootstelling} in het verleden.`
    vraag = 'Welke associatiemaat kunnen ze correct berekenen?'
    juist = 'or'
    fout = ['rr', 'inc', 'ci']
    reden.rr = 'Een RR vraagt incidenties en dus de totalen per blootstellingsgroep; in een case-controlestudie kies je zelf hoeveel cases en controles je neemt.'
    reden.inc = 'De incidentie is in een case-controlestudie niet te bepalen: de verhouding zieken/gezonden is door de onderzoeker gekozen.'
    reden.ci = 'Een risico over de periode is een incidentiemaat: niet te bepalen als je zelf cases en controles kiest.'
  } else if (geval === 'cs') {
    tekst = `Op één dag vullen ${n} volwassenen een vragenlijst in over ${p.blootstelling} en of ze op dat moment ${p.uitkomst} hebben.`
    vraag = 'Welke frequentiemaat beschrijft hier het best hoe vaak de uitkomst voorkomt?'
    juist = 'prev'
    fout = ['ci', 'ir', 'rr']
    reden.ci = 'Een cumulatieve incidentie telt nieuwe gevallen over een periode: met één meetmoment heb je geen nieuwe gevallen.'
    reden.ir = 'Een incidentie rate vraagt opvolging in de tijd (persoonsjaren): bij één meetmoment is er geen opvolging.'
    reden.rr = 'Een RR is een verhouding van incidenties; een momentopname geeft alleen prevalenties.'
  } else if (geval === 'open') {
    tekst = `Een register volgt van 2010 tot 2020 alle inwoners van een stad; mensen verhuizen naar de stad of vertrekken, en men noteert wie ${p.uitkomst} krijgt.`
    vraag = 'Welke maat is het meest geschikt om het optreden van nieuwe gevallen te beschrijven?'
    juist = 'ir'
    fout = ['ci', 'prev', 'or']
    reden.ci = 'Een cumulatieve incidentie veronderstelt een vaste groep die je de hele periode volgt; hier stappen mensen in en uit.'
    reden.prev = 'De prevalentie telt alle zieken op één moment, niet het optreden van nieuwe gevallen.'
    reden.or = 'Een OR is een associatiemaat, geen maat voor het optreden van nieuwe gevallen in de tijd.'
  } else {
    tekst = `${nl(n)} ${p.bl} en ${nl(n)} ${p.nbl} worden bij de start gekozen en allemaal precies 5 jaar gevolgd; niemand haakt af. Men telt wie ${p.uitkomst} krijgt.`
    vraag = 'Hoe druk je het best uit hoeveel risico elke groep liep, en hoe vergelijk je beide groepen?'
    juist = 'rr'
    fout = ['prev', 'or', 'ir']
    reden.prev = 'De prevalentie telt alle zieken op één moment: dat is geen risico over een periode.'
    reden.or = 'Gevraagd is het risico van elke groep: een OR alleen geeft dat niet. Met een vaste groep die volledig gevolgd wordt, bereken je de cumulatieve incidentie per groep en hun verhouding, het RR.'
    reden.ir = 'Persoonsjaren heb je vooral nodig in een open (dynamische) populatie; hier wordt iedereen even lang gevolgd.'
  }
  const label = (m: Maat) => (geval === 'gesloten' && m === 'rr' ? 'De cumulatieve incidentie per groep en het RR' : geval === 'gesloten' && m === 'or' ? 'Alleen de OR (ad/bc)' : MATEN[m])
  const opties = vier({ tekst: label(juist), waarom: 'Juist.' }, fout.map((m) => ({ tekst: label(m), fout: 'verkeerde-maat' as const, waarom: reden[m] })))
  return {
    vraag: `${tekst}\n\n${vraag}`,
    opties,
    uitleg:
      geval === 'cc'
        ? 'Case-controle: je vertrekt van zieken en gezonden die je zelf kiest. Alleen de OR (ad/bc, geen totalen nodig) is zinvol.'
        : geval === 'cs'
          ? 'Cross-sectioneel = momentopname: je meet de prevalentie (de burden), geen incidentie.'
          : geval === 'open'
            ? 'Open (dynamisch) cohort: niet iedereen wordt even lang gevolgd. Tel per persoon de jaren dat hij at risk was: incidentie rate met persoonsjaren.'
            : 'Vaste groep die volledig gevolgd wordt: cumulatieve incidentie (risico) per groep, en hun verhouding is het RR.',
    hoofdstuk: 2,
    kop: 'Samenvattend overzicht',
    bron: `${H2('Samenvattend overzicht')}; H4 › Overzichtstabel van de designs`,
    tags: geval === 'cc' ? ['or', 'case-controle'] : geval === 'cs' ? ['prevalentie', 'cross-sectioneel'] : geval === 'open' ? ['incidentierate-persoonsjaren', 'open-gesloten-cohort'] : ['cumulatieve-incidentie', 'rr'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- prevalentie en cumulatieve incidentie (zoals de schooloefening)
function prevalentieIncidentie(rng: Rng): Opgave {
  const N = kies([100, 200, 400, 500, 1000], rng)
  const k = geheel(2, Math.max(3, N / 20), rng)
  const m = geheel(2, Math.max(3, N / 25), rng)
  const vraagPrev = rng() < 0.4
  const breuk = (t: number, n: number) => `${nl(t)}/${nl(n)} = ${pct(t / n)}`
  const plaats = kies(['een school met', 'een kazerne met', 'een rusthuis met', 'een bedrijf met'], rng)
  const tekst = `In ${plaats} ${nl(N)} mensen worden op 30 september ${k} mensen ziek (maag-darminfectie). Op 1 oktober zijn ze nog ziek; een week later zijn ze genezen. Op 14 oktober worden nog ${m} anderen ziek. Iedereen kan maar één keer ziek worden.`
  let opties: Optie[]
  let uitleg: string
  let formule: string
  if (vraagPrev) {
    opties = vier({ tekst: breuk(k, N), waarom: `Juist: op 1 oktober zijn er ${k} zieken op ${nl(N)} mensen.` }, [
      { tekst: breuk(k + m, N), fout: 'latere-gevallen-meegeteld', waarom: 'De gevallen van 14 oktober bestaan op 1 oktober nog niet.' },
      { tekst: breuk(k, N - k), fout: 'ratio-ipv-proportie', waarom: 'Dat is een ratio (zieken/niet-zieken); de prevalentie is een proportie (zieken/allen).' },
      { tekst: breuk(m, N), fout: 'incidentie-ipv-prevalentie', waarom: 'Dat zijn de nieuwe gevallen van later in oktober: geen prevalentie op 1 oktober.' },
    ])
    uitleg = 'De prevalentie is een momentopname: alle zieken op dat tijdstip gedeeld door de hele populatie.'
    formule = `\\text{prevalentie} = \\frac{${k}}{${tex(N)}}`
  } else {
    opties = vier({ tekst: breuk(m, N - k), waarom: `Juist: ${m} nieuwe gevallen op een risicopopulatie van ${nl(N)} − ${k} = ${nl(N - k)}.` }, [
      { tekst: breuk(m, N), fout: 'noemer-niet-at-risk', waarom: `Wie eind september ziek was, kan niet opnieuw ziek worden en hoort niet meer bij de risicopopulatie.` },
      { tekst: breuk(k + m, N), fout: 'oude-gevallen-meegeteld', waarom: 'De gevallen van 30 september zijn geen nieuwe gevallen in oktober.' },
      { tekst: breuk(k, N), fout: 'prevalentie-ipv-incidentie', waarom: 'Dat is de prevalentie op 1 oktober, geen incidentie.' },
    ])
    uitleg = 'Cumulatieve incidentie = nieuwe gevallen in de periode / risicopopulatie bij de start. Wie al ziek was (en niet opnieuw ziek kan worden) hoort niet in de noemer.'
    formule = `CI_{\\text{oktober}} = \\frac{${m}}{${tex(N)} - ${k}} = \\frac{${m}}{${tex(N - k)}}`
  }
  return {
    vraag: `${tekst}\n\n${vraagPrev ? 'Wat is de prevalentie op 1 oktober?' : 'Wat is de cumulatieve incidentie in oktober?'}`,
    opties,
    uitwerking: { formule },
    uitleg,
    hoofdstuk: 2,
    kop: 'Cumulatieve incidentie: een risico',
    bron: `${H2('Cumulatieve incidentie: een risico')} (werkzitting); ${H2('Prevalentie: hoeveel zieken zijn er nu?')}`,
    tags: vraagPrev ? ['prevalentie'] : ['cumulatieve-incidentie'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- incidentie rate uit een tijdlijn van 5–8 personen
const NAMEN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
export function maakTijdlijn(rng: Rng) {
  const van = kies([2000, 2005, 2010], rng)
  const tot = van + 10
  const n = geheel(5, 8, rng)
  const personen = NAMEN.slice(0, n).map((naam) => {
    const inn = rng() < 0.55 ? van : van + geheel(1, 5, rng)
    const r = rng()
    if (r < 0.3) {
      const ziek = geheel(inn + 1, tot - 1, rng)
      return { naam, in: inn, uit: ziek, ziek, reden: `diagnose in ${ziek}` }
    }
    if (r < 0.5) {
      const uit = geheel(inn + 1, tot - 1, rng)
      return { naam, in: inn, uit, reden: `verhuist in ${uit}` }
    }
    if (r < 0.65) {
      const uit = geheel(inn + 1, tot - 1, rng)
      return { naam, in: inn, uit, reden: `sterft in ${uit} aan iets anders` }
    }
    return { naam, in: inn, uit: tot, reden: inn === van ? 'hele studie gevolgd' : `komt in ${inn} in de stad wonen` }
  })
  return { van, tot, personen }
}
export const persoonsjaren = (t: ReturnType<typeof maakTijdlijn>) => t.personen.reduce((s, p) => s + (p.uit - p.in), 0)

function irTijdlijn(rng: Rng): Opgave {
  const t = maakTijdlijn(rng)
  const gevallen = t.personen.filter((p) => p.ziek).length
  eis(gevallen >= 1 && gevallen <= 3)
  const py = persoonsjaren(t)
  const vol = t.personen.length * (t.tot - t.van)
  // wie ziek werd, tot het einde laten meetellen
  const naDiagnose = py + t.personen.filter((p) => p.ziek).reduce((s, p) => s + (t.tot - p.uit), 0)
  eis(naDiagnose !== py && vol !== py && vol !== naDiagnose)
  const zin = (x: number, eenheid: string) => `${gevallen} per ${nl(x)} ${eenheid}`
  const opties = vier({ tekst: zin(py, 'persoonsjaren'), waarom: `Juist: samen ${py} persoonsjaren at risk, ${gevallen} nieuwe ${gevallen === 1 ? 'geval' : 'gevallen'}.` }, [
    { tekst: zin(vol, 'persoonsjaren'), fout: 'volle-periode-geteld', waarom: `Je gaf iedereen ${t.tot - t.van} jaar, ook wie later instapte, verhuisde, stierf of ziek werd.` },
    { tekst: zin(naDiagnose, 'persoonsjaren'), fout: 'na-diagnose-geteld', waarom: 'Na de diagnose is iemand niet meer at risk: die jaren tellen niet mee.' },
    { tekst: zin(t.personen.length, 'personen'), fout: 'personen-ipv-persoonsjaren', waarom: 'Een incidentie rate deelt door persoonstijd, niet door het aantal personen.' },
  ])
  return {
    vraag: `Een studie volgt een dynamische populatie van ${t.van} tot ${t.tot}. De tijdlijn toont wanneer elke persoon in de studie komt en waarom hij eruit gaat.\n\nWat is de incidentie rate?`,
    opties,
    visual: { tijdlijn: t },
    uitwerking: {
      tabellen: [{ kop: ['Persoon', 'Van', 'Tot', 'Jaren at risk', 'Waarom'], rijen: [...t.personen.map((p) => [p.naam, String(p.in), String(p.uit), String(p.uit - p.in), p.reden]), ['Totaal', '', '', String(py), `${gevallen} nieuwe ${gevallen === 1 ? 'geval' : 'gevallen'}`]] }],
      formule: `IR = \\frac{\\text{nieuwe gevallen}}{\\text{persoonsjaren}} = \\frac{${gevallen}}{${py}} \\approx ${tex((100 * gevallen) / py, 1)} \\text{ per 100 persoonsjaren}`,
    },
    uitleg: 'Tel per persoon de jaren dat je hem effectief kon volgen én dat hij at risk was: tot de diagnose, de verhuis, het overlijden of het einde van de studie. Daarom heb je in een dynamische populatie persoonsjaren nodig.',
    hoofdstuk: 2,
    kop: 'Incidentie rate: met persoonsjaren in de noemer',
    bron: H2('Incidentie rate: met persoonsjaren in de noemer'),
    tags: ['incidentierate-persoonsjaren', 'populaties-vast-dynamisch'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- P ≈ I × D
function pid(rng: Rng): Opgave {
  const I = kies([20, 40, 50, 100, 200, 500], rng)
  const D = kies([0.5, 2, 4, 5, 10], rng)
  const P = I * D
  const vraagD = rng() < 0.6
  const jr = (x: number) => `${nl(x, 2)} jaar`
  const per = (x: number) => `${nl(x, 1)} per 100.000`
  let opties: Optie[]
  let vraag: string
  let formule: string
  if (vraagD) {
    vraag = `Een ziekte heeft in een stabiele populatie een incidentie rate van ${I} per 100.000 persoonsjaren en een prevalentie van ${nl(P)} per 100.000.\n\nHoe lang duurt de ziekte gemiddeld?`
    opties = vier({ tekst: jr(D), waarom: `Juist: D ≈ P / I = ${nl(P)} / ${I} = ${nl(D)} jaar.` }, [
      { tekst: jr(I / P), fout: 'pid-omgekeerd', waarom: 'Je deelde I door P; de duur is P gedeeld door I.' },
      { tekst: jr(D * 12), fout: 'pid-eenheid', waarom: `Dat is het aantal maanden (${nl(D)} × 12), niet het aantal jaren.` },
      { tekst: jr(D / 10), fout: 'pid-eenheid', waarom: 'Je verschoof een nul: beide maten staan al per 100.000.' },
    ])
    formule = `D \\approx \\frac{P}{I} = \\frac{${tex(P)}/100{.}000}{${I}/100{.}000 \\text{ py}} = ${tex(D)} \\text{ jaar}`
  } else {
    vraag = `Een ziekte heeft een incidentie rate van ${I} per 100.000 persoonsjaren en duurt gemiddeld ${nl(D)} jaar. De situatie is stabiel.\n\nWat is ongeveer de prevalentie?`
    opties = vier({ tekst: per(P), waarom: `Juist: P ≈ I × D = ${I} × ${nl(D)} = ${nl(P)} per 100.000.` }, [
      { tekst: per(I / D), fout: 'pid-omgekeerd', waarom: 'Je deelde I door D; de prevalentie is I maal D.' },
      { tekst: per(I), fout: 'incidentie-ipv-prevalentie', waarom: 'Dat is de incidentie: de duur vult het bad bovenop de instroom.' },
      { tekst: per(P * 12), fout: 'pid-eenheid', waarom: 'Je rekende de duur in maanden terwijl de rate per persoonsjaar staat.' },
    ])
    formule = `P \\approx I \\times D = ${I} \\times ${tex(D)} = ${tex(P)} \\text{ per 100.000}`
  }
  return {
    vraag,
    opties,
    vast: false,
    uitwerking: { formule },
    uitleg: 'De kraan en het bad: de incidentie is de instroom, de prevalentie de inhoud van het bad. In een stabiele situatie geldt prevalentie ≈ incidentie × gemiddelde ziekteduur.',
    hoofdstuk: 2,
    kop: 'De kraan en het bad',
    bron: H2('De kraan en het bad'),
    tags: ['prevalentie-incidentie-duur'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- stratificatie: confounding of effectmodificatie
const DERDEN = [
  { z: 'leeftijd', s: ['jonger dan 50', '50 of ouder'] },
  { z: 'geslacht', s: ['mannen', 'vrouwen'] },
  { z: 'roken', s: ['rokers', 'niet-rokers'] },
  { z: 'opleiding', s: ['laag opgeleid', 'hoog opgeleid'] },
]
type Cellen = [number, number, number, number]
const orVan = ([a, b, c, d]: Cellen) => (a * d) / (b * c)
function stratum(OR: number, rng: Rng): Cellen {
  const b = kies([50, 100, 150, 200, 300, 400], rng)
  const c = kies([50, 100, 150, 200, 300, 450], rng)
  const d = kies([100, 200, 300, 400, 600, 700, 800], rng)
  const a = (OR * b * c) / d
  eis(isGeheel(a) && a >= 10)
  return [a, b, c, d]
}
export type StratModus = 'confounding' | 'effectmodificatie' | 'geen'
export function maakStrata(modus: StratModus, rng: Rng) {
  let s1: Cellen
  let s2: Cellen
  if (modus === 'effectmodificatie') {
    const [o1, o2] = kies([[1, 3], [1, 4], [0.5, 2], [1, 2.5], [2, 6]] as [number, number][], rng)
    s1 = stratum(o1, rng)
    s2 = stratum(o2, rng)
  } else if (modus === 'geen') {
    const o = kies([1.5, 2, 3], rng)
    s1 = stratum(o, rng)
    const k = kies([2, 3], rng)
    s2 = s1.map((x) => x * k) as Cellen
  } else {
    const o = kies([1, 2, 3, 0.5], rng)
    s1 = stratum(o, rng)
    s2 = stratum(o, rng)
  }
  const ruw = s1.map((x, i) => x + s2[i]) as Cellen
  const [o1, o2, or] = [orVan(s1), orVan(s2), orVan(ruw)]
  if (modus === 'confounding') eis(Math.abs(Math.log(or / o1)) > Math.log(1.3))
  if (modus === 'effectmodificatie') eis(Math.abs(Math.log(o2 / o1)) > Math.log(1.8))
  return { s1, s2, ruw, o1, o2, or }
}
const stratTabel = (t: Cellen, titel: string): Tabel => ({ titel, kop: ['', 'Cases', 'Controles'], rijen: [['Blootgesteld', nl(t[0]), nl(t[1])], ['Niet blootgesteld', nl(t[2]), nl(t[3])]] })
const orTex = (t: Cellen, naam: string) => `OR_{\\text{${naam}}} = \\frac{${tex(t[0])} \\cdot ${tex(t[3])}}{${tex(t[1])} \\cdot ${tex(t[2])}} = ${tex(orVan(t))}`

function stratificatieOordeel(rng: Rng): Opgave {
  const p = kies(PAREN, rng)
  const z = kies(DERDEN, rng)
  const modus = kies(['confounding', 'confounding', 'effectmodificatie', 'effectmodificatie', 'geen'] as StratModus[], rng)
  const s = maakStrata(modus, rng)
  const Z = z.z[0].toUpperCase() + z.z.slice(1)
  const labels: Record<StratModus, string> = {
    confounding: `${Z} is een confounder`,
    effectmodificatie: `${Z} is een effectmodifier`,
    geen: `${Z} is geen confounder en geen effectmodifier`,
  }
  const waarom: Record<StratModus, string> = {
    confounding: 'Confounding: de OR\'s per stratum zijn gelijk aan elkaar maar verschillen van de ruwe OR.',
    effectmodificatie: 'Effectmodificatie: de OR\'s per stratum verschillen van elkaar.',
    geen: 'Geen van beide: de stratum-OR\'s zijn gelijk aan elkaar én aan de ruwe OR.',
  }
  const extra = kies(
    [
      { tekst: `${Z} is een intermediaire factor op de causale weg`, fout: 'niet-uit-stratificatie' as const, waarom: 'Of een factor op de causale weg ligt, volgt uit de biologie, niet uit deze tabellen.' },
      { tekst: `De tabellen tonen selectiebias door ${z.z}`, fout: 'niet-uit-stratificatie' as const, waarom: 'Stratificatie toont confounding of effectmodificatie; selectiebias zit in de manier waarop de deelnemers gekozen werden.' },
    ],
    rng,
  )
  const opties = vier({ tekst: labels[modus], waarom: `Juist. ${waarom[modus]}` }, [
    ...(['confounding', 'effectmodificatie', 'geen'] as StratModus[]).filter((m) => m !== modus).map((m) => ({ tekst: labels[m], fout: 'strata-verkeerd-gelezen' as const, waarom: `Fout. ${waarom[m]} Hier: ruw ${nl(s.or)}, strata ${nl(s.o1)} en ${nl(s.o2)}.` })),
    extra,
  ])
  return {
    vraag: `Een (verzonnen) case-controlestudie onderzoekt ${p.blootstelling} en ${p.uitkomst}. Men stratificeert volgens ${z.z}.\n\nWat besluit je uit de tabellen?`,
    opties,
    visual: { tabellen: [stratTabel(s.ruw, 'Alle deelnemers (ruw)'), stratTabel(s.s1, z.s[0]), stratTabel(s.s2, z.s[1])] },
    uitwerking: { formule: `${orTex(s.ruw, 'ruw')} \\qquad ${orTex(s.s1, '1')} \\qquad ${orTex(s.s2, '2')}` },
    uitleg: `Vergelijk eerst de stratum-OR's met elkaar, dan met de ruwe OR. Stratum-OR's gelijk maar ≠ ruw → confounding (corrigeren). Stratum-OR's verschillend → effectmodificatie (apart rapporteren per stratum). Hier: ruw ${nl(s.or)}, ${z.s[0]} ${nl(s.o1)}, ${z.s[1]} ${nl(s.o2)}.`,
    hoofdstuk: 5,
    kop: 'Hoe herken je confounding in de cijfers?',
    bron: 'H5 › Hoe herken je confounding in de cijfers?; H5 › Effectmodificatie',
    tags: modus === 'effectmodificatie' ? ['effectmodificatie', 'confounding'] : ['confounding', 'effectmodificatie'],
    vaardigheid: 'bias',
  }
}

function stratificatieOr(rng: Rng): Opgave {
  const p = kies(PAREN, rng)
  const z = kies(DERDEN, rng)
  const s = maakStrata('confounding', rng)
  const S = s.o1
  const opties = vier({ tekst: verhouding(S), waarom: 'Juist: binnen elk stratum is de OR dezelfde; dat is het effect zonder de vermenging door de confounder.' }, [
    { tekst: verhouding(s.or), fout: 'ruwe-or', waarom: 'Dat is de ruwe OR, nog vermengd met het effect van de confounder.' },
    { tekst: verhouding((s.or + S) / 2), fout: 'stratum-gemiddeld', waarom: 'Ruwe en gestratificeerde OR middelen heeft geen betekenis.' },
    { tekst: verhouding(1 / S), fout: 'omgekeerd', waarom: 'Dat is het omgekeerde van de stratum-OR (ad/bc omgedraaid).' },
    { tekst: verhouding(1 / s.or), fout: 'omgekeerd', waarom: 'Dat is het omgekeerde van de ruwe OR.' },
  ])
  return {
    vraag: `Een (verzonnen) case-controlestudie naar ${p.blootstelling} en ${p.uitkomst} stratificeert volgens ${z.z}.\n\nWat is de odds ratio van ${p.blootstelling}, gecorrigeerd voor ${z.z}?`,
    opties,
    visual: { tabellen: [stratTabel(s.ruw, 'Alle deelnemers (ruw)'), stratTabel(s.s1, z.s[0]), stratTabel(s.s2, z.s[1])] },
    uitwerking: { formule: `${orTex(s.ruw, 'ruw')} \\qquad ${orTex(s.s1, '1')} \\qquad ${orTex(s.s2, '2')}` },
    uitleg: `De stratum-OR's zijn gelijk (${nl(s.o1)} en ${nl(s.o2)}) maar verschillen van de ruwe OR (${nl(s.or)}): ${z.z} is een confounder. Het echte effect is de OR binnen de strata, zoals bij alcohol en mondkanker (ruw 2,8, per geslacht 2,0).`,
    hoofdstuk: 5,
    kop: 'Hoe herken je confounding in de cijfers?',
    bron: 'H5 › Hoe herken je confounding in de cijfers? (werkzitting)',
    tags: ['confounding', 'controle-confounding'],
    vaardigheid: 'bias',
  }
}

// ---------------------------------------------------------------- non-differentiële misclassificatie van de blootstelling
export function misclassificeer([a, b, c, d]: Cellen, f: number): Cellen {
  return [a * (1 - f), b * (1 - f), c + a * f, d + b * f]
}
function misclassificatie(rng: Rng): Opgave {
  const p = kies(PAREN, rng)
  const OR = kies([2, 3, 4, 6], rng)
  const f = kies([0.2, 0.25, 0.5], rng)
  const b = kies([100, 200, 400], rng)
  const c = kies([100, 200, 300, 400], rng)
  const d = kies([200, 400, 600, 800], rng)
  const a = (OR * b * c) / d
  eis(isGeheel(a) && isGeheel(a * f) && isGeheel(b * f))
  const obs = misclassificeer([a, b, c, d], f)
  const OBS = orVan(obs)
  eis(Math.abs(OBS - OR) > 0.2)
  const opties = vier({ tekst: verhouding(OBS), waarom: `Juist: met de verkeerd geklasseerde tabel is OR = ${verhouding(OBS)}, dichter bij 1 dan de echte ${verhouding(OR)}.` }, [
    { tekst: verhouding(OR), fout: 'ware-waarde', waarom: 'Dat is de echte OR. Door de misclassificatie meten de onderzoekers iets anders.' },
    { tekst: verhouding((OR * OR) / OBS), fout: 'verkeerde-richting', waarom: 'Non-differentiële misclassificatie verschuift de OR naar 1 toe, niet weg van 1.' },
    { tekst: verhouding(1 / OBS), fout: 'omgekeerd', waarom: 'Dat is het omgekeerde (1/OR).' },
  ])
  return {
    vraag: `De echte (verzonnen) tabel van een case-controlestudie naar ${p.blootstelling} en ${p.uitkomst} staat hieronder. De vragenlijst klasseert ${nl(f * 100)} % van de werkelijk blootgestelden als niet-blootgesteld, **bij cases en controles evenveel**.\n\nWelke OR meten de onderzoekers?`,
    opties,
    visual: { tabellen: [stratTabel([a, b, c, d], 'Echte blootstelling')] },
    uitwerking: {
      tabellen: [stratTabel(obs, 'Wat de onderzoekers meten')],
      formule: `OR_{\\text{echt}} = ${tex(OR)} \\qquad OR_{\\text{gemeten}} = \\frac{${tex(obs[0])} \\cdot ${tex(obs[3])}}{${tex(obs[1])} \\cdot ${tex(obs[2])}} = ${tex(OBS)}`,
    },
    uitleg: `De fout gebeurt bij cases en controles even vaak: non-differentiële misclassificatie. De groepen lijken meer op elkaar en de associatie verschuift naar de nulwaarde (1). Per groep verhuist ${nl(f * 100)} % van de blootgestelden naar "niet blootgesteld".`,
    hoofdstuk: 5,
    kop: 'Misclassificatie',
    bron: 'H5 › Misclassificatie',
    tags: ['misclassificatie-nondiff'],
    vaardigheid: 'bias',
  }
}

// ---------------------------------------------------------------- screening: Se, Sp, PPV, NPV
type Maatnaam = 'Se' | 'Sp' | 'PPV' | 'NPV'
export function screeningTabel(N: number, P: number, Se: number, Sp: number) {
  const ziek = Math.round(N * P)
  const gezond = N - ziek
  const TP = Math.round(Se * ziek)
  const FN = ziek - TP
  const TN = Math.round(Sp * gezond)
  const FP = gezond - TN
  return { ziek, gezond, TP, FN, TN, FP }
}
function screening(rng: Rng): Opgave {
  const N = kies([1000, 10000], rng)
  const P = kies([0.01, 0.02, 0.05, 0.1, 0.2, 0.5], rng)
  const Se = kies([0.8, 0.9, 0.95], rng)
  const Sp = kies([0.9, 0.95, 0.98, 0.99], rng)
  const t = screeningTabel(N, P, Se, Sp)
  eis(isGeheel(N * P) && isGeheel(Se * t.ziek) && isGeheel(Sp * t.gezond) && t.FP > 0 && t.FN > 0)
  const waarden: Record<Maatnaam, [number, number]> = { Se: [t.TP, t.TP + t.FN], Sp: [t.TN, t.TN + t.FP], PPV: [t.TP, t.TP + t.FP], NPV: [t.TN, t.TN + t.FN] }
  const tekstVan = ([x, n]: [number, number]) => `${nl(x)}/${nl(n)} ≈ ${pct(x / n)}`
  const gevraagd = kies(['Se', 'Sp', 'PPV', 'NPV', 'PPV'] as Maatnaam[], rng)
  const naam: Record<Maatnaam, string> = { Se: 'de sensitiviteit', Sp: 'de specificiteit', PPV: 'de positief voorspellende waarde (PPV)', NPV: 'de negatief voorspellende waarde (NPV)' }
  const metTabel = gevraagd !== 'PPV' || rng() < 0.5
  const fouten: Record<Maatnaam, { m: Maatnaam; fout: Optie['fout'] }[]> = {
    Se: [{ m: 'PPV', fout: 'rij-ipv-kolom' }, { m: 'Sp', fout: 'se-sp-verwisseld' }, { m: 'NPV', fout: 'rij-ipv-kolom' }],
    Sp: [{ m: 'NPV', fout: 'rij-ipv-kolom' }, { m: 'Se', fout: 'se-sp-verwisseld' }, { m: 'PPV', fout: 'rij-ipv-kolom' }],
    PPV: [{ m: 'Se', fout: 'kolom-ipv-rij' }, { m: 'NPV', fout: 'ppv-npv-verwisseld' }, { m: 'Sp', fout: 'kolom-ipv-rij' }],
    NPV: [{ m: 'Sp', fout: 'kolom-ipv-rij' }, { m: 'PPV', fout: 'ppv-npv-verwisseld' }, { m: 'Se', fout: 'kolom-ipv-rij' }],
  }
  const opties = vier({ tekst: tekstVan(waarden[gevraagd]), waarom: 'Juist.' }, [
    ...fouten[gevraagd].map(({ m, fout }) => ({ tekst: tekstVan(waarden[m]), fout, waarom: `Dat is ${naam[m]}.` })),
    { tekst: tekstVan([t.ziek, N]), fout: 'prevalentie-ipv-testmaat' as const, waarom: 'Dat is de prevalentie.' },
  ])
  const tabel: Tabel = {
    kop: ['Test', 'Ziek', 'Niet ziek', 'Totaal'],
    rijen: [
      ['Positief', nl(t.TP), nl(t.FP), nl(t.TP + t.FP)],
      ['Negatief', nl(t.FN), nl(t.TN), nl(t.FN + t.TN)],
      ['Totaal', nl(t.ziek), nl(t.gezond), nl(N)],
    ],
  }
  const formules: Record<Maatnaam, string> = {
    Se: `Se = \\frac{TP}{TP+FN} = \\frac{${tex(t.TP)}}{${tex(t.ziek)}}`,
    Sp: `Sp = \\frac{TN}{TN+FP} = \\frac{${tex(t.TN)}}{${tex(t.gezond)}}`,
    PPV: `PPV = \\frac{TP}{TP+FP} = \\frac{${tex(t.TP)}}{${tex(t.TP + t.FP)}}`,
    NPV: `NPV = \\frac{TN}{TN+FN} = \\frac{${tex(t.TN)}}{${tex(t.TN + t.FN)}}`,
  }
  return {
    vraag: metTabel
      ? `Een screeningstest wordt bij ${nl(N)} mensen uitgevoerd; daarna krijgt iedereen de diagnostische test.\n\nWat is ${naam[gevraagd]}?`
      : `Een screeningstest heeft een sensitiviteit van ${pct(Se, 0)} en een specificiteit van ${pct(Sp, 0)}. Je test ${nl(N)} mensen uit een populatie met een prevalentie van ${pct(P, 0)}.\n\nWat is de positief voorspellende waarde? (Vul zelf de 2×2-tabel in.)`,
    opties,
    visual: metTabel ? { tabellen: [tabel] } : undefined,
    uitwerking: { tabellen: metTabel ? undefined : [tabel], formule: formules[gevraagd] },
    uitleg: 'Se en Sp lees je verticaal (vertrek van de ziekte), PPV en NPV horizontaal (vertrek van het testresultaat). De PPV hangt af van de prevalentie: hoe zeldzamer de ziekte, hoe meer positieve tests vals-positief zijn.',
    hoofdstuk: 8,
    kop: 'Sensitiviteit, specificiteit en voorspellende waarden',
    bron: 'H8 › Sensitiviteit, specificiteit en voorspellende waarden; H8 › De impact van de prevalentie',
    tags: gevraagd === 'PPV' || gevraagd === 'NPV' ? ['ppv-npv-prevalentie', 'se-sp'] : ['se-sp'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- odds
function odds(rng: Rng): Opgave {
  const p = kies(PAREN, rng)
  const a = kies([20, 40, 50, 100, 150], rng)
  const b = kies([200, 400, 500, 1000], rng)
  const c = kies([10, 20, 30, 50, 100], rng)
  const d = kies([400, 500, 800, 1000, 2000], rng)
  const blootgesteld = rng() < 0.5
  const [x, y, ox, oy] = blootgesteld ? [a, b, c, d] : [c, d, a, b]
  const dec = (v: number) => nl(v, 3)
  const opties = vier({ tekst: dec(x / y), waarom: `Juist: odds = zieken / niet-zieken = ${nl(x)}/${nl(y)}.` }, [
    { tekst: dec(x / (x + y)), fout: 'kans-ipv-odds', waarom: 'Dat is de kans (zieken/allen), niet de odds (zieken/niet-zieken).' },
    { tekst: dec(y / x), fout: 'omgekeerd', waarom: 'Je deelde de niet-zieken door de zieken.' },
    { tekst: dec(ox / oy), fout: 'andere-groep', waarom: 'Dat zijn de odds van de andere groep.' },
  ])
  return {
    vraag: `Een (verzonnen) cohortstudie naar ${p.blootstelling} en ${p.uitkomst}.\n\nWat zijn de odds op ${p.uitkomst} bij de ${blootgesteld ? 'blootgestelden' : 'niet-blootgestelden'}?`,
    opties,
    visual: { tabellen: [tabel2x2(a, b, c, d, { kol: [p.ziek, 'Geen ' + p.ziek.toLowerCase()] })] },
    uitwerking: { formule: blootgesteld ? `\\text{odds}_{\\text{blootgesteld}} = \\frac{a}{b} = \\frac{${tex(a)}}{${tex(b)}}` : `\\text{odds}_{\\text{niet blootgesteld}} = \\frac{c}{d} = \\frac{${tex(c)}}{${tex(d)}}` },
    uitleg: 'Odds = de kans dat het gebeurt gedeeld door de kans dat het niet gebeurt; de totalen vallen weg: a/b en c/d.',
    hoofdstuk: 2,
    kop: 'Odds en odds ratio (OR)',
    bron: H2('Odds en odds ratio (OR)'),
    tags: ['or'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- ratio en proportie (de feestjes)
function ratioProportie(rng: Rng): Opgave {
  const N = kies([100, 200, 300, 400, 500, 600, 1000], rng)
  const k = kies([10, 20, 25, 50, 100], rng)
  eis(k < N / 2)
  const ratio = rng() < 0.5
  const br = (t: number, n: number) => `${nl(t)}/${nl(n)}`
  const opties = ratio
    ? vier({ tekst: br(k, N - k), waarom: 'Juist: zieken tegenover niet-zieken, twee aparte groepen.' }, [
        { tekst: br(k, N), fout: 'proportie-ipv-ratio', waarom: 'Dat is de proportie zieken (deel van het geheel).' },
        { tekst: br(N - k, k), fout: 'omgekeerd', waarom: 'Dat is niet-zieken tegenover zieken.' },
        { tekst: br(N - k, N), fout: 'niet-zieken-ipv-zieken', waarom: 'Dat is de proportie niet-zieken.' },
      ])
    : vier({ tekst: br(k, N), waarom: 'Juist: zieken gedeeld door alle aanwezigen (de teller zit in de noemer).' }, [
        { tekst: br(k, N - k), fout: 'ratio-ipv-proportie', waarom: 'Dat is de ratio zieken/niet-zieken.' },
        { tekst: br(N - k, N), fout: 'niet-zieken-ipv-zieken', waarom: 'Dat is de proportie die niet ziek werd.' },
        { tekst: br(N, k), fout: 'omgekeerd', waarom: 'Teller en noemer omgedraaid.' },
      ])
  return {
    vraag: `Op een feest zijn ${nl(N)} aanwezigen; de volgende dag hebben ${k} van hen buikloop.\n\nWat is de ${ratio ? 'ratio zieken/niet-zieken' : 'proportie zieken'}?`,
    opties,
    uitleg: 'Ratio = twee aparte groepen (appels tegen peren). Proportie = deel van het geheel (appels tegen de fruitmand), tussen 0 en 1.',
    hoofdstuk: 2,
    kop: 'Ratio, proportie en rate',
    bron: `${H2('Ratio, proportie en rate')} (concept check)`,
    tags: ['ratio-proportie-rate'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- RR interpreteren
function rrInterpretatie(rng: Rng): Opgave {
  const RR = kies([1.2, 1.4, 1.5, 1.6, 1.8, 2.5, 0.8, 0.5, 0.75, 0.6], rng)
  const hoger = RR > 1
  const procent = Math.round(Math.abs(RR - 1) * 100)
  const juist = hoger ? `${procent} % meer risico` : `${procent} % minder risico`
  const opties = vier({ tekst: juist, waarom: `Juist: RR = ${nl(RR)} = 1 ${hoger ? '+' : '−'} ${nl(Math.abs(RR - 1))}.` }, [
    { tekst: `${nl(RR * 100, 0)} % ${hoger ? 'meer' : 'minder'} risico`, fout: 'procent-verwisseld', waarom: 'Je nam het RR zelf als percentage; het verschil met 1 geeft het percentage.' },
    { tekst: `${nl(RR)} % ${hoger ? 'meer' : 'minder'} risico`, fout: 'procent-verwisseld', waarom: 'Een RR is geen percentage.' },
    { tekst: hoger ? `${procent} % minder risico` : `${procent} % meer risico`, fout: 'verkeerde-richting', waarom: hoger ? 'RR > 1 is een verhoogd risico.' : 'RR < 1 is een verlaagd (beschermend) risico.' },
    { tekst: hoger ? `${nl(RR * 100 - 100 + 100, 0)} keer meer risico` : 'geen verschil in risico', fout: hoger ? ('procent-verwisseld' as const) : ('nulwaarde-verkeerd' as const), waarom: hoger ? 'Een RR is al een "keer meer"-maat: niet vermenigvuldigen met 100.' : 'Geen verschil is RR = 1.' },
  ])
  return {
    vraag: `Een cohortstudie vindt een RR van ${nl(RR)} voor de blootgestelden t.o.v. de niet-blootgestelden.\n\nWat betekent dat?`,
    opties,
    uitleg: 'RR = 1: geen verschil. RR = 1,48: 48 % meer risico (of 1,48 keer meer). RR < 1: een verlaagd risico.',
    hoofdstuk: 2,
    kop: 'Relatief risico (RR)',
    bron: H2('Relatief risico (RR)'),
    tags: ['rr'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- significant of niet?
function significantie(rng: Rng): Opgave {
  const soort = kies(['hoog', 'laag', 'nul'] as const, rng)
  const [or, lo, hi] =
    soort === 'hoog' ? kies([[1.8, 1.2, 2.7], [2.5, 1.4, 4.1], [1.3, 1.05, 1.6]], rng) : soort === 'laag' ? kies([[0.49, 0.34, 0.7], [0.6, 0.45, 0.82], [0.75, 0.6, 0.95]], rng) : kies([[1.4, 0.8, 2.3], [0.8, 0.5, 1.3], [1.9, 0.95, 3.8]], rng)
  const zin = { hoog: 'De associatie is statistisch significant: een verhoogde odds bij de blootgestelden.', laag: 'De associatie is statistisch significant: een verlaagde odds bij de blootgestelden.', nul: 'De associatie is niet statistisch significant: het interval bevat 1.' }
  const opties = vier({ tekst: zin[soort], waarom: 'Juist: kijk of de nulwaarde 1 in het interval ligt.' }, [
    ...(['hoog', 'laag', 'nul'] as const).filter((s) => s !== soort).map((s) => ({ tekst: zin[s], fout: 'interval-verkeerd-gelezen' as const, waarom: `Fout: het interval ${nl(lo)}–${nl(hi)} ${lo < 1 && hi > 1 ? 'bevat 1' : lo >= 1 ? 'ligt helemaal boven 1' : 'ligt helemaal onder 1'}.` })),
    { tekst: 'De studie bewijst een oorzakelijk verband.', fout: 'significant-is-oorzaak' as const, waarom: 'Significant betekent nog niet oorzakelijk (H3); bias en confounding blijven mogelijk.' },
  ])
  return {
    vraag: `Een studie meldt OR = ${nl(or)} (95 % BI ${nl(lo)}–${nl(hi)}).\n\nWat mag je besluiten?`,
    opties,
    uitleg: 'Bevat het 95 %-BI de nulwaarde 1 niet, dan is de associatie significant (p < 0,05). Significant is nog geen oorzaak.',
    hoofdstuk: 2,
    kop: 'Wanneer is een resultaat significant?',
    bron: H2('Wanneer is een resultaat significant?'),
    tags: ['significantie-bi'],
    vaardigheid: 'rekenen',
  }
}

// ---------------------------------------------------------------- persoonsjaren: welke combinatie klopt niet?
function persoonsjarenCombinaties(rng: Rng): Opgave {
  const T = kies([100, 200, 500, 1000, 2000], rng)
  const delers = [1, 2, 4, 5, 10, 20].filter((x) => T % x === 0 && T / x >= 2)
  const geldig = new Set<string>()
  for (const j of delers) geldig.add(`${nl(T / j)} mensen × ${j} ${j === 1 ? 'jaar' : 'jaar'}`)
  const h = T / 2
  geldig.add(`${nl(h)} mensen × 1 jaar + ${nl(h / 2)} mensen × 2 jaar`)
  const goede = neem([...geldig], 3, rng)
  eis(goede.length === 3)
  const fout = kies([`${nl(T / 10)} mensen × 100 jaar`, `${nl(T)} mensen × een half jaar`, `${nl(T / 2)} mensen × 1 jaar + ${nl(T / 2)} mensen × 2 jaar`], rng)
  const opties = vier({ tekst: fout, waarom: 'Juist: dit geeft niet het gevraagde aantal persoonsjaren.' }, goede.map((t) => ({ tekst: t, fout: 'persoonsjaren-klopt-wel' as const, waarom: `Dit geeft wel ${nl(T)} persoonsjaren.` })))
  return {
    vraag: `Welke combinatie geeft **geen** ${nl(T)} persoonsjaren?`,
    opties,
    uitleg: 'Persoonsjaren = de som over alle personen van de tijd dat elk gevolgd werd. Iedereen hoeft niet even lang gevolgd te worden.',
    hoofdstuk: 2,
    kop: 'Incidentie rate: met persoonsjaren in de noemer',
    bron: `${H2('Incidentie rate: met persoonsjaren in de noemer')} (concept check)`,
    tags: ['incidentierate-persoonsjaren'],
    vaardigheid: 'rekenen',
  }
}

const g = (id: string, titel: string, hoofdstuk: number, kop: string, tags: Generator['tags'], maak: (rng: Rng) => Opgave, vaardigheid: Generator['vaardigheid'] = 'rekenen'): Generator => ({
  id: `ep:gen:${id}`,
  titel,
  groep: 'reken',
  hoofdstuk,
  kop,
  tags,
  vaardigheid,
  maak: (rng) => metHerkansing(() => maak(rng)),
})

export const REKEN_GENERATOREN: Generator[] = [
  g('rr-cohort', 'RR uit een cohorttabel', 2, 'Relatief risico (RR)', ['rr', '2x2-opbouw'], rrCohort),
  g('or-case-controle', 'OR uit een case-controletabel (soms anders opgebouwd)', 2, 'Odds en odds ratio (OR)', ['or', '2x2-opbouw'], orCaseControle),
  g('welke-maat', 'Welke maat mag je gebruiken?', 2, 'Samenvattend overzicht', ['or', 'prevalentie'], welkeMaat),
  g('prevalentie-ci', 'Prevalentie en cumulatieve incidentie', 2, 'Cumulatieve incidentie: een risico', ['cumulatieve-incidentie', 'prevalentie'], prevalentieIncidentie),
  g('ir-tijdlijn', 'Persoonsjaren tellen op een tijdlijn', 2, 'Incidentie rate: met persoonsjaren in de noemer', ['incidentierate-persoonsjaren'], irTijdlijn),
  g('pid', 'P ≈ I × D', 2, 'De kraan en het bad', ['prevalentie-incidentie-duur'], pid),
  g('odds', 'Odds berekenen', 2, 'Odds en odds ratio (OR)', ['or'], odds),
  g('ratio-proportie', 'Ratio of proportie', 2, 'Ratio, proportie en rate', ['ratio-proportie-rate'], ratioProportie),
  g('rr-interpretatie', 'Een RR in woorden', 2, 'Relatief risico (RR)', ['rr'], rrInterpretatie),
  g('significantie', 'Significant of niet?', 2, 'Wanneer is een resultaat significant?', ['significantie-bi'], significantie),
  g('persoonsjaren-combinaties', 'Persoonsjaren samenstellen', 2, 'Incidentie rate: met persoonsjaren in de noemer', ['incidentierate-persoonsjaren'], persoonsjarenCombinaties),
  g('stratificatie', 'Confounding of effectmodificatie in de cijfers', 5, 'Hoe herken je confounding in de cijfers?', ['confounding', 'effectmodificatie'], stratificatieOordeel, 'bias'),
  g('stratificatie-or', 'Gecorrigeerde OR na stratificatie', 5, 'Hoe herken je confounding in de cijfers?', ['confounding', 'controle-confounding'], stratificatieOr, 'bias'),
  g('misclassificatie', 'Non-differentiële misclassificatie doorrekenen', 5, 'Misclassificatie', ['misclassificatie-nondiff'], misclassificatie, 'bias'),
  g('screening', 'Se, Sp, PPV en NPV', 8, 'Sensitiviteit, specificiteit en voorspellende waarden', ['se-sp', 'ppv-npv-prevalentie'], screening),
]

export { orVan, schud }
