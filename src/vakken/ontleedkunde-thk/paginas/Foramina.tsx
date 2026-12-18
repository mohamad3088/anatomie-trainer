// Foramenkaart. Keuze: er is geen gelabelde foto van de schedelbasis met coördinaten (de dia's van Jacobs tonen telkens
// maar 1–2 openingen), dus is dit een eigen SCHEMATISCHE tekening van de schedelbasis (binnen- en onderaanzicht), niet op
// schaal. De openingen zijn klikbare vlekken (gen/trainers.ts: GATEN); wat erdoor loopt komt uit de databank (loopt_door).
// Drie modi: verkennen, "Wat loopt hierdoor?" (opening gegeven, kies de inhoud) en "Waar loopt dit door?" (klik de opening).
import { useRef, useState } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import { DB } from '../databank'
import {
  AANZICHT_LABEL, GATEN, gatenMetInhoud, inhoudOpgave, inhoudVan, klikOpgave, naamVanId, trainerSpec, type Aanzicht, type InhoudOpgave, type KlikOpgave,
} from '../gen/trainers'
import { IX } from '../kaarten'
import { feitenNaar } from '../waarheid'

type Modus = 'verken' | 'inhoud' | 'klik'
type Kleur = 'vraag' | 'goed' | 'fout' | 'gekozen'

const hoofdstukVan = (opening: string) => feitenNaar(IX, opening, 'loopt_door')[0]?.id.slice(0, 2) ?? 'H1'
const bronVan = (opening: string) => [...new Set(feitenNaar(IX, opening, 'loopt_door').map((f) => f.bron))].join(' · ')

function Achtergrond({ aanzicht }: { aanzicht: Aanzicht }) {
  const lijn = 'stroke-slate-400 dark:stroke-slate-500'
  const tekst = 'fill-slate-500 dark:fill-slate-400 text-[11px]'
  if (aanzicht === 'binnen')
    return (
      <g fill="none" strokeWidth={1.5}>
        <ellipse cx={200} cy={235} rx={172} ry={215} className={`${lijn} fill-amber-50 dark:fill-slate-800`} />
        <path d="M32,180 Q110,135 172,158 L200,152 L228,158 Q290,135 368,180" className={lijn} />
        <path d="M188,248 L40,310 M212,248 L360,310" className={lijn} />
        <rect x={184} y={180} width={32} height={24} rx={6} className={lijn} />
        <line x1={200} y1={50} x2={200} y2={112} className={lijn} />
        <text x={200} y={40} textAnchor="middle" className={tekst} stroke="none">Fossa cranii anterior</text>
        <text x={200} y={175} textAnchor="middle" className={tekst} stroke="none">sella</text>
        <text x={70} y={250} className={tekst} stroke="none">Fossa cranii media</text>
        <text x={200} y={430} textAnchor="middle" className={tekst} stroke="none">Fossa cranii posterior</text>
      </g>
    )
  return (
    <g fill="none" strokeWidth={1.5}>
      <ellipse cx={200} cy={235} rx={172} ry={215} className={`${lijn} fill-amber-50 dark:fill-slate-800`} />
      <path d="M148,38 Q200,18 252,38 L258,152 L142,152 Z" className={lijn} />
      <line x1={200} y1={152} x2={200} y2={190} className={lijn} />
      <ellipse cx={156} cy={318} rx={13} ry={24} className={lijn} />
      <ellipse cx={244} cy={318} rx={13} ry={24} className={lijn} />
      <ellipse cx={72} cy={300} rx={16} ry={24} className={lijn} />
      <ellipse cx={328} cy={300} rx={16} ry={24} className={lijn} />
      <path d="M108,268 L96,302 M292,268 L304,302" className={lijn} />
      <text x={200} y={100} textAnchor="middle" className={tekst} stroke="none">palatum durum</text>
      <text x={72} y={340} textAnchor="middle" className={tekst} stroke="none">mastoideus</text>
      <text x={200} y={430} textAnchor="middle" className={tekst} stroke="none">achterhoofd</text>
    </g>
  )
}

function Kaart({ aanzicht, kleuren, onKlik, metNamen }: { aanzicht: Aanzicht; kleuren: Record<string, Kleur>; onKlik: (id: string) => void; metNamen: boolean }) {
  const vul: Record<Kleur | 'gewoon', string> = {
    gewoon: 'fill-slate-700 dark:fill-slate-300',
    vraag: 'fill-amber-500 animate-pulse',
    goed: 'fill-emerald-500',
    fout: 'fill-rose-500',
    gekozen: 'fill-teal-500',
  }
  const gaten = gatenMetInhoud(aanzicht)
  return (
    <svg viewBox="0 0 400 460" className="mx-auto block w-full max-w-lg touch-manipulation select-none" role="img" aria-label={`Schema schedelbasis, ${AANZICHT_LABEL[aanzicht]}`}>
      <Achtergrond aanzicht={aanzicht} />
      {gaten.map((g) => (
        <g key={g.id} className="cursor-pointer" onClick={() => onKlik(g.id)}>
          {metNamen && <title>{naamVanId(g.id)}</title>}
          {g.vlekken.map((v, i) => (
            <g key={i}>
              <ellipse cx={v.x} cy={v.y} rx={v.rx} ry={v.ry} transform={v.rot ? `rotate(${v.rot} ${v.x} ${v.y})` : undefined} className={vul[kleuren[g.id] ?? 'gewoon']} />
              <circle cx={v.x} cy={v.y} r={Math.max(11, v.rx, v.ry)} fill="transparent" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

export default function ThkForamina() {
  const [aanzicht, setAanzicht] = useState<Aanzicht>('binnen')
  const [modus, setModus] = useState<Modus>('verken')
  const [gekozen, setGekozen] = useState<string | null>(null)
  const [inhoud, setInhoud] = useState<InhoudOpgave | null>(null)
  const [klik, setKlik] = useState<KlikOpgave | null>(null)
  const [antwoord, setAntwoord] = useState<string | null>(null)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const start = useRef(Date.now())

  const nieuw = (m: Modus = modus, a: Aanzicht = aanzicht) => {
    setAntwoord(null)
    setGekozen(null)
    start.current = Date.now()
    setInhoud(m === 'inhoud' ? inhoudOpgave(a, Math.random) : null)
    setKlik(m === 'klik' ? klikOpgave(a, Math.random) : null)
  }
  const kiesModus = (m: Modus) => { setModus(m); nieuw(m) }
  const kiesAanzicht = (a: Aanzicht) => { setAanzicht(a); nieuw(modus, a) }
  const log = async (opening: string, sleutel: string, goed: boolean, gegeven: string) => {
    setStand((s) => (goed ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    await db.logs.add(logVan(trainerSpec('foramen', sleutel, hoofdstukVan(opening), 'hoofdhals', 'loopt_door'), goed ? 3 : 1, goed ? 1 : 0, Date.now() - start.current, 'oefenen', new Date(), gegeven))
  }

  const kleuren: Record<string, Kleur> = {}
  if (modus === 'verken' && gekozen) kleuren[gekozen] = 'gekozen'
  if (modus === 'inhoud' && inhoud) kleuren[inhoud.opening] = antwoord ? (antwoord === inhoud.juist ? 'goed' : 'fout') : 'vraag'
  if (modus === 'klik' && klik && antwoord) {
    for (const o of klik.juiste) kleuren[o] = 'goed'
    if (!klik.juiste.includes(antwoord)) kleuren[antwoord] = 'fout'
  }

  const opKaart = (id: string) => {
    if (modus === 'verken') setGekozen(id)
    else if (modus === 'klik' && klik && !antwoord) {
      setAntwoord(id)
      void log(klik.juiste[0], klik.subject, klik.juiste.includes(id), id)
    }
  }

  const ookOnderaan = GATEN.onder.map((g) => g.id)
  return (
    <div className="space-y-4">
      <PaginaTitel>Foramenkaart</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Schematische tekening van de schedelbasis (niet op schaal, de ligging is bij benadering). Links en rechts is dezelfde opening. Wat erdoor loopt komt uit de cursus.
      </p>
      <div className="flex flex-wrap gap-2">
        {(['binnen', 'onder'] as const).map((a) => (
          <button key={a} className={`chip ${aanzicht === a ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={aanzicht === a} onClick={() => kiesAanzicht(a)}>{AANZICHT_LABEL[a]}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {([['verken', 'Verkennen'], ['inhoud', 'Wat loopt hierdoor?'], ['klik', 'Waar loopt dit door?']] as const).map(([m, l]) => (
          <button key={m} className={`btn ${modus === m ? 'btn-primary' : ''}`} aria-pressed={modus === m} onClick={() => kiesModus(m)}>{l}</button>
        ))}
        {modus !== 'verken' && <span className="self-center text-sm text-slate-500">{stand.juist} juist · {stand.fout} fout</span>}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="card !p-2"><Kaart aanzicht={aanzicht} kleuren={kleuren} onKlik={opKaart} metNamen={modus === 'verken'} /></div>

        <div className="card space-y-3">
          {modus === 'verken' && (gekozen ? (
            <>
              <p className="text-lg font-semibold">{naamVanId(gekozen)}</p>
              <p className="text-sm font-medium">Wat loopt erdoor:</p>
              <ul className="list-disc pl-5 text-sm">{inhoudVan(gekozen).map((s) => <li key={s}>{naamVanId(s)}</li>)}</ul>
              {aanzicht === 'binnen' && !ookOnderaan.includes(gekozen) && <p className="text-xs text-slate-500">Alleen in het binnenaanzicht getekend.</p>}
              <p className="text-xs text-slate-500">Bron: {bronVan(gekozen)}</p>
            </>
          ) : <p className="text-sm">Tik een opening aan om te zien wat erdoor loopt.</p>)}

          {modus === 'inhoud' && inhoud && (
            <>
              <p className="font-semibold">Wat loopt door de gekleurde opening?</p>
              <div className="grid gap-2">
                {inhoud.opties.map((o) => {
                  const kl = antwoord ? (o === inhoud.juist ? '!bg-emerald-100 dark:!bg-emerald-900' : o === antwoord ? '!bg-rose-100 dark:!bg-rose-900' : '') : ''
                  return (
                    <button key={o} disabled={!!antwoord} className={`btn justify-start text-left ${kl}`}
                      onClick={() => { setAntwoord(o); void log(inhoud.opening, inhoud.opening, o === inhoud.juist, o) }}>{naamVanId(o)}</button>
                  )
                })}
              </div>
              {antwoord && (
                <div className="space-y-1 text-sm">
                  <p><b>{naamVanId(inhoud.opening)}</b>. Alles wat erdoor loopt: {inhoud.alleJuiste.map(naamVanId).join(', ')}.</p>
                  <p className="text-xs text-slate-500">Bron: {bronVan(inhoud.opening)}</p>
                  <button className="btn btn-primary" onClick={() => nieuw()}>Volgende</button>
                </div>
              )}
            </>
          )}
          {modus === 'inhoud' && !inhoud && <p className="text-sm">Geen opgave gevonden. <button className="underline" onClick={() => nieuw()}>Opnieuw</button></p>}

          {modus === 'klik' && klik && (
            <>
              <p className="font-semibold">Waar loopt {DB.entiteiten.get(klik.subject)?.naam} door?</p>
              <p className="text-sm text-slate-500">Tik de opening aan op de tekening.</p>
              {antwoord && (
                <div className="space-y-1 text-sm">
                  <p className={klik.juiste.includes(antwoord) ? 'font-medium text-emerald-600' : 'font-medium text-rose-600'}>
                    {klik.juiste.includes(antwoord) ? 'Juist' : `Fout: dat is ${naamVanId(antwoord)}`}
                  </p>
                  <p>Juist: {klik.juiste.map(naamVanId).join(' of ')}.</p>
                  <p className="text-xs text-slate-500">Bron: {klik.juiste.map(bronVan).join(' · ')}</p>
                  <button className="btn btn-primary" onClick={() => nieuw()}>Volgende</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
