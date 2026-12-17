// Trainers (/spijs/trainen): de gegenereerde opgaven per soort. Casussen uit de fiches (diagnose, eerste onderzoek,
// behandeling, zeker niet), rekenen en interpreteren, drempels, radiologische tekens (eigen schetsen), beeldherkenning
// en lookalike-duels. ?soort=<sleutel> duidt die soort aan (omlijnd); starten doe je zelf.
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import Inklapbaar from '../../../components/Inklapbaar'
import { DATA, K, type SpijsSpec } from '../kaarten'
import type { FicheVol } from '../gen/casus'
import { TEKENS, ZIEKTEN } from '../gen/tekens'
import { keren, oefenLijst, useSpijsLogs } from '../statistiek'
import Reeks from '../ui/Reeks'
import TekenSvg from '../ui/TekenSvg'

type Soort = { sleutel: string; titel: string; uitleg: string; prefix: string[] }
export const SOORTEN: Soort[] = [
  { sleutel: 'diagnose', titel: 'Casus: diagnose', uitleg: 'De doorslaggevende elementen uit de fiche; de afleiders zijn ziekten uit dezelfde familie.', prefix: ['casus:diagnose:'] },
  { sleutel: 'onderzoek', titel: 'Casus: eerste onderzoek', uitleg: 'Welk onderzoek doe je eerst?', prefix: ['casus:onderzoek:'] },
  { sleutel: 'behandeling', titel: 'Casus: behandeling', uitleg: 'Welke behandeling hoort bij deze diagnose en situatie?', prefix: ['casus:behandeling:'] },
  { sleutel: 'niet', titel: 'Wat doe je zeker NIET', uitleg: 'De "niet doen"-regels per ziekte (denk na, toon het antwoord).', prefix: ['casus:niet:'] },
  { sleutel: 'rekenen', titel: 'Rekenen en interpreteren', uitleg: 'SAAG × eiwit, type icterus, HBV-serologie, transaminasen, BMI en bariatrie, pancreatitis, diverticulitis.', prefix: ['reken:'] },
  { sleutel: 'drempels', titel: 'Drempels en cijfers', uitleg: 'Vaste drempels uit de samenvatting en de cijfers per ziekte.', prefix: ['drempel:', 'fdrempel:'] },
  { sleutel: 'tekens', titel: 'Radiologische tekens', uitleg: 'Eigen schetsen: teken → ziekte, ziekte → teken en herkennen.', prefix: ['teken:', 'teken-ziekte:'] },
  { sleutel: 'beelden', titel: 'Beeldherkenning', uitleg: 'Figuren uit de samenvatting: bij welke ziekte hoort dit beeld?', prefix: ['beeld:'] },
  { sleutel: 'duels', titel: 'Lookalike-duels', uitleg: 'Twee ziekten uit dezelfde familie: welke toont dit beeld?', prefix: ['duel:'] },
]
const genId = (s: SpijsSpec) => s.id.slice('sp:gen:'.length)
export const specsVan = (soort: Soort) => K.vragen.filter((s) => s.herkomst === 'gen' && soort.prefix.some((p) => genId(s).startsWith(p)))

export default function SpijsTrainen() {
  const [params] = useSearchParams()
  const [soort, setSoort] = useState(params.get('soort') ?? '')
  const [familie, setFamilie] = useState('')
  const [aantal, setAantal] = useState(15)
  const [v, setV] = useState(0)
  const logs = useSpijsLogs(v)
  const [rij, setRij] = useState<SpijsSpec[] | null>(null)
  const families = useMemo(() => [...new Set((DATA.fiches as FicheVol[]).flatMap((f) => f.familie))].sort(), [])
  const ficheFam = useMemo(() => new Map((DATA.fiches as FicheVol[]).map((f) => [f.id, f.familie])), [])
  if (rij) return <Reeks specs={rij} titel="Training" onStop={() => { setRij(null); setV((x) => x + 1) }} />

  const start = (s: Soort) => {
    const pool = specsVan(s).filter((x) => !familie || (ficheFam.get(x.fiche) ?? []).includes(familie))
    setRij(oefenLijst(pool, aantal, keren(logs)))
    window.scrollTo(0, 0)
  }
  return (
    <div className="space-y-4">
      <PaginaTitel>Trainers</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Opgaven die de site zelf maakt uit de ziektefiches en de samenvatting. Elke keer andere waarden en andere afleiders; het juiste antwoord volgt uit de fiche of uit de drempels in de leerstof. Na je antwoord lichten de elementen op die de doorslag geven.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Alleen deze familie (casussen, cijfers, beelden)
          <select className="input mt-1" value={familie} onChange={(e) => setFamilie(e.target.value)}>
            <option value="">Alle</option>
            {families.map((x) => <option key={x} value={x}>{x.replace(/-/g, ' ')}</option>)}
          </select>
        </label>
        <AantalVeld waarde={aantal} zet={setAantal} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SOORTEN.map((s) => {
          const n = specsVan(s).filter((x) => !familie || (ficheFam.get(x.fiche) ?? []).includes(familie)).length
          return (
            <div key={s.sleutel} className={`card flex flex-col gap-2 ${soort === s.sleutel ? 'outline outline-2 outline-teal-600' : ''}`}>
              <p className="font-semibold">{s.titel}</p>
              <p className="flex-1 text-sm text-slate-600 dark:text-slate-400">{s.uitleg}</p>
              <button className="btn btn-primary" disabled={!n} onClick={() => { setSoort(s.sleutel); start(s) }}>Start ({n})</button>
            </div>
          )
        })}
      </div>
      <Inklapbaar titel="De radiologische tekens in één oogopslag">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEKENS.map((t) => (
            <figure key={t.id} className="space-y-1">
              <TekenSvg id={t.id} />
              <figcaption className="text-sm"><b>{t.naam}</b> ({t.modaliteit}): {t.wat}. <span className="text-slate-600 dark:text-slate-400">{t.ziekten.map((z) => ZIEKTEN[z]).join(', ')}</span></figcaption>
            </figure>
          ))}
        </div>
        <p className="text-xs text-slate-500">Schematische schetsen, geen echte beelden. Het appelklokhuis-teken staat niet in de samenvatting en is daarom niet opgenomen.</p>
      </Inklapbaar>
    </div>
  )
}
