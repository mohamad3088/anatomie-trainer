import { describe, expect, it } from 'vitest'
import { SECTIES } from '../../inhoud'
import { mulberry32 } from '../basis'
import { testAlleGeneratoren, testGenerator } from '../testhulp'
import type { MCAntwoord, Opgave } from '../types'
import { GENERATOREN, generatorenVoor, nietVan, verschil, welVan } from './generatoren'
import { ALLE_FASEN, INSTELLINGEN, SCENARIO, SCENARIOS, VARIABELEN, WERKWOORD, richtingVan, scenariosVoor, tegenstrijdig, type Richting, type VarId } from './model'

const r = (s: string, f: string, v: VarId) => richtingVan(SCENARIO[s].fasen.find((x) => x.id === f)!, v)

describe('netwerk', () => {
  it('elke pijl heeft een bestaande sectie, uitleg en oorzaak', () => {
    for (const { scenario, fase } of ALLE_FASEN) {
      const vars = fase.effecten.map((x) => x.v)
      expect(new Set(vars).size, `${scenario.id}/${fase.id}: dubbele variabele`).toBe(vars.length)
      for (const x of fase.effecten) {
        const waar = `${scenario.id}/${fase.id}/${x.v}`
        expect(SECTIES.has(x.sectie), `${waar}: sectie ${x.sectie}`).toBe(true)
        expect(x.uitleg.trim().length, waar).toBeGreaterThan(5)
        expect(x.door.length, waar).toBeGreaterThan(0)
        for (const d of x.door) expect(d === 'oorzaak' || d in VARIABELEN, `${waar}: oorzaak ${d}`).toBe(true)
      }
      for (const u of [...(fase.wel ?? []), ...(fase.niet ?? [])]) expect(SECTIES.has(u.sectie), u.tekst).toBe(true)
    }
    for (const s of SCENARIOS) {
      if (s.keten) expect(SECTIES.has(s.keten.sectie)).toBe(true)
      for (const u of [...(s.nietVraag?.niet ?? []), ...(s.nietVraag?.wel ?? [])]) expect(SECTIES.has(u.sectie)).toBe(true)
    }
  })

  it('MAP = CO × SVR en CO = HR × SV zijn nooit tegenstrijdig (eigen herberekening)', () => {
    const teken = (x: Richting) => (x === 'op' ? 1 : x === 'neer' ? -1 : 0)
    for (const { scenario, fase } of ALLE_FASEN) {
      expect(tegenstrijdig(fase), `${scenario.id}/${fase.id}`).toEqual([])
      for (const [y, a, b] of [['MAP', 'CO', 'SVR'], ['CO', 'HR', 'SV']] as [VarId, VarId, VarId][]) {
        const ry = richtingVan(fase, y), ra = richtingVan(fase, a), rb = richtingVan(fase, b)
        if (!ry || !ra || !rb) continue
        const sa = teken(ra), sb = teken(rb), sy = teken(ry)
        // log(y) = log(a) + log(b): alleen bij tegengestelde tekens is y vrij
        if (sa * sb >= 0) expect(sy, `${scenario.id}/${fase.id}: ${y}`).toBe(Math.sign(sa + sb))
      }
    }
  })

  it('geen uitspraak is tegelijk "wel" en "niet" in dezelfde fase', () => {
    for (const { fase } of ALLE_FASEN) {
      const wel = new Set(welVan(fase).map((x) => x.tekst.toLowerCase()))
      for (const n of nietVan(fase)) expect(wel.has(n.tekst.toLowerCase()), n.tekst).toBe(false)
    }
  })

  it('uitgewerkte voorbeelden uit de samenvatting en Z2', () => {
    expect(r('septisch', 'shock', 'SVR')).toBe('neer') // Z2: hemodynamisch mechanisme septische shock
    expect(r('septisch', 'shock', 'CO')).toBe('op') // high-output
    expect(r('septisch', 'shock', 'SvO2')).toBe('op')
    expect([r('bloeding', 'gecompenseerd', 'ADH'), r('bloeding', 'gecompenseerd', 'ANP'), r('bloeding', 'gecompenseerd', 'symp')]).toEqual(['op', 'neer', 'op']) // Z2 leverruptuur
    expect([r('bloeding', 'gecompenseerd', 'MAP'), r('bloeding', 'gecompenseerd', 'CO'), r('bloeding', 'gecompenseerd', 'SVR')]).toEqual(['gelijk', 'neer', 'op'])
    expect([r('bloeding', 'gecompenseerd', 'PP'), r('bloeding', 'gecompenseerd', 'HR')]).toEqual(['neer', 'op']) // kleine polsdruk, snelle pols
    expect([r('cushing', 'reflex', 'MAP'), r('cushing', 'reflex', 'HR')]).toEqual(['op', 'neer'])
    expect([r('koude', 'koude', 'ANP'), r('koude', 'koude', 'ADH'), r('koude', 'koude', 'diurese')]).toEqual(['op', 'neer', 'op'])
    expect([r('rechtstaan', 'respons', 'MAP'), r('rechtstaan', 'respons', 'HR')]).toEqual(['gelijk', 'op'])
    expect([r('tamponade', 'tamponade', 'SV'), r('tamponade', 'tamponade', 'CO'), r('tamponade', 'tamponade', 'HR')]).toEqual(['neer', 'neer', 'op'])
    expect([r('vasovagaal', 'syncope', 'HR'), r('vasovagaal', 'syncope', 'SVR'), r('vasovagaal', 'syncope', 'MAP')]).toEqual(['neer', 'neer', 'neer'])
    expect([r('valsalva', 'I', 'MAP'), r('valsalva', 'I', 'HR'), r('valsalva', 'II', 'HR'), r('valsalva', 'IV', 'MAP')]).toEqual(['op', 'neer', 'op', 'op'])
    expect(r('noradrenaline', 'infuus', 'HR')).toBe('neer')
    expect([r('inspanning', 'dynamisch', 'RAP'), r('inspanning', 'dynamisch', 'hersen'), r('inspanning', 'dynamisch', 'coronair'), r('inspanning', 'dynamisch', 'sys'), r('inspanning', 'dynamisch', 'dia')]).toEqual(['gelijk', 'gelijk', 'op', 'op', 'gelijk'])
    expect([r('hartfalen', 'chronisch', 'RAP'), r('hartfalen', 'chronisch', 'volume'), r('hartfalen', 'chronisch', 'CO')]).toEqual(['op', 'op', 'neer'])
    for (const s of ['hypovolemisch', 'cardiogeen', 'obstructief']) expect([r(s, 'shock', 'CO'), r(s, 'shock', 'SVR')], s).toEqual(['neer', 'op'])
    expect(SCENARIO.rechtstaan.nietVraag!.niet.map((x) => x.tekst)).toEqual(['Koude']) // klassieke examenvraag
  })

  it('?instelling= aanvaardt minstens de scenarionamen uit de opdracht', () => {
    for (const k of ['bloeding', 'shock', 'septisch', 'rechtstaan', 'inspanning', 'valsalva', 'cushing', 'tamponade', 'hartfalen', 'koude', 'vasovagaal']) {
      expect(INSTELLINGEN, k).toContain(k)
      expect(scenariosVoor(k).length, k).toBeGreaterThan(0)
    }
    expect(scenariosVoor('shock').map((s) => s.id).sort()).toEqual(['cardiogeen', 'hypovolemisch', 'obstructief', 'septisch', 'tamponade'])
    const alle = SCENARIOS.flatMap((s) => [...new Set([s.id, ...s.sleutels])])
    expect(new Set(alle).size, 'een sleutel wijst naar twee scenario\'s').toBe(alle.length)
    expect(generatorenVoor('onzin')).toBe(GENERATOREN)
  })
})

/** Onafhankelijke controle van één opgave tegen het netwerk. */
function controleer(o: Opgave) {
  const b = o.beeld as { scenario?: string; fase?: string; vraag?: VarId[]; eerder?: string } | undefined
  const kortN = (v: VarId) => VARIABELEN[v].kort
  if (o.id === 'bl:gen:pijl-richting') {
    const f = SCENARIO[b!.scenario!].fasen.find((x) => x.id === b!.fase)!
    const [v1, v2] = b!.vraag!
    const a = o as MCAntwoord
    expect(a.opties[a.juist].tekst).toBe(`${kortN(v1)} ${WERKWOORD[richtingVan(f, v1)!]}, ${kortN(v2)} ${WERKWOORD[richtingVan(f, v2)!]}`)
    expect(a.opties.length).toBe(4)
  } else if (o.id === 'bl:gen:pijl-verloop') {
    const s = SCENARIO[b!.scenario!]
    const fa = s.fasen.find((x) => x.id === b!.eerder)!, fb = s.fasen.find((x) => x.id === b!.fase)!
    const v = b!.vraag![0]
    const a = o as MCAntwoord
    expect(s.fasen.indexOf(fa)).toBeLessThan(s.fasen.indexOf(fb))
    expect(a.opties[a.juist].tekst.toLowerCase()).toBe(`${fa.naam}: ${WERKWOORD[richtingVan(fa, v)!]} · ${fb.naam}: ${WERKWOORD[richtingVan(fb, v)!]}`.toLowerCase())
    expect(a.opties.length).toBe(4)
  } else if (o.id === 'bl:gen:pijl-niet') {
    const a = o as MCAntwoord
    expect(a.opties.length).toBe(4)
    if (b) {
      const f = SCENARIO[b.scenario!].fasen.find((x) => x.id === b.fase)!
      const niet = nietVan(f).map((x) => x.tekst), wel = welVan(f).map((x) => x.tekst)
      a.opties.forEach((x, i) => expect(i === a.juist ? niet : wel, x.tekst).toContain(x.tekst))
    } else {
      const nv = SCENARIOS.find((s) => s.nietVraag?.vraag === o.vraag)!.nietVraag!
      a.opties.forEach((x, i) => expect((i === a.juist ? nv.niet : nv.wel).map((u) => u.tekst)).toContain(x.tekst))
    }
  } else if (o.id === 'bl:gen:pijl-scenario') {
    const a = o as MCAntwoord
    const naam = (ref: (typeof ALLE_FASEN)[number]) => (ref.scenario.fasen.length > 1 ? `${ref.scenario.naam}: ${ref.fase.naam}` : ref.scenario.naam)
    const refVan = (t: string) => ALLE_FASEN.find((x) => naam(x) === t)!
    const doel = refVan(a.opties[a.juist].tekst)
    // het patroon staat in de vraag: "HR ↑ · SVR ↓ · …"
    const KORT = Object.fromEntries(Object.entries(VARIABELEN).map(([v, x]) => [x.kort, v as VarId]))
    const PIJLEN: Record<string, Richting> = { '↑': 'op', '↓': 'neer', '=': 'gelijk' }
    const pijlen = o.vraag.split('\n\n')[1].split(' · ').map((t) => { const i = t.lastIndexOf(' '); return { v: KORT[t.slice(0, i)], r: PIJLEN[t.slice(i + 1)] } })
    expect(pijlen.length).toBeGreaterThanOrEqual(3)
    for (const p of pijlen) expect(richtingVan(doel.fase, p.v), JSON.stringify(p)).toBe(p.r)
    a.opties.forEach((x, i) => {
      if (i === a.juist) return
      const ander = refVan(x.tekst)
      // minstens één getoonde pijl waar het andere scenario een andere richting geeft
      expect(pijlen.some((p) => { const rr = richtingVan(ander.fase, p.v); return rr !== undefined && rr !== p.r }), x.tekst).toBe(true)
      expect(verschil(doel.fase, ander.fase).length).toBeGreaterThan(0)
    })
  } else if (o.id === 'bl:gen:pijl-keten') {
    if (o.vorm !== 'volgorde') throw new Error('keten is geen volgorde')
    const nrs = o.juist.map((id) => Number(id.slice(1)))
    nrs.forEach((n, i) => i > 0 && expect(n).toBe(nrs[i - 1] + 1))
    const k = SCENARIOS.find((s) => s.keten && o.vraag.startsWith(s.keten.titel))!.keten!
    o.juist.forEach((id) => expect(o.items.find((x) => x.id === id)!.tekst).toBe(k.stappen[Number(id.slice(1))]))
  } else throw new Error(`onbekende generator ${o.id}`)
}

describe('generatoren', () => {
  testAlleGeneratoren(GENERATOREN)

  for (const g of GENERATOREN) {
    it(`${g.naam}: elk antwoord klopt met het netwerk (300 seeds × 3)`, () => {
      for (let s = 1; s <= 300; s++) for (const m of [1, 2, 3] as const) controleer(g.maak(mulberry32(s * 31 + m), m))
    }, 60_000)
  }

  it('met ?instelling= blijven de vragen bij het scenario', () => {
    for (const k of ['bloeding', 'shock', 'septisch', 'rechtstaan', 'inspanning', 'valsalva', 'cushing', 'tamponade', 'hartfalen', 'koude', 'vasovagaal', 'stress', 'noradrenaline']) {
      const ids = new Set(scenariosVoor(k).map((s) => s.id))
      for (const g of generatorenVoor(k)) {
        const uit = testGenerator(g, 40, { minVerschillend: 1 })
        for (const o of uit) {
          controleer(o)
          const sc = (o.beeld as { scenario?: string } | undefined)?.scenario
          if (sc && o.id !== 'bl:gen:pijl-scenario') expect(ids.has(sc), `${k}: ${o.id} gaf ${sc}`).toBe(true)
        }
      }
    }
  }, 120_000)

  it('alle vijf de vraagsoorten zijn er', () => {
    expect(GENERATOREN.map((g) => g.naam)).toEqual(['pijl-richting', 'pijl-verloop', 'pijl-niet', 'pijl-scenario', 'pijl-keten'])
  })
})
