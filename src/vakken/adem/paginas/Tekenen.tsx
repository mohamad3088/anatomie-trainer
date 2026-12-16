import { PaginaTitel } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
// Tekentraining: open vraag, op papier uitwerken, model tonen, zelf afvinken. De score telt mee voor de herhaling.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { VRAGEN_MET_TEKENING } from '../data/modellen'
import { LEERSTOF, kort, plat } from '../inhoud'
import { ADEM_SPECS, BRON_BIJ_KAART, OUDE_OPEN, VOORBEELD, figKaartId, kaartTekst, klassiekerLabel, openBijOud, oudKaartId, type AdemSpec } from '../kaarten'

const metTekening = new Set(VRAGEN_MET_TEKENING)
function info(s: AdemSpec) {
  const b = BRON_BIJ_KAART.get(s.id)!
  const eigenTekening = (id: string) => metTekening.has(id)
  if (b.k === 'open') return { tekenen: b.v.tekenen, model: eigenTekening(b.v.id), oud: false }
  if (b.k === 'oudopen') return { tekenen: /teken|grafiek|grafisch|schema/i.test(b.v.titel + b.v.versies.map((x) => x.vraag).join(' ')), model: eigenTekening(b.v.id) || openBijOud(b.v.id).some((o) => eigenTekening(o.id)), oud: true }
  return { tekenen: false, model: false, oud: false }
}

const SOORTEN = {
  alles: ['Alle open vragen', () => true],
  klassiek: ['Klassiekers (meer dan 1× gevraagd)', (s: AdemSpec) => (s.keer ?? 0) > 1],
  tekenen: ['Tekenvragen', (s: AdemSpec) => info(s).tekenen],
  model: ['Met eigen modeltekening', (s: AdemSpec) => info(s).model],
  oud: ['Oude examenvragen', (s: AdemSpec) => info(s).oud],
  fysio: ['Fysiologie (H5–H15)', (s: AdemSpec) => s.prof === 'Neyrinck'],
  morfo: ['Morfologie (H1–H4)', (s: AdemSpec) => s.prof === 'Weynand'],
  figuur: ['Figuren met afgedekte labels', (s: AdemSpec) => s.kaartSoort === 'figuur'],
} satisfies Record<string, [string, (s: AdemSpec) => boolean]>

export default function AdemTekenen() {
  const [soort, setSoort] = useState<keyof typeof SOORTEN>('alles')
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [aantal, setAantal] = useState(5)
  const [rij, setRij] = useState<AdemSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const [keren, setKeren] = useState(new Map<string, number>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('ad:').toArray().then((logs) => {
      const m = new Map<string, number>()
      for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
      setKeren(m)
    })
  }, [rij])

  const pool = useMemo(
    () => ADEM_SPECS.filter((s) => (soort === 'figuur' ? s.kaartSoort === 'figuur' : s.kaartSoort === 'open') && SOORTEN[soort][1](s) && (!hoofdstuk || s.hoofdstuk === hoofdstuk)),
    [soort, hoofdstuk],
  )
  const start = (lijst: AdemSpec[]) => {
    setRes(null)
    setRij(lijst)
    window.scrollTo(0, 0)
  }
  // eerst wat je nog niet deed, daarbinnen de klassiekers eerst
  const kies = () => start(shuffle(pool).sort((a, b) => (keren.get(a.id) ?? 0) - (keren.get(b.id) ?? 0) || (b.keer ?? 0) - (a.keer ?? 0)).slice(0, aantal))

  if (rij && !res)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <SessieRunner specs={rij} modus="sessie" onKlaar={setRes} />
      </div>
    )

  return (
    <div className="space-y-4">
      <PaginaTitel>Tekentraining en open vragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Neem papier en pen. Teken en schrijf je antwoord uit, toon dan het model en vink af wat je had. Je beoordeelt jezelf; dat bepaalt wanneer de vraag terugkomt.</p>
      {res && <div className="card">Reeks klaar: {res.totaal} vragen.</div>}
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="min-w-0 text-sm">Soort<select className="input mt-1" value={soort} onChange={(e) => setSoort(e.target.value as keyof typeof SOORTEN)}>{Object.entries(SOORTEN).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label className="min-w-0 text-sm">Hoofdstuk<select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}><option value="">Alle</option>{LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}</select></label>
        <label className="text-sm">Aantal<input type="number" min={1} max={50} className="input mt-1" value={aantal} onChange={(e) => setAantal(Math.max(1, Number(e.target.value) || 5))} /></label>
      </div>
      <button className="btn btn-primary !px-8 !py-3" disabled={!pool.length} onClick={kies}>Start ({pool.length} vragen in de selectie)</button>

      <details className="card">
        <summary className="cursor-pointer font-semibold">Eén vraag kiezen ({pool.length})</summary>
        <ul className="mt-2 divide-y divide-slate-200 text-sm dark:divide-slate-700">
          {pool.map((s) => (
            <li key={s.id}>
              <button className="flex w-full items-start justify-between gap-2 py-2 text-left" onClick={() => start([s])}>
                <span className="min-w-0">{kort(s.hoofdstuk) && <b>{kort(s.hoofdstuk)} </b>}{plat(kaartTekst(s.id))}</span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  {(s.keer ?? 0) > 1 && <span className="chip">{s.keer}×</span>}
                  {keren.get(s.id) ? <span className="chip !bg-emerald-200 dark:!bg-emerald-800">geoefend</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </details>

      <details className="card">
        <summary className="cursor-pointer font-semibold">Voorbeeldvragen van prof. Neyrinck ({VOORBEELD.length})</summary>
        <p className="mt-2 text-sm text-slate-500">Werk uit op papier. Bij vragen met een verwante oude examenvraag kan je die hier oefenen; bij de andere controleer je met de samenvatting.</p>
        <ol className="mt-2 divide-y divide-slate-200 text-sm dark:divide-slate-700">
          {VOORBEELD.map((v) => {
            const oud = v.zie.filter((z) => OUDE_OPEN.some((q) => q.id === z && !q.geenKaart))
            return (
              <li key={v.id} className="space-y-1 py-2">
                <p>{v.vraag}</p>
                <p className="flex flex-wrap items-center gap-2">
                  {oud.map((z) => {
                    const spec = ADEM_SPECS.find((s) => s.id === oudKaartId(z))!
                    return <button key={z} className="btn !px-2 !py-1 text-xs" onClick={() => start([spec])}>Oefen {z} ({klassiekerLabel(spec.keer ?? 1)})</button>
                  })}
                  {v.sectie && <Link className="text-xs underline" to={`/adem/lezen/${v.sectie}`}>Lees na ({kort(`AD${v.hoofdstuk}`)})</Link>}
                </p>
              </li>
            )
          })}
        </ol>
      </details>

      <p className="text-sm"><button className="underline" onClick={() => start(ADEM_SPECS.filter((s) => s.id.startsWith(figKaartId(''))))}>Alle figuren met afgedekte labels na elkaar</button></p>
    </div>
  )
}
