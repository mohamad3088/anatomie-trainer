import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { db, exportVoortgang, importVoortgang } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { STANDAARD_VERDELING, bouwBioExamen, voorspeldeScore, type BioExamenConfig } from './examen'
import { BIO_SPECS } from './kaarten'

const cfg: BioExamenConfig = { vak: 'biochemie', preset: 'echt', aantal: 50, duurMin: 120, verdeling: STANDAARD_VERDELING, biochemie: 50 }

describe('biochemie-examen', () => {
  it.each([1, 2, 3])('levert 50 verschillende meerkeuzevragen met één juist antwoord (zaad %i)', (zaad) => {
    const vragen = bouwBioExamen(cfg, mulberry32(zaad))
    expect(vragen).toHaveLength(50)
    expect(new Set(vragen.map((v) => `${v.prompt}|${v.sub ?? ''}|${v.opties!.map((o) => o.tekst).sort().join()}`)).size).toBe(50)
    for (const v of vragen) {
      expect(v.vorm).toBe('mc')
      expect(v.opties!.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('verwachte score weegt het recentste examen het zwaarst', () => {
    expect(voorspeldeScore([])).toBeNull()
    expect(voorspeldeScore([40, 40, 70])).toBe(55)
  })

  it('begripkaarten zitten niet in de herhaalplanning', () => {
    expect(BIO_SPECS.some((s) => s.kaartSoort === 'begrip' && s.fsrs)).toBe(false)
  })
})

describe('voortgang', () => {
  it('importeert een oude export en bewaart biochemie mee in een nieuwe', async () => {
    const oud = JSON.stringify({ versie: 1, geexporteerd: '2026-10-01T00:00:00.000Z', kaarten: [], logs: [], kv: [{ key: 'instellingen', value: { nieuwPerDag: 7 } }], examens: [] })
    await importVoortgang(oud)
    expect((await db.kv.get('instellingen'))?.value).toEqual({ nieuwPerDag: 7 })

    await db.kv.put({ key: 'bio:notities', value: { 'h9-s4': 'mijn notitie' } })
    const nieuw = await exportVoortgang()
    await db.kv.clear()
    await importVoortgang(nieuw)
    expect((await db.kv.get('bio:notities'))?.value).toEqual({ 'h9-s4': 'mijn notitie' })
  })
})
