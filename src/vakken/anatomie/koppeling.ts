// Welke vraagkaarten horen bij een stuk van de samenvatting: kaarten van structuren die er met naam in staan.
import type { Ctx, KaartSpec } from '../../lib/questions'
import { SECTIES, deelVan, fragmenten, plat } from './inhoud'

export function specsVanSectie(sectie: string, specs: KaartSpec[], ctx: Ctx): KaartSpec[] {
  const s = SECTIES.get(sectie)
  const deel = deelVan(sectie)
  if (!s || !deel) return []
  const tekst = plat([s.titel, ...s.blokken.flatMap(fragmenten)].join(' ')).toLowerCase()
  return specs.filter((k) => {
    if (k.hoofdstuk !== deel.id || !k.structuurId) return false
    const naam = ctx.byId.get(k.structuurId)?.naam.toLowerCase()
    return !!naam && tekst.includes(naam)
  })
}
