// tekenBeeld van de trainer 'hartcyclus': zet de serialiseerbare `beeld`-parameters om naar tekeningen.
// Soorten: hc-keuze (vier panelen), hc-pv (één lus met doelen), hc-wiggers (één diagram met doelen), hc-schema (rekenlus).
import type { BeeldCtx, TekenBeeld } from '../../OefenOpgave'
import type { Beeld } from '../../types'
import { lusVan, schemaLus } from '../model'
import { cyclusVan, normaal, type ToestandId } from '../toestanden'
import type { DoelCtx } from './gedeeld'
import PVLus, { pvAssen } from './PVLus'
import Wiggers, { Leg, wiggersAssen } from './Wiggers'
import { KLEUR } from './gedeeld'

function doelCtx(ctx: BeeldCtx): DoelCtx {
  const d = ctx.deel
  return {
    kies: ctx.kies,
    klaar: ctx.klaar,
    gekozen: ctx.gekozen,
    juist: d.vorm === 'aanklik' ? d.juist : undefined,
    labels: d.vorm === 'aanklik' ? Object.fromEntries(d.doelen.map((x) => [x.id, x.label])) : undefined,
  }
}

type Paneel = { toestand: ToestandId; ernst: 0 | 1 }

export function HartcyclusBeeld({ beeld, ctx }: { beeld: Beeld; ctx?: BeeldCtx }) {
  const dc = ctx ? doelCtx(ctx) : undefined
  if (beeld.soort === 'hc-keuze') {
    const panelen = beeld.panelen as Paneel[]
    const cs = panelen.map((p) => cyclusVan(p.toestand, p.ernst))
    if (beeld.weergave === 'pv') {
      const ref = lusVan(normaal())
      const assen = pvAssen([...cs.map(lusVan), ref])
      return (
        <div className="space-y-2">
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {cs.map((c, i) => <PVLus key={i} lus={lusVan(c)} params={c.params} referentie={ref} lijnen assen={assen} titel={`Grafiek ${String.fromCharCode(65 + i)}`} />)}
          </div>
          <p className="flex flex-wrap justify-center gap-x-3 text-xs text-slate-600 dark:text-slate-400">
            <Leg kleur={KLEUR.lv} tekst="lus" /><Leg kleur={KLEUR.ref} tekst="normale lus" streep /><Leg kleur={KLEUR.aorta} tekst="ESPVR" streep /><Leg kleur={KLEUR.la} tekst="EDPVR" streep />
          </p>
        </div>
      )
    }
    const assen = wiggersAssen(cs)
    return (
      <div className="space-y-2">
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          {cs.map((c, i) => <Wiggers key={i} c={c} assen={assen} legende={false} titel={`Grafiek ${String.fromCharCode(65 + i)}`} />)}
        </div>
        <p className="flex flex-wrap justify-center gap-x-3 text-xs text-slate-600 dark:text-slate-400">
          <Leg kleur={KLEUR.aorta} tekst="aorta" /><Leg kleur={KLEUR.lv} tekst="LV" /><Leg kleur={KLEUR.la} tekst="LA" /><Leg kleur={KLEUR.volume} tekst="LV-volume" />
        </p>
      </div>
    )
  }
  if (beeld.soort === 'hc-pv') {
    const c = cyclusVan(beeld.toestand as ToestandId, (beeld.ernst ?? 1) as 0 | 1)
    const ref = beeld.referentie ? lusVan(normaal()) : undefined
    return (
      <div className="mx-auto max-w-md">
        <PVLus lus={lusVan(c)} params={c.params} referentie={ref} lijnen={!!beeld.lijnen} doelen={beeld.doelen as string[]} ctx={dc} />
      </div>
    )
  }
  if (beeld.soort === 'hc-wiggers') {
    const c = cyclusVan(beeld.toestand as ToestandId, (beeld.ernst ?? 1) as 0 | 1)
    return (
      <div className="mx-auto max-w-xl">
        <Wiggers c={c} doelen={beeld.doelen as string[]} ctx={dc} />
      </div>
    )
  }
  if (beeld.soort === 'hc-schema') {
    const b = beeld as unknown as { edv: number; esv: number; edp: number; pDia: number; pMax: number }
    return (
      <div className="mx-auto max-w-md">
        <PVLus lus={schemaLus(b)} getallen />
      </div>
    )
  }
  return <p className="text-sm text-slate-500">Onbekende tekening.</p>
}

export const tekenHartcyclus: TekenBeeld = (beeld, ctx) => <HartcyclusBeeld beeld={beeld} ctx={ctx} />
