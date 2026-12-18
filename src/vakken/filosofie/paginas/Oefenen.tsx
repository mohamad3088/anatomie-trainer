// Vrij oefenen: kies hoofdstukken (FI0–FI11), dan vorm, concept, alleen fouten of het voorbeeldexamen.
// Query: ?familie=<id> (vanuit Verwarbare families), ?concept=<tag> (vanuit Wie zegt wat), ?examen=1.
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { CONCEPTEN, FAMILIE_BY_ID, conceptNaam, tagsVanFamilie, zittingNaam } from '../bank'
import { HOOFDSTUKKEN, kort } from '../inhoud'
import { HERHAALBAAR, ITEMS, VORMEN, VORM_LABEL, type Item, type Vorm } from '../kaarten'
import { FiloReeks } from '../ui/Reeks'

/** de vormen van fase 3b loggen hun vorm als `soort` */
const FASE3B = new Set(['trainer', 'argument', 'experiment', 'toepassing'])
const n = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Items waarvan het laatste antwoord niet (volledig) juist was, per `kaartId|vorm`. */
function useFouten(): Set<string> {
  const [set, setSet] = useState<Set<string>>(new Set())
  useEffect(() => {
    let weg = false
    void db.logs.where('kaartId').startsWith('fi:').toArray().then((logs) => {
      const laatste = new Map<string, number>()
      for (const l of logs.sort((a, b) => a.ts - b.ts)) laatste.set(`${l.kaartId}|${l.soort === 'invul' || l.soort === 'omgekeerd' || FASE3B.has(l.soort) ? l.soort : l.kaartId.startsWith('fi:gen:') ? 'gen' : l.kaartId.startsWith('fi:ess:') ? 'essay' : 'stelling'}`, l.punten)
      if (!weg) setSet(new Set([...laatste].filter(([, p]) => p < 1).map(([k]) => k)))
    })
    return () => {
      weg = true
    }
  }, [])
  return set
}

export default function FiloOefenen() {
  const [params, setParams] = useSearchParams()
  const familie = params.get('familie')
  // concept en familie staan in de adresbalk (zo werkt ook een link vanuit Wie zegt wat of Families als je hier al bent)
  const concept = params.get('concept')
  const zetConcept = (tag: string | null) => {
    const p = new URLSearchParams(params)
    if (tag) p.set('concept', tag)
    else p.delete('concept')
    setParams(p, { replace: true })
  }
  const codes = HOOFDSTUKKEN.map((h) => h.id)
  const [hs, setHs] = useState(new Set(codes))
  const [vormen, setVormen] = useState(new Set<Vorm>(VORMEN))
  const [alleenFouten, setAlleenFouten] = useState(false)
  const [examen, setExamen] = useState(params.get('examen') === '1')
  const [zoek, setZoek] = useState('')
  const [aantal, setAantal] = useState(15)
  const [reeks, setReeks] = useState<{ items: Item[]; nr: number } | null>(null)
  const fouten = useFouten()
  const navigate = useNavigate()

  const famTags = useMemo(() => (familie ? tagsVanFamilie(familie) : null), [familie])
  const basis = useMemo(
    () =>
      ITEMS.filter(
        (it) =>
          it.examen === examen &&
          vormen.has(it.vorm) &&
          (!concept || it.tags.includes(concept)) &&
          // generatoren hebben geen vast concept: niet bij een concept- of familiefilter
          (!famTags || (it.vorm !== 'gen' && it.tags.some((t) => famTags.has(t)))) &&
          (!concept || it.vorm !== 'gen') &&
          (!alleenFouten || fouten.has(`${it.kaartId}|${it.vorm}`)),
      ),
    [examen, vormen, concept, famTags, alleenFouten, fouten],
  )
  const pool = basis.filter((it) => hs.has(it.hoofdstuk))
  const suggesties = useMemo(() => {
    const q = n(zoek.trim())
    if (q.length < 2) return []
    return [...CONCEPTEN.values()].filter((c) => n(c.naam).includes(q) && ITEMS.some((it) => it.tags.includes(c.tag))).slice(0, 8)
  }, [zoek])

  // essays lopen niet in een reeks: die opent de essaytrainer
  const essays = pool.filter((s) => s.vorm === 'essay')
  const reeksPool = pool.filter((s) => s.vorm !== 'essay')
  const openEssay = () => navigate(`/filo/essays/${essays[Math.floor(Math.random() * essays.length)].kaartId.slice('fi:ess:'.length)}`)
  const start = () => {
    if (!reeksPool.length) {
      if (essays.length) openEssay()
      return
    }
    const vast = shuffle(reeksPool.filter((s) => !HERHAALBAAR.has(s.vorm)))
    const gen = reeksPool.filter((s) => HERHAALBAAR.has(s.vorm))
    const lijst: Item[] = []
    let a = 0
    while (lijst.length < aantal && (vast.length || gen.length)) {
      // generatoren en trainers mogen vaker terugkomen (telkens een andere opgave)
      if (gen.length && (!vast.length || a >= vast.length || Math.random() < gen.length / reeksPool.length + 0.1)) lijst.push(gen[Math.floor(Math.random() * gen.length)])
      else lijst.push(vast[a++])
      if (a >= vast.length && !gen.length) break
    }
    setReeks((r) => ({ items: lijst, nr: (r?.nr ?? 0) + 1 }))
  }

  if (reeks)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setReeks(null)}>Andere keuze</StopKnop>
        <FiloReeks key={reeks.nr} items={reeks.items} />
      </div>
    )

  const wisParam = (k: string) => {
    const p = new URLSearchParams(params)
    p.delete(k)
    setParams(p, { replace: true })
  }
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      {familie && FAMILIE_BY_ID.has(familie) && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="chip">Familie: {FAMILIE_BY_ID.get(familie)!.naam}</span>
          <button className="text-xs underline" onClick={() => wisParam('familie')}>wissen</button>
        </p>
      )}
      <Stap nr={1} titel="Kies je hoofdstukken" onder="meerdere mogelijk">
        <OnderwerpKiezer
          onderwerpen={HOOFDSTUKKEN.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: [...new Set(basis.filter((it) => it.hoofdstuk === h.id).map((it) => it.kaartId))] }))}
          gekozen={(id) => hs.size < codes.length && hs.has(id)}
          kies={(id) => {
            const nw = new Set(hs.size === codes.length ? [] : hs)
            if (nw.has(id)) nw.delete(id)
            else nw.add(id)
            setHs(nw.size ? nw : new Set(codes))
          }}
          alles={{ aan: hs.size === codes.length, kies: () => setHs(new Set(codes)) }}
        />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="card space-y-4">
        <fieldset>
          <legend className="text-sm font-medium">Vorm</legend>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-2">
            {VORMEN.map((v) => (
              <label key={v} className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" checked={vormen.has(v)} onChange={() => { const s = new Set(vormen); if (s.has(v)) s.delete(v); else s.add(v); setVormen(s) }} />
                {VORM_LABEL[v]}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="text-sm font-medium">Concept (begrip, denker of stroming)</p>
          {concept ? (
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <span className="chip">{conceptNaam(concept)}</span>
              <button className="text-xs underline" onClick={() => zetConcept(null)}>wissen</button>
            </p>
          ) : (
            <div className="relative mt-1">
              <input className="input" type="search" placeholder="Zoek een concept, bv. falsifieerbaarheid of Popper" aria-label="Zoek een concept" value={zoek} onChange={(e) => setZoek(e.target.value)} />
              {suggesties.length > 0 && (
                <ul className="mt-1 divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {suggesties.map((c) => (
                    <li key={c.tag}>
                      <button type="button" className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800" onClick={() => { zetConcept(c.tag); setZoek('') }}>
                        <span>{c.naam}</span>
                        <span className="text-xs text-slate-500">{c.soort} · {kort(c.hoofdstuk)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleenFouten} onChange={(e) => setAlleenFouten(e.target.checked)} />Alleen vragen die ik de laatste keer fout had</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={examen} onChange={(e) => setExamen(e.target.checked)} />Alleen het voorbeeldexamen ({zittingNaam('vb2026')}: invulvragen, stellingen en essays)</label>
      </div>
      {essays.length > 0 && (
        <div className="card flex flex-wrap items-center gap-3 !p-4 text-sm">
          <Icoon naam="PenLine" size={18} className="text-teal-600" />
          <span className="min-w-0 flex-1"><b>{essays.length} essayvragen</b> in deze keuze. Die oefen je in de essaytrainer (blurten, skelet, opbouw, schrijven){reeksPool.length ? ', niet in de reeks hieronder' : ''}.</span>
          <button className="btn" onClick={openEssay}>Open een essay</button>
          <Link className="text-sm underline" to="/filo/essays">Alle essays</Link>
        </div>
      )}
      <OefenStart aantal={reeksPool.length || essays.length} tekst="vragen in deze keuze" onStart={start} links={<AantalVeld waarde={aantal} zet={setAantal} max={100} />}>
        <Icoon naam="Info" size={14} className="mr-1 inline-block align-[-0.15em]" />
        Invulvragen: een spelfout heet hier "bijna" (half punt), maar is op het examen 0. Stellingen: alleen een punt als het oordeel én de reden kloppen. Oefenen telt mee in het rapport, niet in je herhaalschema.
      </OefenStart>
    </div>
  )
}
