// Alle chemiegeneratoren. Een nieuw bestand hier toevoegen; id's (`ch:gen:<naam>`) nooit hernoemen (voortgang).
// De generatoren van H1–H5 staan in gen/struct/ (GEN_STRUCTUUR).
import type { Generator } from './basis'
import { LECHATELIER_GENERATOREN } from './lechatelier'
import { THERMO_GENERATOREN } from './thermo'
import { ZUURBASE_GENERATOREN } from './zuurbase'
import { OPLOSSINGEN_GENERATOREN } from './oplossingen'
import { FORMULE_GENERATOREN } from './formules'
import { GEN_STRUCTUUR } from './struct'
import type { Opgave } from '../types'

export type { Generator } from './basis'

/**
 * Standaardmisvatting per structuurgenerator (H1–H5): een foute optie zonder eigen `misvatting` krijgt die van zijn
 * generator, zodat elke foute optie een benoemde misvatting heeft (rapport: terugkerende misvattingen).
 * Ids uit de misvattingenbank of uit `EXTRA` in misvattingen.ts.
 */
export const STANDAARD_MISVATTING: Record<string, string> = {
  'pse-trend': 'trend-omgekeerd', configuratie: 'configuratie-verkeerd', kwantumgetallen: 'kwantumgetallen-verwisseld', foton: 'foton-verkeerd',
  bindingstype: 'bindingstype-verwisseld', rooster: 'roosterenergie-verkeerd', 'ion-begrip': 'roosterenergie-verkeerd',
  'fd-gebied': 'fasediagram-misgelezen', 'fd-samenstelling': 'fasediagram-misgelezen', 'fd-hefboom': 'hefboom-verwisseld', 'fd-afkoelen': 'fasediagram-misgelezen',
  'fd-microstructuur': 'fasen-vs-microstructuur', 'aghg-vloeibaar-hg': 'fasediagram-misgelezen', 'aghg-minimum-ag': 'minimum-zilver', 'fd-eutecticum': 'fasediagram-misgelezen',
  'fd-stelling-fout': 'fasediagram-misgelezen',
  metaalbehandeling: 'metaal-verward', stapeling: 'metaal-verward', karaat: 'metaal-verward', amalgaam: 'metaal-verward', niti: 'metaal-verward', 'hume-rothery': 'metaal-verward',
  'mol-hybridisatie': 'structuur-misgelezen', 'mol-tellen': 'structuur-misgelezen', 'mol-vlak': 'structuur-misgelezen', 'mol-mesomerie': 'structuur-misgelezen', 'vbt-begrip': 'structuur-misgelezen',
  'mo-diatoom': 'mo-verkeerd-gevuld', 'mo-rangschik': 'mo-verkeerd-gevuld',
  'kleur-conjugatie': 'kleur-licht-verward', 'kleur-complementair': 'kleur-is-geabsorbeerd', 'lambda-energie': 'foton-verkeerd', bleaching: 'kleur-licht-verward',
  jablonski: 'absorptie-fluorescentie-verward', stokes: 'absorptie-fluorescentie-verward', fluorescentie: 'absorptie-fluorescentie-verward',
  'pt-pijl': 'pt-misgelezen', 'pt-punt': 'pt-misgelezen', gaswet: 'gaswet-verkeerd',
  'kookpunt-rangschik': 'interactie-verkeerd', interactie: 'interactie-verkeerd', 'h5-begrip': 'interactie-verkeerd', 'alcohol-oplosbaar': 'interactie-verkeerd',
}

/**
 * Structuuropgave gelijkgetrokken met de regels van de rekengeneratoren: elke foute optie een misvatting, en minstens
 * drie redeneerstappen (anders komt het besluit als laatste stap erbij, zodat "stappen ordenen" kan).
 */
export function gelijkgetrokken(o: Opgave, standaard: string): Opgave {
  const opties = o.opties.map((x) => (x.juist || x.misvatting ? x : { ...x, misvatting: standaard }))
  let stappen = o.stappen
  if (new Set(stappen).size < 3) {
    const juist = o.opties.filter((x) => x.juist).map((x) => x.tekst).join('; ')
    stappen = [...new Set(stappen), `Besluit: ${juist}.`]
    if (stappen.length < 3) stappen = ['Lees wat gevraagd wordt en welk principe erbij hoort.', ...stappen]
  }
  return { ...o, opties, stappen }
}

const STRUCTUUR: Generator[] = GEN_STRUCTUUR.map((g) => {
  const standaard = STANDAARD_MISVATTING[g.id.slice('ch:gen:'.length)] ?? 'formule-verwisseld'
  return { ...g, maak: (rng, m) => gelijkgetrokken(g.maak(rng, m), standaard) }
})

export const GENERATOREN: Generator[] = [...LECHATELIER_GENERATOREN, ...THERMO_GENERATOREN, ...ZUURBASE_GENERATOREN, ...OPLOSSINGEN_GENERATOREN, ...FORMULE_GENERATOREN, ...STRUCTUUR]
