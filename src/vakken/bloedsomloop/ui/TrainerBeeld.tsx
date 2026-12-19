// De tekening van elke trainer (tekenBeeld), voor sessie, oefenen en proefexamen. Leest alleen uit de trainermappen.
import type { TekenBeeld } from '../trainers/OefenOpgave'
import type { TrainerNaam } from '../trainers/types'
import { tekenBeeld as tekenAnatomie } from '../trainers/anatomie/ui/teken'
import { tekenEcg } from '../trainers/ecg/ui/Beeld'
import { tekenFunctiecurves } from '../trainers/functiecurves/ui/Functiegrafiek'
import { tekenHartcyclus } from '../trainers/hartcyclus/ui/Beeld'
import { tekenBeeld as tekenHemostase } from '../trainers/hemostase/ui/Beeld'
import { tekenPijltjes } from '../trainers/pijltjes/ui/teken'
import { tekenBeeld as tekenRekenen } from '../trainers/rekenen/ui/Schema'

export const TEKEN: Record<TrainerNaam, TekenBeeld> = {
  ecg: tekenEcg,
  hartcyclus: tekenHartcyclus,
  functiecurves: tekenFunctiecurves,
  rekenen: tekenRekenen,
  pijltjes: tekenPijltjes,
  hemostase: tekenHemostase,
  anatomie: tekenAnatomie,
}
