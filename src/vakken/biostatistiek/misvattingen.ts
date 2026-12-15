// "Welke klopt niet?" en "welke klopt?" uit de groepen juiste en foute uitspraken van de bank (data/misvattingen.json).
import { shuffle, type Rng } from '../../lib/questions'
import { kies } from '../celbiologie/basis'
import { conceptLabel } from './concepten'
import type { Groep } from './schema'
import type { Opgave } from './types'

/** Sleutel van een foute uitspraak; onder deze sleutel telt het misvattingenrapport. */
export const misSleutel = (g: Groep, i: number) => `${g.id}#${i}`

export function misTekst(sleutel: string, groepen: Groep[]): { fout: string; waarom: string; concept: Groep['concept'] } | null {
  const [id, i] = sleutel.split('#')
  const g = groepen.find((x) => x.id === id)
  const s = g?.fout[Number(i)]
  return g && s ? { fout: s.tekst, waarom: s.waarom, concept: g.concept } : null
}

type Rij = { tekst: string; waarom: string; juist: boolean; concept: Groep['concept']; mis?: string }

const STOPWOORDEN = new Set('de het een en of van in op bij met dat die dit deze is zijn wordt worden te om als dan ook je er aan voor door uit naar over onder tot per kan mag moet wel niet geen'.split(' '))
const woorden = (t: string) => new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
const overlap = (a: Set<string>, b: Set<string>) => {
  const samen = [...a].filter((x) => b.has(x)).length
  return samen / (a.size + b.size - samen || 1)
}

/**
 * Een juiste en een foute uitspraak die bijna elkaars spiegelbeeld zijn (zelfde zin, ander woord).
 * Samen in een vraag verraden ze waar het antwoord zit, dus dat mag nooit.
 */
export function isSpiegel(a: string, b: string): boolean {
  const x = woorden(a)
  const y = woorden(b)
  const inhoud = (s: Set<string>) => new Set([...s].filter((w) => !STOPWOORDEN.has(w)))
  return overlap(x, y) >= 0.29 || overlap(inhoud(x), inhoud(y)) >= 0.25
}

const rijen = (x: Groep, soort: 'juist' | 'fout'): Rij[] =>
  x[soort].map((s, i) => ({ tekst: s.tekst, waarom: s.waarom, juist: soort === 'juist', concept: x.concept, mis: soort === 'fout' ? misSleutel(x, i) : undefined }))

/**
 * n uitspraken van de groep zelf die geen spiegelbeeld van `tegen` zijn, zo nodig aangevuld met die van
 * verwante groepen (zelfde concept, dan zelfde hoofdstuk, dan de rest).
 */
function voorraad(g: Groep, alle: Groep[], soort: 'juist' | 'fout', n: number, tegen: string, rng: Rng): Rij[] {
  const anderen = alle.filter((x) => x.id !== g.id)
  const kringen = [
    [g],
    anderen.filter((x) => x.concept === g.concept),
    anderen.filter((x) => x.concept !== g.concept && x.hoofdstuk === g.hoofdstuk),
    anderen.filter((x) => x.concept !== g.concept && x.hoofdstuk !== g.hoofdstuk),
  ]
  const lijst: Rij[] = []
  for (const kring of kringen) {
    if (lijst.length >= n) break
    for (const s of shuffle(kring.flatMap((x) => rijen(x, soort)), rng))
      if (lijst.length < n && !isSpiegel(s.tekst, tegen) && !lijst.some((y) => y.tekst === s.tekst)) lijst.push(s)
  }
  return lijst
}

export function misOpgave(g: Groep, alle: Groep[], rng: Rng): Opgave {
  // "niet" is de examenklassieker en komt het vaakst, als de groep er genoeg juiste uitspraken voor heeft
  const kanNiet = g.juist.length >= 3
  const kanWel = g.fout.length >= 3
  const niet = kanNiet && kanWel ? rng() < 0.65 : kanNiet || !kanWel
  const een = kies(rijen(g, niet ? 'fout' : 'juist'), rng)
  const drie = voorraad(g, alle, niet ? 'juist' : 'fout', 3, een.tekst, rng)
  const rij = [een, ...drie]
  const welke = `welke uitspraak is ${niet ? 'NIET juist' : 'juist'}?`
  return {
    // komt er een uitspraak van een ander onderwerp bij, dan noemt de stam geen onderwerp
    vraag: drie.every((x) => x.concept === g.concept) ? `${conceptLabel(g.concept)}: ${welke}` : `W${welke.slice(1)}`,
    opties: rij.map((x) => ({
      tekst: x.tekst,
      juist: x === een,
      waarom: x.juist ? `Deze uitspraak klopt. ${x.waarom}`.trim() : `Deze uitspraak klopt niet. ${x.waarom}`.trim(),
      // bij "klopt niet" is de denkfout: een juiste uitspraak afwijzen of de foute niet zien; alleen foute uitspraken tellen
      mis: x === een ? undefined : x.juist ? (niet ? een.mis : undefined) : x.mis,
    })),
    uitleg: [`${niet ? 'Fout' : 'Juist'}: “${een.tekst}” ${een.waarom}`.trim()],
  }
}
