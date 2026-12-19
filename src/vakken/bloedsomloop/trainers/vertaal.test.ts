// Elke instelling uit data/oud.json ("Maak een vergelijkbare vraag" op /bloed/oud) moet in de trainer op een eigen,
// beperkte set generatoren uitkomen (of op de tekenmodus van functiecurves), niet stil op "alles".
import { describe, expect, it } from 'vitest'
import ruwOud from '../data/oud.json'
import { trainerLink } from '../kaarten'
import * as anatomie from './anatomie/generatoren'
import { generatorenVoor as anatomieVoor } from './anatomie/instelling'
import { mulberry32 } from './basis'
import * as ecg from './ecg/generatoren'
import * as functiecurves from './functiecurves/generatoren'
import * as hartcyclus from './hartcyclus/generatoren'
import * as hemostase from './hemostase/generatoren'
import * as pijltjes from './pijltjes/generatoren'
import { scenariosVoor } from './pijltjes/model'
import * as rekenen from './rekenen/generatoren'
import { controleerOpgave, type Generator, type Moeilijkheid } from './types'
import { VERTAAL, instellingSleutel } from './vertaal'

type Uitkomst = { lijst: Generator[]; beperkt: boolean }
const UITKOMST: Record<string, (s: string) => Uitkomst> = {
  ecg: (s) => { const r = ecg.generatorenVoor(s); return { lijst: r.lijst, beperkt: !!r.titel } },
  anatomie: (s) => { const r = anatomieVoor(s); return { lijst: r.lijst, beperkt: !!r.titel && r.lijst.length < anatomie.GENERATOREN.length } },
  rekenen: (s) => { const l = rekenen.generatorenVoor(s); return { lijst: l, beperkt: !!rekenen.INSTELLINGEN[s.toLowerCase()] } },
  hemostase: (s) => { const l = hemostase.generatorenVoor(s); return { lijst: l, beperkt: l !== hemostase.GENERATOREN } },
  hartcyclus: (s) => { const l = hartcyclus.generatorenVoor(s); return { lijst: l ?? hartcyclus.GENERATOREN, beperkt: !!l } },
  functiecurves: (s) => { const r = functiecurves.instelling(s); return { lijst: r.generatoren, beperkt: !!r.tekenen || r.generatoren !== functiecurves.GENERATOREN } },
  pijltjes: (s) => ({ lijst: pijltjes.generatorenVoor(s), beperkt: scenariosVoor(s).length > 0 }),
}

const oud = (ruwOud as { vragen: { id: string; trainer: { naam: string; instelling: string } | null }[] }).vragen
const paren = [...new Map(oud.filter((v) => v.trainer).map((v) => [`${v.trainer!.naam}|${v.trainer!.instelling}`, v.trainer!])).values()]

describe('instellingen uit oud.json', () => {
  it('er zijn knoppen naar de trainers', () => {
    expect(paren.length).toBeGreaterThan(40)
  })

  it.each(paren.map((t) => [t.naam, t.instelling] as const))('%s: %s', (naam, instelling) => {
    expect(Object.keys(UITKOMST)).toContain(naam)
    const sleutel = instellingSleutel(naam, instelling)
    const u = UITKOMST[naam](sleutel)
    expect(u.beperkt, `"${instelling}" → "${sleutel}" wordt niet herkend`).toBe(true)
    expect(u.lijst.length).toBeGreaterThan(0)
    for (const g of u.lijst) {
      for (let seed = 1; seed <= 15; seed++) {
        const o = g.maak(mulberry32(seed * 7919), ((seed % 3) + 1) as Moeilijkheid)
        expect(controleerOpgave(o), `${g.naam} seed ${seed}`).toEqual([])
      }
    }
    expect(trainerLink({ naam, instelling })).toBe(`/bloed/${naam}?instelling=${encodeURIComponent(sleutel)}`)
  })

  it('de tabel bevat geen instellingen die niet (meer) in oud.json staan', () => {
    const inOud = new Set(paren.map((t) => `${t.naam}|${t.instelling}`))
    for (const [naam, regels] of Object.entries(VERTAAL)) for (const k of Object.keys(regels)) expect(inOud.has(`${naam}|${k}`), `${naam}|${k}`).toBe(true)
  })
})
