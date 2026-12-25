// Vaste vragen in de stijl van de oude examens. De inhoud komt uit scripts/cel/stijl.ts (data/stijl.json, niet met de
// hand aanpassen). Dit bestand is groot: importeer het alleen vanuit pagina's die vragen tonen (en in tests).
import { mulberry32, type Vraag } from '../../lib/questions'
import { STELLING_OPTIES, volgordeVraag } from './basis'
import { naarVraag } from './bouw'
import ruw from './data/stijl.json'
import { bronVan, nummerVanSectie } from './inhoud'
import { zetStijlMaker } from './kaarten'
import type { CelVisual, Opgave, Optie, Vaardigheid, VraagVorm } from './types'

export type StijlVraag = {
  id: string
  sectie: string
  vaardigheid: Vaardigheid
  vorm: VraagVorm
  /** examen waarvan de aanpak komt */
  van: string
  klassieker?: string
  vraag: string
  sub?: string
  visual?: CelVisual
  opties?: Optie[]
  stellingen?: [{ tekst: string; waar: boolean; waarom: string }, { tekst: string; waar: boolean; waarom: string }]
  stappen?: string[]
  uitleg: string[]
  vast?: boolean
  teControleren?: string
}
export const STIJLVRAGEN = ruw as unknown as StijlVraag[]
const PER_ID = new Map(STIJLVRAGEN.map((v) => [v.id, v]))

export function stijlOpgave(v: StijlVraag, rng: () => number): Opgave {
  const rest = { visual: v.visual, teControleren: v.teControleren }
  if (v.stappen) return { ...volgordeVraag(v.stappen, v.vraag, rng, v.uitleg), ...rest }
  if (v.stellingen) {
    const [a, b] = v.stellingen
    const juist = a.waar ? (b.waar ? 2 : 0) : b.waar ? 1 : 3
    return {
      vorm: 'stellingen',
      vraag: v.vraag,
      sub: [v.sub, `Stelling 1: ${a.tekst}`, `Stelling 2: ${b.tekst}`].filter(Boolean).join('\n'),
      vast: true,
      opties: STELLING_OPTIES.map((tekst, i) => ({ tekst, juist: i === juist })),
      uitleg: [...[a, b].map((s, i) => `Stelling ${i + 1} is ${s.waar ? 'juist' : 'fout'}: ${s.waarom}`), ...v.uitleg],
      ...rest,
    }
  }
  return { vorm: v.vorm, vraag: v.vraag, sub: v.sub, vast: v.vast, opties: v.opties!, uitleg: v.uitleg, ...rest }
}

zetStijlMaker((id, opt): Vraag | null => {
  const v = PER_ID.get(id)
  if (!v) return null
  const rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  return naarVraag(
    stijlOpgave(v, rng),
    { kaartId: `cb:stijl:${v.id}`, hoofdstuk: nummerVanSectie(v.sectie), vaardigheid: v.vaardigheid, label: 'Nieuwe vraag in examenstijl', sectie: v.sectie, bron: `${bronVan(v.sectie)}${v.van ? ` · aanpak van ${v.van}` : ''}` },
    rng,
    opt,
  )
})
