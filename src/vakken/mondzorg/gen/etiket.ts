// Etiketlezer: een fictieve tandpasta (geen echte merknaam) met ingrediëntenlijst en ppm, getoond als eigen etiket.
// Kaart-id's (nooit hernoemen): pm:gen:etiket-functie, pm:gen:etiket-geschikt, pm:gen:etiket-ontbreekt.
// De waarheid komt uit data/ingredienten.ts (rollen) en uit stelPlanOp (fase 3), nooit uit een taalmodel.
import { shuffle, type Rng } from '../../../lib/questions'
import { PPM_TEKST, SOORT_TEKST } from '../data/regels'
import { ROL_TEKST, STOF, type Rol, type Stof } from '../data/ingredienten'
import type { Patient, Plan, Ppm } from '../types'
import { metHerkansing, pick, vijf, type GenOptie, type Generator, type Opgave } from './basis'
import { beschrijf, maakPatient, stelPlanOp } from './zorgplan'

export type Product = { naam: string; ppm: Ppm; stoffen: string[] }

const MERK = ['Velmora', 'Dentovia', 'Quarzo', 'Lumidan', 'Zirkel', 'Orvanta']
const LIJN = ['Basis', 'Mild', 'Sensitief', 'Pro', 'Fris', 'Gezin']
const naamVan = (rng: Rng) => `${pick(MERK, rng)} ${pick(LIJN, rng)}`

export const stoffenVan = (pr: Product): Stof[] => pr.stoffen.map((id) => STOF.get(id)!)
export const fluorideVan = (pr: Product) => stoffenVan(pr).find((s) => s.rollen.includes('fluoride'))

/** Het etiket (ui/Visueel.tsx tekent het). */
export function etiket(pr: Product) {
  return { soort: 'etiket' as const, naam: pr.naam, type: 'Tandpasta (fictief product)', ppm: pr.ppm ? `${pr.ppm} ppm F⁻` : 'fluoridevrij', ingredienten: ['aqua', ...stoffenVan(pr).map((s) => s.naam), 'aroma'] }
}

const EXTRA: string[][] = [['kno3'], ['arginine'], ['pyrofosfaat'], ['cpc'], ['covarine'], ['kno3', 'pyrofosfaat'], ['cpc', 'covarine'], ['arginine', 'pyrofosfaat'], ['cppacp']]

/** Een verenigbare basis: ionisch fluoride met silica, MFP met calciumcarbonaat of silica. */
function basis(rng: Rng, fluoride: string | null, schuim: string): string[] {
  const schuur = fluoride && STOF.get(fluoride)!.ionischFluoride ? 'silica' : pick(['silica', 'caco3'], rng)
  return [...(fluoride ? [fluoride] : []), schuur, schuim, pick(['glycerol', 'sorbitol'], rng), 'xanthaan']
}

// ---------- 1. welke stof doet X? ----------
export function functieOpgave(rng: Rng): Opgave {
  const fluoride = pick(['naf', 'mfp', 'amf', 'snf2'], rng)
  let extra = pick(EXTRA, rng)
  if (fluoride === 'snf2') extra = extra.filter((x) => x !== 'cpc' && x !== 'arginine')
  const stoffen = [...basis(rng, fluoride, pick(['sls', 'betaine'], rng)), ...extra]
  const pr: Product = { naam: naamVan(rng), ppm: pick([1000, 1450] as const, rng), stoffen }
  const lijst = stoffenVan(pr)
  const uniek = (r: Rol) => lijst.filter((s) => s.rollen.includes(r)).length === 1
  const rollen = [...new Set(lijst.flatMap((s) => s.rollen))].filter(uniek)
  // liefst een werkzame stof vragen, soms een hulpstof
  const werkzaam = rollen.filter((r) => !['schuren', 'schuimen', 'bevochtigen', 'binden'].includes(r))
  const rol = werkzaam.length && rng() < 0.7 ? pick(werkzaam, rng) : pick(rollen, rng)
  const juist = lijst.find((s) => s.rollen.includes(rol))!
  const fout = shuffle(lijst.filter((s) => s !== juist), rng).map((s): GenOptie => ({ tekst: s.naam, waarom: `${s.naam}: ${s.rollen.map((r) => ROL_TEKST[r]).join('; ')}.` }))
  return {
    vraag: `Lees het etiket van deze tandpasta.\n\nWelke stof ${ROL_TEKST[rol]}?`,
    uitleg: `${juist.naam}: ${juist.rollen.map((r) => ROL_TEKST[r]).join('; ')} (${juist.bron}).`,
    opties: vijf({ tekst: juist.naam }, fout, rng),
    concepten: ['tandpasta-additieven'],
    sectie: juist.sectie,
    bron: juist.bron,
    visual: etiket(pr),
    meta: { product: pr, rol },
  }
}

// ---------- 2. geschikt voor deze patiënt? ----------
export type Probleem = 'weinig' | 'veel' | 'sls' | 'melkeiwit' | 'compat' | 'tin'
export const tinNodig = (plan: Plan) => plan.soort === 'tinfluoride' && !plan.soortOok.includes('gewoon')
const ppmOk = (pr: Product, plan: Plan) => pr.ppm === plan.ppm || plan.ppmOok.includes(pr.ppm)

/** Alle redenen waarom het product niet past (leeg = geschikt). */
export function problemen(pr: Product, p: Patient, plan: Plan): Probleem[] {
  const l = stoffenVan(pr)
  const f = fluorideVan(pr)
  const uit: Probleem[] = []
  if (!ppmOk(pr, plan) && pr.ppm < plan.ppm) uit.push('weinig')
  if (!ppmOk(pr, plan) && pr.ppm > plan.ppm) uit.push('veel')
  if (plan.soort === 'sls-vrij' && l.some((s) => s.sls)) uit.push('sls')
  if (p.melkeiwitallergie && l.some((s) => s.melkeiwit)) uit.push('melkeiwit')
  if (f?.ionischFluoride && l.some((s) => s.calcium)) uit.push('compat')
  if (tinNodig(plan) && !l.some((s) => s.tin)) uit.push('tin')
  return uit
}

const PROBLEEM_TEKST: Record<Probleem, string> = {
  weinig: 'Nee: er zit te weinig fluoride in',
  veel: 'Nee: er zit te veel fluoride in voor deze leeftijd',
  sls: 'Nee: het schuimmiddel SLS past niet bij deze patiënt',
  melkeiwit: 'Nee: het bevat melkeiwit',
  compat: 'Nee: het fluoride is in deze formule niet beschikbaar',
  tin: 'Nee: deze patiënt heeft een tinfluoridepasta nodig',
}
const PROBLEEM_BRON: Record<Probleem, { sectie: string; bron: string; concept: string }> = {
  weinig: { sectie: 'pm10-preventieve-gereedschapskist', bron: 'H10 · Tandpasta per leeftijd', concept: 'fluoride-tandpasta' },
  veel: { sectie: 'pm10-preventieve-gereedschapskist', bron: 'H10 · Tandpasta per leeftijd', concept: 'fluoride-tandpasta' },
  sls: { sectie: 'pm6-droge-mond-welke-tandpasta', bron: 'H6 · Droge mond: welke tandpasta?', concept: 'speciale-monden' },
  melkeiwit: { sectie: 'pm6-cpp-acp', bron: 'H6 · CPP-ACP (cave koemelkallergie)', concept: 'cpp-acp-caseine' },
  compat: { sectie: 'pm7-tandpasta-chemische-compatibiliteit-bepaalt', bron: 'H7 · Tandpasta: chemische compatibiliteit', concept: 'fluoride-tandpasta' },
  tin: { sectie: 'pm6-tegen-plaque-gingivitis', bron: 'H6 · Tinfluoride; H10 · Zorgplan (erosie)', concept: 'tandpasta-additieven' },
}
const JA = 'Ja: deze tandpasta past bij deze patiënt'

/** Een product dat past bij het plan (tandpasta, ppm en soort). */
function geschiktProduct(rng: Rng, p: Patient, plan: Plan): Product {
  const fluoride = tinNodig(plan) ? 'snf2' : pick(['naf', 'mfp', 'amf'], rng)
  const schuim = plan.soort === 'sls-vrij' ? 'betaine' : pick(['sls', 'betaine'], rng)
  const extra = pick(EXTRA, rng).filter((x) => !(x === 'cppacp' && p.melkeiwitallergie) && !(fluoride === 'snf2' && (x === 'cpc' || x === 'arginine')))
  return { naam: naamVan(rng), ppm: plan.ppm, stoffen: [...basis(rng, fluoride, schuim), ...extra] }
}

function verpest(pr: Product, p: Patient, plan: Plan, rng: Rng): Product {
  const kan: Probleem[] = ['compat']
  if (plan.ppm > 500) kan.push('weinig')
  if (plan.ppm === 1000 && !plan.ppmOok.includes(1450)) kan.push('veel')
  if (plan.soort === 'sls-vrij') kan.push('sls')
  if (p.melkeiwitallergie) kan.push('melkeiwit')
  if (tinNodig(plan)) kan.push('tin')
  const w = pick(kan, rng)
  const s = [...pr.stoffen]
  const zet = (oud: (x: string) => boolean, nieuw: string) => { const i = s.findIndex(oud); if (i >= 0) s[i] = nieuw; else s.push(nieuw) }
  if (w === 'weinig') return { ...pr, ppm: pick(([0, 500, 1000] as Ppm[]).filter((x) => x < plan.ppm && !plan.ppmOok.includes(x)), rng) }
  if (w === 'veel') return { ...pr, ppm: 1450 }
  if (w === 'sls') zet((x) => x === 'betaine', 'sls')
  if (w === 'melkeiwit') s.push('cppacp')
  if (w === 'compat') { if (!STOF.get(s[0])!.ionischFluoride) s[0] = tinNodig(plan) ? 'snf2' : 'naf'; zet((x) => x === 'silica', 'caco3') }
  if (w === 'tin') zet((x) => x === 'snf2', 'naf')
  return { ...pr, stoffen: s }
}

const plaats = (pr: Product, plan: Plan) => `Het etiket vermeldt ${pr.ppm ? `${pr.ppm} ppm` : 'geen fluoride'}; voor deze patiënt is het advies ${PPM_TEKST[plan.ppm]}${plan.ppmOok.length ? ` (ook goed: ${plan.ppmOok.map((x) => PPM_TEKST[x]).join(', ')})` : ''}.`

function waaromNiet(w: Probleem, pr: Product, p: Patient, plan: Plan): string {
  const f = fluorideVan(pr)
  switch (w) {
    case 'weinig': case 'veel': return plaats(pr, plan)
    case 'sls': return plan.soort === 'sls-vrij' ? 'Er staat geen SLS op het etiket.' : 'SLS is vooral te vermijden bij een droge mond (of aften); dat speelt hier niet.'
    case 'melkeiwit': return p.melkeiwitallergie ? 'Er staat geen CPP-ACP (melkeiwit) op het etiket.' : 'Deze patiënt heeft geen allergie voor koemelkeiwit.'
    case 'compat': return f?.ionischFluoride ? 'Het schuurmiddel is silica: daarmee blijft ionisch fluoride beschikbaar.' : f ? 'MFP is verenigbaar met calcium: het fluoride komt pas vrij door fosfatasen in de biofilm.' : 'Er zit geen fluoridezout in dat met het schuurmiddel kan reageren.'
    case 'tin': return tinNodig(plan) ? 'Er staat tinfluoride op het etiket.' : `Tinfluoride is hier niet nodig: ${plan.redenen.soort.tekst}`
  }
}

export function geschiktOpgave(rng: Rng): Opgave {
  const p = maakPatient(rng)
  const plan = stelPlanOp(p)
  let pr = geschiktProduct(rng, p, plan)
  if (rng() < 0.75) pr = verpest(pr, p, plan, rng)
  const pb = problemen(pr, p, plan)
  if (pb.length > 1) throw new Error('meer dan één probleem')
  const juist = pb[0]
  const anderen = shuffle((Object.keys(PROBLEEM_TEKST) as Probleem[]).filter((w) => w !== juist), rng).slice(0, juist ? 3 : 4)
  const fout: GenOptie[] = [
    ...(juist ? [{ tekst: JA, waarom: `Nee. ${waaromWel(juist, pr, p, plan)}` }] : []),
    ...anderen.map((w) => ({ tekst: PROBLEEM_TEKST[w], waarom: waaromNiet(w, pr, p, plan) })),
  ]
  const b = juist ? PROBLEEM_BRON[juist] : { sectie: 'pm10-preventieve-gereedschapskist', bron: 'H10 · Zorgplan; H6 · Tandpasta', concept: 'fluoride-tandpasta' }
  return {
    vraag: `${beschrijf(p)}\n\nIs deze tandpasta geschikt voor deze patiënt?`,
    uitleg: juist ? waaromWel(juist, pr, p, plan) : `Ja. ${plaats(pr, plan)} Soort: ${SOORT_TEKST[plan.soort]}. ${plan.redenen.soort.tekst}`,
    opties: vijf({ tekst: juist ? PROBLEEM_TEKST[juist] : JA }, fout, rng),
    concepten: [b.concept],
    sectie: b.sectie,
    bron: b.bron,
    visual: etiket(pr),
    meta: { product: pr, patient: p, probleem: juist ?? null },
  }
}

function waaromWel(w: Probleem, pr: Product, p: Patient, plan: Plan): string {
  switch (w) {
    case 'weinig': case 'veel': return plaats(pr, plan)
    case 'sls': return 'Er staat natriumlaurylsulfaat (SLS) op het etiket: bij een droge mond irriteert SLS de mucosa. Kies een milde schuimer zoals betaïne.'
    case 'melkeiwit': return 'CPP-ACP is caseïne, een melkeiwit: cave koemelkallergie.'
    case 'compat': return `${fluorideVan(pr)!.naam} is ionisch fluoride; met calciumcarbonaat als schuurmiddel bindt het calcium het fluoride al in de tube (CaF₂), zodat er geen vrij fluoride meer is.`
    case 'tin': return `${plan.redenen.soort.tekst} Op het etiket staat geen tinfluoride.`
  }
}

// ---------- 3. wat ontbreekt er? ----------
type Afwezig = { id: string; waarom: string }
export function ontbreektOpgave(rng: Rng): Opgave {
  const p = maakPatient(rng)
  const plan = stelPlanOp(p)
  const pr0 = geschiktProduct(rng, p, plan)
  const tin = tinNodig(plan)
  const geval = tin && rng() < 0.5 ? 'tin' : 'fluoride'
  const nodig = tin ? 'snf2' : 'naf'
  let pr: Product
  if (geval === 'tin') pr = { ...pr0, stoffen: pr0.stoffen.map((x) => (x === 'snf2' ? 'naf' : x)) }
  else pr = { ...pr0, ppm: 0, stoffen: pr0.stoffen.filter((x) => !STOF.get(x)!.rollen.includes('fluoride')).map((x) => (x === 'caco3' ? 'silica' : x)) }
  const aanwezig = new Set(pr.stoffen)
  const kandidaten: Afwezig[] = [
    { id: 'covarine', waarom: 'Blauw covarine geeft alleen een tijdelijke optische witheid; het beschermt niet.' },
    { id: 'kno3', waarom: 'Kaliumnitraat dempt de zenuw bij gevoelige tanden; daar gaat het bij deze patiënt niet om.' },
    { id: 'arginine', waarom: 'Arginine sluit tubuli af bij gevoelige tanden; daar gaat het bij deze patiënt niet om.' },
    { id: 'pyrofosfaat', waarom: 'Pyrofosfaat remt tandsteen; dat is niet wat deze patiënt nodig heeft.' },
    { id: 'caco3', waarom: 'Calciumcarbonaat is een schuurmiddel; met ionisch fluoride bindt het het fluoride al in de tube (CaF₂).' },
    { id: 'cppacp', waarom: p.melkeiwitallergie ? 'CPP-ACP bevat caseïne (melkeiwit): cave koemelkallergie.' : 'CPP-ACP is een aparte gel die je na het poetsen aanbrengt; het vervangt de tandpasta niet en hoort niet in deze lijst.' },
    { id: 'sls', waarom: plan.soort === 'sls-vrij' ? 'SLS irriteert een droge mucosa: net niet toevoegen.' : 'SLS is alleen een schuimmiddel, geen werkzame stof.' },
  ].filter((k) => !aanwezig.has(k.id))
  const fout = shuffle(kandidaten, rng).map((k) => ({ tekst: STOF.get(k.id)!.naam, waarom: k.waarom }))
  const s = STOF.get(nodig)!
  const uitleg = geval === 'tin'
    ? `${plan.redenen.soort.tekst} Op het etiket staat natriumfluoride, geen tinfluoride.`
    : `Het etiket vermeldt geen fluoride. ${plan.redenen.ppm.tekst}${tin ? ` En: ${plan.redenen.soort.tekst}` : ''}`
  return {
    vraag: `${beschrijf(p)}\n\nWat ontbreekt er op dit etiket voor deze patiënt?`,
    uitleg,
    opties: vijf({ tekst: s.naam }, fout, rng),
    concepten: [tin ? 'tandpasta-additieven' : 'fluoride-tandpasta'],
    sectie: geval === 'tin' ? 'pm6-tegen-plaque-gingivitis' : 'pm10-preventieve-gereedschapskist',
    bron: geval === 'tin' ? 'H6 · Tinfluoride; H10 · Zorgplan' : 'H10 · Tandpasta per leeftijd; H6 · Wat doen de werkzame stoffen?',
    visual: etiket(pr),
    meta: { product: pr, patient: p, ontbreekt: nodig },
  }
}

export const ETIKET_GENERATOREN: Generator[] = [
  { id: 'pm:gen:etiket-functie', titel: 'Etiket: welke stof doet wat?', hoofdstuk: 6, sectie: 'pm6-wat-zit-er-tube', concepten: ['tandpasta-additieven'], maak: functieOpgave },
  { id: 'pm:gen:etiket-geschikt', titel: 'Etiket: geschikt voor deze patiënt?', hoofdstuk: 10, sectie: 'pm10-preventieve-gereedschapskist', concepten: ['fluoride-tandpasta', 'speciale-monden', 'cpp-acp-caseine', 'tandpasta-additieven'], maak: geschiktOpgave },
  { id: 'pm:gen:etiket-ontbreekt', titel: 'Etiket: wat ontbreekt er?', hoofdstuk: 10, sectie: 'pm10-preventieve-gereedschapskist', concepten: ['fluoride-tandpasta', 'tandpasta-additieven'], maak: ontbreektOpgave },
].map(metHerkansing)
