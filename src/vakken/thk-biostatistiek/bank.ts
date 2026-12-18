// De geïmporteerde vragenbank (data/*.json, geschreven door scripts/thk-biostat/import.mjs; niet met de hand aanpassen)
// en de kaarten die eruit volgen. Alleen laden vanuit de luie pagina's of via import() (VakkenPage): de bank zit dan
// in een aparte chunk, niet in de hoofdbundel.
import ruwBank from './data/bank.json'
import ruwConcepten from './data/concepten.json'
import ruwOud from './data/oud.json'
import ruwPico from './data/pico.json'
import ruwScenarios from './data/scenarios.json'
import ruwStellingen from './data/stellingen.json'
import { GENERATOREN } from './gen'
import { bouwKaarten, type Data } from './kaarten'

export const DATA: Data = {
  bank: ruwBank as unknown as Data['bank'],
  stellingen: ruwStellingen as unknown as Data['stellingen'],
  scenarios: ruwScenarios as unknown as Data['scenarios'],
  pico: ruwPico as unknown as Data['pico'],
  oud: ruwOud as unknown as Data['oud'],
  concepten: ruwConcepten as unknown as Data['concepten'],
}
export const K = bouwKaarten(DATA, GENERATOREN)
