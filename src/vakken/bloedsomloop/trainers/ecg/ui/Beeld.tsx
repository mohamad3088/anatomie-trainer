// tekenBeeld van de ECG-trainer: kiest de tekening op `beeld.soort` (ecg-papier of hexaxiaal schema).
import type { TekenBeeld } from '../../OefenOpgave'
import type { EcgBeeld, HexBeeld } from '../model'
import Hexaxiaal, { SectorLegende } from './Hexaxiaal'
import Papier from './Papier'

export const tekenEcg: TekenBeeld = (beeld, ctx) => {
  if (beeld.soort === 'hexaxiaal') {
    const b = beeld as unknown as HexBeeld
    return <div className="space-y-1"><Hexaxiaal as={b.as} toonAs={b.toonAs} /><SectorLegende /></div>
  }
  if (beeld.soort === 'ecg') {
    const juist = ctx.deel.vorm === 'aanklik' ? ctx.deel.juist : undefined
    return <Papier beeld={beeld as unknown as EcgBeeld} kies={ctx.kies} klaar={ctx.klaar} gekozen={ctx.gekozen} juist={juist} />
  }
  return null
}
