// Oefenen: alle vragen van de bank, stellingen, scenario's, PICO en oude examens met filters. Oefenen logt alleen
// (rapport, geziene varianten), de herhaalplanning per concept verandert niet. Je krijgt eerst wat je nog niet zag.
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { K } from '../bank'
import { HOOFDSTUKKEN, kort, nummer, sectieTitel } from '../inhoud'
import { GEZIEN, HERKOMST_LABEL, inHoofdstukken } from '../kaarten'
import { trekLijst } from '../plan'
import { BLOKKEN, BLOK_KORT, VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'
import Reeks, { type ReeksItem } from '../ui/Reeks'

type Filter = { hoofdstukken: number[]; blok: string; vaardigheid: string; herkomst: string; taal: string; klassieker: boolean; teControleren: boolean; moeilijk: boolean; aantal: number }

export default function ThkBiostatOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [f, setF] = useState<Filter>({
    hoofdstukken: params.get('h') ? [Number(params.get('h'))] : [],
    blok: params.get('blok') ?? '',
    vaardigheid: '',
    herkomst: params.get('soort') ?? '',
    taal: '',
    klassieker: params.get('klassieker') === '1',
    teControleren: true,
    moeilijk: false,
    aantal: 20,
  })
  const [rij, setRij] = useState<ReeksItem[] | null>(null)
  const pool = useMemo(
    () =>
      K.vragen.filter((s) => {
        if (s.herkomst === 'concept') return false
        if (!f.teControleren && s.teControleren) return false
        if (sectie) return s.sectie === sectie
        return (
          inHoofdstukken(s, f.hoofdstukken) &&
          (!f.blok || s.blok === f.blok) &&
          (!f.vaardigheid || s.vaardigheid === f.vaardigheid) &&
          (!f.herkomst || s.herkomst === f.herkomst) &&
          (!f.taal || s.taal === f.taal) &&
          (!f.klassieker || s.klassieker)
        )
      }),
    [f, sectie],
  )
  if (rij) return <Reeks items={rij} moeilijk={f.moeilijk} titel="Oefenreeks" onStop={() => setRij(null)} />

  const leerstof = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
  const keuze = (label: string, sleutel: 'blok' | 'vaardigheid' | 'herkomst' | 'taal', lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">
      {label}
      <select className="input mt-1" value={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.value })}>
        {lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}
      </select>
    </label>
  )
  const vink = (label: string, sleutel: 'klassieker' | 'teControleren' | 'moeilijk', uitleg?: string) => (
    <label className="flex items-center gap-2 text-sm" title={uitleg}>
      <input type="checkbox" checked={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.checked })} />
      {label}
    </label>
  )
  const soorten = Object.entries(HERKOMST_LABEL).filter(([k]) => K.vragen.some((s) => s.herkomst === k))
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      {sectie ? (
        <div className="card flex flex-wrap items-center justify-between gap-2">
          <span>Je oefent nu: <b>{sectieTitel(sectie)}</b></span>
          <button className="btn" onClick={() => setParams({})}>Alles tonen</button>
        </div>
      ) : (
        <>
          <Stap nr={1} titel="Kies een onderwerp" onder="één of meer hoofdstukken">
            <OnderwerpKiezer
              onderwerpen={leerstof.map((h) => ({ id: String(nummer(h.id)), kort: kort(h.id), titel: h.titel, ids: K.vragen.filter((s) => s.herkomst !== 'concept' && s.nrs.includes(nummer(h.id))).map((s) => s.id) }))}
              gekozen={(id) => f.hoofdstukken.includes(Number(id))}
              kies={(id) => setF({ ...f, hoofdstukken: f.hoofdstukken.includes(Number(id)) ? f.hoofdstukken.filter((x) => x !== Number(id)) : [...f.hoofdstukken, Number(id)] })}
              alles={{ aan: !f.hoofdstukken.length, kies: () => setF({ ...f, hoofdstukken: [] }) }}
            />
          </Stap>
          <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {keuze('Blok', 'blok', [['', 'Alle'], ...BLOKKEN.map((b) => [b, BLOK_KORT[b]] as [string, string])])}
            {keuze('Vaardigheid', 'vaardigheid', [['', 'Alle'], ...VAARDIGHEDEN.map((v) => [v, VAARDIGHEID_LABEL[v]] as [string, string])])}
            {keuze('Soort', 'herkomst', [['', 'Alle'], ...soorten])}
            {keuze('Taal van de stam', 'taal', [['', 'Alle'], ['nl', 'Nederlands'], ['en', 'Engels (abstracts)']])}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {vink('Alleen klassiekers', 'klassieker', 'Oude examenvragen die in meerdere jaren terugkwamen, en bankvragen die ze nabootsen.')}
            {vink('Vragen die nog nagekeken worden', 'teControleren', 'Gele chip "Te controleren": het antwoord is nog niet helemaal zeker.')}
            {vink('Moeilijke stand', 'moeilijk', "Bij designscenario's geen vraag naar het design als de tekst het design verklapt.")}
          </div>
        </>
      )}
      <OefenStart
        aantal={pool.length}
        tekst="kaarten in de selectie"
        onStart={() => {
          setRij(trekLijst(pool, f.aantal, GEZIEN.keren).map((s) => ({ kaartId: s.id, hoofdstukken: f.hoofdstukken })))
          window.scrollTo(0, 0)
        }}
        links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}
      >
        Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst wat je nog niet zag; een kaart die terugkomt, krijgt een andere variant.
      </OefenStart>
    </div>
  )
}
