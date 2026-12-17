// Ziektefiches (/spijs/fiches): per ziekte de vier invalshoeken samen (kliniek, beeld, histologie, behandeling),
// met links naar de secties, de oude vragen en een oefenreeks over deze ziekte. ?f=<id> opent een fiche.
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FiguurView from '../../../components/FiguurView'
import { PaginaTitel } from '../../../components/Pagina'
import { sectieTitel } from '../inhoud'
import { DATA, K, MAP } from '../kaarten'
import type { FicheVol } from '../gen/casus'
import Reeks from '../ui/Reeks'
import { OUD_PER_SECTIE } from './Lezen'

const FICHES = DATA.fiches as FicheVol[]
const ORGAAN: Record<string, string> = { slokdarm: 'Slokdarm', maag: 'Maag', darm: 'Darm', lever: 'Lever', galwegen: 'Galwegen', galblaas: 'Galblaas', pancreas: 'Pancreas' }
const BEELD_LABEL: Record<string, string> = { echo: 'Echo', ct: 'CT', mri: 'MRI', ercp: 'ERCP/MRCP', rx: 'RX', endoscopie: 'Endoscopie' }
const mooi = (s: string) => s.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())

function Lijst({ titel, items }: { titel: string; items?: string[] }) {
  if (!items?.length) return null
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{titel}</p>
      <ul className="ml-4 list-disc space-y-0.5 text-sm">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  )
}

function Blok({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-3">
      <h2 className="text-base font-bold">{titel}</h2>
      {children}
    </section>
  )
}

function FicheDetail({ f, terug }: { f: FicheVol; terug: () => void }) {
  const [reeks, setReeks] = useState(false)
  const oefen = useMemo(() => K.vragen.filter((s) => s.fiche === f.id && !s.betwist), [f.id])
  const beelden = Object.entries((f.beeld ?? {}) as Record<string, string>).filter(([, v]) => v)
  const buren = FICHES.filter((g) => g.id !== f.id && g.familie.some((x) => f.familie.includes(x)))
  const leeg = <p className="text-sm text-slate-500">De leerstof zegt hier niets specifieks over.</p>
  if (reeks) return <Reeks specs={oefen} titel={f.naam} onStop={() => setReeks(false)} />
  return (
    <div className="space-y-4">
      <button className="btn" onClick={terug}>← Alle fiches</button>
      <div>
        <PaginaTitel>{f.naam}</PaginaTitel>
        {f.synoniemen.length > 0 && <p className="text-sm text-slate-500">Ook: {f.synoniemen.join(', ')}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {f.hoofdstukken.map((h) => <span key={h} className="chip">H{h}</span>)}
          {f.docenten.map((d) => <span key={d} className="chip">{d}</span>)}
          {f.familie.map((x) => <span key={x} className="chip">{mooi(x)}</span>)}
          {f.teControleren && <span className="chip !bg-amber-100 !text-amber-900">te controleren</span>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {oefen.length > 0 && <button className="btn btn-primary" onClick={() => { setReeks(true); window.scrollTo(0, 0) }}>Oefen deze ziekte ({oefen.length})</button>}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Blok titel="Kliniek">
          {f.profiel && f.profiel.leeftijd.length === 2 && <p className="text-sm">Typisch: {f.profiel.leeftijd[0]}–{f.profiel.leeftijd[1]} jaar{f.profiel.geslacht && f.profiel.geslacht !== 'beide' && f.profiel.geslacht !== 'm|v|beide' ? `, ${f.profiel.geslacht === 'm' ? 'vooral mannen' : 'vooral vrouwen'}` : ''}</p>}
          <Lijst titel="Risico" items={f.risico as string[] | undefined} />
          <Lijst titel="Klachten en tekens" items={f.kliniek} />
          <Lijst titel="Labo" items={f.labo as string[] | undefined} />
          {(f.aanwijzingen ?? []).filter((a) => a.wijstNaar === f.id).length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Doorslaggevend in een casus</p>
              <ul className="space-y-1 text-sm">{(f.aanwijzingen ?? []).filter((a) => a.wijstNaar === f.id).map((a) => <li key={a.tekst} className="rounded-lg bg-amber-50 px-2 py-1 dark:bg-amber-500/10"><b>{a.tekst}</b>{a.uitleg && <span className="text-slate-600 dark:text-slate-400"> → {a.uitleg}</span>}</li>)}</ul>
            </div>
          )}
        </Blok>
        <Blok titel="Beeld">
          {beelden.length ? <dl className="space-y-1 text-sm">{beelden.map(([k, v]) => <div key={k}><dt className="inline font-semibold">{BEELD_LABEL[k] ?? k}: </dt><dd className="inline">{v}</dd></div>)}</dl> : leeg}
          {(f.figuren ?? []).map((b) => <FiguurView key={b} figuur={{ id: b, bestand: b, titel: f.naam, map: MAP }} />)}
        </Blok>
        <Blok titel="Histologie">{(f.histo as string[] | undefined)?.length ? <Lijst titel="Wat de patholoog ziet" items={f.histo as string[]} /> : leeg}</Blok>
        <Blok titel="Diagnose en behandeling">
          {f.eersteOnderzoek && <p className="text-sm"><b>Eerste onderzoek:</b> {f.eersteOnderzoek}</p>}
          {f.diagnose && <p className="text-sm"><b>Diagnose:</b> {f.diagnose}</p>}
          {(f.behandeling ?? []).length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Behandeling</p>
              <ul className="ml-4 list-disc space-y-0.5 text-sm">{f.behandeling!.map((x, i) => <li key={i}>{x.situatie && x.situatie !== 'algemeen' && <b>{x.situatie}: </b>}{x.keuze}</li>)}</ul>
            </div>
          )}
          {(f.nietDoen ?? []).length > 0 && (
            <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-2 dark:border-rose-500/30 dark:bg-rose-500/5">
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">Zeker niet</p>
              <ul className="ml-4 list-disc space-y-0.5 text-sm">{f.nietDoen!.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          )}
          <Lijst titel="Verwikkelingen" items={f.verwikkelingen as string[] | undefined} />
          <Lijst titel="Valkuilen" items={f.valkuilen as string[] | undefined} />
          <Lijst titel="Cijfers" items={f.drempels} />
        </Blok>
      </div>

      <Blok titel="In de samenvatting en de oude examens">
        <ul className="space-y-1 text-sm">
          {f.sectieIds.map((s) => (
            <li key={s} className="flex flex-wrap items-center gap-2">
              <Link className="underline" to={`/spijs/lezen/${s}`}>{sectieTitel(s)}</Link>
              {(OUD_PER_SECTIE.get(s) ?? 0) > 0 && <Link className="chip" to={`/spijs/oud?sectie=${s}`}>{OUD_PER_SECTIE.get(s)} oude vragen</Link>}
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-500">Bron: {f.bron}</p>
      </Blok>

      {buren.length > 0 && (
        <Blok titel="Verwar je met">
          <div className="flex flex-wrap gap-2">{buren.map((g) => <Link key={g.id} className="chip" to={`/spijs/fiches?f=${g.id}`}>{g.naam}</Link>)}</div>
        </Blok>
      )}
    </div>
  )
}

export default function SpijsFiches() {
  const [params, setParams] = useSearchParams()
  const [zoek, setZoek] = useState('')
  const [familie, setFamilie] = useState('')
  const open = FICHES.find((f) => f.id === params.get('f'))
  const families = useMemo(() => [...new Set(FICHES.flatMap((f) => f.familie))].sort(), [])
  const lijst = useMemo(() => {
    const q = zoek.trim().toLowerCase()
    return FICHES.filter((f) => (!familie || f.familie.includes(familie)) && (!q || [f.naam, ...f.synoniemen].some((n) => n.toLowerCase().includes(q))))
  }, [zoek, familie])
  if (open) return <FicheDetail key={open.id} f={open} terug={() => setParams({})} />

  const perOrgaan = [...new Set(lijst.map((f) => f.orgaan))].map((o) => ({ o, fiches: lijst.filter((f) => f.orgaan === o).sort((a, b) => a.naam.localeCompare(b.naam)) }))
  return (
    <div className="space-y-4">
      <PaginaTitel>Ziektefiches</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Per ziekte alles samen: kliniek, beeld, histologie en behandeling, met de doorslaggevende casus-elementen en wat je zeker niet doet. Ziekten uit dezelfde familie zijn de afleiders in de casussen.</p>
      {FICHES.length === 0 && <div className="card text-sm">De fiches worden nog gemaakt.</div>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Zoek<input className="input mt-1" value={zoek} onChange={(e) => setZoek(e.target.value)} placeholder="bv. PSC, Budd-Chiari…" /></label>
        <label className="text-sm">Familie
          <select className="input mt-1" value={familie} onChange={(e) => setFamilie(e.target.value)}>
            <option value="">Alle</option>
            {families.map((x) => <option key={x} value={x}>{mooi(x)}</option>)}
          </select>
        </label>
      </div>
      {perOrgaan.map(({ o, fiches }) => (
        <section key={o} className="space-y-2">
          <h2 className="text-base font-bold">{ORGAAN[o] ?? mooi(o)} <span className="text-sm font-normal text-slate-500">({fiches.length})</span></h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {fiches.map((f) => (
              <button key={f.id} className="card text-left transition hover:border-slate-300" onClick={() => { setParams({ f: f.id }); window.scrollTo(0, 0) }}>
                <p className="font-semibold">{f.naam}</p>
                <p className="text-xs text-slate-500">{f.familie.map(mooi).join(' · ')}</p>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
