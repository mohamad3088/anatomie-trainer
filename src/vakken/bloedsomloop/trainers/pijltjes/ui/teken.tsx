// De tekening van de pijltjestrainer (tekenBeeld): het oorzaak-gevolgnetwerk. Gebruikt door de trainerpagina en
// door sessie, oefenen en proefexamen (ui/TrainerBeeld.tsx).
import type { TekenBeeld } from '../../OefenOpgave'
import type { VarId } from '../model'
import Netwerk from './Netwerk'

export const tekenPijltjes: TekenBeeld = (beeld, ctx) => {
  if (beeld.soort !== 'netwerk') return null
  const b = beeld as unknown as { scenario: string; fase: string; vraag: VarId[] }
  return <Netwerk scenario={b.scenario} fase={b.fase} vraag={b.vraag} toon={ctx.klaar ? undefined : 0} />
}
