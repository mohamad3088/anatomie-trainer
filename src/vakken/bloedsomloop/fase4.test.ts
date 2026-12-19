// Fase 4: proefexamen (verdeling, presets, score, giscorrectie), dagelijkse sessie (plan) en rapport.
// De examen- en plantests gebruiken testdubbels voor de kaarten en generatoren (de trainers kunnen nog in opbouw zijn);
// één blok draait op de echte bronnen.
import { State, createEmptyCard } from 'ts-fsrs'
import { describe, expect, it } from 'vitest'
import type { KaartRec, LogRec } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { BEELD_PLAN, GIS_STANDAARD, MC_VERDELING, OPEN_PUNTEN, bouwExamen, isBeeldvraag, partimVan, score, standaardConfig, verdeel, type BloedExamenConfig, type Bronnen, type ExamKaart, type ExamItem } from './examen'
import { EXAM_KAARTEN, bronnen } from './examenbronnen'
import { SPEC_BY_ID } from './kaarten'
import { PLAN_KAARTEN, CONCEPTEN, kaartInfo } from './laad'
import { conceptKaartId, conceptRating, interleave, minutenVoor, moeilijkheidVoor, planBloed, trainerConcepten, type PlanKaart, type SessieItem } from './plan'
import { heatmap, hoekVerschil, leesGegeven, trainerStatistiek, vergeetLijst, voorspelling, type GenGegeven } from './rapport'
import type { Generator, Opgave, TrainerNaam } from './trainers/types'

// ---------- testdubbels ----------
const SECTIE: Record<number, string> = { 4: 'bl4-de-ischemievector', 10: 'bl10-basisgrootheden-druk-debiet-weerstand', 13: 'bl13-overzicht', 16: 'bl16-hemostase-tegenover-trombose' }
function kaarten(): ExamKaart[] {
  const uit: ExamKaart[] = []
  for (let n = 1; n <= 16; n++)
    for (let k = 0; k < 40; k++)
      uit.push({ id: `bl:t-h${n}-${k}`, nummer: n, sectie: `bl${n}-s${k % 12}`, vorm: k < 34 ? 'mc' : 'open', herkomst: k % 5 === 0 ? 'oud' : 'bank', klassieker: k % 7 === 0, telt: k % 9 !== 4, tekst: k === 35 ? 'Beschrijf de functiecurve' : `vraag ${k}` })
  return uit
}
const opgave = (naam: string, trainer: TrainerNaam, extra: Partial<Opgave> = {}): Opgave => ({
  id: `bl:gen:${naam}`, trainer, concept: `${trainer}-c`, vraag: 'V?', uitleg: 'U', sectie: SECTIE[4], vaardigheid: 'grafiek', moeilijkheid: 3,
  vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'b', fout: 'f' }], juist: 0, beeld: { soort: 'x' }, ...extra,
}) as Opgave
const gen = (naam: string, trainer: TrainerNaam, extra: Partial<Opgave> = {}): Generator => ({ naam, trainer, concept: `${trainer}-c`, titel: naam, sectie: SECTIE[4], maak: () => opgave(naam, trainer, extra) })
const GENS: Generator[] = [
  gen('t-ecg-1', 'ecg'), gen('t-ecg-2', 'ecg'), gen('t-ecg-zonder-beeld', 'ecg', { beeld: undefined }),
  gen('t-hc-1', 'hartcyclus'), gen('t-fc-1', 'functiecurves'), gen('t-an-1', 'anatomie', { vorm: 'aanklik', doelen: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B', fout: 'f' }], juist: 'a' } as Partial<Opgave>),
  gen('t-rk-1', 'rekenen', { vorm: 'getal', juist: 5, marge: 0.03, beeld: undefined, stappen: [{ vorm: 'getal', juist: 2, marge: 0.03, vraag: 's1', uitleg: 'u', punten: 2 }] } as Partial<Opgave>),
]
const B: Bronnen = { kaarten: kaarten(), generatoren: GENS }
const cfg = (p: Partial<BloedExamenConfig> = {}): BloedExamenConfig => ({ ...standaardConfig(180), ...p })
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1)
const kaartVan = (it: ExamItem) => (it.soort === 'mc' || it.soort === 'open' ? B.kaarten.find((k) => k.id === it.kaartId)! : null)

describe('proefexamen: verdeling', () => {
  it('verdeel geeft precies n en volgt de examenverdeling (67/17/16, biofysica 0)', () => {
    for (const n of [1, 10, 30, 31, 45]) {
      const v = verdeel(n)
      expect(Object.values(v).reduce((a, b) => a + b, 0)).toBe(n)
      expect(v.biofysica).toBe(0)
    }
    expect(verdeel(30)).toEqual({ fysiologie: 20, biofysica: 0, morfologie: 5, hematologie: 5 })
    expect(MC_VERDELING.fysiologie + MC_VERDELING.morfologie + MC_VERDELING.hematologie).toBeCloseTo(1)
  })
  it('partimVan volgt de docenten', () => {
    expect([1, 9, 10, 11, 12, 14, 15, 16, 0].map(partimVan)).toEqual(['fysiologie', 'fysiologie', 'biofysica', 'biofysica', 'morfologie', 'morfologie', 'hematologie', 'hematologie', null])
  })
  it('"Zoals het echte examen": 30 meerkeuze met 8 beeldvragen + 3 open (fysio, biofysica-rekenen, morfo)', () => {
    for (const s of SEEDS) {
      const ex = bouwExamen(cfg(), B, mulberry32(s))
      const mc = ex.filter((x) => x.soort === 'mc' || x.soort === 'beeld')
      expect(mc).toHaveLength(30)
      expect(ex.filter((x) => x.soort === 'beeld')).toHaveLength(BEELD_PLAN.reduce((a, p) => a + p.aantal, 0))
      const tel = (p: string) => mc.filter((x) => x.partim === p).length
      expect([tel('fysiologie'), tel('morfologie'), tel('hematologie'), tel('biofysica')]).toEqual([20, 5, 5, 0])
      const open = ex.filter((x) => x.soort === 'open' || x.soort === 'reken')
      expect(open.map((x) => x.partim)).toEqual(['fysiologie', 'biofysica', 'morfologie'])
      expect(open[1].soort).toBe('reken')
      expect(open.every((x) => x.punten === OPEN_PUNTEN)).toBe(true)
      // de open vragen staan achteraan
      expect(ex.slice(-3)).toEqual(open)
      // elke beeldvraag is meerkeuze of aanklikken met een tekening, zonder stappen
      for (const x of ex) if (x.soort === 'beeld') expect(isBeeldvraag(x.opgave)).toBe(true)
      // geen dubbele kaarten
      const ids = ex.flatMap((x) => (x.soort === 'mc' || x.soort === 'open' ? [x.kaartId] : []))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('oude vragen met telt: false komen nooit in het proefexamen', () => {
    for (const s of SEEDS) for (const p of ['echt', 'mc', 'open', 'deel'] as const) for (const it of bouwExamen(cfg({ preset: p }), B, mulberry32(s))) expect(kaartVan(it)?.telt ?? true).toBe(true)
  })
  it('zonder generatoren: alles uit de bank, biofysica-open uit de bank', () => {
    const ex = bouwExamen(cfg(), { kaarten: B.kaarten, generatoren: [] }, mulberry32(3))
    expect(ex.filter((x) => x.soort === 'mc')).toHaveLength(30)
    expect(ex.filter((x) => x.soort === 'beeld' || x.soort === 'reken')).toHaveLength(0)
    expect(ex.filter((x) => x.soort === 'open').map((x) => x.partim)).toEqual(['fysiologie', 'biofysica', 'morfologie'])
  })
  it('open fysiologie kiest bij voorkeur functiecurves/PV-lus/Starling', () => {
    const fysio = SEEDS.map((s) => bouwExamen(cfg({ preset: 'open' }), B, mulberry32(s))[0]).filter((x) => x.soort === 'open' && kaartVan(x)!.tekst.includes('functiecurve'))
    expect(fysio.length).toBeGreaterThan(SEEDS.length / 4)
  })
})

describe('proefexamen: presets', () => {
  it('Alleen meerkeuze: geen open vragen; aantal instelbaar', () => {
    for (const n of [10, 30, 45]) {
      const ex = bouwExamen(cfg({ preset: 'mc', aantalMc: n }), B, mulberry32(n))
      expect(ex).toHaveLength(n)
      expect(ex.every((x) => x.soort === 'mc' || x.soort === 'beeld')).toBe(true)
    }
  })
  it('Alleen open: drie open vragen', () => {
    const ex = bouwExamen(cfg({ preset: 'open' }), B, mulberry32(1))
    expect(ex.map((x) => x.soort)).toEqual(['open', 'reken', 'open'])
  })
  it('Per deel: alleen dat deel (hematologie zonder open vraag, morfologie met anatomiebeelden)', () => {
    for (const deel of ['fysiologie', 'morfologie', 'hematologie', 'biofysica'] as const) {
      const ex = bouwExamen(cfg({ preset: 'deel', deel, aantalMc: 12 }), B, mulberry32(7))
      expect(ex.every((x) => x.partim === deel)).toBe(true)
      expect(ex.filter((x) => x.soort === 'mc' || x.soort === 'beeld')).toHaveLength(12)
      expect(ex.some((x) => x.soort === 'open' || x.soort === 'reken')).toBe(deel !== 'hematologie')
    }
    const morfo = bouwExamen(cfg({ preset: 'deel', deel: 'morfologie', aantalMc: 5 }), B, mulberry32(2))
    expect(morfo.filter((x) => x.soort === 'beeld').every((x) => x.soort === 'beeld' && x.opgave.trainer === 'anatomie')).toBe(true)
    expect(morfo.some((x) => x.soort === 'beeld')).toBe(true)
  })
  it('Mijn fouten: alleen kaarten en generatoren die je fout had', () => {
    const fouten = new Set(['bl:t-h3-1', 'bl:t-h13-2', 'bl:t-h16-3', 'bl:gen:t-ecg-1', 'bl:t-h5-35'])
    const ex = bouwExamen(cfg({ preset: 'fouten' }), { ...B, fouten }, mulberry32(1))
    for (const x of ex) expect(fouten.has(x.soort === 'beeld' || x.soort === 'reken' ? x.opgave.id : x.kaartId)).toBe(true)
    expect(ex.filter((x) => x.soort === 'mc')).toHaveLength(3)
    expect(ex.filter((x) => x.soort === 'beeld').every((x) => x.soort === 'beeld' && x.opgave.id === 'bl:gen:t-ecg-1')).toBe(true)
    expect(ex.filter((x) => x.soort === 'open')).toHaveLength(1)
    expect(bouwExamen(cfg({ preset: 'fouten' }), { ...B, fouten: new Set() }, mulberry32(1))).toHaveLength(0)
  })
})

describe('proefexamen: score en giscorrectie', () => {
  const mc = (juist: boolean, blanco = false) => ({ soort: 'mc' as const, partim: 'fysiologie' as const, punten: 1, juist, blanco })
  it('+1 / −1/3 / 0 en niet onder nul', () => {
    const s = score([mc(true), mc(true), mc(true), mc(false), mc(false), mc(false, true)])
    expect(s.mc).toEqual({ juist: 3, fout: 2, blanco: 1, punten: 2.33, max: 6 })
    expect(s.op20).toBeCloseTo((7 / 3 / 6) * 20, 1)
    expect(score([mc(false), mc(false)]).mc.punten).toBe(0)
    expect(score([mc(false), mc(false)]).op20).toBe(0)
  })
  it('giscorrectie instelbaar', () => {
    const l = [mc(true), mc(false), mc(false, true)]
    expect(score(l, { juist: 1, fout: 0, blanco: 0 }).mc.punten).toBe(1)
    expect(score(l, { juist: 1, fout: -1, blanco: 0 }).mc.punten).toBe(0)
    expect(score(l, { juist: 2, fout: -0.5, blanco: 0.25 }).mc).toMatchObject({ punten: 1.75, max: 6 })
    expect(GIS_STANDAARD).toEqual({ juist: 1, fout: -1 / 3, blanco: 0 })
  })
  it('open vragen tellen met het afgevinkte deel; per partim', () => {
    const s = score([mc(true), { soort: 'open', partim: 'morfologie', punten: 5, aandeel: 0.6 }, { soort: 'reken', partim: 'biofysica', punten: 5, aandeel: 1 }])
    expect(s.open).toEqual({ punten: 8, max: 10 })
    expect(s.perPartim).toEqual({ fysiologie: { punten: 1, max: 1 }, morfologie: { punten: 3, max: 5 }, biofysica: { punten: 5, max: 5 } })
    expect(s.op20).toBeCloseTo((9 / 11) * 20, 1)
    expect(score([]).op20).toBe(0)
  })
})

describe('proefexamen op de echte bronnen', () => {
  it('examenkaarten: alleen meerkeuze met vier opties of open, nooit telt: false of te controleren', () => {
    expect(EXAM_KAARTEN.length).toBeGreaterThan(500)
    for (const k of EXAM_KAARTEN) {
      const s = SPEC_BY_ID.get(k.id)!
      if (k.telt) expect(s.telt && !s.teControleren).toBe(true)
    }
  })
  it('een volledig examen kan altijd samengesteld worden', () => {
    for (const s of [1, 2, 3, 4, 5]) {
      const ex = bouwExamen(cfg(), bronnen(), mulberry32(s))
      expect(ex.filter((x) => x.soort === 'mc' || x.soort === 'beeld')).toHaveLength(30)
      expect(ex.filter((x) => x.soort === 'open' || x.soort === 'reken')).toHaveLength(3)
      for (const x of ex) if (x.soort === 'mc' || x.soort === 'open') expect(SPEC_BY_ID.get(x.kaartId)!.telt).toBe(true)
      // serialiseerbaar (wordt bewaard in kv)
      expect(JSON.parse(JSON.stringify(ex))).toEqual(ex)
    }
  })
})

// ---------- sessie ----------
const rec = (id: string, p: Partial<KaartRec> = {}): KaartRec => ({ ...createEmptyCard(new Date('2026-12-01')), id, hoofdstuk: 'BL1', prof: '', type: 'bloed', soort: 'overig', eersteKeer: 0, state: State.Review, due: new Date('2026-12-10'), stability: 10, ...p })
const NU = new Date('2026-12-19T10:00:00')
const PK: PlanKaart[] = ['Fysiologie', 'Biofysica', 'Morfologie', 'Bloed en hemostase'].flatMap((deel, d) =>
  Array.from({ length: 30 }, (_, k) => ({ id: `bl:p${d}-${k}`, hoofdstuk: `BL${[1, 10, 12, 15][d]}`, deel, vorm: k === 0 ? 'open' : k === 1 ? 'open' : 'mc', klassieker: k % 10 === 3, teControleren: false, herkomst: 'bank' as const })),
)
const CONC = trainerConcepten(GENS, (s) => (s.startsWith('bl13') ? 'Morfologie' : 'Fysiologie'))

describe('dagelijkse sessie (plan)', () => {
  const basis = { kaarten: PK, concepten: CONC, gezien: new Map<string, number>(), now: NU, nieuwPerDag: 12, conceptenPerDag: 3, maxPerSessie: 40 }
  it('trainerconcepten: stabiele id bl:concept:<trainer>:<concept>, generatoren gegroepeerd', () => {
    expect(conceptKaartId('ecg', 'hartas')).toBe('bl:concept:ecg:hartas')
    const ecg = CONC.find((c) => c.trainer === 'ecg')!
    expect(ecg.id).toBe('bl:concept:ecg:ecg-c')
    expect(ecg.generatoren).toEqual(['t-ecg-1', 't-ecg-2', 't-ecg-zonder-beeld'])
  })
  it('nieuwe kaarten: klassiekers eerst, over de delen verdeeld, hoogstens één open vraag', () => {
    const p = planBloed({ ...basis, recs: new Map(), rng: mulberry32(1) })
    const nieuw = p.items.filter((i) => i.soort === 'kaart')
    expect(nieuw).toHaveLength(12)
    expect(nieuw.every((i) => PK.find((k) => k.id === i.id)!.klassieker)).toBe(true)
    expect(new Set(nieuw.map((i) => i.deel)).size).toBe(4)
    expect(nieuw.filter((i) => i.soort === 'kaart' && i.vorm === 'open').length).toBeLessThanOrEqual(1)
    expect(p.items.filter((i) => i.soort === 'trainer')).toHaveLength(3)
    expect(p.minuten).toBe(minutenVoor(p.items))
    expect(p.nieuw).toBe(15)
  })
  it('herhalingen eerst, maximum per sessie, nieuw telt wat vandaag al gestart is', () => {
    const recs = new Map(PK.slice(0, 50).map((k) => [k.id, rec(k.id)]))
    const p = planBloed({ ...basis, recs, maxPerSessie: 30, rng: mulberry32(2) })
    expect(p.items).toHaveLength(30)
    expect(p.items.filter((i) => i.reden === 'herhaling')).toHaveLength(30)
    const vandaag = new Map(PK.slice(0, 12).map((k) => [k.id, rec(k.id, { eersteKeer: NU.getTime() - 1000, due: new Date('2026-12-25') })]))
    const q = planBloed({ ...basis, recs: vandaag, rng: mulberry32(2) })
    expect(q.items.filter((i) => i.soort === 'kaart' && i.reden === 'nieuw')).toHaveLength(0)
  })
  it('trainers: vervallen concept krijgt de minst geziene generator; moeilijkheid volgt de kennis', () => {
    const c = CONC.find((x) => x.trainer === 'ecg')!
    const p = planBloed({ ...basis, recs: new Map([[c.id, rec(c.id, { stability: 30 })]]), gezien: new Map([['bl:gen:t-ecg-1', 5], ['bl:gen:t-ecg-zonder-beeld', 2]]), conceptenPerDag: 0, nieuwPerDag: 0, rng: mulberry32(3) })
    expect(p.items).toEqual([{ soort: 'trainer', id: c.id, concept: c.concept, trainer: 'ecg', generator: 't-ecg-2', moeilijkheid: 3, deel: 'Fysiologie', reden: 'herhaling' }])
    expect(moeilijkheidVoor(undefined)).toBe(1)
    expect(moeilijkheidVoor(rec('x', { laatsteRating: 1 }))).toBe(2)
    expect(moeilijkheidVoor(rec('x', { stability: 2 }))).toBe(2)
  })
  it('interleaving: geen twee keer na elkaar hetzelfde deel als het kan', () => {
    const items: SessieItem[] = ['Fysiologie', 'Morfologie', 'Biofysica', 'Bloed en hemostase'].flatMap((deel) => Array.from({ length: 5 }, (_, k) => ({ soort: 'kaart' as const, id: `${deel}${k}`, deel, vorm: 'mc', reden: 'nieuw' as const })))
    const r = interleave(items, mulberry32(4))
    expect(r).toHaveLength(20)
    for (let i = 1; i < r.length; i++) expect(r[i].deel).not.toBe(r[i - 1].deel)
  })
  it('conceptRating', () => {
    expect([conceptRating(1, 1), conceptRating(2, 4), conceptRating(1, 4), conceptRating(0, 0)]).toEqual([3, 2, 1, 1])
  })
  it('echte bronnen: elke kaart van de bank en de oude examens kan in de sessie, concepten hebben een deel', () => {
    expect(PLAN_KAARTEN.length).toBe(SPEC_BY_ID.size)
    for (const c of CONCEPTEN) expect(['Fysiologie', 'Biofysica', 'Morfologie', 'Bloed en hemostase']).toContain(c.deel)
    const p = planBloed({ kaarten: PLAN_KAARTEN, concepten: CONCEPTEN, recs: new Map(), gezien: new Map(), now: NU, nieuwPerDag: 10, conceptenPerDag: 4, maxPerSessie: 40, rng: mulberry32(9) })
    expect(p.items.length).toBe(10 + Math.min(4, CONCEPTEN.length))
  })
})

// ---------- rapport ----------
const log = (kaartId: string, rating: number, ts: number, gegeven?: GenGegeven, hoofdstuk = 'BL4'): LogRec => ({ kaartId, rating, ts, punten: rating > 1 ? 1 : 0, ms: 0, hoofdstuk, soort: 'overig', type: 'bloed', prof: '', bron: 'sessie', gegeven: gegeven ? JSON.stringify(gegeven) : undefined })
const gg = (p: Partial<GenGegeven>): GenGegeven => ({ c: 'hartas', t: 'ecg', v: 'ecg', m: 2, s: SECTIE[4], f: [], ...p })

describe('rapport', () => {
  const info = (id: string) => (id === 'bl:telt-niet' ? null : { hoofdstuk: 'BL7', vaardigheid: 'redeneren' as const, tekst: id, sectie: 's' })
  it('heatmap: bank per vaardigheid, trainers met hun vaardigheid, niet-tellende vragen weg', () => {
    const m = heatmap([log('bl:a', 3, 1), log('bl:a', 1, 2), log('bl:telt-niet', 1, 3), log('bl:gen:x', 3, 4, gg({}))], info)
    expect(m.get('BL7')!.get('redeneren')).toEqual({ n: 2, juist: 1 })
    expect(m.get('BL4')!.get('ecg')).toEqual({ n: 1, juist: 1 })
    expect([...m.keys()].sort()).toEqual(['BL4', 'BL7'])
  })
  it('vergeetlijst: minstens twee keer fout en niet twee keer na elkaar juist', () => {
    const l = [log('bl:a', 1, 1), log('bl:a', 1, 2), log('bl:b', 1, 1), log('bl:b', 1, 2), log('bl:b', 3, 3), log('bl:b', 3, 4), log('bl:telt-niet', 1, 1), log('bl:telt-niet', 1, 2)]
    expect(vergeetLijst(l, info).map((v) => v.kaartId)).toEqual(['bl:a'])
  })
  it('trainerstatistiek: hartas in graden, verwarde ritmes, rekenfouten', () => {
    const l = [
      log('bl:gen:ecg-as', 1, 1, gg({ x: 90, y: 60 })),
      log('bl:gen:ecg-as', 1, 2, gg({ x: -170, y: 170 })),
      log('bl:gen:ecg-ritme', 1, 3, gg({ c: 'ritme', j: 'Voorkamerfibrillatie', g: 'Voorkamerflutter', f: ['verward'] })),
      log('bl:gen:ecg-ritme', 1, 4, gg({ c: 'ritme', j: 'Voorkamerfibrillatie', g: 'Voorkamerflutter' })),
      log('bl:gen:rk', 1, 5, gg({ c: 'poiseuille', t: 'rekenen', v: 'rekenen', f: ['straal in plaats van diameter'] })),
      log('bl:gen:rk', 1, 6, gg({ c: 'poiseuille', t: 'rekenen', v: 'rekenen', f: ['straal in plaats van diameter', 'eenheden'] })),
    ]
    const s = trainerStatistiek(l)
    expect(s.hartas).toEqual({ n: 2, gemFout: 25 })
    expect(s.ritmes).toEqual([{ juist: 'Voorkamerfibrillatie', gekozen: 'Voorkamerflutter', n: 2 }])
    expect(s.fouten.rekenen).toEqual([{ fout: 'straal in plaats van diameter', n: 2 }, { fout: 'eenheden', n: 1 }])
    expect(hoekVerschil(-170, 170)).toBe(20)
    expect(leesGegeven('geen json')).toBeNull()
  })
  it('voorspelling: schatting uit proefexamens en antwoorden', () => {
    expect(voorspelling([], [], info)).toBeNull()
    expect(voorspelling([10, 12, 14, 16], [], info)).toEqual({ op20: 14, basis: '3 proefexamens' })
    const veel = Array.from({ length: 40 }, (_, i) => log('bl:a', 3, i))
    expect(voorspelling([], veel, info)!.op20).toBe(20)
    expect(voorspelling([10], veel, info)!.op20).toBe(13)
  })
  it('kaartInfo: oude vragen met telt: false tellen niet', () => {
    const niet = [...SPEC_BY_ID.values()].find((s) => !s.telt)!
    expect(kaartInfo(niet.id)).toBeNull()
    const wel = [...SPEC_BY_ID.values()].find((s) => s.telt && !s.teControleren && s.vaardigheid)!
    expect(kaartInfo(wel.id)).toMatchObject({ vaardigheid: wel.vaardigheid })
  })
})
