// Roos (H11, "bias tegenover imprecisie"): telkens een nieuw dartbord. Bias = het midden van de pijlen ligt naast de
// roos (systematische fout, oplossing: betere opzet); imprecisie = brede wolk (toevallige fout, oplossing: grotere
// steekproef). Het antwoord moet visueel ondubbelzinnig zijn: `klasse` meet zwaartepunt en spreiding opnieuw uit de
// getekende punten en de generator weigert alles wat tussen de drempels valt.
import { generator, geheel, kies, normaal, rond, schud, tot, tussen, vier, type Rng } from './basis'
import type { Generator } from '../types'

export type Punt = [number, number]
export type Bord = { punten: Punt[] }
export type RoosData = { borden: Bord[]; letters?: boolean }
export type Klasse = 'beide' | 'bias' | 'imprecisie' | 'geen'

/** Drempels (in straal van het bord = 1). */
export const DREMPEL = { biasMin: 0.35, geenBiasMax: 0.12, smalMax: 0.12, breedMin: 0.25 }

export function meet(p: Punt[]) {
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length
  const cy = p.reduce((s, q) => s + q[1], 0) / p.length
  const rms = Math.sqrt(p.reduce((s, q) => s + (q[0] - cx) ** 2 + (q[1] - cy) ** 2, 0) / p.length)
  return { afstand: Math.hypot(cx, cy), rms }
}
/** Klasse van een bord, of null als het niet ondubbelzinnig is. */
export function klasse(p: Punt[]): Klasse | null {
  const { afstand, rms } = meet(p)
  const bias = afstand >= DREMPEL.biasMin ? true : afstand <= DREMPEL.geenBiasMax ? false : null
  const breed = rms >= DREMPEL.breedMin ? true : rms <= DREMPEL.smalMax ? false : null
  if (bias === null || breed === null) return null
  return bias ? (breed ? 'beide' : 'bias') : breed ? 'imprecisie' : 'geen'
}

function bord(k: Klasse, rng: Rng): Bord {
  return tot(
    () => {
      const bias = k === 'beide' || k === 'bias'
      const breed = k === 'beide' || k === 'imprecisie'
      const hoek = tussen(0, 2 * Math.PI, rng)
      const r = bias ? tussen(0.45, breed ? 0.55 : 0.65, rng) : 0
      const sd = breed ? 0.21 : 0.055
      const n = geheel(10, 16, rng)
      const punten: Punt[] = Array.from({ length: n }, () => [rond(r * Math.cos(hoek) + sd * normaal(rng), 3), rond(r * Math.sin(hoek) + sd * normaal(rng), 3)])
      return { punten }
    },
    (b) => klasse(b.punten) === k && b.punten.every((q) => Math.hypot(q[0], q[1]) < 0.95),
  )
}

const NAAM: Record<Klasse, string> = {
  beide: 'Bias én imprecisie',
  bias: 'Alleen bias (systematische fout)',
  imprecisie: 'Alleen imprecisie (toevallige fout)',
  geen: 'Geen bias en geen imprecisie',
}
const OPLOSSING: Record<Klasse, string> = {
  beide: 'Een betere studieopzet én een grotere steekproef',
  bias: 'Een betere studieopzet (de systematische fout wegnemen)',
  imprecisie: 'Een grotere steekproef',
  geen: 'Niets: dit resultaat is precies en zonder bias',
}
const UITLEG: Record<Klasse, string> = {
  beide: 'Het midden van de wolk ligt naast de roos (bias) en de pijlen liggen ver uit elkaar (imprecisie).',
  bias: 'De pijlen liggen dicht bij elkaar (precies), maar hun midden ligt naast de roos: een systematische fout.',
  imprecisie: 'Het midden van de wolk ligt op de roos (geen bias), maar de pijlen liggen ver uit elkaar: toevallige fout.',
  geen: 'De pijlen liggen dicht bij elkaar én rond de roos: precies en valide.',
}
function waarom(gekozen: Klasse, juist: Klasse): string {
  const jb = juist === 'beide' || juist === 'bias'
  const ji = juist === 'beide' || juist === 'imprecisie'
  const gb = gekozen === 'beide' || gekozen === 'bias'
  const gi = gekozen === 'beide' || gekozen === 'imprecisie'
  const d: string[] = []
  if (gb !== jb) d.push(jb ? 'het midden van de pijlen ligt naast de roos, dus er is wel bias' : 'het midden van de pijlen ligt op de roos, dus er is geen bias')
  if (gi !== ji) d.push(ji ? 'de pijlen liggen ver uit elkaar, dus er is wel imprecisie' : 'de pijlen liggen dicht bij elkaar, dus er is geen imprecisie')
  const s = d.join(' en ')
  return s.charAt(0).toUpperCase() + s.slice(1) + '.'
}
const KLASSEN: Klasse[] = ['beide', 'bias', 'imprecisie', 'geen']
const sleutel = (b: Bord) => b.punten.map((q) => `${Math.round(q[0] * 20)},${Math.round(q[1] * 20)}`).join(';')

const TEKST_BEST = [
  {
    id: 'precisie',
    vraag: 'Een studie wordt voorgesteld als pijlen op een dartbord. Wat is het beste resultaat?',
    juist: 'Hoge precisie en hoge validiteit (geen bias)',
    fout: [
      ['Hoge precisie en lage validiteit', 'Precies maar met bias: je zit steeds even ver naast de roos. Een grotere steekproef lost dat niet op.'],
      ['Lage precisie en hoge validiteit', 'Geen bias, maar de pijlen liggen ver uit elkaar: toevallige fout.'],
      ['Lage precisie en lage validiteit', 'Dat is het slechtste geval: bias én imprecisie.'],
      ['Een zo groot mogelijke steekproef, ook als die bias heeft', 'Een grote steekproef verkleint alleen de toevallige fout; de bias blijft.'],
    ],
    uitleg: 'Best = precies (pijlen dicht bij elkaar) én valide (rond de roos, geen bias).',
    sectie: 'tbs11-bias-tegenover-imprecisie-roos',
    concepten: ['imprecisie', 'bias'],
  },
  {
    id: 'diagnostisch',
    vraag: 'Welke diagnostische test is de beste?',
    juist: 'Een test met een hoge sensitiviteit en een hoge specificiteit',
    fout: [
      ['Een test met een hoge sensitiviteit en een lage specificiteit', 'Dan zijn er veel vals-positieven.'],
      ['Een test met een lage sensitiviteit en een hoge specificiteit', 'Dan worden veel zieken gemist (vals-negatieven).'],
      ['Een test met een lage sensitiviteit en een lage specificiteit', 'Die test maakt veel fouten in beide richtingen.'],
    ],
    uitleg: 'Best = hoge sensitiviteit (weinig vals-negatieven) én hoge specificiteit (weinig vals-positieven).',
    sectie: 'tbs12-maten',
    concepten: ['sensitiviteit', 'specificiteit'],
  },
  {
    id: 'oplossing-bias',
    vraag: 'Hoe pak je bias (een systematische fout) in een studie aan?',
    juist: 'Met een betere studieopzet (bv. randomisatie, blindering)',
    fout: [
      ['Met een grotere steekproef', 'Een grotere steekproef verkleint de toevallige fout (imprecisie), niet de systematische.'],
      ['Met een kleiner significantieniveau α', 'α gaat over type I-fouten bij een toets, niet over een systematische fout in de opzet.'],
      ['Door de metingen te herhalen bij dezelfde opzet', 'Herhalen met dezelfde opzet herhaalt ook de bias.'],
    ],
    uitleg: 'Bias is systematisch: enkel een betere opzet helpt. Imprecisie is toevallig: daar helpt een grotere steekproef.',
    sectie: 'tbs11-bias-tegenover-imprecisie-roos',
    concepten: ['bias', 'imprecisie'],
  },
  {
    id: 'oplossing-imprecisie',
    vraag: 'Hoe pak je imprecisie (een toevallige fout) in een studie aan?',
    juist: 'Met een grotere steekproef',
    fout: [
      ['Met een betere studieopzet; de steekproefgrootte doet er niet toe', 'Een betere opzet neemt bias weg; de toevallige fout daalt pas met meer metingen.'],
      ['Door te blinderen', 'Blinderen voorkomt bias, niet de toevallige spreiding.'],
      ['Door te randomiseren', 'Randomisatie voorkomt bias door confounders, niet de toevallige spreiding.'],
    ],
    uitleg: 'Imprecisie is toevallig: een grotere steekproef verkleint ze (smaller betrouwbaarheidsinterval).',
    sectie: 'tbs11-bias-tegenover-imprecisie-roos',
    concepten: ['imprecisie'],
  },
]

export const roos: Generator = generator(
  { id: 'roos', naam: 'Roos: bias of imprecisie?', hoofdstuk: 11, blok: 'verbakel', vaardigheid: 'herkennen', concepten: ['imprecisie', 'bias'], sectie: 'tbs11-bias-tegenover-imprecisie-roos' },
  (rng) => {
    const modus = kies(['wat', 'wat', 'oplossing', 'best', 'tekst'] as const, rng)
    if (modus === 'tekst') {
      const t = kies(TEKST_BEST, rng)
      const fout = schud(t.fout, rng)
      return {
        variant: `tekst:${t.id}/${fout.slice(0, 3).map((f) => f[0].length).join('.')}`,
        stam: `**${t.vraag}**`,
        opties: vier({ tekst: t.juist }, fout.map(([tekst, w]) => ({ tekst, waarom: w }))),
        uitleg: t.uitleg,
        sectie: t.sectie,
        concepten: t.concepten,
        label: 'Roos: wat is het best?',
      }
    }
    if (modus === 'best') {
      const volgorde = schud(KLASSEN, rng)
      const borden = volgorde.map((k) => bord(k, rng))
      const L = 'ABCD'
      const juist = volgorde.indexOf('geen')
      const opties = volgorde.map((k, i) => ({ tekst: `Roos ${L[i]}`, juist: i === juist, waarom: i === juist ? undefined : `Roos ${L[i]}: ${NAAM[k].toLowerCase()}. ${UITLEG[k]}`, sleutel: k }))
      return {
        variant: `best/${volgorde.join(',')}/${borden.map(sleutel).join('|')}`,
        stam: 'Vier studies naar hetzelfde effect, voorgesteld als pijlen op een dartbord (de roos = de echte waarde).\n\n**Welke roos toont het beste resultaat?**',
        opties,
        vasteVolgorde: true,
        uitleg: 'Best = hoge precisie (pijlen dicht bij elkaar) zonder bias (rond de roos).',
        visual: { soort: 'roos', data: { borden, letters: true } satisfies RoosData },
        label: 'Roos: welke is het best?',
      }
    }
    const k = kies(KLASSEN, rng)
    const b = bord(k, rng)
    const andere = schud(KLASSEN.filter((x) => x !== k), rng)
    if (modus === 'oplossing') {
      return {
        variant: `opl:${k}/${sleutel(b)}`,
        stam: 'De pijlen tonen de resultaten van herhaalde studies; de roos is de echte waarde.\n\n**Wat zou dit resultaat verbeteren?**',
        opties: vier({ tekst: OPLOSSING[k], sleutel: k }, andere.map((x) => ({ tekst: OPLOSSING[x], sleutel: x, waarom: `${waarom(x, k)} ${UITLEG[k]}` }))),
        uitleg: `${UITLEG[k]} Bias → betere opzet; imprecisie → grotere steekproef.`,
        visual: { soort: 'roos', data: { borden: [b] } satisfies RoosData },
        label: 'Roos: oplossing',
      }
    }
    return {
      variant: `wat:${k}/${sleutel(b)}`,
      stam: 'De pijlen tonen de resultaten van herhaalde studies; de roos is de echte waarde.\n\n**Wat zie je?**',
      opties: vier({ tekst: NAAM[k], sleutel: k }, andere.map((x) => ({ tekst: NAAM[x], sleutel: x, waarom: waarom(x, k) }))),
      uitleg: UITLEG[k],
      visual: { soort: 'roos', data: { borden: [b] } satisfies RoosData },
      label: 'Roos',
    }
  },
)

export const ROOS_GENERATOREN = [roos]
