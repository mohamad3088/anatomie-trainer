// Moleculentrainer (H4): kies een molecule en een atoom; de pagina berekent sterisch getal, hybridisatie en geometrie
// en telt σ, π, sp² en sp³ (data/struct/moltypes.ts). Daaronder een oefenblok met de molecule- en kleurgeneratoren.
import { useState } from 'react'
import { PaginaTitel } from '../../../../components/Pagina'
import { MOLECULEN } from '../../data/struct/moleculen'
import { GEOMETRIE_VAN_HYB, HYB_LABEL, buren, formule, hybridisatie, sterischGetal, telHyb, telPi, telSigma } from '../../data/struct/moltypes'
import { LICHT_GENERATOREN } from '../../gen/struct/licht'
import { MOLECUUL_GENERATOREN } from '../../gen/struct/moleculen'
import Molecuul from '../../ui/struct/Molecuul'
import Oefenblok from './Oefenblok'

const BRUIKBAAR = MOLECULEN.filter((m) => !m.hImpliciet)

export default function Moleculentrainer() {
  const [id, setId] = useState('etheen')
  const m = MOLECULEN.find((x) => x.id === id)!
  const zwaar = m.atomen.filter((a) => a.el !== 'H')
  const [atoom, setAtoom] = useState(zwaar[0].id)
  const [toonHyb, setToonHyb] = useState(false)
  const a = m.atomen.find((x) => x.id === atoom) ?? zwaar[0]
  const h = hybridisatie(m, a)
  const sg = sterischGetal(m, a)
  return (
    <div className="space-y-5">
      <PaginaTitel>Moleculentrainer</PaginaTitel>
      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
        Sterisch getal = gebonden atomen + vrije elektronenparen (een meervoudige binding telt als één). 2 → sp (lineair), 3 → sp² (vlak), 4 → sp³ (tetraëder). H hybridiseert nooit. Kies een atoom en voorspel eerst zelf.
      </p>
      <section className="card space-y-3">
        <label className="block text-sm">
          Molecule{' '}
          <select className="rounded-lg border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-600" value={id} onChange={(e) => { setId(e.target.value); const nm = MOLECULEN.find((x) => x.id === e.target.value)!; setAtoom(nm.atomen.find((x) => x.el !== 'H')!.id) }}>
            {BRUIKBAAR.map((x) => <option key={x.id} value={x.id}>{x.naam}</option>)}
          </select>
        </label>
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <div>
            <Molecuul data={{ id, markeer: [a.id], toonHyb }} />
            <div className="mt-2 flex flex-wrap gap-1">
              {zwaar.map((x) => (
                <button key={x.id} className={`chip ${x.id === a.id ? 'ring-2 ring-cyan-500' : ''}`} onClick={() => setAtoom(x.id)}>{x.el}{x.id.replace(/^\D+/, '')}</button>
              ))}
            </div>
            <label className="mt-2 block text-sm"><input type="checkbox" checked={toonHyb} onChange={(e) => setToonHyb(e.target.checked)} /> toon hybridisatie bij elk atoom</label>
          </div>
          <div className="space-y-2 text-sm">
            <p className="kicker">{m.naam} ({formule(m.formule)})</p>
            <p><b>Atoom {a.el}:</b> {buren(m, a.id).length} gebonden atomen + {a.vp} vrije {a.vp === 1 ? 'paar' : 'paren'} = sterisch getal {sg}</p>
            <p><b>Hybridisatie:</b> {h ? `${HYB_LABEL[h]}, ${GEOMETRIE_VAN_HYB[h]}` : 'geen (H of één domein)'}</p>
            <p><b>Hele molecule:</b> {telSigma(m)} σ, {telPi(m)} π, {telHyb(m, 'sp2')} sp², {telHyb(m, 'sp3')} sp³, {telHyb(m, 'sp')} sp</p>
            <p className="text-xs text-slate-400">Bron: {m.bron}</p>
          </div>
        </div>
      </section>
      <section className="card">
        <Oefenblok generatoren={[...MOLECUUL_GENERATOREN.filter((g) => !g.id.startsWith('ch:gen:mo-')), ...LICHT_GENERATOREN]} titel="Oefenen: hybridisatie, conjugatie, kleur en fluorescentie" />
      </section>
    </div>
  )
}
