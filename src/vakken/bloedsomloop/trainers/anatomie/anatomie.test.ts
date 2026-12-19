// Tests van de trainer 'anatomie': de graaf, de routes en hun foute varianten, de tabellen, de maskers en elke
// generator over 300 seeds × 3 moeilijkheden (testAlleGeneratoren).
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../basis'
import { testAlleGeneratoren, testGenerator } from '../testhulp'
import { SECTIES } from '../../inhoud'
import { BEVLOEIING, NIET_BEVLOEIING } from './data/bevloeiing'
import { pdBron, papillairBron } from './data/coronair'
import {
  ALLE_KNOPEN, ALLE_TAKKEN, allesStroomop, boompad, kinderen, knoop, ouder, padTekst, stroomaf, stroompad, stroomop, voorouders,
} from './data/graaf'
import { KLEPPEN, SKELET_NIET, SKELET_WEL, STRUCTUREN } from './data/hart'
import { CAP_ORGANEN } from './data/histologie'
import { FIGUREN, rel, vraagbaar } from './data/maskers'
import { GENERATOREN } from './generatoren'
import { instellingGeneratoren, INSTELLINGEN } from './instelling'
import { ARTERIE_DOELEN, EMBOLUS_VEN_DOEL, EMBOLUS_VEN_START, KATHETER_START, PORTAAL_START, VENEUS_DOEL, VENEUS_START, fouteRoutes, geldig, maakPad, mutaties, trekRoute, type RouteSoort } from './routes'

describe('graaf', () => {
  it('elke knoop heeft een bestaande sectie en een naam', () => {
    for (const k of ALLE_KNOPEN.values()) {
      expect(SECTIES.has(k.sectie), `${k.id} → ${k.sectie}`).toBe(true)
      expect(k.naam.trim().length).toBeGreaterThan(2)
    }
  })
  it('is samenhangend (ongericht) en acyclisch', () => {
    const buren = new Map<string, string[]>([...ALLE_KNOPEN.keys()].map((k) => [k, []]))
    for (const [a, b] of ALLE_TAKKEN) {
      buren.get(a)!.push(b)
      buren.get(b)!.push(a)
    }
    const start = 'h-lv'
    const gezien = new Set([start])
    const stapel = [start]
    while (stapel.length) for (const y of buren.get(stapel.pop()!)!) if (!gezien.has(y)) { gezien.add(y); stapel.push(y) }
    expect([...ALLE_KNOPEN.keys()].filter((k) => !gezien.has(k))).toEqual([])
    // acyclisch: topologische sortering lukt
    const inGraad = new Map([...ALLE_KNOPEN.keys()].map((k) => [k, stroomop(k).length]))
    const rij = [...inGraad].filter(([, g]) => g === 0).map(([k]) => k)
    let n = 0
    while (rij.length) {
      const x = rij.pop()!
      n++
      for (const y of stroomaf(x)) { inGraad.set(y, inGraad.get(y)! - 1); if (inGraad.get(y) === 0) rij.push(y) }
    }
    expect(n).toBe(ALLE_KNOPEN.size)
  })
  it('elke arterie heeft precies één oorsprong, elke vene precies één uitmonding', () => {
    for (const k of ALLE_KNOPEN.values()) {
      if (k.soort === 'arterie') expect(stroomop(k.id).length, k.id).toBe(1)
      if (k.soort === 'vene' && k.id !== 'v-pulmonales') expect(stroomaf(k.id).length, k.id).toBe(1)
    }
  })
  it('de asymmetrie van de aortaboog en de veneuze afvloei klopt met de samenvatting', () => {
    expect(ouder('a-cc-d')).toBe('a-tbc')
    expect(ouder('a-subcl-d')).toBe('a-tbc')
    expect(ouder('a-cc-s')).toBe('a-arcus')
    expect(ouder('a-subcl-s')).toBe('a-arcus')
    expect(kinderen('a-arcus').sort()).toEqual(['a-aorta-thor', 'a-cc-s', 'a-subcl-s', 'a-tbc'])
    expect(ouder('a-ophth-d')).toBe('a-ci-d')
    expect(ouder('a-gastricae-breves')).toBe('a-lienalis')
    expect(ouder('a-colica-dextra')).toBe('a-ams')
    expect(ouder('a-glutea-sup-d')).toBe('a-dorsale-stam-d')
    expect(stroomaf('v-suprarenalis-s')).toEqual(['v-renalis-s'])
    expect(stroomaf('v-suprarenalis-d')).toEqual(['v-vci'])
    expect(stroomaf('v-testicularis-s')).toEqual(['v-renalis-s'])
    expect(stroomaf('v-saphena-parva-d')).toEqual(['v-poplitea-d'])
    expect(stroomaf('v-saphena-magna-d')).toEqual(['v-femoralis-d'])
    expect(stroomaf('v-cordis-media')).toEqual(['h-sinus-coronarius'])
    expect(allesStroomop('v-portae').has('v-lumbales')).toBe(false)
    expect(allesStroomop('v-portae').has('v-mes-inf')).toBe(true)
  })
  it('voorbeelden uit de samenvatting en Z2: oog, Swan-Ganz, cephalica, pancreaticoduodenalis, sphenopalatina', () => {
    expect(padTekst(stroompad('h-la', 'a-ophth-d'))).toBe('linker atrium → linker ventrikel → aorta ascendens → arcus aortae → truncus brachiocephalicus → a. carotis communis dextra → a. carotis interna dextra → a. ophthalmica dextra')
    expect(stroompad('h-la', 'a-ophth-s')).toEqual(['h-la', 'h-lv', 'a-aorta-asc', 'a-arcus', 'a-cc-s', 'a-ci-s', 'a-ophth-s'])
    expect(stroompad('v-jug-int-d', 'a-pulm-d')).toEqual(['v-jug-int-d', 'v-brachioceph-d', 'v-vcs', 'h-ra', 'h-rv', 'a-truncus-pulm', 'a-pulm-d'])
    expect(stroompad('v-cephalica-s', 'h-rv')).toEqual(['v-cephalica-s', 'v-subcl-s', 'v-brachioceph-s', 'v-vcs', 'h-ra', 'h-rv'])
    expect(boompad('a-brachialis-s', 'a-pd-inf')).toEqual(['a-brachialis-s', 'a-axillaris-s', 'a-subcl-s', 'a-arcus', 'a-aorta-thor', 'a-aorta-abd', 'a-ams', 'a-pd-inf'])
    expect(boompad('a-femoralis-s', 'a-sphenopalatina-d')).toEqual(['a-femoralis-s', 'a-iliaca-ext-s', 'a-iliaca-comm-s', 'a-aorta-abd', 'a-aorta-thor', 'a-arcus', 'a-tbc', 'a-cc-d', 'a-ce-d', 'a-maxillaris-d', 'a-sphenopalatina-d'])
    expect(boompad('a-brachialis-d', 'a-rca')).toEqual(['a-brachialis-d', 'a-axillaris-d', 'a-subcl-d', 'a-tbc', 'a-arcus', 'a-aorta-asc', 'a-rca'])
    expect(stroompad('v-rectalis-sup', 'h-ra')).toEqual(['v-rectalis-sup', 'v-mes-inf', 'v-lienalis', 'v-portae', 'o-lever', 'v-hepaticae', 'v-vci', 'h-ra'])
  })
})

describe('routes', () => {
  const soorten: [RouteSoort, string[], string[]][] = [
    ['katheter', KATHETER_START, ARTERIE_DOELEN],
    ['embolus-art', ['h-auricula-sinistra'], ARTERIE_DOELEN],
    ['veneus', VENEUS_START, VENEUS_DOEL],
    ['embolus-ven', EMBOLUS_VEN_START, EMBOLUS_VEN_DOEL],
    ['portaal', PORTAAL_START, ['h-ra']],
  ]
  it('elk begin- en eindpunt bestaat en elke gerichte route is uniek', () => {
    for (const [soort, starts, doelen] of soorten) {
      for (const s of starts) for (const d of doelen) {
        expect(ALLE_KNOPEN.has(s) && ALLE_KNOPEN.has(d), `${s} ${d}`).toBe(true)
        if (s === d) continue
        if (soort === 'katheter') expect(geldig(maakPad(soort, s, d), soort)).toBe(true)
        else if (soort !== 'embolus-art') expect(geldig(stroompad(s, d), soort)).toBe(true)
      }
    }
    for (const d of ARTERIE_DOELEN) expect(geldig(stroompad('h-auricula-sinistra', d), 'embolus-art'), d).toBe(true)
  })
  it('foute routes zijn echt fout (ongeldig in de graaf), hebben dezelfde begin- en eindpunten en een benoemde fout', () => {
    let n = 0
    for (let seed = 1; seed <= 150; seed++) {
      const rng = mulberry32(seed)
      for (const [soort] of soorten) for (const m of [1, 2, 3] as const) {
        const r = trekRoute(soort, rng, m)
        if (!r) continue
        expect(geldig(r.pad, soort)).toBe(true)
        for (const f of mutaties(r, rng)) {
          n++
          expect(geldig(f.pad, soort), `${soort}: ${padTekst(f.pad)}`).toBe(false)
          expect(f.pad[0]).toBe(r.start)
          expect(f.pad[f.pad.length - 1]).toBe(r.doel)
          expect(f.fout.length).toBeGreaterThan(10)
          expect(padTekst(f.pad)).not.toBe(padTekst(r.pad))
        }
      }
    }
    expect(n).toBeGreaterThan(1000)
  }, 120_000)
  it('de klassieke fouten worden gemaakt: truncus brachiocephalicus links, carotis externa voor de a. ophthalmica, verkeerde kant', () => {
    const r = { soort: 'embolus-art' as const, start: 'h-auricula-sinistra', doel: 'a-ophth-s', pad: stroompad('h-auricula-sinistra', 'a-ophth-s') }
    const t = mutaties(r, mulberry32(3)).map((m) => padTekst(m.pad))
    expect(t.some((x) => x.includes('arcus aortae → truncus brachiocephalicus → a. carotis communis sinistra'))).toBe(true)
    const r2 = { soort: 'katheter' as const, start: 'a-femoralis-d', doel: 'a-ophth-d', pad: boompad('a-femoralis-d', 'a-ophth-d') }
    const t2 = mutaties(r2, mulberry32(4)).map((m) => padTekst(m.pad))
    expect(t2.some((x) => x.includes('a. carotis externa dextra → a. ophthalmica dextra'))).toBe(true)
    expect(t2.some((x) => x.includes('a. carotis communis sinistra'))).toBe(true)
    expect(t2.some((x) => x.includes('arcus aortae → a. carotis communis dextra'))).toBe(true)
    // altijd drie foute routes voor een gewone route
    expect(fouteRoutes(r2, mulberry32(5)).length).toBe(3)
  })
})

describe('tabellen', () => {
  it('bevloeiing: alle knopen bestaan, afleiders hebben een gebied en zijn niet het juiste', () => {
    for (const b of BEVLOEIING) {
      expect(ALLE_KNOPEN.has(b.juist), b.juist).toBe(true)
      for (const a of b.afleiders) {
        expect(knoop(a).gebied, a).toBeTruthy()
        expect(a).not.toBe(b.juist)
      }
    }
    for (const n of NIET_BEVLOEIING) {
      expect(SECTIES.has(n.sectie)).toBe(true)
      for (const w of [...n.wel.map((x) => x.id), n.niet.id]) expect(ALLE_KNOPEN.has(w), w).toBe(true)
    }
    // de klassieker: aa. gastricae breves uit de a. lienalis; de bijnier krijgt niets van de a. lienalis
    expect(voorouders('a-gastricae-breves')[0]).toBe('a-lienalis')
    expect(kinderen('a-lienalis').some((c) => c.includes('suprarenalis'))).toBe(false)
    // pancreas: a. gastrica sinistra geeft er geen tak aan, de drie andere wel (via pancreaticus/pd)
    expect(kinderen('a-gastrica-sin')).toEqual([])
    expect(kinderen('a-gastroduodenalis')).toContain('a-pd-sup')
    expect(kinderen('a-ams')).toContain('a-pd-inf')
  })
  it('coronairen: dominantie bepaalt de PD en de papillairspier', () => {
    expect(pdBron('rechts')).toBe('rca')
    expect(pdBron('links')).toBe('cx')
    expect(papillairBron('posterior', 'links')).toEqual(['cx'])
    expect(papillairBron('anterior', 'rechts')).toEqual(['lad', 'cx'])
  })
  it('kleppen, fibreus skelet en atria volgens de samenvatting', () => {
    expect(KLEPPEN.pulmonalis.bladen).not.toContain('posterior')
    expect(KLEPPEN.aorta.bladen).toContain('posterior')
    expect(KLEPPEN.tricuspidalis.bladen).toContain('septalis')
    expect(SKELET_NIET[0].naam).toBe('crista supraventricularis')
    expect(SKELET_WEL).not.toContain('crista supraventricularis')
    expect(STRUCTUREN.find((s) => s.naam === 'crista supraventricularis')?.plaats).toBe('RV')
    expect(CAP_ORGANEN.find((o) => o.orgaan === 'de hersenen')?.type).toBe('continu')
    for (const s of STRUCTUREN) expect(SECTIES.has(s.sectie)).toBe(true)
  })
  it('elk masker valt binnen zijn figuur en elke figuur heeft minstens vier vraagbare vlakken', () => {
    for (const f of Object.values(FIGUREN)) {
      expect(SECTIES.has(f.sectie)).toBe(true)
      expect(vraagbaar(f).length).toBeGreaterThanOrEqual(4)
      for (const v of f.vlakken) {
        const [x, y, b, h] = rel(f, v)
        expect(x >= 0 && y >= 0 && b > 0 && h > 0 && x + b <= 1 && y + h <= 1, `${f.bestand} ${v.id}`).toBe(true)
      }
      const labels = vraagbaar(f).map((v) => v.label)
      expect(new Set(labels).size).toBe(labels.length)
    }
  })
})

describe('instelling', () => {
  it('elke instelling geeft minstens één generator', () => {
    for (const k of Object.keys(INSTELLINGEN)) expect(instellingGeneratoren(k).length, k).toBeGreaterThan(0)
    for (const k of ['route', 'katheter', 'embolus', 'takken', 'bevloeiing', 'collateralen', 'coronairen', 'dominantie', 'kleppen', 'fibreus-skelet', 'capillairen', 'figuur']) expect(instellingGeneratoren(k).length, k).toBeGreaterThan(0)
    expect(instellingGeneratoren('onbekend')).toEqual([])
  })
})

describe('generatoren', () => {
  testAlleGeneratoren(GENERATOREN, 300)
  it('routegeneratoren: het juiste antwoord is het pad uit de graaf (onafhankelijk herrekend)', () => {
    for (const naam of ['anat-katheter', 'anat-embolus', 'anat-veneus']) {
      const g = GENERATOREN.find((x) => x.naam === naam)!
      for (const o of testGenerator(g, 300)) {
        if (o.beeld?.soort !== 'route') continue
        const pad = o.beeld.pad as string[]
        const herrekend = pad[0].startsWith('a-') && !pad.includes('h-la') ? boompad(pad[0], pad[pad.length - 1]) : stroompad(pad[0], pad[pad.length - 1])
        expect(herrekend).toEqual(pad)
        if (o.vorm === 'mc') expect(o.opties[o.juist].tekst).toBe(padTekst(pad))
        if (o.vorm === 'volgorde') expect(o.juist).toEqual(pad)
      }
    }
  }, 120_000)
  it('geen tekst met undefined, null of NaN', () => {
    for (const g of GENERATOREN) for (const o of testGenerator(g, 100)) {
      const t = JSON.stringify({ ...o, beeld: undefined })
      expect(/undefined|NaN|null/.test(t), `${g.naam}: ${t.slice(0, 300)}`).toBe(false)
    }
  }, 120_000)
  it('figuurvragen: het juiste antwoord is het label van het gevraagde vlak', () => {
    const g = GENERATOREN.find((x) => x.naam === 'anat-figuur')!
    for (const o of testGenerator(g, 300)) {
      const f = FIGUREN[o.beeld!.fig as string]
      if (o.vorm === 'mc' && o.beeld!.vraag) expect(o.opties[o.juist].tekst).toBe(f.vlakken.find((v) => v.id === o.beeld!.vraag)!.label)
      if (o.vorm === 'aanklik') expect(f.vlakken.some((v) => v.id === o.juist && v.label)).toBe(true)
    }
  })
})

describe('taal (controle 19/12)', () => {
  const teksten: string[] = []
  for (const g of GENERATOREN) for (let s = 1; s <= 200; s++) for (const m of [1, 2, 3] as const) teksten.push(JSON.stringify(g.maak(mulberry32(s), m)))
  const alles = teksten.join('\n')

  it('meervoudige namen krijgen een meervoudig werkwoord', () => {
    const meervoud = String.raw`(?:(?:aa|vv|rr)\. [a-z]+(?: [a-z]+)?|diagonaaltakken|lateraal- en inferolateraaltakken|lamellaire eenheden van de aorta)`
    const fout = new RegExp(`${meervoud} (?:bevloeit|ontspringt|is een tak|is geen tak|is een zustertak)\\b`, 'g')
    expect(alles.match(fout) ?? []).toEqual([])
    expect(alles).not.toMatch(/ontspringt de (?:diagonaaltakken|aa\.|rr\.)/)
    expect(alles).not.toMatch(/ligt de lamellaire eenheden/)
  })

  it('het-woorden krijgen "het"', () => {
    expect(alles).not.toMatch(/\b[Dd]e (?:trigonum|rechter atrium|conusligament)\b/)
  })

  it('anat-dominantie vraagt de PD niet op een vooraanzicht', () => {
    const g = GENERATOREN.find((x) => x.naam === 'anat-dominantie')!
    for (let s = 1; s <= 300; s++) for (const m of [1, 2, 3] as const) expect(g.maak(mulberry32(s), m).beeld).toBeUndefined()
  })

  it('anat-bevloeiing: een vraag in stappen is ook zonder de eerste stap te begrijpen', () => {
    const g = GENERATOREN.find((x) => x.naam === 'anat-bevloeiing')!
    for (let s = 1; s <= 300; s++) {
      const o = g.maak(mulberry32(s), 3)
      if (o.stappen?.length) expect(o.vraag).not.toMatch(/\bdie arterie\b/)
    }
  })
})
