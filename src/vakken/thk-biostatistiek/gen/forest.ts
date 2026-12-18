// Forest plot en funnel plot (H11, H3). Forest: vierkant = schatting, grootte = gewicht, lijn = 95%-BI, ruit = gepoold
// (fixed effect, inverse variantie), verticale lijn op 1 (OR, log-as) of op 0 (verschil). Funnel: effect op de x-as,
// precisie (1/SE) op de y-as; asymmetrie = de kleine studies aan de kant van "geen effect" ontbreken (publicatiebias).
import { dec, generator, geheel, kans, kies, normaal, rond, schud, tot, tussen, vier, type Kandidaat, type Rng } from './basis'
import type { Generator } from '../types'

export type Studie = { naam: string; est: number; lo: number; hi: number; w: number }
export type ForestData = { tekst: string; schaal: 'log' | 'lin'; nul: number; maat: string; studies: Studie[]; pooled: { est: number; lo: number; hi: number }; links: string; rechts: string }
export type FunnelData = { punten: { x: number; y: number }[]; midden: number; maat: string; schaal: 'log' | 'lin' }

const NAMEN = ['Andersson 2009', 'Bakker 2011', 'Chen 2013', 'De Vos 2014', 'Evans 2015', 'Fischer 2016', 'García 2017', 'Hansen 2018', 'Ito 2019', 'Jansen 2020', 'Kowalski 2021', 'Lambert 2022']

type Ruw = { theta: number; se: number }
/** Fixed-effect pooling op de schaal waarop geschat wordt (log OR of verschil). */
export function pool(ruw: Ruw[]) {
  const w = ruw.map((r) => 1 / r.se ** 2)
  const W = w.reduce((s, x) => s + x, 0)
  const theta = ruw.reduce((s, r, i) => s + w[i] * r.theta, 0) / W
  const se = 1 / Math.sqrt(W)
  return { theta, lo: theta - 1.96 * se, hi: theta + 1.96 * se, gewicht: w.map((x) => x / W) }
}

/** Significant = het BI bevat de nullijn niet; null = te dicht bij de lijn om visueel zeker te zijn. */
export function signi(lo: number, hi: number, nul: number, marge: number): boolean | null {
  if (lo > nul + marge || hi < nul - marge) return true
  if (lo < nul - marge && hi > nul + marge) return false
  return null
}

type Ctx = { maat: string; schaal: 'log' | 'lin'; links: string; rechts: string; tekst: string; theta: [number, number]; se: [number, number] }
const CTX: Ctx[] = [
  { maat: 'OR', schaal: 'log', links: 'favours behandeling', rechts: 'favours controle', tekst: 'Meta-analyse van RCT’s: fluoridelak tegenover geen lak, uitkomst nieuwe cariës (odds ratio).', theta: [-0.9, 0.3], se: [0.12, 0.6] },
  { maat: 'OR', schaal: 'log', links: 'favours behandeling', rechts: 'favours controle', tekst: 'Meta-analyse: chloorhexidinespoeling tegenover placebo, uitkomst alveolitis na extractie (odds ratio).', theta: [-1, 0.3], se: [0.15, 0.65] },
  { maat: 'RR', schaal: 'log', links: 'favours behandeling', rechts: 'favours controle', tekst: 'Meta-analyse: sealant tegenover geen sealant, uitkomst cariës in de fissuren (relatief risico).', theta: [-0.9, 0.3], se: [0.12, 0.55] },
  { maat: 'verschil', schaal: 'lin', links: 'favours elektrisch', rechts: 'favours manueel', tekst: 'Meta-analyse: elektrische tegenover manuele tandenborstel, uitkomst verschil in plaque-index (elektrisch − manueel).', theta: [-0.4, 0.15], se: [0.05, 0.22] },
]
const terug = (x: number, s: 'log' | 'lin') => (s === 'log' ? Math.exp(x) : x)

export function maakForest(rng: Rng, eis: (d: ForestData, ruw: Ruw[]) => boolean): ForestData {
  return tot(
    () => {
      const c = kies(CTX, rng)
      const k = geheel(4, 7, rng)
      const theta = tussen(c.theta[0], c.theta[1], rng)
      const ruw: Ruw[] = Array.from({ length: k }, () => {
        const se = tussen(c.se[0], c.se[1], rng)
        return { se, theta: theta + se * normaal(rng) * 0.9 }
      })
      const p = pool(ruw)
      const namen = schud(NAMEN, rng).slice(0, k).sort()
      const d: ForestData = {
        tekst: c.tekst,
        schaal: c.schaal,
        nul: c.schaal === 'log' ? 1 : 0,
        maat: c.maat,
        links: c.links,
        rechts: c.rechts,
        studies: ruw.map((r, i) => ({ naam: namen[i], est: rond(terug(r.theta, c.schaal), 3), lo: rond(terug(r.theta - 1.96 * r.se, c.schaal), 3), hi: rond(terug(r.theta + 1.96 * r.se, c.schaal), 3), w: rond(p.gewicht[i] * 100, 1) })),
        pooled: { est: rond(terug(p.theta, c.schaal), 3), lo: rond(terug(p.lo, c.schaal), 3), hi: rond(terug(p.hi, c.schaal), 3) },
      }
      return { d, ruw }
    },
    (x) => x.d.studies.every((s) => s.lo > 0.02 || x.d.schaal === 'lin') && x.d.studies.every((s) => s.hi < 20) && eis(x.d, x.ruw),
  ).d
}
/** marge rond de nullijn: 5 % op de log-as, 0,02 op de lineaire as */
const marge = (d: ForestData) => (d.schaal === 'log' ? 0.05 : 0.02)
const signiStudie = (d: ForestData, s: { lo: number; hi: number }) => (d.schaal === 'log' ? signi(Math.log(s.lo), Math.log(s.hi), 0, marge(d)) : signi(s.lo, s.hi, 0, marge(d)))
export const forestSigni = signiStudie

const ONDERDELEN: { id: string; vraag: string; juist: string }[] = [
  { id: 'vierkant', vraag: 'Wat stelt het **vierkantje** bij elke studie voor?', juist: 'De puntschatting van het effect in die studie' },
  { id: 'grootte', vraag: 'Wat zegt de **grootte** van het vierkantje?', juist: 'Het gewicht van de studie in de meta-analyse (vooral de steekproefgrootte)' },
  { id: 'lijn', vraag: 'Wat stelt de **horizontale lijn** door een vierkantje voor?', juist: 'Het 95%-betrouwbaarheidsinterval van die studie' },
  { id: 'ruit', vraag: 'Wat stelt de **ruit** onderaan voor?', juist: 'Het gepoolde effect met zijn betrouwbaarheidsinterval' },
  { id: 'verticaal', vraag: 'Wat stelt de **verticale lijn** voor?', juist: 'Geen effect (geen verschil tussen de groepen)' },
]

export const forest: Generator = generator(
  { id: 'forest', naam: 'Forest plot', hoofdstuk: 11, blok: 'verbakel', vaardigheid: 'aflezen', concepten: ['forest-plot', 'ma'], sectie: 'tbs11-forest-plot' },
  (rng) => {
    const modus = kies(['gewicht', 'enige', 'pooled', 'pooled', 'onderdeel'] as const, rng)
    if (modus === 'onderdeel') {
      const d = maakForest(rng, () => true)
      const o = kies(ONDERDELEN, rng)
      const fout = schud(ONDERDELEN.filter((x) => x.id !== o.id), rng).map((x) => ({ tekst: x.juist, sleutel: x.id, waarom: `Dat stelt ${{ vierkant: 'het vierkantje', grootte: 'de grootte van het vierkantje', lijn: 'de horizontale lijn', ruit: 'de ruit', verticaal: 'de verticale lijn' }[x.id]} voor.` }))
      return {
        variant: `onderdeel:${o.id}/${fout.slice(0, 3).map((f) => f.sleutel).sort().join(',')}/${d.studies.map((s) => s.est).join(',')}`,
        stam: `${d.tekst}\n\n${o.vraag}`,
        opties: vier({ tekst: o.juist, sleutel: o.id }, fout),
        uitleg: `Forest plot: vierkant = schatting per studie, grootte = gewicht, lijn = 95%-BI, ruit = gepoold resultaat, verticale lijn bij ${d.nul} = geen effect.`,
        visual: { soort: 'forest', data: d },
      }
    }
    if (modus === 'gewicht') {
      const d = maakForest(rng, (f) => {
        const w = [...f.studies].map((s) => s.w).sort((a, b) => b - a)
        const breed = [...f.studies].sort((a, b) => b.hi - b.lo - (a.hi - a.lo))[0]
        const groot = f.studies.find((s) => s.w === w[0])!
        return w[0] >= 1.3 * w[1] && breed !== groot
      })
      const groot = d.studies.reduce((a, b) => (b.w > a.w ? b : a))
      const breedst = d.studies.reduce((a, b) => (b.hi - b.lo > a.hi - a.lo ? b : a))
      const afstand = (x: Studie) => Math.abs(d.schaal === 'log' ? Math.log(x.est) : x.est)
      const verst = d.studies.reduce((a, b) => (afstand(b) > afstand(a) ? b : a))
      const fout: Kandidaat[] = [
        { tekst: breedst.naam, waarom: 'Die studie heeft het breedste interval: dat is net de minst precieze studie, met het kleinste gewicht.' },
        ...(verst !== groot ? [{ tekst: verst.naam, waarom: 'Die studie heeft het grootste effect, maar het gewicht hangt af van de precisie (de grootte van het vierkantje), niet van de grootte van het effect.' }] : []),
        ...schud(d.studies.filter((s) => s !== groot && s !== breedst && s !== verst), rng).map((s) => ({ tekst: s.naam, waarom: 'Kijk naar het grootste vierkantje (en het smalste interval).' })),
      ]
      return {
        variant: `gewicht/${d.studies.map((s) => `${s.naam}:${s.est}`).join(',')}`,
        stam: `${d.tekst}\n\n**Welke studie weegt het zwaarst door in het gepoolde resultaat?**`,
        opties: vier({ tekst: groot.naam }, fout),
        uitleg: `Het grootste vierkantje (en het smalste betrouwbaarheidsinterval) hoort bij ${groot.naam}: de meest precieze studie, meestal de grootste.`,
        visual: { soort: 'forest', data: d },
      }
    }
    if (modus === 'enige') {
      const welSig = kans(0.5, rng)
      const d = maakForest(rng, (f) => {
        const s = f.studies.map((x) => signiStudie(f, x))
        return s.every((x) => x !== null) && s.filter((x) => x === welSig).length === 1
      })
      const doel = d.studies.find((s) => signiStudie(d, s) === welSig)!
      const fout = schud(d.studies.filter((s) => s !== doel), rng).map((s) => ({ tekst: s.naam, waarom: welSig ? `Het interval van ${s.naam} snijdt de verticale lijn: niet significant.` : `Het interval van ${s.naam} raakt de verticale lijn niet: wel significant.` }))
      return {
        variant: `enige:${welSig ? 'sig' : 'nsig'}/${d.studies.map((s) => `${s.naam}:${s.est}`).join(',')}`,
        stam: `${d.tekst}\n\n**Welke studie vond als enige ${welSig ? 'een' : 'géén'} statistisch significant effect?**`,
        opties: vier({ tekst: doel.naam }, fout),
        uitleg: `Een studie is significant als haar 95%-BI de verticale lijn (${d.nul} = geen effect) niet snijdt. Bij ${doel.naam} ${welSig ? 'raakt het interval de lijn niet' : 'snijdt het interval de lijn'}, bij alle andere ${welSig ? 'wel' : 'niet'}.`,
        visual: { soort: 'forest', data: d },
      }
    }
    const welSig = kans(0.5, rng)
    const d = maakForest(rng, (f) => signiStudie(f, f.pooled) === welSig && f.studies.some((s) => signiStudie(f, s) === !welSig))
    const A = { tekst: 'Ja: de ruit raakt de verticale lijn niet', sleutel: 'ja' }
    const B = { tekst: 'Nee: de ruit snijdt de verticale lijn', sleutel: 'nee' }
    const juist = welSig ? A : B
    const fout: Kandidaat[] = [
      { ...(welSig ? B : A), waarom: welSig ? 'Kijk naar de ruit: haar breedte (het BI) raakt de lijn niet.' : 'Kijk naar de ruit: ze snijdt de verticale lijn.' },
      { tekst: 'Nee: niet alle studies zijn afzonderlijk significant', sleutel: 'alle', waarom: 'Het gepoolde resultaat lees je af aan de ruit, niet aan elke studie apart; poolen geeft net meer precisie.' },
      { tekst: 'Ja: minstens één studie is significant', sleutel: 'een', waarom: 'Eén significante studie maakt het gepoolde resultaat niet significant; kijk naar de ruit.' },
      { tekst: 'Dat kan je pas zeggen als je de p-waarde van elke studie kent', sleutel: 'p', waarom: 'Het BI van de ruit volstaat: bevat het de waarde van geen effect niet, dan is het gepoolde effect significant.' },
    ]
    return {
      variant: `pooled:${welSig ? 'sig' : 'nsig'}/${d.studies.map((s) => `${s.naam}:${s.est}`).join(',')}`,
      stam: `${d.tekst}\n\n**Is het gepoolde effect statistisch significant (α = 0,05)?**`,
      opties: vier(juist, fout.filter((f) => f.sleutel !== (welSig ? 'een' : 'alle'))),
      uitleg: `Gepoold ${d.maat} = ${dec(d.pooled.est, 2)} [${dec(d.pooled.lo, 2)}; ${dec(d.pooled.hi, 2)}]. Het interval van de ruit bevat ${d.nul} (geen effect) ${welSig ? 'niet: significant' : 'wel: niet significant'}, ook al ${welSig ? 'zijn niet alle studies afzonderlijk significant' : 'is minstens één studie afzonderlijk significant'}.`,
      visual: { soort: 'forest', data: d },
    }
  },
)

// ---------------------------------------------------------------- funnel
export function funnelScheef(d: FunnelData) {
  // kleine studies = lage precisie (onderste helft); welk deel ligt rechts van het midden (kant van geen effect)?
  const ys = d.punten.map((p) => p.y).sort((a, b) => a - b)
  const med = ys[Math.floor(ys.length / 2)]
  const klein = d.punten.filter((p) => p.y < med)
  return klein.filter((p) => p.x > d.midden).length / klein.length
}

export function maakFunnel(rng: Rng, asym: boolean): FunnelData {
  return tot(
    () => {
      const theta = tussen(-0.8, -0.3, rng)
      const n = geheel(28, 40, rng)
      const ruw = Array.from({ length: n }, () => {
        const se = tussen(0.08, 0.6, rng)
        return { se, x: theta + se * normaal(rng) }
      })
      // publicatiebias: kleine studies met een klein effect (rechts, richting geen effect) worden niet gepubliceerd
      const over = asym ? ruw.filter((r) => !(r.se > 0.25 && r.x > theta - 0.05 && kans(0.9, rng))) : ruw
      const d: FunnelData = { punten: over.map((r) => ({ x: rond(r.x, 3), y: rond(1 / r.se, 2) })), midden: rond(theta, 3), maat: 'log OR', schaal: 'lin' }
      return d
    },
    (d) => {
      const f = funnelScheef(d)
      return d.punten.length >= 20 && (asym ? f <= 0.2 : f >= 0.35 && f <= 0.65)
    },
  )
}

export const funnel: Generator = generator(
  { id: 'funnel', naam: 'Funnel plot', hoofdstuk: 11, blok: 'verbakel', vaardigheid: 'aflezen', concepten: ['funnel-plot', 'publicatiebias'], sectie: 'tbs11-publicatiebias-funnel-plot' },
  (rng) => {
    const modus = kies(['bias', 'bias', 'as'] as const, rng)
    const asym = kans(0.5, rng)
    const d = maakFunnel(rng, asym)
    const sleutel = d.punten.map((p) => `${Math.round(p.x * 10)},${Math.round(p.y)}`).join(';')
    if (modus === 'as') {
      return {
        variant: `as/${sleutel}`,
        stam: 'Funnel plot van een meta-analyse (log odds ratio; links = gunstig voor de behandeling).\n\n**Wat staat er op de assen?**',
        opties: vier({ tekst: 'x-as: de effectgrootte per studie; y-as: de precisie (of steekproefgrootte)' }, [
          { tekst: 'x-as: de precisie; y-as: de effectgrootte per studie', waarom: 'Omgekeerd: het effect staat horizontaal, de precisie verticaal (grote studies bovenaan).' },
          { tekst: 'x-as: het publicatiejaar; y-as: de effectgrootte', waarom: 'Het publicatiejaar staat niet op een funnel plot.' },
          { tekst: 'x-as: de effectgrootte; y-as: de p-waarde van elke studie', waarom: 'Verticaal staat de precisie (of de steekproefgrootte), niet de p-waarde.' },
        ]),
        uitleg: 'Funnel plot: effectgrootte horizontaal, precisie of steekproefgrootte verticaal. Grote, precieze studies liggen bovenaan dicht bij elkaar; kleine onderaan breed verspreid (trechter).',
        visual: { soort: 'funnel', data: d },
      }
    }
    const juist = asym
      ? { tekst: 'Asymmetrisch: kleine studies met een klein of geen effect ontbreken, een aanwijzing voor publicatiebias', sleutel: 'asym' }
      : { tekst: 'Symmetrisch: geen aanwijzing voor publicatiebias', sleutel: 'sym' }
    const ander = asym
      ? { tekst: 'Symmetrisch: geen aanwijzing voor publicatiebias', sleutel: 'sym', waarom: 'Rechtsonder (kleine studies met weinig effect) ontbreken punten: de trechter is scheef.' }
      : { tekst: 'Asymmetrisch: kleine studies met een klein of geen effect ontbreken, een aanwijzing voor publicatiebias', sleutel: 'asym', waarom: 'Onderaan liggen de kleine studies aan beide kanten van het midden: de trechter is symmetrisch.' }
    return {
      variant: `bias:${asym ? 'a' : 's'}/${sleutel}`,
      stam: 'Funnel plot van een meta-analyse (x-as: log odds ratio, links = gunstig voor de behandeling; y-as: precisie, grote studies bovenaan). De verticale lijn is het gepoolde effect.\n\n**Wat besluit je?**',
      opties: vier(juist, [
        ander,
        { tekst: 'Publicatiebias, want de kleine studies liggen veel breder verspreid dan de grote', sleutel: 'breed', waarom: 'Dat is normaal: kleine studies zijn minder precies, vandaar de trechtervorm.' },
        { tekst: 'Publicatiebias, want de grote studies liggen bovenaan dicht bij elkaar', sleutel: 'top', waarom: 'Dat is normaal: grote studies zijn precies en liggen dicht bij het echte effect.' },
        { tekst: 'Dat kan je niet zien op een funnel plot; daarvoor heb je een forest plot nodig', sleutel: 'forest', waarom: 'Net de funnel plot dient om publicatiebias op te sporen.' },
      ]),
      uitleg: asym
        ? 'De trechter is scheef: rechtsonder (kleine studies met weinig of geen effect) is leeg. Zulke studies worden minder vaak gepubliceerd: publicatiebias, het gepoolde effect is wellicht overschat.'
        : 'De punten vormen een symmetrische trechter rond het gepoolde effect: geen aanwijzing voor publicatiebias.',
      visual: { soort: 'funnel', data: d },
      concepten: ['funnel-plot', 'publicatiebias'],
    }
  },
)

export const FOREST_GENERATOREN = [forest, funnel]
