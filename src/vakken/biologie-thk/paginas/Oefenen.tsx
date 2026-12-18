// Oefenen: oude vragen, stellingen, "welke is fout?", begrippen, wat-als en labowaarden, met filters hoofdstuk,
// soort, tand (mondgerelateerd) en klassieker. Oefenen logt alleen (rapport), de herhaalplanning verandert niet.
// ?tand=1 zet de tandfilter aan (tegel op de startpagina), ?soort=<herkomst> kiest een soort.
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { LEERSTOF, kort } from '../inhoud'
import { BRONNEN, HERKOMST_NAAM, type Bron, type Herkomst } from '../opgaven'
import Reeks from '../ui/Reeks'

type Filter = { hoofdstuk: string; herkomst: '' | Herkomst; tand: boolean; klassieker: boolean; zonderTwijfel: boolean; alleenFouten: boolean; aantal: number }

/** Eerst wat je het minst zag, bij gelijkstand willekeurig. */
export function oefenLijst(pool: Bron[], n: number, keren: Map<string, number>) {
  return shuffle(pool).sort((a, b) => (keren.get(a.id) ?? 0) - (keren.get(b.id) ?? 0)).slice(0, n)
}

export function useThkBioLogs(versie: number) {
  const [logs, setLogs] = useState<{ kaartId: string; punten: number }[]>([])
  useEffect(() => { db.logs.where('kaartId').startsWith('bt:').toArray().then(setLogs) }, [versie])
  return logs
}

/** Een andere ?soort=/?tand= (tegel of link) begint opnieuw: filters en lopende reeks volgen de nieuwe adresregel. */
export default function ThkBioOefenen() {
  const [params] = useSearchParams()
  return <OefenenBinnen key={params.toString()} />
}

function OefenenBinnen() {
  const [params] = useSearchParams()
  const [versie, setVersie] = useState(0)
  const logs = useThkBioLogs(versie)
  const [f, setF] = useState<Filter>({
    hoofdstuk: params.get('hoofdstuk') ?? '', herkomst: (params.get('soort') as Herkomst) ?? '', tand: params.get('tand') === '1',
    klassieker: params.get('klassieker') === '1', zonderTwijfel: false, alleenFouten: false, aantal: 20,
  })
  const [rij, setRij] = useState<Bron[] | null>(null)
  const keren = useMemo(() => { const m = new Map<string, number>(); for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1); return m }, [logs])
  const fout = useMemo(() => new Set(logs.filter((l) => l.punten < 1).map((l) => l.kaartId)), [logs])
  const zonderH = useMemo(() => BRONNEN.filter((b) => (!f.herkomst || b.herkomst === f.herkomst) && (!f.tand || b.tand) && (!f.klassieker || b.klassieker) && (!f.zonderTwijfel || !b.teControleren) && (!f.alleenFouten || fout.has(b.id))), [f, fout])
  const pool = useMemo(() => zonderH.filter((b) => !f.hoofdstuk || b.hoofdstuk === f.hoofdstuk), [zonderH, f.hoofdstuk])
  if (rij) return <Reeks bronnen={rij} titel="Reeks" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />

  const vink = (label: string, sleutel: 'tand' | 'klassieker' | 'zonderTwijfel' | 'alleenFouten') => (
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.checked })} />{label}</label>
  )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      <Stap nr={1} titel="Kies een onderwerp">
        <OnderwerpKiezer onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: zonderH.filter((b) => b.hoofdstuk === h.id).map((b) => b.id) }))}
          gekozen={(id) => f.hoofdstuk === id} kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id })} alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '' }) }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 text-sm">Soort
          <select className="input mt-1" value={f.herkomst} onChange={(e) => setF({ ...f, herkomst: e.target.value as Filter['herkomst'] })}>
            <option value="">Alle soorten</option>
            {Object.entries(HERKOMST_NAAM).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {vink('Alleen tandarts (mond en tanden)', 'tand')}
        {vink('Alleen klassiekers', 'klassieker')}
        {vink('Zonder te controleren', 'zonderTwijfel')}
        {vink('Alleen mijn fouten', 'alleenFouten')}
      </div>
      <OefenStart aantal={pool.length} tekst="vragen in de selectie" onStart={() => { setRij(oefenLijst(pool, f.aantal, keren)); window.scrollTo(0, 0) }} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>
        Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst wat je nog niet zag. Wat-als en labowaarden komen uit de samenvatting; elke vraag linkt naar de sectie.
      </OefenStart>
    </div>
  )
}
