// Oude examens 2011–2026 (fase 2): alle 572 vragen per jaar en zit, met de uitwerking uit Z2 (zelfde weergave als Lezen),
// filters jaar/partim/type, labels onvolledig/betwist/opties onzeker, link naar de sectie.
// Afbeelding niet bewaard → geen kale vraag, maar "Maak een vergelijkbare vraag" in de trainer (?instelling=…).
// Oefenen: de gedeelde SessieRunner (opties geschud; onzekere opties of geen juist antwoord = "toon antwoord"-kaart).
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKlaar } from '../../../components/Pagina'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { HOOFDSTUK_VAN_SECTIE, kort, sectieTitel } from '../inhoud'
import { OUD, OUD_TYPE_LABEL, PARTIM_LABEL, SPEC_BY_ID, bloedId, oudPerZitting, trainerLink, type OudeVraag } from '../kaarten'
import { TRAINERS } from '../trainers/trainers'
import Blokken from '../ui/Blokken'

const JAREN = [...new Set(OUD.map((v) => v.jaar))].sort().reverse()
const jaarTekst = (j: string) => j.replace('-', '–')
const oefenbaar = (v: OudeVraag) => v.vorm !== 'beeld'

function Chip({ kleur, children }: { kleur?: 'amber' | 'rood' | 'accent'; children: ReactNode }) {
  const k = kleur === 'amber' ? '!bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100' : kleur === 'rood' ? '!bg-rose-100 !text-rose-900 dark:!bg-rose-900/40 dark:!text-rose-100' : kleur === 'accent' ? '!bg-teal-600 !text-white' : ''
  return <span className={`chip ${k}`}>{children}</span>
}

function Vraag({ v, oefen }: { v: OudeVraag; oefen: (ids: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const trainer = v.trainer ? TRAINERS.find((t) => t.naam === v.trainer!.naam) : undefined
  const zeker = v.juist !== null && !v.optiesOnzeker
  return (
    <li>
      <details className="card !p-3" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary className="cursor-pointer">
          <span className="inline-flex flex-wrap items-center gap-1 align-middle text-xs">
            <Chip>{v.n}</Chip>
            <Chip>{PARTIM_LABEL[v.partim]}</Chip>
            <Chip>{OUD_TYPE_LABEL[v.type]}</Chip>
            {v.hoofdstukken.map((h) => <Chip key={h}>{h}</Chip>)}
            {v.klassieker && <Chip kleur="accent">klassieker</Chip>}
            {v.onvolledig && <Chip kleur="amber">onvolledig</Chip>}
            {v.betwist && <Chip kleur="rood">betwist</Chip>}
            {v.optiesOnzeker && v.vorm !== 'beeld' && v.opties.length > 0 && <Chip kleur="amber">opties onzeker</Chip>}
            {v.vorm === 'beeld' && <Chip kleur="amber">afbeelding niet bewaard</Chip>}
          </span>
          <span className="mt-1 block text-sm font-medium">{v.vorm === 'beeld' ? v.onderwerp || 'Afbeeldingsvraag' : v.vraag}</span>
        </summary>
        {open && (
          <div className="mt-3 space-y-3 text-sm">
            {v.vorm === 'beeld' ? (
              <div className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <p>De afbeelding van deze vraag is niet bewaard, dus de vraag zelf staat hier niet. {trainer ? `Oefen dezelfde redenering met een nieuwe figuur in de trainer ${trainer.titel}.` : 'Lees de uitwerking en de leerstof.'}</p>
                {v.trainer && trainer && (
                  <Link className="btn btn-primary" to={trainerLink(v.trainer)}><Icoon naam={trainer.icoon} size={16} />Maak een vergelijkbare vraag</Link>
                )}
                {v.trainer && <p className="text-xs text-slate-500 dark:text-slate-400">Instelling: {v.trainer.instelling}</p>}
              </div>
            ) : (
              <>
                {v.opties.length > 0 && (
                  <ol className="space-y-1">
                    {v.opties.map((o, i) => <li key={i}><b>{v.letters[i] ?? String.fromCharCode(65 + i)}.</b> {o}</li>)}
                  </ol>
                )}
                <button className="btn !py-1" onClick={() => oefen([bloedId(v.id)])}><Icoon naam="CirclePlay" size={14} />Oefen deze vraag</button>
              </>
            )}
            <details className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <summary className="cursor-pointer font-semibold">{zeker || v.vorm === 'beeld' ? 'Antwoord en uitwerking' : 'Toon antwoord'}</summary>
              <div className="mt-2 space-y-2">
                {zeker && v.vorm !== 'beeld' && !/^Antwoord/i.test(v.uitwerkingTekst) && <p><b>Antwoord:</b> {v.letters[v.juist!]}. {v.opties[v.juist!]}</p>}
                <Blokken sectie={v.id} blokken={v.uitwerking} />
              </div>
            </details>
            {(v.onvolledig || v.betwist) && <p className="text-xs text-amber-800 dark:text-amber-200">{v.onvolledig ? 'De reconstructie is onvolledig. ' : ''}{v.betwist ? 'Het antwoord is betwist. ' : ''}Je kan deze vraag oefenen, maar ze telt niet mee in het proefexamen en het rapport.</p>}
            {v.sectie && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/bloed/lezen/${v.sectie}`}>Lees dit na: {kort(HOOFDSTUK_VAN_SECTIE.get(v.sectie) ?? '')} {sectieTitel(v.sectie)}<Icoon naam="ArrowRight" size={14} className="ml-1 inline-block align-[-0.15em]" /></Link></p>}
            <p className="text-xs text-slate-500 dark:text-slate-400">{v.deel} · {v.id}</p>
          </div>
        )}
      </details>
    </li>
  )
}

export default function BloedOud() {
  const [params, setParams] = useSearchParams()
  const jaar = params.get('jaar') ?? JAREN[0]
  const partim = params.get('partim') ?? ''
  const type = params.get('type') ?? ''
  const zet = (k: string, w: string) => {
    const p = new URLSearchParams(params)
    if (w) p.set(k, w)
    else p.delete(k)
    setParams(p, { replace: true })
  }
  const [rij, setRij] = useState<string[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const lijst = useMemo(() => OUD.filter((v) => (jaar === 'alle' || v.jaar === jaar) && (!partim || v.partim === partim) && (!type || v.type === type)), [jaar, partim, type])
  const zittingen = useMemo(() => oudPerZitting(lijst), [lijst])
  const oefen = (ids: string[]) => {
    setRes(null)
    setRij(ids)
    window.scrollTo(0, 0)
  }

  if (rij && !res)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <SessieRunner specs={rij.map((id) => SPEC_BY_ID.get(id)!).filter(Boolean)} modus="oefenen" onKlaar={setRes} />
      </div>
    )

  const select = (label: string, waarde: string, k: string, opties: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={waarde} onChange={(e) => zet(k, e.target.value)}>{opties.map(([w, n]) => <option key={w} value={w}>{n}</option>)}</select>
    </label>
  )
  const nBeeld = OUD.filter((v) => v.vorm === 'beeld').length
  const oefenIds = lijst.filter(oefenbaar).map((v) => bloedId(v.id))
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Alle {OUD.length} vragen van de examens 2011–2026, gereconstrueerd door studenten, met de uitwerking uit de samenvatting (geen officiële oplossing). Bij het oefenen staan de opties in een andere volgorde: in de reconstructies is A te vaak juist. Van {nBeeld} afbeeldingsvragen is de figuur niet bewaard; die oefen je in de trainers.
      </p>
      {res && <div className="card text-center"><SessieKlaar res={res} titel="Reeks klaar" /></div>}
      <div className="grid gap-3 sm:grid-cols-3">
        {select('Jaar', jaar, 'jaar', [['alle', 'Alle jaren'], ...JAREN.map((j) => [j, jaarTekst(j)] as [string, string])])}
        {select('Partim', partim, 'partim', [['', 'Alle partims'], ...(Object.entries(PARTIM_LABEL) as [string, string][])])}
        {select('Type', type, 'type', [['', 'Alle types'], ...(Object.entries(OUD_TYPE_LABEL) as [string, string][])])}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={!oefenIds.length} onClick={() => oefen(oefenIds)}><Icoon naam="CirclePlay" size={16} />Oefen deze {oefenIds.length} vragen</button>
        <span className="text-sm text-slate-500 dark:text-slate-400">{lijst.length} vragen in de selectie{lijst.length - oefenIds.length ? `, waarvan ${lijst.length - oefenIds.length} zonder bewaarde afbeelding` : ''}</span>
      </div>
      {zittingen.map((z) => (
        <section key={z.sleutel} className="space-y-2">
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold">
            {jaarTekst(z.jaar)} · {z.zit === 2 ? '2e zit' : '1e zit'}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">{z.vragen.length} vragen</span>
            {z.vragen.some(oefenbaar) && <button className="btn !min-h-8 !px-3 !py-1 text-sm font-normal" onClick={() => oefen(z.vragen.filter(oefenbaar).map((v) => bloedId(v.id)))}>Oefen deze zit</button>}
          </h2>
          <ol className="space-y-2">{z.vragen.map((v) => <Vraag key={v.id} v={v} oefen={oefen} />)}</ol>
        </section>
      ))}
      {!lijst.length && <p className="card text-sm">Geen vragen met deze filters.</p>}
    </div>
  )
}
