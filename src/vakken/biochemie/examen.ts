// Samenstellen van een biochemie-examen (50 meerkeuzevragen, giscorrectie).
import { shuffle, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { verdeel } from '../../lib/exam'
import { BIO_SPECS, BRUIKBARE_EXAMENVRAGEN, SPEC_BY_ID, maakBioVraag, type BioSpec } from './kaarten'
import { hoofdstukVanSectie } from './inhoud'
import { VAARDIGHEDEN, type Vaardigheid } from './types'

export type BioExamenConfig = {
  vak: 'biochemie'
  preset: 'echt' | 'examenvragen' | 'rekenen' | 'sessie'
  aantal: number
  duurMin: number
  /** Gewicht per vaardigheid. */
  verdeling: Record<Vaardigheid, number>
  /** Aandeel biochemie (H1–H10) in procent; de rest is moleculaire biologie (H16–H25). */
  biochemie: number
  /** Voor preset "sessie": welk oud examen. */
  sessie?: string
}

export const STANDAARD_VERDELING: Record<Vaardigheid, number> = {
  feiten: 41,
  paden: 10,
  regulatie: 15,
  rekenen: 10,
  sequenties: 8,
  experimenten: 8,
  grafieken: 8,
}

export const SESSIES = [...new Set(BRUIKBARE_EXAMENVRAGEN.map((v) => v.sessie))]

const isBiochemie = (s: BioSpec) => Number(hoofdstukVanSectie(s.sectie).slice(1)) <= 10

/** Alleen kaarten die een meerkeuzevraag opleveren. */
const MC_KAARTEN = BIO_SPECS.filter((s) => {
  if (s.kaartSoort === 'netwerk' || s.kaartSoort === 'callout') return false
  if (s.kaartSoort === 'pad') return /:(enzym|product|protonen)|^bc:klasse/.test(s.id)
  if (s.kaartSoort === 'examen') {
    const v = BRUIKBARE_EXAMENVRAGEN.find((x) => `bc:ex:${x.id}` === s.id)!
    return v.opties.length >= 3 && v.juist.length > 0
  }
  return true
})

export function bouwBioExamen(cfg: BioExamenConfig, rng: Rng = Math.random): Vraag[] {
  if (cfg.preset === 'sessie') {
    return BRUIKBARE_EXAMENVRAGEN.filter((v) => v.sessie === cfg.sessie && v.opties.length >= 2 && v.juist.length)
      .sort((a, b) => a.nr - b.nr)
      .map((v) => maakBioVraag(SPEC_BY_ID.get(`bc:ex:${v.id}`)!, { rng })!)
  }

  const pool = MC_KAARTEN.filter((s) => (cfg.preset === 'examenvragen' ? s.kaartSoort === 'examen' : cfg.preset !== 'rekenen' || s.soort !== 'feiten'))
  const vaardigheden = VAARDIGHEDEN.filter((v) => cfg.preset !== 'rekenen' || v !== 'feiten')
  const aantallen = verdeel(cfg.aantal, cfg.verdeling, vaardigheden)

  // 25–33 % "welke klopt niet" en ongeveer 10 % twee stellingen
  let nogNiet = Math.round(cfg.aantal * 0.28)
  let nogStellingen = Math.round(cfg.aantal * 0.1)
  let nogBio = Math.round((cfg.aantal * cfg.biochemie) / 100)
  let nogMol = cfg.aantal - nogBio

  const uit: Vraag[] = []
  const gebruikt = new Map<string, number>()
  const teksten = new Set<string>()

  const voeg = (s: BioSpec): boolean => {
    const opties: MaakOpties = { rng }
    if (s.kaartSoort === 'stelling') opties.bioVorm = nogNiet > 0 ? 'niet' : nogStellingen > 0 ? 'stellingen' : rng() < 0.6 ? 'klopt' : 'invul'
    const v = maakBioVraag(s, opties)
    if (!v || v.vorm !== 'mc' || (v.opties?.length ?? 0) < 3) return false
    const sleutel = `${v.prompt}|${v.sub ?? ''}|${v.opties!.map((o) => o.tekst).sort().join()}`
    if (teksten.has(sleutel)) return false
    teksten.add(sleutel)
    gebruikt.set(s.id, (gebruikt.get(s.id) ?? 0) + 1)
    if (v.typeLabel === 'Welke klopt NIET?' || /\b(NIET|niet juist|niet correct|FOUT)\b/.test(v.prompt)) nogNiet--
    if (v.typeLabel === 'Twee stellingen') nogStellingen--
    if (isBiochemie(s)) nogBio--
    else nogMol--
    uit.push(v)
    return true
  }

  const trek = (kandidaten: BioSpec[], n: number) => {
    // echte examenvragen ongeveer de helft; verder gevarieerd
    const echt = shuffle(kandidaten.filter((s) => s.kaartSoort === 'examen'), rng)
    const gemaakt = shuffle(kandidaten.filter((s) => s.kaartSoort !== 'examen'), rng)
    let over = n
    while (over > 0 && (echt.length || gemaakt.length)) {
      const wilBio = nogBio >= nogMol
      const eerst = rng() < 0.5 ? [echt, gemaakt] : [gemaakt, echt]
      let kandidaat: BioSpec | undefined
      for (const lijst of eerst) {
        const i = lijst.findIndex((s) => isBiochemie(s) === wilBio)
        if (i >= 0) { kandidaat = lijst.splice(i, 1)[0]; break }
      }
      kandidaat ??= (eerst[0].length ? eerst[0] : eerst[1]).shift()
      if (kandidaat && voeg(kandidaat)) over--
    }
    return over
  }

  let tekort = 0
  for (const v of vaardigheden) tekort += trek(pool.filter((s) => s.soort === v), aantallen[v])
  // te weinig vragen van een soort: opgaven met willekeurige getallen mogen nog eens
  if (tekort > 0) tekort = trek(pool.filter((s) => s.kaartSoort === 'generator' && !/^bc:gen:exp-(?!lac)/.test(s.id) && (gebruikt.get(s.id) ?? 0) < 2), tekort)
  if (tekort > 0) trek(pool.filter((s) => !gebruikt.has(s.id)), tekort)

  return shuffle(uit, rng)
}

/** Verwachte score met giscorrectie, uit de laatste examens (recentste zwaarst). */
export function voorspeldeScore(procenten: number[]): number | null {
  const laatste = procenten.slice(-3)
  if (!laatste.length) return null
  const gewichten = laatste.map((_, i) => i + 1)
  const som = laatste.reduce((s, p, i) => s + p * gewichten[i], 0)
  return Math.round((som / gewichten.reduce((a, b) => a + b, 0)) * 10) / 10
}
