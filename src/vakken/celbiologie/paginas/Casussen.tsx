import { PaginaTitel } from '../../../components/Pagina'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import VraagRunner from '../../../components/VraagRunner'
import { useApp } from '../../../state'
import { naarVraag } from '../bouw'
import { CASUSSEN, type Casus } from '../data/casussen'
import { casusOpgave } from '../data/feitkaarten'
import { bronVan, nummerVanSectie } from '../inhoud'

function Doorloop({ casus, terug }: { casus: Casus; terug: () => void }) {
  const { ctx } = useApp()
  const [nr, setNr] = useState(0)
  const [juist, setJuist] = useState(0)
  const s = casus.stappen[nr]
  // de vraag blijft gelijk zolang de stap dezelfde is
  const [vragen] = useState(() =>
    casus.stappen.map((stap, i) =>
      naarVraag(casusOpgave(casus, stap), { kaartId: `cb:feit:${casus.id}-${i + 1}`, hoofdstuk: nummerVanSectie(stap.sectie), vaardigheid: 'feit', label: `Werkzitting ${casus.wz}`, sectie: stap.sectie, bron: bronVan(stap.sectie) }, Math.random, {}),
    ),
  )
  return (
    <div className="space-y-4">
      <button className="text-sm underline" onClick={terug}>← Alle casussen</button>
      <PaginaTitel>{casus.titel}</PaginaTitel>
      {casus.noot && <p className="text-xs text-slate-500">{casus.noot}</p>}
      {s ? (
        <>
          <p className="text-sm text-slate-500">Stap {nr + 1} van {casus.stappen.length}</p>
          <VraagRunner
            key={nr}
            vraag={vragen[nr]}
            ctx={ctx}
            fsrsKnoppen={false}
            onKlaar={(r) => {
              if (r.b.oordeel === 'juist') setJuist((j) => j + 1)
              setNr((n) => n + 1)
              window.scrollTo(0, 0)
            }}
          />
        </>
      ) : (
        <div className="card space-y-3 text-center">
          <p className="text-3xl font-bold">{juist} / {casus.stappen.length}</p>
          <p>Casus afgerond. De stappen komen ook terug in je dagelijkse sessie.</p>
          <button className="btn btn-primary" onClick={terug}>Volgende casus kiezen</button>
        </div>
      )}
    </div>
  )
}

export default function Casussen() {
  const [open, setOpen] = useState<Casus | null>(null)
  if (open) return <Doorloop casus={open} terug={() => setOpen(null)} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Werkzittingen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Begeleide casussen, stap voor stap. Het examen pakt nieuwe situaties op dezelfde manier aan.</p>
      {([1, 2, 3, 4] as const).map((wz) => (
        <section key={wz} className="space-y-2">
          <h2 className="font-semibold">Werkzitting {wz}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {CASUSSEN.filter((c) => c.wz === wz).map((c) => (
              <button key={c.id} className="card text-left hover:border-teal-500" onClick={() => setOpen(c)}>
                <span className="block font-medium">{c.titel}</span>
                <span className="text-sm text-slate-500">{c.stappen.length} stappen</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="text-sm"><Link className="underline" to="/cel">← Celbiologie</Link></p>
    </div>
  )
}
