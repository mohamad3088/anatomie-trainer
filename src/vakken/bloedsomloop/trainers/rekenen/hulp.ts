// Hulpjes voor de generatoren van de rekentrainer: een generator bouwen uit delen (stappen + slotvraag),
// getalantwoorden met benoemde rekenfouten en de vaste namen van de typische fouten.
import { getal, metHerkansing } from '../basis'
import { kaartId, type Antwoord, type Beeld, type GetalAntwoord, type Json, type Generator, type Moeilijkheid, type Opgave, type Rng, type Stap, type Vaardigheid } from '../types'
import { decimalenVoor } from './model'

/** Eén (deel)vraag; de laatste van de lijst is de slotvraag (hoofdvraag). */
export type Deel = Antwoord & { vraag: string; uitleg: string; punten?: number }
export type Kern = {
  delen: Deel[]
  /** Gegevens voor de tekening en de herberekening; velden die undefined zijn vallen weg. */
  beeld: { soort: string; [k: string]: Json | undefined }
  /** casustekst die vóór de eerste vraag komt */
  casus?: string
  sectie?: string
  vaardigheid?: Vaardigheid
}

export const SECTIE = {
  basis: 'bl10-basisgrootheden-druk-debiet-weerstand',
  poiseuille: 'bl10-laminaire-constante-stroming-de-wet-van-poiseuil',
  serie: 'bl10-vaatbedden-in-serie-en-parallel',
  reynolds: 'bl10-laminaire-en-turbulente-stroming',
  continuiteit: 'bl10-de-continuiteitsvergelijking',
  bernoulli: 'bl10-bernoulli-druk-en-snelheid',
  stenose: 'bl10-stenoses',
  hydro: 'bl10-drie-soorten-drukgradienten',
  cvd: 'bl10-toepassing-de-centraal-veneuze-druk-schatten-aan',
  schuif: 'bl10-schuifspanning-op-de-vaatwand',
  laplace: 'bl11-spanning-in-de-wand-de-wet-van-laplace',
  aortaVc: 'bl11-spanningskracht-en-straal-aorta-tegenover-vena-c',
  windketel: 'bl11-het-windketeleffect',
  toepassing: 'bl11-toepassingsoefeningen',
  coarctatie: 'bl11-probleem-1-coarctatio-aortae',
  stresstest: 'bl11-probleem-3-de-stresstest-bij-coronaire-stenose',
  map: 'bl1-de-gemiddelde-arteriele-bloeddruk-map',
  svr: 'bl1-de-systeemvasculaire-weerstand-svr',
  co: 'bl1-cardiac-output-hartdebiet',
  fick: 'bl6-4-flow-meten',
  ef: 'bl6-1-volumes-meten-co-ci-ef',
} as const

/** Typische rekenfouten (de tekst die de student ziet bij een fout antwoord). */
export const F = {
  diameter: 'Diameter gebruikt als straal: r = d/2 vergeten.',
  straalGegeven: 'Je gaf de straal; gevraagd was de diameter.',
  r2: 'r² in plaats van r⁴ gebruikt.',
  mmHg: 'mmHg niet omgezet naar Pa (1 mmHg = 133 Pa).',
  pa: 'Het resultaat in Pa gelaten: nog delen door 133 voor mmHg.',
  zestig: 'De factor 60 (per minuut ↔ per seconde) vergeten.',
  cP: 'Viscositeit niet omgezet: 1 cP = 0,001 Pa·s (3,2 cP = 0,0032 Pa·s).',
  poise: 'Poise niet omgezet: 1 P = 0,1 Pa·s.',
  cm: 'Centimeter niet omgezet naar meter.',
  mm: 'Millimeter niet omgezet naar meter.',
  half: 'De factor ½ van Bernoulli vergeten.',
  omgekeerd: 'Verhouding omgekeerd.',
  dl: 'ml/dl niet omgezet naar ml/l (× 10).',
} as const

/** Getalantwoord met ± 3 beduidende cijfers in de weergave en standaard 3 % marge. */
export function getalA(juist: number, eenheid: string | undefined, fouten: { waarde: number; fout: string }[] = [], cijfers = 3): GetalAntwoord {
  return getal(juist, { eenheid, decimalen: decimalenVoor(juist, cijfers), fouten })
}

/** Generator uit een `maak` die delen geeft: alle delen behalve de laatste worden stappen met deelpunten. */
export function maakGenerator(naam: string, concept: string, titel: string, sectie: string, maak: (rng: Rng, m: Moeilijkheid) => Kern): Generator {
  return {
    naam, trainer: 'rekenen', concept, titel, sectie,
    maak: (rng, m) => {
      const k = metHerkansing(() => maak(rng, m))
      const delen = k.delen.map((d, i) => (i === 0 && k.casus ? { ...d, vraag: `${k.casus}\n\n${d.vraag}` } : d))
      const slot = delen[delen.length - 1]
      const stappen = delen.slice(0, -1).map((d) => ({ ...d, punten: d.punten ?? 1 }) as Stap)
      const { punten, ...rest } = slot
      const o = { ...rest, id: kaartId(naam), trainer: 'rekenen', concept, sectie: k.sectie ?? sectie, vaardigheid: k.vaardigheid ?? 'rekenen', moeilijkheid: m, beeld: JSON.parse(JSON.stringify(k.beeld)) as Beeld } as Opgave
      if (stappen.length) {
        o.stappen = stappen
        o.punten = punten ?? 2
      }
      return o
    },
  }
}
