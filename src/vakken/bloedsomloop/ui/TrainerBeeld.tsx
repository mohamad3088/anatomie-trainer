// De tekening van elke trainer (tekenBeeld), voor sessie, oefenen en proefexamen. Leest alleen uit de trainermappen.
// Pijltjes heeft zijn tekenBeeld niet geëxporteerd: hier dezelfde drie regels met zijn Netwerk-tekening.
import type { TekenBeeld } from '../trainers/OefenOpgave'
import type { TrainerNaam } from '../trainers/types'
import { tekenBeeld as tekenAnatomie } from '../trainers/anatomie/ui/teken'
import { tekenEcg } from '../trainers/ecg/ui/Beeld'
import { tekenFunctiecurves } from '../trainers/functiecurves/ui/Functiegrafiek'
import { tekenHartcyclus } from '../trainers/hartcyclus/ui/Beeld'
import { tekenBeeld as tekenHemostase } from '../trainers/hemostase/ui/Beeld'
import type { VarId } from '../trainers/pijltjes/model'
import Netwerk from '../trainers/pijltjes/ui/Netwerk'
import { tekenBeeld as tekenRekenen } from '../trainers/rekenen/ui/Schema'

const tekenPijltjes: TekenBeeld = (beeld, ctx) => {
  if (beeld.soort !== 'netwerk') return null
  const b = beeld as unknown as { scenario: string; fase: string; vraag: VarId[] }
  return <Netwerk scenario={b.scenario} fase={b.fase} vraag={b.vraag} toon={ctx.klaar ? undefined : 0} />
}

export const TEKEN: Record<TrainerNaam, TekenBeeld> = {
  ecg: tekenEcg,
  hartcyclus: tekenHartcyclus,
  functiecurves: tekenFunctiecurves,
  rekenen: tekenRekenen,
  pijltjes: tekenPijltjes,
  hemostase: tekenHemostase,
  anatomie: tekenAnatomie,
}
