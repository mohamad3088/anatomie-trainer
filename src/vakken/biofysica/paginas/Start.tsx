// Startpagina: VakKop, SessieKaart, VakTegels (alleen pagina's die bestaan, uit register.ts), kerncijfers en instellingen.
// Fase 1: nog geen vragen; de sessiekaart wijst naar Lezen en de kerncijfers tellen de leesvoortgang.
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import type { Vak } from '../../../lib/vakken'
import { FORMULES, HOOFDSTUK_VAN_SECTIE, LEERSTOF, OEFENVRAGEN, kort } from '../inhoud'
import { STANDAARD_EXAMENDATUM, dagenTot, useBiofysInstellingen, useLeesStatus } from '../opslag'

/** Het vak-id. */
export const BIOFYS: Vak = 'biofysica'
/** Het formularium dat je op het examen meebrengt (Toledo, 2020-2021), als PDF in public/figs-biofys/. */
export const FORMULARIUM = `${import.meta.env.BASE_URL}figs-biofys/formularium.pdf`

export default function BiofysStart() {
  const [inst, setInst, instKlaar] = useBiofysInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  if (!instKlaar || !leesKlaar) return <p>Laden…</p>

  const secties = LEERSTOF.flatMap((h) => h.secties)
  const nGelezen = secties.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length
  const nBegrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const dagen = dagenTot(inst.examendatum)
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  const oudeVragen = OEFENVRAGEN.secties.filter((s) => /^A\d/.test(s.titel)).length
  return (
    <div className="space-y-5">
      <VakKop vak={BIOFYS} titel="Biofysica voor tandartsen">
        Schriftelijk examen in januari: meerkeuze met argumentatie, zonder giscorrectie. Een juiste keuze zonder sluitende redenering krijgt niet alle punten. Formularium en rekenmachine zijn toegelaten. Samen met Biologie en Chemie: gemiddeld 10/20 en elk deel minstens 8/20.
      </VakKop>

      <SessieKaart totaal={0} minuten={0} herhalen={0} nieuw={0} zwak={0} naar="/biofys"
        leeg={<>De dagelijkse sessie komt er met de oefenvragen. Lees intussen verder: <Link className="underline" to={`/biofys/lezen/${volgende.id}`}>{kort(HOOFDSTUK_VAN_SECTIE.get(volgende.id) ?? '')} · {volgende.titel}</Link>.</>} />

      <VakTegels vak={BIOFYS} />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{nGelezen}</p><p className="text-xs text-slate-500">van {secties.length} secties gelezen ({nBegrepen} begrepen)</p></div>
        <div className="card"><p className="text-2xl font-bold">{FORMULES.length}</p><p className="text-xs text-slate-500">formules in de samenvatting · {oudeVragen} oude examenvragen uitgewerkt</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot het examen{inst.examendatum === STANDAARD_EXAMENDATUM ? ' (geschatte datum)' : ''}</p></div>
      </section>

      <p className="text-sm">
        <a className="btn" href={FORMULARIUM} target="_blank" rel="noreferrer"><Icoon naam="FileText" size={16} />Formularium (PDF, zoals op het examen)</a>
      </p>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe kaarten per dag<input type="number" min={0} max={50} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. vragen per sessie<input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 40 })} /></label>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          De examendatum staat standaard op {new Date(STANDAARD_EXAMENDATUM).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' })}: een schatting (januari 2027). Pas ze aan zodra de echte datum bekend is.
          {inst.examendatum !== STANDAARD_EXAMENDATUM && <> <button type="button" className="underline" onClick={() => setInst({ examendatum: STANDAARD_EXAMENDATUM })}>Terug naar de schatting</button></>}
        </p>
        {dagen !== null && dagen > 7 && nGelezen < secties.length && (
          <p className="text-sm text-slate-600 dark:text-slate-400">Nog {secties.length - nGelezen} secties te lezen; om een week voor het examen rond te zijn: ongeveer <b>{Math.ceil((secties.length - nGelezen) / (dagen - 7))} per dag</b>.</p>
        )}
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie (vanaf de oefenvragen)</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {LEERSTOF.map((h) => {
              const alle = LEERSTOF.map((x) => x.id)
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.id)
              return (
                <label key={h.id} className="flex items-center gap-1 text-sm" title={h.titel}>
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? alle; const n = aan ? huidig.filter((x) => x !== h.id) : [...huidig, h.id]; setInst({ hoofdstukken: n.length === alle.length ? null : n }) }} />
                  {kort(h.id)} {h.titel}
                </label>
              )
            })}
          </div>
        </fieldset>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
