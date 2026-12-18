import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { DOSSIER_KAARTEN, dossierOpgave, dossierVraag, naarVraag } from './bouw'
import { DOSSIER, DOSSIERS } from './data/dossiers'
import { EXTRAS, REGELS, regel } from './data/regels'
import type { Opgave } from './gen/basis'
import { LIJNEN, WIJZIGINGEN, ZORGPLAN_GENERATOREN, beschrijf, foutVraag, kijkNa, lijnKlopt, maakPatient, onmogelijk, stelPlanOp, wijzigVraag, type PlanRegels } from './gen/zorgplan'
import { SECTIES } from './inhoud'
import type { ExtraId, Patient, Plan } from './types'

const SEEDS = 300
const lucas = () => DOSSIER.get('lucas')!.patient
const nodig = (plan: Plan) => EXTRAS.filter((e) => plan.extras[e.id] === 'nodig').map((e) => e.id).sort()
const met = (p: Patient, d: Partial<Patient>): Patient => ({ ...p, ...d })

/** Algemene eisen aan elke meerkeuzeopgave van het vak. */
function controleerOpgave(o: Opgave, wat: string) {
  expect(o.opties, wat).toHaveLength(5)
  expect(new Set(o.opties.map((x) => x.tekst)).size, wat).toBe(5)
  expect(o.opties.filter((x) => x.juist), wat).toHaveLength(1)
  for (const x of o.opties) if (!x.juist) expect(x.waarom?.trim(), `${wat}: waarom bij "${x.tekst}"`).toBeTruthy()
  expect(SECTIES.has(o.sectie), `${wat}: sectie ${o.sectie}`).toBe(true)
  expect(o.bron.trim(), wat).toBeTruthy()
  expect(o.uitleg.trim(), wat).toBeTruthy()
  expect(o.concepten.length, wat).toBeGreaterThanOrEqual(1)
  expect(o.concepten.length, wat).toBeLessThanOrEqual(2)
  expect(o.vraag, wat).not.toMatch(/\b(19|20)\d\d\b/)
}
const langsteIsJuist = (o: Opgave) => {
  const max = Math.max(...o.opties.map((x) => x.tekst.length))
  return o.opties.filter((x) => x.tekst.length === max).length === 1 && o.opties.find((x) => x.juist)!.tekst.length === max
}

describe('regeltabel', () => {
  it('elke regel heeft een uniek id, een bron en een bestaande sectie', () => {
    expect(new Set(REGELS.map((r) => r.id)).size).toBe(REGELS.length)
    for (const r of REGELS) {
      expect(r.bron.trim(), r.id).toBeTruthy()
      expect(SECTIES.has(r.sectie), `${r.id}: ${r.sectie}`).toBe(true)
      expect(r.als.trim() && r.dan.trim(), r.id).toBeTruthy()
    }
    expect(() => regel('bestaat-niet')).toThrow()
  })

  it('elke regel wordt door minstens één patiënt (generator of dossier) gebruikt, en elke gebruikte regel bestaat', () => {
    const gebruikt = new Set<string>()
    const noteer = (plan: Plan) => {
      for (const r of Object.values(plan.redenen)) r.regels.forEach((x) => gebruikt.add(x))
      Object.values(plan.extraRegel).forEach((x) => gebruikt.add(x))
    }
    for (let s = 1; s <= 2000; s++) noteer(stelPlanOp(maakPatient(mulberry32(s))))
    for (const d of DOSSIERS) noteer(stelPlanOp(d.patient))
    // randgevallen die de generator zelden maakt
    noteer(stelPlanOp(met(lucas(), { leeftijd: 1, gewicht: 10, tandpastaPpm: 0 })))
    for (const id of gebruikt) expect(() => regel(id), id).not.toThrow()
    const ongebruikt = REGELS.map((r) => r.id).filter((id) => !gebruikt.has(id))
    expect(ongebruikt).toEqual([])
  })
})

describe('dossiers: het plan volgt de samenvatting (H10, De zes casussen)', () => {
  // Verwachte plannen, met de bron in de samenvatting. "nodig" = extra's die in het plan horen.
  const VERWACHT: Record<string, { bron: string; kleur: Plan['kleur']; ppm: Plan['ppm']; ppmOok: Plan['ppmOok']; hoeveelheid: Plan['hoeveelheid']; soort: Plan['soort']; interdentaal: Plan['interdentaal']; recall: Plan['recall']; nodig: ExtraId[]; fout?: ExtraId[] }> = {
    lucas: { bron: 'H10 zes casussen: geel, 1000 ppm erwt, ouder poetst na, water in de fles, lak, caviteit tijdelijk afsluiten; H7: 1450 ppm verdedigbaar', kleur: 'geel', ppm: 1000, ppmOok: [1450], hoeveelheid: 'erwt', soort: 'gewoon', interdentaal: 'geen', recall: 'geel', nodig: ['lak', 'afsluiten', 'dagboek', 'suiker-maaltijd', 'water-nacht', 'ouder-poetst'], fout: ['gel', 'mallen', 'spoeling', 'chx-lang', 'naspoelen'] },
    sam: { bron: 'H10 zes casussen: geel, 1450 ppm SnF₂, beugelragers, NaF-spoeling 0,05 %, energiedrank → water, lak, PTC, orthodontist; geen dagelijkse CHX', kleur: 'geel', ppm: 1450, ppmOok: [], hoeveelheid: 'borstel', soort: 'tinfluoride', interdentaal: 'beugel', recall: 'geel', nodig: ['lak', 'ptc', 'orthodontist', 'spoeling', 'dagboek', 'suiker-maaltijd'], fout: ['chx-lang'] },
    noor: { bron: 'H10 zes casussen + H6 praktisch advies voor Noor: groen voor cariës, tinfluoride, niet meteen na zuur poetsen, niet vaker PTC', kleur: 'groen', ppm: 1450, ppmOok: [], hoeveelheid: 'borstel', soort: 'tinfluoride', interdentaal: 'floss', recall: 'groen', nodig: ['wacht-zuur'] },
    maria: { bron: 'H10 zes casussen: rood, SLS-vrij 1450, gel 12.500 1×/week, lak, PTC, suikervrije pastilles/speekselvervanger, huisarts, blijvend kort; H6: elektrische borstel bij artrose, grote ragers', kleur: 'rood', ppm: 1450, ppmOok: [5000], hoeveelheid: 'borstel', soort: 'sls-vrij', interdentaal: 'ragers', recall: 'rood', nodig: ['lak', 'ptc', 'huisarts', 'gel', 'speeksel', 'elektrisch', 'suiker-maaltijd'] },
    jan: { bron: 'H10 zes casussen: rood, sanering vóór de bestraling, 1 % NaF-gel in mallen dagelijks, SLS-vrij, rookstop, PTC, recall 2–3 weken dan 6–8 weken', kleur: 'rood', ppm: 1450, ppmOok: [5000], hoeveelheid: 'borstel', soort: 'sls-vrij', interdentaal: 'ragers', recall: 'radiotherapie', nodig: ['ptc', 'sanering', 'rookstop', 'mallen', 'speeksel'] },
    yasmine: { bron: 'H10 zes casussen: geel, 1450 zonder melkeiwit, ragers, dieetdagboek, energiedrank → water, lak zonder CPP-ACP, infiltratie overwegen', kleur: 'geel', ppm: 1450, ppmOok: [], hoeveelheid: 'borstel', soort: 'zonder-melkeiwit', interdentaal: 'ragers', recall: 'geel', nodig: ['lak', 'dagboek', 'suiker-maaltijd'], fout: ['cppacp'] },
  }

  it('alle zes de dossiers zijn er, met een geldige patiënt', () => {
    expect(DOSSIERS.map((d) => d.id)).toEqual(['lucas', 'sam', 'noor', 'maria', 'jan', 'yasmine'])
    for (const d of DOSSIERS) expect(onmogelijk(d.patient), d.id).toEqual([])
  })

  for (const [id, v] of Object.entries(VERWACHT)) {
    it(`${id}: ${v.bron.slice(0, 60)}…`, () => {
      const plan = stelPlanOp(DOSSIER.get(id)!.patient)
      expect({ kleur: plan.kleur, ppm: plan.ppm, ppmOok: plan.ppmOok, hoeveelheid: plan.hoeveelheid, soort: plan.soort, interdentaal: plan.interdentaal, recall: plan.recall })
        .toEqual({ kleur: v.kleur, ppm: v.ppm, ppmOok: v.ppmOok, hoeveelheid: v.hoeveelheid, soort: v.soort, interdentaal: v.interdentaal, recall: v.recall })
      expect(nodig(plan)).toEqual([...v.nodig].sort())
      for (const f of v.fout ?? []) expect(plan.extras[f], `${id}: ${f}`).toBe('fout')
    })
  }

  it('Yasmine: infiltratie mag (overwegen), Jan: lak en gel mogen naast de mallen', () => {
    expect(stelPlanOp(DOSSIER.get('yasmine')!.patient).extras.infiltratie).toBe('mag')
    const jan = stelPlanOp(DOSSIER.get('jan')!.patient)
    expect([jan.extras.lak, jan.extras.gel]).toEqual(['mag', 'mag'])
  })

  it('het modelplan van elk dossier krijgt in de bouwer 7 van 7', () => {
    for (const d of DOSSIERS) {
      const plan = stelPlanOp(d.patient)
      const o = kijkNa(plan, { kleur: plan.kleur, ppm: plan.ppm, hoeveelheid: plan.hoeveelheid, soort: plan.soort, interdentaal: plan.interdentaal, extras: nodig(plan), recall: plan.recall })
      expect(o.every((x) => x.goed), d.id).toBe(true)
    }
  })

  it('dossiervragen: unieke id\'s pm:dos:<patient>.<nr>, 5 opties, waarom, bestaande sectie', () => {
    const ids = DOSSIER_KAARTEN.map((k) => k.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const k of DOSSIER_KAARTEN) {
      expect(k.id).toMatch(/^pm:dos:[a-z]+\.\d+$/)
      controleerOpgave(dossierOpgave(k.vraag, mulberry32(1)), k.id)
      expect(k.vraag.vraag, k.id).toContain(k.dossier.naam)
      const v = dossierVraag(k, mulberry32(2))
      expect(v.kaartId).toBe(k.id)
      expect(v.opties!.find((o) => o.id === v.juisteIds![0])!.tekst).toBe(k.vraag.juist)
    }
    expect(DOSSIER_KAARTEN.length).toBeGreaterThanOrEqual(30)
  })

  it('dossiervragen: het juiste antwoord is niet systematisch het langste (≤ 35 %)', () => {
    const n = DOSSIER_KAARTEN.filter((k) => langsteIsJuist(dossierOpgave(k.vraag, mulberry32(1)))).length
    expect(n / DOSSIER_KAARTEN.length).toBeLessThanOrEqual(0.35)
  })
})

describe('randgevallen per regel', () => {
  const basisVolwassene = (): Patient => met(DOSSIER.get('yasmine')!.patient, { melkeiwitallergie: false, suikerdrank: false, suikermomenten: 3, approximaal: false, actieveLaesies: 0, ruimte: 'smal' })

  it('kleur: 0 actieve laesies = groen, ook met veel risicofactoren (kleur-groen)', () => {
    expect(stelPlanOp(met(basisVolwassene(), { suikermomenten: 8, plaque: 'veel' })).kleur).toBe('groen')
  })
  it('kleur: actief + veranderbare factor = geel; zonder aanwijsbare oorzaak = rood (kleur-geel, kleur-rood-onbekend)', () => {
    const p = met(basisVolwassene(), { actieveLaesies: 1, plaque: 'veel' })
    expect(stelPlanOp(p).kleur).toBe('geel')
    const q = met(basisVolwassene(), { actieveLaesies: 1 })
    expect(stelPlanOp(q).kleur).toBe('rood')
    expect(stelPlanOp(q).redenen.kleur.regels).toEqual(['kleur-rood-onbekend'])
  })
  it('kleur: droge mond door blijvende medicatie = rood, ook als de rest veranderbaar is (kleur-rood-blijvend)', () => {
    expect(stelPlanOp(met(basisVolwassene(), { actieveLaesies: 1, plaque: 'veel', drogeMond: 'medicatie', leeftijd: 60 })).kleur).toBe('rood')
  })
  it('kleur: onvoldoende therapietrouw = rood (kleur-rood-trouw)', () => {
    expect(stelPlanOp(met(basisVolwassene(), { actieveLaesies: 1, plaque: 'veel', therapietrouw: 'onvoldoende' })).redenen.kleur.regels).toEqual(['kleur-rood-trouw'])
  })
  it('tandpasta per leeftijd: <2 rijstkorrel 1000, 2–5 erwt 1000, ≥6 1450 (EAPD, H7)', () => {
    expect([stelPlanOp(met(lucas(), { leeftijd: 1, gewicht: 10 })).hoeveelheid, stelPlanOp(met(lucas(), { leeftijd: 1, gewicht: 10 })).ppm]).toEqual(['rijstkorrel', 1000])
    expect([stelPlanOp(met(lucas(), { leeftijd: 5, gewicht: 18 })).hoeveelheid, stelPlanOp(met(lucas(), { leeftijd: 5, gewicht: 18 })).ppm]).toEqual(['erwt', 1000])
    const kind = stelPlanOp(met(lucas(), { leeftijd: 6, gewicht: 20, nachtfles: false, tandpastaPpm: 1450 }))
    expect([kind.hoeveelheid, kind.ppm]).toEqual(['borstel', 1450])
  })
  it('tandpasta 2–6 jaar: 1450 ppm alleen aanvaard bij actieve cariës (tp-2-6-risico)', () => {
    expect(stelPlanOp(lucas()).ppmOok).toEqual([1450])
    expect(stelPlanOp(met(lucas(), { actieveLaesies: 0, caviteitOpen: false, nachtfles: false })).ppmOok).toEqual([])
  })
  it('soort: droge mond > melkeiwitallergie > erosie > beugel', () => {
    expect(stelPlanOp(DOSSIER.get('maria')!.patient).soort).toBe('sls-vrij')
    expect(stelPlanOp(DOSSIER.get('yasmine')!.patient).soort).toBe('zonder-melkeiwit')
    expect(stelPlanOp(DOSSIER.get('noor')!.patient).soort).toBe('tinfluoride')
    expect(stelPlanOp(DOSSIER.get('sam')!.patient).soortOok).toEqual(['gewoon'])
  })
  it('interdentaal: melkgebit geen, melkmolaren floss, smal floss, open ragers, beugel beugelragers', () => {
    expect(stelPlanOp(lucas()).interdentaal).toBe('geen')
    expect(stelPlanOp(met(lucas(), { approximaal: true })).interdentaal).toBe('floss-melkmolaren')
    expect(stelPlanOp(basisVolwassene()).interdentaal).toBe('floss')
    expect(stelPlanOp(met(basisVolwassene(), { ruimte: 'open' })).interdentaal).toBe('ragers')
    expect(stelPlanOp(DOSSIER.get('sam')!.patient).interdentaal).toBe('beugel')
  })
  it('extra\'s: gel en spoeling niet bij kleuters; CPP-ACP nooit bij melkeiwitallergie; CHX nooit lang; naspoelen nooit', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const p = maakPatient(mulberry32(s))
      const plan = stelPlanOp(p)
      if (p.leeftijd < 6) expect([plan.extras.gel, plan.extras.spoeling, plan.extras.mallen]).toEqual(['fout', 'fout', 'fout'])
      if (p.melkeiwitallergie) expect(plan.extras.cppacp).toBe('fout')
      expect(plan.extras['chx-lang']).toBe('fout')
      expect(plan.extras.naspoelen).toBe('fout')
    }
  })
  it('extra\'s: sealing nodig pas als de fissuurlaesie ondanks instructie actief blijft (H9)', () => {
    const p = met(DOSSIER.get('sam')!.patient, { beugel: false, witteVlekkenBeugel: false, leeftijd: 12, gewicht: 40, doorbrekendeMolaren: true })
    expect(stelPlanOp(met(p, { occlusaal: 'actief' })).extras.sealing).toBe('mag')
    expect(stelPlanOp(met(p, { occlusaal: 'actief-ondanks-instructie' })).extras.sealing).toBe('nodig')
  })
  it('extra\'s: sanering alleen vóór geplande radiotherapie met een niet-behoudbare tand; mondbeschermer bij contactsport; rookstop bij roken', () => {
    expect(stelPlanOp(DOSSIER.get('jan')!.patient).extras.sanering).toBe('nodig')
    expect(stelPlanOp(met(basisVolwassene(), { contactsport: true })).extras.mondbeschermer).toBe('nodig')
    expect(stelPlanOp(met(basisVolwassene(), { sigaretten: 10 })).extras.rookstop).toBe('nodig')
    expect(stelPlanOp(basisVolwassene()).extras.rookstop).toBe('overbodig')
  })
  it('recall: groen 12–24 mnd, groen met doorbrekende molaren 2–3×/jaar, geel, rood, radiotherapie; nooit "vast om de 6 maanden"', () => {
    expect(stelPlanOp(basisVolwassene()).recall).toBe('groen')
    expect(stelPlanOp(met(basisVolwassene(), { leeftijd: 7, gewicht: 22, doorbrekendeMolaren: true })).recall).toBe('molaren')
    for (let s = 1; s <= SEEDS; s++) expect(stelPlanOp(maakPatient(mulberry32(s))).recall).not.toBe('zes-maanden')
  })
})

describe('patiëntgenerator', () => {
  it(`maakt over ${SEEDS} seeds nooit een onmogelijke combinatie, en is deterministisch`, () => {
    for (let s = 1; s <= SEEDS; s++) {
      const p = maakPatient(mulberry32(s))
      expect(onmogelijk(p), `seed ${s}: ${beschrijf(p)}`).toEqual([])
      expect(maakPatient(mulberry32(s))).toEqual(p)
      expect(beschrijf(p)).toContain(p.naam)
    }
  })
  it('maakt alle drie de kleuren en alle recall-soorten behalve "zes maanden"', () => {
    const kleuren = new Set<string>(), recalls = new Set<string>()
    for (let s = 1; s <= SEEDS; s++) { const plan = stelPlanOp(maakPatient(mulberry32(s))); kleuren.add(plan.kleur); recalls.add(plan.recall) }
    expect([...kleuren].sort()).toEqual(['geel', 'groen', 'rood'])
    expect([...recalls].sort()).toEqual(['geel', 'groen', 'molaren', 'radiotherapie', 'rood'])
  })
})

describe('zorgplan-vraagvormen', () => {
  for (const g of ZORGPLAN_GENERATOREN) {
    it(`${g.id}: ${SEEDS} seeds, 5 verschillende opties, 1 juist, waarom, bron en sectie`, () => {
      let langst = 0
      for (let s = 1; s <= SEEDS; s++) {
        const o = g.maak(mulberry32(s))
        controleerOpgave(o, `${g.id} seed ${s}`)
        if (langsteIsJuist(o)) langst++
        const v = naarVraag(g.id, g.hoofdstuk, o)
        expect(v.opties).toHaveLength(5)
      }
      expect(langst / SEEDS, `${g.id}: juist is het langst`).toBeLessThanOrEqual(0.35)
    })
  }

  it('"welk onderdeel is fout": altijd precies één onderdeel fout, en dat is het juiste antwoord', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const p = maakPatient(mulberry32(s))
      const plan = stelPlanOp(p)
      const o = foutVraag(p, mulberry32(s + 7))
      const { lijn, getoond } = o.meta as { lijn: (typeof LIJNEN)[number]; getoond: PlanRegels }
      const fout = LIJNEN.filter((l) => !lijnKlopt(l, getoond, plan))
      expect(fout, `seed ${s}`).toEqual([lijn])
      expect(o.opties.find((x) => x.juist)!.tekst.toLowerCase(), `seed ${s}`).toContain(lijn === 'extras' ? 'extra' : lijn)
    }
  })

  it('"wat verandert er als…": de juiste bewering klopt in het nieuwe plan', () => {
    let n = 0
    for (let s = 1; s <= SEEDS; s++) {
      const p = maakPatient(mulberry32(s))
      for (const w of WIJZIGINGEN.filter((x) => x.kan(p))) {
        const q = w.pas(p)
        if (onmogelijk(q).length) continue
        let o: Opgave
        try { o = wijzigVraag(p, mulberry32(s), w) } catch { continue }
        n++
        const nieuw = stelPlanOp(q)
        const juist = o.opties.find((x) => x.juist)!.tekst
        if (juist.startsWith('De kleur wordt ')) expect(nieuw.kleur).toBe(juist.slice(15))
        if (juist.startsWith('De kleur blijft ')) expect(nieuw.kleur).toBe(stelPlanOp(p).kleur)
      }
    }
    expect(n).toBeGreaterThan(200)
  })
})
