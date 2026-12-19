// Leermodus: (1) de cascade waarop een middel of een tekort de getroffen stappen doet oplichten, (2) de
// bloedgroepmatrix uit antigenen en antistoffen, (3) bloedvolume en hematocriet met schuifjes.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../../../components/Icoon'
import { nl } from '../../basis'
import { antigenen, antistoffen, BLOED, BLOEDGROEPEN, bloedvolume, erysOk, kort, plasmaOk, VOLGORDE_TEKST, type ABO, type Bloedgroep } from '../data/bloed'
import { KNOOP } from '../data/cascade'
import { MIDDELEN, type Middel } from '../data/middelen'
import { STOORNISSEN, testVoorStoornis, type Stoornis } from '../data/stoornissen'
import Cascade from './Cascade'

type Keuze = { soort: 'middel'; m: Middel } | { soort: 'stoornis'; s: Stoornis } | { soort: 'knoop'; id: string } | null

const TOED: Record<Middel['toediening'], string> = { IV: 'intraveneus', SC: 'subcutaan', oraal: 'oraal', 'oraal of IV': 'oraal of intraveneus', parenteraal: 'parenteraal' }

function Rij({ k, v }: { k: string; v: string }) {
  return <div className="flex gap-2 text-sm"><dt className="w-28 shrink-0 text-slate-500 dark:text-slate-400">{k}</dt><dd className="min-w-0 flex-1">{v}</dd></div>
}

function CascadeLeren() {
  const [keuze, setKeuze] = useState<Keuze>(null)
  const licht = keuze?.soort === 'middel' ? keuze.m.treft : keuze?.soort === 'stoornis' ? keuze.s.treft : []
  const chip = (aan: boolean) => `chip cursor-pointer ${aan ? '!border-teal-600 !bg-teal-600 !text-white' : ''}`
  return (
    <section className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Icoon naam="Network" size={18} />De cascade: waar grijpt het in?</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">Kies een middel of een stoornis: de stappen die getroffen worden lichten op. Tik op een stap in de figuur om te zien wat hij doet.</p>
      <div className="space-y-2">
        <p className="kicker">Middelen</p>
        <div className="flex flex-wrap gap-1.5">
          {MIDDELEN.map((m) => <button key={m.id} type="button" className={chip(keuze?.soort === 'middel' && keuze.m.id === m.id)} onClick={() => setKeuze({ soort: 'middel', m })}>{m.naam.replace(/ \(.*\)$/, '')}</button>)}
        </div>
        <p className="kicker">Tekorten en stoornissen</p>
        <div className="flex flex-wrap gap-1.5">
          {STOORNISSEN.map((s) => <button key={s.id} type="button" className={chip(keuze?.soort === 'stoornis' && keuze.s.id === s.id)} onClick={() => setKeuze({ soort: 'stoornis', s })}>{s.naam}</button>)}
          {keuze && <button type="button" className="chip cursor-pointer" onClick={() => setKeuze(null)}><Icoon naam="X" size={14} />Wissen</button>}
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="overflow-x-auto"><Cascade licht={licht} actief={keuze?.soort === 'knoop' ? keuze.id : undefined} kies={(id) => setKeuze({ soort: 'knoop', id })} /></div>
        <div className="space-y-2 rounded-2xl border border-slate-200 p-3 dark:border-slate-700" aria-live="polite">
          {!keuze && <p className="text-sm text-slate-600 dark:text-slate-400">Nog niets gekozen.</p>}
          {keuze?.soort === 'middel' && (
            <dl className="space-y-1.5">
              <p className="font-semibold">{keuze.m.naam}</p>
              <Rij k="Grijpt aan op" v={KNOOP[keuze.m.knoop].label} />
              <Rij k="Mechanisme" v={keuze.m.mechanisme} />
              <Rij k="Toediening" v={TOED[keuze.m.toediening]} />
              <Rij k="Snelheid" v={keuze.m.snelheidTekst} />
              {keuze.m.monitoring && <Rij k="Monitoring" v={keuze.m.monitoring === 'geen' ? 'niet nodig' : keuze.m.monitoring} />}
              {keuze.m.antidotum && <Rij k="Antidotum" v={`${keuze.m.antidotum} (ter info)`} />}
              <Link className="inline-flex items-center gap-1 text-sm underline" to={`/bloed/lezen/${keuze.m.sectie}`}><Icoon naam="BookOpen" size={14} />Lees na</Link>
            </dl>
          )}
          {keuze?.soort === 'stoornis' && (
            <dl className="space-y-1.5">
              <p className="font-semibold">{keuze.s.naam}</p>
              <Rij k="Wat" v={keuze.s.wat} />
              {keuze.s.neiging && <Rij k="Neiging" v={keuze.s.neiging === 'trombose' ? 'tromboseneiging' : 'bloedingsneiging'} />}
              {keuze.s.testVragen && <Rij k="Verlengde test" v={testVoorStoornis(keuze.s)} />}
              <p className="text-sm">{keuze.s.reden}</p>
              <Link className="inline-flex items-center gap-1 text-sm underline" to={`/bloed/lezen/${keuze.s.sectie}`}><Icoon naam="BookOpen" size={14} />Lees na</Link>
            </dl>
          )}
          {keuze?.soort === 'knoop' && (
            <div className="space-y-1.5 text-sm">
              <p className="font-semibold">{KNOOP[keuze.id].label}</p>
              <p>{KNOOP[keuze.id].rol[0].toUpperCase() + KNOOP[keuze.id].rol.slice(1)}.</p>
              {MIDDELEN.some((m) => m.knoop === keuze.id) && <p><b>Middelen die hier aangrijpen:</b> {MIDDELEN.filter((m) => m.knoop === keuze.id).map((m) => m.naam.replace(/ \(.*\)$/, '')).join(', ')}.</p>}
              <Link className="inline-flex items-center gap-1 underline" to={`/bloed/lezen/${KNOOP[keuze.id].sectie}`}><Icoon naam="BookOpen" size={14} />Lees na</Link>
            </div>
          )}
          <p className="border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-slate-700">PT = TF toevoegen: extrinsiek + gemeenschappelijk. aPTT = factor XII activeren: intrinsiek + gemeenschappelijk. Volle pijl = activeert, stippellijn = cofactor of versterking.</p>
        </div>
      </div>
    </section>
  )
}

function BloedgroepLeren() {
  const [wat, setWat] = useState<'erys' | 'plasma'>('erys')
  const [ontv, setOntv] = useState<Bloedgroep | null>(null)
  const groepen = wat === 'erys' ? BLOEDGROEPEN : VOLGORDE_TEKST.map((abo) => ({ abo, rh: true }))
  const ok = (d: Bloedgroep, o: Bloedgroep) => (wat === 'erys' ? erysOk(d, o) : plasmaOk(d.abo, o.abo))
  const etiket = (g: Bloedgroep) => (wat === 'erys' ? kort(g) : g.abo)
  return (
    <section className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Icoon naam="TestTubes" size={18} />Bloedgroepen: van wie mag je ontvangen?</h2>
      <div className="tabs" role="tablist" aria-label="Wat transfundeer je">
        <button type="button" role="tab" className="tab" aria-selected={wat === 'erys'} onClick={() => { setWat('erys'); setOntv(null) }}>Rode bloedcellen</button>
        <button type="button" role="tab" className="tab" aria-selected={wat === 'plasma'} onClick={() => { setWat('plasma'); setOntv(null) }}>Plasma (ABO)</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[18rem] text-sm">
          <thead><tr><th className="px-2 py-1 text-left">Groep</th><th className="px-2 py-1 text-left">Antigenen op de cel</th><th className="px-2 py-1 text-left">Antistoffen in het plasma</th></tr></thead>
          <tbody>{VOLGORDE_TEKST.map((a: ABO) => <tr key={a} className="border-t border-slate-200 dark:border-slate-800"><td className="px-2 py-1 font-semibold">{a}</td><td className="px-2 py-1">{antigenen(a).join(', ') || 'geen'}</td><td className="px-2 py-1">{antistoffen(a).map((x) => 'anti-' + x).join(', ') || 'geen'}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">{wat === 'erys' ? 'Regel: de ontvanger mag geen antistoffen hebben tegen de antigenen op de donorcellen. Rhesus negatief krijgt alleen rhesus negatief (anti-D na blootstelling).' : 'Plasma brengt de antistoffen van de donor mee: die mogen de antigenen van de ontvanger niet aanvallen. Afgeleid uit hetzelfde principe; de samenvatting geeft alleen de tabel voor rode bloedcellen.'} Tik een ontvanger aan.</p>
      <div className="overflow-x-auto">
        <table className="mx-auto text-center text-sm">
          <thead>
            <tr><th className="px-1 py-1 text-[10px] font-normal leading-tight text-slate-500">ontvanger ↓<br />donor →</th>{groepen.map((d) => <th key={etiket(d)} className="px-0.5 py-1">{etiket(d)}</th>)}</tr>
          </thead>
          <tbody>
            {groepen.map((o) => {
              const aan = ontv && etiket(ontv) === etiket(o)
              return (
                <tr key={etiket(o)}>
                  <th className="px-1 py-0.5"><button type="button" className={`btn !min-h-8 !px-1.5 !py-0.5 ${aan ? 'btn-primary' : ''}`} onClick={() => setOntv(aan ? null : o)}>{etiket(o)}</button></th>
                  {groepen.map((d) => {
                    const j = ok(d, o)
                    const vaag = ontv && !aan
                    return <td key={etiket(d)} className={`h-8 w-7 border border-slate-200 dark:border-slate-700 ${j ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300'} ${vaag ? 'opacity-30' : ''}`} aria-label={`${etiket(d)} naar ${etiket(o)}: ${j ? 'mag' : 'mag niet'}`}>{j ? <Icoon naam="Check" size={14} className="mx-auto" /> : <Icoon naam="X" size={14} className="mx-auto" />}</td>
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {ontv && <p className="text-sm"><b>{wat === 'erys' ? `${ontv.abo} rhesus ${ontv.rh ? 'positief' : 'negatief'}` : ontv.abo}</b> mag {wat === 'erys' ? 'rode bloedcellen' : 'plasma'} krijgen van: {groepen.filter((d) => ok(d, ontv)).map(etiket).join(', ')}.</p>}
      <p className="text-xs text-slate-500"><Link className="underline" to={`/bloed/lezen/bl15-bloedgroepen`}>Lees na: Bloedgroepen</Link></p>
    </section>
  )
}

function Schuif({ label, waarde, min, max, stap, eenheid, zet }: { label: string; waarde: number; min: number; max: number; stap: number; eenheid: string; zet: (x: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span>{label}</span><b>{nl(waarde, 1)} {eenheid}</b></span>
      <input type="range" className="w-full" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}

function VolumeLeren() {
  const [kg, setKg] = useState(70)
  const [hct, setHct] = useState(BLOED.hematocriet)
  const v = bloedvolume(kg)
  const rbc = (v * hct) / 100
  const pl = v - rbc
  const H = 200
  return (
    <section className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Icoon naam="SlidersHorizontal" size={18} />Bloedvolume en hematocriet</h2>
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <Schuif label="Lichaamsgewicht" waarde={kg} min={40} max={130} stap={1} eenheid="kg" zet={setKg} />
          <Schuif label="Hematocriet" waarde={hct} min={25} max={60} stap={1} eenheid="%" zet={setHct} />
          <dl className="space-y-1">
            <Rij k="Bloedvolume" v={`0,08 × ${kg} kg ≈ ${nl(v, 1)} l`} />
            <Rij k="Rode bloedcellen" v={`${nl(hct / 100)} × ${nl(v, 2)} ≈ ${nl(rbc, 1)} l`} />
            <Rij k="Plasma" v={`${nl(1 - hct / 100)} × ${nl(v, 2)} ≈ ${nl(pl, 1)} l`} />
          </dl>
          <p className="text-xs text-slate-500">Bloed is ± 8 % van het lichaamsgewicht (1 kg ≈ 1 l). Normaal: hematocriet ± 45 %, plasma ± 55 %, buffy coat (witte bloedcellen en plaatjes) &lt; 1 %. Na een bloeding daalt de hematocriet pas na enkele uren (hemodilutie).</p>
        </div>
        <svg viewBox="0 0 110 240" className="mx-auto h-56 w-auto" role="img" aria-label={`Gecentrifugeerde buis: ${100 - hct} % plasma bovenaan, ${hct} % rode bloedcellen onderaan`} fontSize="10" fill="currentColor">
          <rect x="20" y="20" width="40" height={H} rx="12" fill="none" stroke="currentColor" strokeOpacity="0.5" />
          <rect x="22" y={20 + H * (1 - hct / 100)} width="36" height={H * (hct / 100) - 2} rx="10" fill="var(--color-rose-600)" opacity="0.85" />
          <rect x="22" y="24" width="36" height={H * (1 - hct / 100) - 6} fill="var(--color-amber-300)" opacity="0.6" />
          <rect x="22" y={20 + H * (1 - hct / 100) - 3} width="36" height="3" fill="var(--color-slate-100)" stroke="currentColor" strokeOpacity="0.3" />
          <text x="64" y={20 + (H * (1 - hct / 100)) / 2} fontSize="9">plasma</text>
          <text x="64" y={20 + H * (1 - hct / 100) + (H * hct) / 200} fontSize="9">Hct</text>
        </svg>
      </div>
      <p className="text-xs text-slate-500"><Link className="underline" to="/bloed/lezen/bl15-plasma-en-bloedcellen-de-hematocriet">Lees na: Plasma en bloedcellen</Link></p>
    </section>
  )
}

export default function HemostaseLeren() {
  return (
    <div className="space-y-4">
      <CascadeLeren />
      <BloedgroepLeren />
      <VolumeLeren />
    </div>
  )
}
