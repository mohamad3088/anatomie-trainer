// Tekentrainer (/morf/tekenen), drie modi:
// - Tekenen: kies tand (11–17, 41–47) en aanzicht → leeg kader op schaal (kader.ts) met tekenvlak; "Vergelijk" legt de
//   tekening van de prof (TOL_xx.jpg, uitsnede uit tekeningen.json) over het kader, met de checklist uit tekenen.json.
//   Fractie afgevinkt → FSRS-beoordeling op mo:teken:<tand>:<aanzicht>.
// - Klikvraag: een kader uit de tekening van de prof; klik het gevraagde punt (tekeningen.json, straal standaard 0,04
//   van de beeldbreedte). Alleen gelogd op mo:teken:<tand>:<aanzicht> (gegeven "klik:<punt>"), geen FSRS.
// - Open vraag: een vraag uit open.json, typen en eventueel tekenen, daarna modelantwoord + gewogen checklist (/4),
//   gelogd op mo:open:<id>.
import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar } from '../../../components/Pagina'
import { mulberry32, shuffle } from '../../../lib/questions'
import { RATING_LABEL } from '../../../lib/srs'
import { kaders, type KaderAanzicht } from '../kader'
import { INHOUD, TAND } from '../inhoud'
import { KAART } from '../kaarten'
import { bewaar, ratingVanFractie } from '../laad'
import type { OpenVraag, Tand, Tekening } from '../schema'
import Beeld from '../ui/Beeld'
import { Chips } from '../ui/Chips'
import { Checklist, KaderSvg, ModelTekst, ProfKlik, klikVak, viewBox } from '../ui/Kader'
import { TeControleren } from '../ui/OpgaveKaart'
import Tekenvlak, { pasIn, useSchermMaat, type Lijn } from '../ui/Tekenvlak'

type Modus = 'teken' | 'klik' | 'open'
const MODI: { id: Modus; tekst: string }[] = [
  { id: 'teken', tekst: 'Tekenen in kaders' },
  { id: 'klik', tekst: 'Klikvraag' },
  { id: 'open', tekst: 'Open vraag' },
]
const AANZICHT_NAAM: Record<KaderAanzicht, string> = { V: 'vestibulair', L: 'linguaal', M: 'mesiaal', O: 'occlusaal/incisaal' }
const AANZICHTEN: KaderAanzicht[] = ['V', 'L', 'M', 'O']
const TEKENING = new Map(INHOUD.tekeningen.map((t) => [t.tand, t]))
const FICHE = new Map(INHOUD.tekenen.map((f) => [f.tand, f]))
/** tanden met afmetingen (de kaders) */
const TEKENTANDEN = INHOUD.tanden.filter((t) => t.afmetingen && !t.kort).sort((a, b) => a.fdi - b.fdi)
const tandNaam = (t: Pick<Tand, 'naam' | 'fdi'>) => `${t.naam} (${t.fdi})`

export default function MorfTekenen() {
  const [zoek, setZoek] = useSearchParams()
  const modus = (MODI.some((m) => m.id === zoek.get('modus')) ? zoek.get('modus') : 'teken') as Modus
  return (
    <div className="space-y-4">
      <PaginaTitel>Tekentrainer</PaginaTitel>
      <Chips label="Modus" enkel opties={MODI} gekozen={[modus]} zet={([m]) => setZoek(m === 'teken' ? {} : { modus: m }, { replace: true })} />
      {modus === 'teken' && <TekenModus />}
      {modus === 'klik' && <KlikModus />}
      {modus === 'open' && <OpenModus />}
    </div>
  )
}

// ── tekenen in kaders ───────────────────────────────────────────────────────────────────────────────────────
function TekenModus() {
  const [tandId, setTand] = useState(TEKENTANDEN[0]?.id ?? 't11')
  const [aanzicht, setAanzicht] = useState<KaderAanzicht>('V')
  const scherm = useSchermMaat()
  if (!TEKENTANDEN.length) return <p className="text-sm text-slate-500">Nog geen tanden met afmetingen.</p>
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Teken op papier of hier op het scherm (muis, vinger of stylus). Het kader staat op schaal (gemiddelde afmetingen × 3): stippellijnen = grens kroon-wortel en middellijn, rode punten = cervicale curvatuur. Boventanden: kroon onderaan. Daarna vergelijk je met de tekening van de prof en vink je af wat klopt.
      </p>
      <div className="space-y-2">
        <Chips label="Tand" enkel opties={TEKENTANDEN.map((t) => ({ id: t.id, tekst: String(t.fdi) }))} gekozen={[tandId]} zet={([t]) => setTand(t)} />
        <Chips label="Aanzicht" enkel opties={AANZICHTEN.map((a) => ({ id: a, tekst: `${a} · ${AANZICHT_NAAM[a]}` }))} gekozen={[aanzicht]} zet={([a]) => setAanzicht(a)} />
      </div>
      <TekenOpdracht key={`${tandId}-${aanzicht}`} tand={TAND.get(tandId)!} aanzicht={aanzicht} scherm={scherm}
        volgende={() => { const i = AANZICHTEN.indexOf(aanzicht); if (i < 3) setAanzicht(AANZICHTEN[i + 1]); else { const j = TEKENTANDEN.findIndex((t) => t.id === tandId); setTand(TEKENTANDEN[(j + 1) % TEKENTANDEN.length].id); setAanzicht('V') } }} />
    </div>
  )
}

function TekenOpdracht({ tand, aanzicht, scherm, volgende }: { tand: Tand; aanzicht: KaderAanzicht; scherm: { b: number; h: number }; volgende: () => void }) {
  const kader = kaders(tand.afmetingen!, tand.kaak)[aanzicht]
  const tekening = TEKENING.get(tand.id)
  const profVak = tekening?.kaders.find((k) => k.aanzicht === aanzicht)
  const fiche = FICHE.get(tand.id)
  const punten = fiche?.aanzichten.find((a) => a.aanzicht === aanzicht)?.checklist ?? []
  const [lijnen, setLijnen] = useState<Lijn[]>([])
  const [vergelijk, setVergelijk] = useState(false)
  const [dekking, setDekking] = useState(0.6)
  const [aan, setAan] = useState<Set<number>>(new Set())
  const [bewaard, setBewaard] = useState<1 | 2 | 3 | 4 | null>(null)
  const start = useRef(Date.now())
  const [, , vw, vh] = viewBox(kader)
  const maat = pasIn(vw, vh, Math.min(scherm.b - 48, 520), Math.max(260, Math.min(scherm.h * 0.62, 560)))
  const spec = KAART.get(`mo:teken:${tand.id}:${aanzicht}`)
  const fractie = punten.length ? aan.size / punten.length : 0

  const opslaan = async () => {
    const r = ratingVanFractie(fractie)
    if (spec) await bewaar(spec, { rating: r, punten: fractie, ms: Date.now() - start.current, bron: 'oefenen', fsrs: true })
    setBewaard(r)
  }

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="max-w-full space-y-2">
        <p className="text-sm font-semibold">{tandNaam(tand)} · {AANZICHT_NAAM[aanzicht]} aanzicht</p>
        <Tekenvlak breedte={maat.breedte} hoogte={maat.hoogte} lijnen={lijnen} zetLijnen={setLijnen}>
          <KaderSvg kader={kader} breedte={maat.breedte} hoogte={maat.hoogte} overlay={vergelijk && tekening && profVak ? { tekening, vak: profVak, opacity: dekking } : null} />
        </Tekenvlak>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Kader {fmt(kader.breedte / 3)} × {fmt(kader.hoogte / 3)} mm ware grootte{kader.grens !== undefined ? `, kroon ${fmt(tand.afmetingen!.kroon)} mm, wortel ${fmt(tand.afmetingen!.wortel)} mm` : ''}. Links {kader.links}, rechts {kader.rechts}{kader.boven ? `, boven ${kader.boven}` : ''}.
        </p>
      </div>

      <div className="min-w-[16rem] flex-1 space-y-3">
        {!vergelijk ? (
          <div className="card space-y-2">
            <p className="text-sm">Klaar met tekenen? Leg de tekening van de prof erover en vink af wat je goed hebt.</p>
            <button className="btn btn-primary" onClick={() => setVergelijk(true)}><Icoon naam="Eye" size={16} />Vergelijk</button>
          </div>
        ) : (
          <div className="card space-y-3">
            {tekening && profVak ? (
              <label className="block text-sm">Doorzichtigheid tekening prof: {Math.round(dekking * 100)}%
                <input type="range" min={0} max={1} step={0.05} value={dekking} onChange={(e) => setDekking(Number(e.target.value))} className="mt-1 w-full" />
              </label>
            ) : <p className="text-sm text-slate-500">Geen tekening van de prof voor dit aanzicht.</p>}
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold">Checklist</h2>
              <span className="text-sm tabular-nums text-slate-500">{aan.size}/{punten.length}</span>
            </div>
            <Checklist punten={punten} aan={aan} zet={setAan} uit={bewaard !== null} />
            {fiche && (aanzicht === 'V' || aanzicht === 'M') && <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60"><b>Pulpaholte:</b> {fiche.pulpa}</p>}
            {bewaard === null ? (
              <button className="btn btn-primary" onClick={() => void opslaan()}><Icoon naam="Check" size={16} />Bewaar beoordeling</button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">Bewaard: {RATING_LABEL[bewaard]}</span>
                <button className="btn btn-primary" onClick={volgende}>Volgend aanzicht<Icoon naam="ArrowRight" size={16} /></button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
const fmt = (x: number) => (Math.round(x * 10) / 10).toLocaleString('nl-BE')

// ── klikvraag op de tekening van de prof ──────────────────────────────────────────────────────────────────
type KlikItem = { tekening: Tekening; punt: Tekening['punten'][number] }
const KLIKAANTAL = 10
export const STRAAL = 0.04

function klikPool(): KlikItem[] {
  return INHOUD.tekeningen.flatMap((t) => t.punten.filter((p) => t.kaders.some((k) => k.aanzicht === p.aanzicht)).map((p) => ({ tekening: t, punt: p })))
}

/** Afstand in eenheden van de beeldbreedte (x en y in pixels van de afbeelding). */
export function afstand(t: Pick<Tekening, 'breedte' | 'hoogte'>, a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot((a.x - b.x) * t.breedte, (a.y - b.y) * t.hoogte) / t.breedte
}

function KlikModus() {
  const [reeks, setReeks] = useState<KlikItem[] | null>(null)
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const [klik, setKlik] = useState<{ x: number; y: number } | null>(null)
  const start = useRef(Date.now())
  const scherm = useSchermMaat()
  const pool = useMemo(klikPool, [])

  const begin = () => {
    setReeks(shuffle(pool, mulberry32(Date.now() % 2 ** 31)).slice(0, KLIKAANTAL))
    setI(0); setStand({ juist: 0, fout: 0 }); setKlik(null); start.current = Date.now()
  }

  if (!reeks)
    return (
      <div className="card space-y-3">
        <p className="text-sm">Je krijgt een kader uit de tekening van de prof en klikt waar een punt ligt: contactpunten, grootste contour, cingulum, cuspidetoppen, de knobbel van Carabelli … {pool.length} punten op {INHOUD.tekeningen.length} tekeningen.</p>
        <button className="btn btn-primary" disabled={!pool.length} onClick={begin}>Start {KLIKAANTAL} klikvragen</button>
      </div>
    )
  if (i >= reeks.length)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: reeks.length, ...stand }} titel="Klikvragen klaar" />
        <button className="btn btn-primary" onClick={begin}>Nog {KLIKAANTAL}</button>
      </div>
    )

  const { tekening, punt } = reeks[i]
  const tand = TAND.get(tekening.tand)
  const vak = klikVak(tekening, punt.aanzicht)!
  const straal = punt.straal ?? STRAAL
  const raak = klik ? afstand(tekening, klik, punt) <= straal : false
  const k = tand?.afmetingen ? kaders(tand.afmetingen, tand.kaak)[punt.aanzicht] : null
  const kies = async (p: { x: number; y: number }) => {
    if (klik) return
    setKlik(p)
    const goed = afstand(tekening, p, punt) <= straal
    setStand((s) => (goed ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    const spec = KAART.get(`mo:teken:${tekening.tand}:${punt.aanzicht}`)
    if (spec) await bewaar(spec, { rating: goed ? 3 : 1, punten: goed ? 1 : 0, ms: Date.now() - start.current, gegeven: `klik:${punt.id}`, bron: 'oefenen', fsrs: false })
  }
  return (
    <div className="space-y-3">
      <StopKnop onClick={() => setReeks(null)} />
      <SessieKader positie={i + 1} totaal={reeks.length} stand={stand}>
        <div className="space-y-3">
          <h2 className="text-lg font-bold leading-snug">Klik waar de/het <span className="text-teal-700 dark:text-teal-300">{punt.label}</span> ligt.</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">{tand ? tandNaam(tand) : tekening.tand}, {AANZICHT_NAAM[punt.aanzicht]} aanzicht{k ? ` · links ${k.links}, rechts ${k.rechts}${k.boven ? `, boven ${k.boven}` : ''}` : ''}.</p>
          <div className="flex justify-center">
            <ProfKlik tekening={tekening} vak={vak} hoogte={Math.round(Math.min(440, Math.max(240, scherm.h * 0.55)))} onKlik={klik ? undefined : (p) => void kies(p)}
              punten={klik ? [{ ...punt, kleur: '#059669', r: straal }, { ...klik, kleur: raak ? '#059669' : '#e11d48' }] : undefined} />
          </div>
          {klik && (
            <div className="space-y-2">
              <p className={`font-semibold ${raak ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{raak ? 'Juist.' : 'Niet juist: het groene punt is de plaats op de tekening van de prof.'}</p>
              <p className="text-xs text-slate-500">{punt.bron}</p>
              <button className="btn btn-primary" onClick={() => { setI(i + 1); setKlik(null); start.current = Date.now() }}>Volgende<Icoon naam="ArrowRight" size={16} /></button>
            </div>
          )}
        </div>
      </SessieKader>
    </div>
  )
}

// ── open vraag ──────────────────────────────────────────────────────────────────────────────────────────────
function OpenModus() {
  const lijst = INHOUD.open
  const [id, setId] = useState<string | null>(null)
  const [n, setN] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const willekeurig = () => {
    const andere = lijst.filter((o) => o.id !== id)
    const o = andere[Math.floor(Math.random() * andere.length)] ?? lijst[0]
    if (o) setId(o.id)
  }
  const vraag = lijst.find((o) => o.id === id)
  if (!vraag)
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">Zoals op het examen: beschrijf en teken (op papier of hier), daarna het modelantwoord en de checklist met de punten (samen 4). Je score komt in je rapport.</p>
        <button className="btn btn-primary" disabled={!lijst.length} onClick={willekeurig}><Icoon naam="Shuffle" size={16} />Willekeurige open vraag</button>
        <ul className="grid gap-2 sm:grid-cols-2">
          {lijst.map((o) => (
            <li key={o.id}>
              <button className="card w-full text-left text-sm hover:border-teal-500" onClick={() => setId(o.id)}>
                <span className="line-clamp-3">{o.vraag}</span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {o.proefexamen && <span className="chip">Proefexamen dia {o.proefexamen.dia}</span>}
                  {o.teControleren && <TeControleren />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  return (
    <div className="space-y-3">
      <StopKnop onClick={() => setId(null)}>Terug naar de lijst</StopKnop>
      <SessieKader positie={n + 1} totaal={n + 1} stand={stand}>
        <OpenOpdracht key={`${vraag.id}-${n}`} vraag={vraag} klaar={(f) => setStand((s) => (f >= 0.5 ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))} volgende={() => { setN(n + 1); willekeurig() }} />
      </SessieKader>
    </div>
  )
}

function OpenOpdracht({ vraag, klaar, volgende }: { vraag: OpenVraag; klaar: (fractie: number) => void; volgende: () => void }) {
  const [tekst, setTekst] = useState('')
  const [tekenen, setTekenen] = useState(!!vraag.teken?.length)
  const [lijnen, setLijnen] = useState<Lijn[]>([])
  const [toon, setToon] = useState(false)
  const [aan, setAan] = useState<Set<number>>(new Set())
  const [bewaard, setBewaard] = useState(false)
  const start = useRef(Date.now())
  const scherm = useSchermMaat()
  const maat = pasIn(4, 3, Math.min(scherm.b - 64, 640), Math.min(scherm.h * 0.5, 420))
  const som = [...aan].reduce((s, i) => s + (vraag.checklist[i]?.gewicht ?? 0), 0)
  const opslaan = async () => {
    const f = Math.min(1, som / 4)
    const spec = KAART.get(`mo:open:${vraag.id}`)
    if (spec) await bewaar(spec, { rating: ratingVanFractie(f), punten: f, ms: Date.now() - start.current, bron: 'oefenen', fsrs: false })
    setBewaard(true)
    klaar(f)
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">{vraag.proefexamen ? `Proefexamen dia ${vraag.proefexamen.dia}` : 'Open vraag'}</span>
        {vraag.teControleren && <TeControleren />}
      </div>
      {vraag.beeld && <Beeld bestand={vraag.beeld} alt="Beeld bij de vraag" />}
      <h2 className="text-lg font-bold leading-snug">{vraag.vraag}</h2>
      {vraag.teken?.length ? <p className="text-sm text-slate-600 dark:text-slate-400">Te tekenen: {vraag.teken.map((t) => `${TAND.get(t.tand)?.fdi ?? t.tand} (${t.aanzichten.join(', ')})`).join('; ')}.</p> : null}
      <textarea className="input min-h-28" placeholder="Je antwoord (trefwoorden volstaan)" value={tekst} onChange={(e) => setTekst(e.target.value)} disabled={toon} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={tekenen} onChange={(e) => setTekenen(e.target.checked)} />Ook hier tekenen</label>
      {tekenen && <Tekenvlak breedte={maat.breedte} hoogte={maat.hoogte} lijnen={lijnen} zetLijnen={setLijnen} uit={toon} />}
      {!toon ? (
        <button className="btn btn-primary" onClick={() => setToon(true)}><Icoon naam="Eye" size={16} />Toon modelantwoord</button>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <p className="kicker mb-1">Modelantwoord</p>
            <ModelTekst tekst={vraag.model} />
            <p className="mt-2 text-xs text-slate-500">{vraag.bron}</p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold">Checklist</h3>
            <span className="text-sm font-semibold tabular-nums">{fmt(som)}/4</span>
          </div>
          <Checklist punten={vraag.checklist} aan={aan} zet={setAan} uit={bewaard} />
          {!bewaard ? (
            <button className="btn btn-primary" onClick={() => void opslaan()}><Icoon naam="Check" size={16} />Bewaar score</button>
          ) : (
            <button className="btn btn-primary" onClick={volgende}>Volgende open vraag<Icoon naam="ArrowRight" size={16} /></button>
          )}
        </div>
      )}
    </div>
  )
}
