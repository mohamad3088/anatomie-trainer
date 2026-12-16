import { PaginaTitel } from '../../../components/Pagina'
// Leerhulpen met schuifjes (geen examenvragen, geen kaarten): PPV en prevalentie, lead time en length time,
// persoonsjaren in een open cohort, confounding en misclassificatie. Rekenlogica in ../intuitie.ts.
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { nl } from '../gen/basis'
import { kansGevonden, confounding, leadTime, misclassificatie, ppvTabel } from '../intuitie'
import { sectieBijKop } from '../inhoud'
import { Tabel, Tijdlijn } from '../ui/Visueel'
import type { Tijdlijn as TijdlijnT } from '../types'

function Schuif({ label, waarde, min, max, stap, zet, toon }: { label: string; waarde: number; min: number; max: number; stap: number; zet: (v: number) => void; toon: string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span>{label}</span><span className="font-mono font-semibold">{toon}</span></span>
      <input type="range" className="w-full" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}

function Kader({ titel, hoofdstuk, kop, children }: { titel: string; hoofdstuk: number; kop: string; children: ReactNode }) {
  const s = sectieBijKop(hoofdstuk, kop)
  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-semibold">{titel}</h2>
      {children}
      {s && <p className="text-xs text-slate-500">Lees: <Link className="underline" to={`/epi/lezen/${s}`}>H{hoofdstuk} › {kop}</Link></p>}
    </section>
  )
}

const n0 = (x: number) => nl(Math.round(x), 0)

function Ppv() {
  const [p, setP] = useState(Math.log10(0.5))
  const [se, setSe] = useState(0.9)
  const [sp, setSp] = useState(0.9)
  const P = 10 ** p
  const t = ppvTabel(P, se, sp)
  return (
    <Kader titel="PPV en prevalentie (10.000 mensen)" hoofdstuk={8} kop="De impact van de prevalentie">
      <Schuif label="Prevalentie" waarde={p} min={-3} max={Math.log10(0.5)} stap={0.01} zet={setP} toon={`${nl(P * 100, P < 0.01 ? 2 : 1)} %`} />
      <Schuif label="Sensitiviteit" waarde={se} min={0.5} max={0.99} stap={0.01} zet={setSe} toon={`${nl(se * 100, 0)} %`} />
      <Schuif label="Specificiteit" waarde={sp} min={0.5} max={0.999} stap={0.001} zet={setSp} toon={`${nl(sp * 100, 1)} %`} />
      <Tabel t={{ kop: ['', 'Ziek', 'Niet ziek', 'Totaal'], rijen: [['Test +', n0(t.TP), n0(t.FP), n0(t.TP + t.FP)], ['Test −', n0(t.FN), n0(t.TN), n0(t.FN + t.TN)], ['Totaal', n0(t.ziek), n0(t.gezond), '10.000']] }} />
      <p>PPV = {n0(t.TP)} / {n0(t.TP + t.FP)} = <b>{nl(t.ppv * 100, 1)} %</b> · NPV = <b>{nl(t.npv * 100, 2)} %</b></p>
      <p className="text-sm text-slate-600 dark:text-slate-400">Sensitiviteit en specificiteit blijven gelijk; schuif de prevalentie naar 0,1 % en kijk hoe de PPV instort: de meeste positieven zijn dan vals-positief.</p>
    </Kader>
  )
}

function LeadLength() {
  const [screening, setScreening] = useState(4)
  const [interval, setInterval_] = useState(2)
  const o = { begin: 0, opspoorbaar: 3, symptomen: 6, dood: 9, screening }
  const r = leadTime(o)
  const x = (j: number) => 20 + j * 34
  return (
    <Kader titel="Lead time en length time" hoofdstuk={8} kop="Drie vormen van bias bij de evaluatie">
      <Schuif label="Moment van de screening (jaar)" waarde={screening} min={0} max={8} stap={0.5} zet={setScreening} toon={nl(screening, 1)} />
      <svg viewBox="0 0 340 90" className="w-full max-w-xl" role="img" aria-label="Tijdlijn van de ziekte">
        <line x1={x(0)} x2={x(9)} y1={40} y2={40} className="stroke-slate-400" strokeWidth={2} />
        <rect x={x(3)} y={32} width={x(6) - x(3)} height={16} fill="#a7f3d0" />
        {[['begin', 0], ['opspoorbaar', 3], ['symptomen', 6], ['overlijden', 9]].map(([n, j]) => (
          <g key={n as string}>
            <line x1={x(j as number)} x2={x(j as number)} y1={30} y2={50} className="stroke-slate-500" />
            <text x={x(j as number)} y={66} fontSize={9} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300">{n}</text>
          </g>
        ))}
        <line x1={x(screening)} x2={x(screening)} y1={14} y2={56} stroke={r.gevonden ? '#059669' : '#dc2626'} strokeWidth={2} strokeDasharray="4 3" />
        <text x={x(screening)} y={10} fontSize={9} textAnchor="middle" fill={r.gevonden ? '#059669' : '#dc2626'}>screening</text>
        <text x={x(4.5)} y={84} fontSize={9} textAnchor="middle" className="fill-slate-500">groen = preklinische, opspoorbare fase</text>
      </svg>
      <p className="text-sm">
        {r.gevonden ? `Gevonden in jaar ${nl(r.diagnose, 1)}. ` : 'Niet gevonden door de screening: diagnose bij symptomen. '}
        "Overleving na diagnose": zonder screening {nl(r.overlevingZonder, 1)} jaar, met screening <b>{nl(r.overlevingMet, 1)} jaar</b>. Lead time = {nl(r.leadTime, 1)} jaar. De patiënt sterft op hetzelfde moment: de langere overleving is schijn.
      </p>
      <hr className="border-slate-200 dark:border-slate-700" />
      <Schuif label="Om de hoeveel jaar wordt er gescreend?" waarde={interval} min={1} max={6} stap={0.5} zet={setInterval_} toon={`${nl(interval, 1)} jaar`} />
      <Tabel t={{ kop: ['Soort tumor', 'Opspoorbare fase', 'Kans gevonden bij screening'], rijen: [['Traag groeiend', '4 jaar', `${nl(kansGevonden(4, interval) * 100, 0)} %`], ['Snel groeiend', '0,5 jaar', `${nl(kansGevonden(0.5, interval) * 100, 0)} %`]] }} />
      <p className="text-sm text-slate-600 dark:text-slate-400">Trage tumoren blijven lang opspoorbaar en worden dus vaker gevonden (length time bias): de gescreende groep lijkt gunstiger, ook zonder echt effect.</p>
    </Kader>
  )
}

const BASIS: TijdlijnT = {
  van: 2010,
  tot: 2020,
  personen: [
    { naam: 'Ann', in: 2010, uit: 2020, reden: 'hele periode' },
    { naam: 'Bert', in: 2010, uit: 2020, ziek: 2014, reden: 'ziek in 2014' },
    { naam: 'Chris', in: 2013, uit: 2020, reden: 'later ingestapt' },
    { naam: 'Dina', in: 2010, uit: 2016, reden: 'verhuisd' },
    { naam: 'Erik', in: 2015, uit: 2020, ziek: 2018, reden: 'later in, ziek in 2018' },
  ],
}
function Persoonsjaren() {
  const [eind, setEind] = useState(2020)
  const t: TijdlijnT = { ...BASIS, tot: eind, personen: BASIS.personen.filter((p) => p.in < eind).map((p) => ({ ...p, uit: Math.min(p.uit, eind), ziek: p.ziek !== undefined && p.ziek <= eind ? p.ziek : undefined })) }
  const py = t.personen.reduce((s, p) => s + ((p.ziek ?? p.uit) - p.in), 0)
  const ziek = t.personen.filter((p) => p.ziek !== undefined).length
  return (
    <Kader titel="Persoonsjaren in een open (dynamisch) cohort" hoofdstuk={2} kop="Incidentie rate: met persoonsjaren in de noemer">
      <Schuif label="Einde van de opvolging" waarde={eind} min={2012} max={2020} stap={1} zet={setEind} toon={String(eind)} />
      <Tijdlijn t={t} metJaren />
      <p>Persoonsjaren = {t.personen.map((p) => nl((p.ziek ?? p.uit) - p.in)).join(' + ')} = <b>{nl(py)}</b>. Incidentie rate = {ziek} / {nl(py)} = <b>{py ? nl((ziek / py) * 1000, 1) : '0'} per 1.000 persoonsjaren</b>.</p>
      <p className="text-sm text-slate-600 dark:text-slate-400">Wie ziek wordt, telt niet meer mee (niet meer at risk); wie later instapt of vertrekt, telt alleen de jaren in de studie.</p>
    </Kader>
  )
}

function Confounding() {
  const [s, setS] = useState(0.5)
  const r = confounding(s)
  const rij = (x: { a: number; b: number; c: number; d: number }, titel: string) => ({ titel, kop: ['', 'Cases', 'Controles'], rijen: [['Blootgesteld', n0(x.a), n0(x.b)], ['Niet blootgesteld', n0(x.c), n0(x.d)]] })
  return (
    <Kader titel="Confounding: ruwe en gestratificeerde OR" hoofdstuk={5} kop="Hoe herken je confounding in de cijfers?">
      <Schuif label="Hoe sterk hangt de confounder samen met blootstelling én uitkomst?" waarde={s} min={0} max={1} stap={0.05} zet={setS} toon={nl(s, 2)} />
      <p>Ruwe OR = <b>{nl(r.orRuw, 2)}</b> · OR binnen elk stratum = <b>{r.orStrata.map((x) => nl(x, 2)).join(' en ')}</b></p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Tabel t={rij(r.ruw, 'Ruw (samengeteld)')} />
        <Tabel t={rij(r.strata[0], 'Stratum: confounder afwezig')} />
        <Tabel t={rij(r.strata[1], 'Stratum: confounder aanwezig')} />
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">Binnen de strata blijft de OR gelijk; de ruwe OR schuift weg. Ruw ≠ gestratificeerd en de strata zijn gelijk: confounding. Verschillen de strata onderling, dan is het effectmodificatie.</p>
    </Kader>
  )
}

function Misclassificatie() {
  const [f, setF] = useState(0.2)
  const [diff, setDiff] = useState(false)
  const r = misclassificatie(f, diff)
  return (
    <Kader titel="Misclassificatie van de blootstelling" hoofdstuk={5} kop="Misclassificatie">
      <Schuif label="Deel van de blootgestelden dat als niet-blootgesteld geregistreerd wordt" waarde={f} min={0} max={0.6} stap={0.05} zet={setF} toon={`${nl(f * 100, 0)} %`} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={diff} onChange={(e) => setDiff(e.target.checked)} />Differentieel: alleen bij de controles (cases herinneren zich hun blootstelling beter)</label>
      <p>Echte OR = <b>{nl(r.orEcht, 2)}</b> · gemeten OR = <b>{nl(r.orGemeten, 2)}</b></p>
      <Tabel t={{ titel: 'Gemeten', kop: ['', 'Cases', 'Controles'], rijen: [['Blootgesteld', n0(r.obs.a), n0(r.obs.b)], ['Niet blootgesteld', n0(r.obs.c), n0(r.obs.d)]] }} />
      <p className="text-sm text-slate-600 dark:text-slate-400">{diff ? 'Differentieel: de fout is niet gelijk in beide groepen; de OR kan ook weg van 1 schuiven (hier groter dan de echte).' : 'Non-differentieel: even vaak in beide groepen; de OR schuift naar 1 toe (bias to the null).'}</p>
    </Kader>
  )
}

export default function EpiSchuifjes() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Leerhulpen met schuifjes</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">Geen examenvragen: hier zie je wat er gebeurt als je één ding verandert. De getallen zijn verzonnen.</p>
      <Ppv />
      <LeadLength />
      <Persoonsjaren />
      <Confounding />
      <Misclassificatie />
    </div>
  )
}
