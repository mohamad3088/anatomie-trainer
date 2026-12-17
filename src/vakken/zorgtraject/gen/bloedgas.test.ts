// Bloedgas: de waarden moeten kloppen met Henderson-Hasselbalch, de anion gap en de compensatieformules van H13.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { MARGE, OORZAAK_IDS, anionGap, kStatus, maakBloedgasVoor, naStatus, ph, phStatus, verwacht } from './bloedgas'

const juist = (o: ReturnType<typeof maakBloedgasVoor>, i: number) => o.stappen[i].opties.find((x) => x.juist)!.tekst

describe('zorgtraject: bloedgas', () => {
  it('lescasus H13 (aorta-interponaat): AG 31,2 en adequate compensatie', () => {
    expect(anionGap(140, 5.2, 102, 12)).toBeCloseTo(31.2, 5)
    expect(verwacht.macPaco2(12)).toBeCloseTo(25.6, 5)
    expect(Math.abs(27 - verwacht.macPaco2(12))).toBeLessThanOrEqual(MARGE)
    expect(ph(12, 27)).toBeCloseTo(7.27, 1)
  })
  it('normale waarden geven pH 7,40', () => expect(ph(24, 40)).toBeCloseTo(7.4, 2))

  for (const id of OORZAAK_IDS)
    it(`${id}: 200 seeds rekenen na`, () => {
      for (let seed = 1; seed <= 200; seed++) {
        const o = maakBloedgasVoor(id, mulberry32(seed * 7 + id.length))
        const d = o.data as Record<string, number & string & boolean>
        const ctx = `${id} seed ${seed}`
        // Henderson-Hasselbalch klopt met de getoonde (afgeronde) waarden
        expect(Math.abs(ph(d.hco3, d.paco2) - d.pH), ctx).toBeLessThanOrEqual(0.005 + 1e-9)
        // realistisch
        expect(d.pH).toBeGreaterThan(6.9)
        expect(d.pH).toBeLessThan(7.7)
        expect(d.na).toBeGreaterThanOrEqual(120)
        expect(d.k).toBeGreaterThanOrEqual(2.5)
        expect(d.k).toBeLessThanOrEqual(7)
        expect(d.cl).toBeGreaterThanOrEqual(80)
        // anion gap opnieuw
        const ag = anionGap(d.na, d.k, d.cl, d.hco3)
        expect(ag, ctx).toBeCloseTo(d.ag, 5)
        // stap 1: pH-status
        const st = phStatus(d.pH)
        expect(juist(o, 0)).toContain(st === 'acidemie' ? 'Acidemie' : st === 'alkalemie' ? 'Alkalemie' : 'Normale pH')
        // primaire afwijking buiten de normaalwaarden en in de juiste richting
        if (d.soort === 'racid') expect(d.paco2).toBeGreaterThan(45)
        if (d.soort === 'ralk') expect(d.paco2).toBeLessThan(35)
        if (d.soort === 'malk') expect(d.hco3).toBeGreaterThan(26)
        const mac = String(d.soort).startsWith('mac') || d.soort === 'gemengd-normaal'
        if (mac) {
          expect(d.hco3).toBeLessThan(22)
          // compensatie: adequaat ↔ binnen de marge
          const e = verwacht.macPaco2(d.hco3)
          const comp = juist(o, 2)
          if (d.soort === 'mac-hoog' || d.soort === 'mac-normaal') {
            expect(Math.abs(d.paco2 - e), ctx).toBeLessThanOrEqual(MARGE)
            expect(comp).toMatch(/^Adequaat/)
          }
          if (d.soort === 'gemengd-normaal') {
            expect(st).toBe('normaal')
            expect(d.paco2).toBeLessThan(e - MARGE)
            expect(comp).toMatch(/^Te sterk/)
          }
          if (d.soort === 'mac+racid') {
            expect(d.paco2).toBeGreaterThan(e + MARGE)
            expect(comp).toMatch(/^Onvoldoende/)
          }
          // stap 4: anion gap
          expect(juist(o, 3)).toContain(ag > 15 ? 'verhoogd' : 'normaal')
          if (d.soort === 'mac-normaal') expect(ag).toBeLessThanOrEqual(15)
          else expect(ag).toBeGreaterThan(20)
        }
        if (d.soort === 'malk') expect(Math.abs(d.paco2 - verwacht.malkPaco2(d.hco3))).toBeLessThanOrEqual(MARGE)
        if (d.soort === 'racid') expect(juist(o, 2)).toContain(d.chronisch ? 'chronische' : 'acute')
        if (d.soort === 'racid') expect(Math.abs(d.hco3 - verwacht.racidHco3(d.paco2, !!d.chronisch))).toBeLessThanOrEqual(1.5)
        if (d.soort === 'ralk') expect(Math.abs(d.hco3 - verwacht.ralkHco3(d.paco2))).toBeLessThanOrEqual(1.5)
        // lactaat past bij de oorzaak
        if (['lactaat', 'sepsis-mix', 'uitputting'].includes(d.oorzaak)) expect(d.lactaat).toBeGreaterThanOrEqual(2)
        else if (d.oorzaak === 'keto' || d.oorzaak === 'nier' || d.soort === 'mac-normaal' || d.soort === 'malk') expect(d.lactaat).toBeLessThan(2)
        // laatste stap: Na en K
        const nk = juist(o, o.stappen.length - 1)
        const ns = naStatus(d.na)
        const ks = kStatus(d.k)
        expect(nk.startsWith(`Na⁺ ${ns === 'normaal' ? 'normaal' : ns === 'laag' ? 'verlaagd' : 'verhoogd'}`), `${ctx}: ${nk}`).toBe(true)
        expect(nk.includes(`K⁺ ${ks === 'normaal' ? 'normaal' : ks === 'laag' ? 'verlaagd' : 'verhoogd'}`), `${ctx}: ${nk}`).toBe(true)
      }
    })

  it('K⁺ 5,3 komt voor en heet dan hyperkaliëmie', () => {
    let gezien = 0
    for (let seed = 1; seed <= 400; seed++) {
      const o = maakBloedgasVoor('lactaat', mulberry32(seed))
      if (o.data.k === 5.3) {
        gezien++
        expect(juist(o, o.stappen.length - 1)).toContain('hyperkaliëmie')
        expect(o.stappen.at(-1)!.valkuil).toContain('5,3')
      }
    }
    expect(gezien).toBeGreaterThan(10)
  })
})
