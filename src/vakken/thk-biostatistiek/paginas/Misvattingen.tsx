// Misvattingen (H4–H7): "klopt dit?" en "welke is fout?" over de p-waarde, significant tegenover relevant, "je bewijst
// nooit iets", BI-interpretatie, type I/II-fout, SD tegenover SE en invloedrijke observaties in een kruistabel (antwoord
// onzeker volgens Z3). Uit de stellingenpools van data/stellingen.json; logt tbs:st:<pool>.
import { useMemo, useState } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { DATA } from '../bank'
import { schudMet } from '../logica/basis'
import { THEMAS, isOnzeker, stellingenVan, welkeFout } from '../logica/misvattingen'
import type { StellingPool } from '../schema'
import type { Opgave } from '../types'
import Kaart from '../ui/Kaart'
import { Kader, Keuze } from '../ui/interactief/Bouw'
import JuistFout from '../ui/interactief/JuistFout'
import { logOefening } from '../ui/interactief/log'

function foutOpgave(pool: StellingPool): Opgave | null {
  const w = welkeFout(pool, Math.random)
  if (!w) return null
  const onzeker = [w.fout.tekst, ...w.juist].some(isOnzeker)
  return {
    id: `tbs:st:${pool.id}`,
    variant: `mis:${w.fout.tekst.slice(0, 20)}`,
    hoofdstuk: pool.hoofdstuk,
    blok: pool.blok,
    vaardigheid: pool.vaardigheid,
    stam: `**Over ${pool.onderwerp}.** Welke stelling is **fout**?`,
    opties: schudMet([{ tekst: w.fout.tekst, juist: true }, ...w.juist.map((t) => ({ tekst: t, juist: false, waarom: 'Deze stelling klopt, dus is ze niet het antwoord.' }))], Math.random),
    uitleg: `Deze stelling is fout: ${w.fout.waarom}`,
    sectie: pool.sectie,
    kop: pool.kop,
    concepten: pool.concepten,
    teControleren: pool.teControleren,
    twijfel: pool.twijfel,
    onzeker,
    label: 'Misvatting: welke is fout?',
  }
}

function WelkeFout({ pools }: { pools: StellingPool[] }) {
  const [n, setN] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const o = useMemo(() => {
    for (let i = 0; i < 10; i++) {
      const x = foutOpgave(pools[Math.floor(Math.random() * pools.length)])
      if (x) return x
    }
    return null
  }, [pools, n])
  if (!o) return <p className="text-sm">Geen vraag mogelijk met deze keuze.</p>
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500 dark:text-slate-400">{stand.juist} juist · {stand.fout} fout</p>
      <Kaart
        key={n}
        opgave={o}
        onAntwoord={(u) => {
          setStand((s) => (u.juist ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
          return logOefening(u.kaartId, { juist: u.juist, ms: u.ms, gegeven: u.gegeven, hoofdstuk: o.hoofdstuk })
        }}
        onVolgende={() => setN((x) => x + 1)}
      />
    </div>
  )
}

export default function ThkBiostatMisvattingen() {
  const [themas, setThemas] = useState<string[]>(THEMAS.map((t) => t.id))
  const [vorm, setVorm] = useState<'jf' | 'wf'>('jf')
  const pools = useMemo(() => {
    const ids = new Set(THEMAS.filter((t) => themas.includes(t.id)).flatMap((t) => t.pools))
    return DATA.stellingen.filter((p) => ids.has(p.id))
  }, [themas])
  const stellingen = useMemo(() => stellingenVan(pools), [pools])
  const wissel = (id: string) => setThemas((t) => (t.includes(id) ? (t.length > 1 ? t.filter((x) => x !== id) : t) : [...t, id]))
  return (
    <div className="space-y-4">
      <PaginaTitel>Misvattingen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">De klassieke denkfouten over p-waarden, betrouwbaarheidsintervallen en significantie. Bij elke fout zie je waarom en waar het in de samenvatting staat.</p>
      <Kader titel="Kies de onderwerpen">
        <div className="flex flex-wrap gap-2">
          {THEMAS.map((t) => (
            <label key={t.id} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-sm ${themas.includes(t.id) ? 'border-teal-600' : 'border-slate-300 dark:border-slate-600'}`}>
              <input type="checkbox" checked={themas.includes(t.id)} onChange={() => wissel(t.id)} />
              {t.naam}
            </label>
          ))}
        </div>
        <Keuze label="Vorm" waarde={vorm} zet={setVorm} opties={[['jf', 'Klopt dit? (juist of fout)'], ['wf', 'Welke is fout? (1 uit 4)']]} />
        <p className="text-xs text-slate-500 dark:text-slate-400">{stellingen.length} stellingen in {pools.length} groepen. Stellingen over invloedrijke observaties in een kruistabel krijgen het label "antwoord onzeker": ze steunen op een niet-bevestigde reconstructie van een oud examen (Z3).</p>
      </Kader>
      <Kader titel={vorm === 'jf' ? 'Klopt dit?' : 'Welke stelling is fout?'}>
        {vorm === 'jf' ? <JuistFout key={themas.join(',')} stellingen={stellingen} aantal={15} /> : <WelkeFout key={themas.join(',')} pools={pools} />}
      </Kader>
    </div>
  )
}
