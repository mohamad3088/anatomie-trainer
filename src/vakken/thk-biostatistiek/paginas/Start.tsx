// Tandheelkunde – Biostatistiek: startpagina (vaste opbouw: VakKop, SessieKaart, VakTegels, kerncijfers, instellingen).
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { LEES_SECTIES } from '../inhoud'
import { dagenTot, useLeesStatus, useThkBiostatInstellingen } from '../opslag'

export default function ThkBiostatStart() {
  const [inst, setInst, instKlaar] = useThkBiostatInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  if (!instKlaar || !leesKlaar) return <p>Laden…</p>
  const n = LEES_SECTIES.length
  const nGelezen = LEES_SECTIES.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length
  const nBegrepen = LEES_SECTIES.filter((s) => gelezen[s.id]?.begrepen).length
  const dagen = dagenTot(inst.examendatum)
  const volgende = LEES_SECTIES.find((s) => !gelezen[s.id]?.begrepen) ?? LEES_SECTIES[0]
  return (
    <div className="space-y-5">
      <VakKop vak="thk-biostatistiek" titel="Biostatistiek">40 meerkeuzevragen met 4 opties (+1, blanco 0, fout −1/3), zonder rekenmachine: 18 over de theorie van Molenberghs, 9 over de werkzittingen (SPSS-uitvoer), 7 van Verbakel en 6 over het tandheelkundige deel.</VakKop>

      <SessieKaart totaal={0} minuten={0} herhalen={0} nieuw={0} zwak={0} naar="/thk/biostat" leegIcoon="BookOpen" leegTitel="De oefenvragen komen nog"
        leeg={<>Er is nog geen dagelijkse sessie. Begin met lezen: <Link className="underline" to={`/thk/biostat/lezen/${volgende.id}`}>{nGelezen ? 'verder lezen' : 'start bij H0'}</Link> of bekijk <Link className="underline" to="/thk/biostat/examenkaart">de kaart van het examen</Link>.</>} />

      <VakTegels vak="thk-biostatistiek" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{nGelezen}</p><p className="text-xs text-slate-500">van {n} secties gelezen</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round((100 * nBegrepen) / Math.max(1, n))} %</p><p className="text-xs text-slate-500">begrepen</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">{dagen === null ? 'examen in januari 2027' : 'dagen tot examen'}</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Examendatum
            <input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} />
            <span className="mt-1 block text-xs text-slate-500">{inst.examendatum ? 'Leegmaken = geen aftelling.' : 'januari 2027 (instelbaar): vul de juiste dag in zodra je ze kent.'}</span>
          </label>
        </div>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
