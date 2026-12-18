// MO-trainer (H4): bouw het MO-diagram van een homonucleair diatomisch deeltje, vul het zelf in gedachten en toon
// daarna de bezetting, bindingsorde en magnetisme (berekend met moVan, dezelfde code als de generator).
import { useState } from 'react'
import { PaginaTitel } from '../../../../components/Pagina'
import { MOLECUUL_GENERATOREN, moVan } from '../../gen/struct/moleculen'
import MO from '../../ui/struct/MO'
import Oefenblok from './Oefenblok'

const ELEMENTEN = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne']
const LADINGEN = [-2, -1, 0, 1, 2]
const LAD = (q: number) => (q === 0 ? 'neutraal' : q > 0 ? `${q}+` : `${-q}−`)
const MO_GEN = MOLECUUL_GENERATOREN.filter((g) => g.id.startsWith('ch:gen:mo-'))

export default function MOTrainer() {
  const [el, setEl] = useState('O')
  const [q, setQ] = useState(0)
  const [toon, setToon] = useState(false)
  const e = (['H', 'Li', 'Na'].includes(el) ? 1 : ['He', 'Be'].includes(el) ? 2 : { B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8 }[el] ?? 0) * 2 - q
  const geldig = e >= 1 && e <= (['H', 'He', 'Li', 'Be'].includes(el) ? 4 : 16)
  const x = geldig ? moVan(el, q) : null
  return (
    <div className="space-y-5">
      <PaginaTitel>MO-trainer</PaginaTitel>
      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
        Kies een deeltje, vul het diagram eerst zelf in (Aufbau, Pauli, Hund) en bereken de bindingsorde (bindend − antibindend) / 2. Let op de volgorde: tot en met N₂ ligt π2p onder σ2p, vanaf O₂ erboven. Klik daarna op "Toon de elektronen".
      </p>
      <section className="card space-y-3">
        <div className="flex flex-wrap gap-1">
          {ELEMENTEN.map((s) => <button key={s} className={`chip ${s === el ? 'ring-2 ring-cyan-500' : ''}`} onClick={() => { setEl(s); setToon(false) }}>{s}₂</button>)}
        </div>
        <div className="flex flex-wrap gap-1">
          {LADINGEN.map((l) => <button key={l} className={`chip ${l === q ? 'ring-2 ring-cyan-500' : ''}`} onClick={() => { setQ(l); setToon(false) }}>{LAD(l)}</button>)}
        </div>
        {x ? (
          <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
            <MO data={{ el, lading: q, gevuld: toon }} />
            <div className="space-y-2 text-sm">
              <p className="kicker">{x.naam}: {x.e} valentie-elektronen</p>
              <button className="btn btn-primary" onClick={() => setToon((t) => !t)}>{toon ? 'Verberg de elektronen' : 'Toon de elektronen'}</button>
              {toon && (
                <>
                  <p><b>Configuratie:</b> {x.config}</p>
                  <p><b>Bindingsorde:</b> ({x.bindend} − {x.anti}) / 2 = {String(x.bo).replace('.', ',')}{x.bo === 0 ? ': bestaat niet' : ''}</p>
                  <p><b>Magnetisme:</b> {x.ongepaard ? `paramagnetisch (${x.ongepaard} ongepaard)` : 'diamagnetisch'}</p>
                </>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Dit deeltje heeft geen valentie-elektronen of te veel voor het diagram.</p>
        )}
      </section>
      <section className="card">
        <Oefenblok generatoren={MO_GEN} titel="Oefenen met MO-diagrammen" />
      </section>
    </div>
  )
}
