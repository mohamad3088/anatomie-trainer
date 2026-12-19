// Ritmemodellen: uit een ritme en een rng een lijst slagen (lead II, eventueel V1) die de kenmerken uit H4 hebben.
// De kenmerken (KENMERK) zijn de tekst die in de uitleg en in de benoemde fouten komt.
import { geheel, kies, type Rng } from '../basis'
import { bazett, bredeSlag, qtUitQtc, slag, type Slag, type Spoor } from './model'

export const RITMES = [
  'sinus', 'brady', 'tachy', 'vkf', 'vf', 'vt', 'av1', 'wenckebach', 'mobitz2', 'av3', 'rbtb', 'lbtb', 'stelevatie', 'stdepressie', 'ves',
] as const
export type Ritme = (typeof RITMES)[number]

export const RITME_NAAM: Record<Ritme, string> = {
  sinus: 'Sinusritme',
  brady: 'Sinusbradycardie',
  tachy: 'Sinustachycardie',
  vkf: 'Voorkamerfibrillatie',
  vf: 'Ventrikelfibrillatie',
  vt: 'Ventrikeltachycardie',
  av1: 'AV-blok 1e graad',
  wenckebach: 'AV-blok 2e graad, Wenckebach (Mobitz I)',
  mobitz2: 'AV-blok 2e graad, Mobitz II',
  av3: 'AV-blok 3e graad (volledig blok)',
  rbtb: 'Rechter bundeltakblok',
  lbtb: 'Linker bundeltakblok',
  stelevatie: 'ST-elevatie (transmurale ischemie)',
  stdepressie: 'ST-depressie (subendocardiale ischemie)',
  ves: 'Ventriculaire extrasystole',
}

/** Wat je op de strook ziet (H4; VT en sinustachycardie ook uit de uitwerkingen in Z2). */
export const KENMERK: Record<Ritme, string> = {
  sinus: 'een regelmatig ritme tussen 60 en 100/min met een P-golf vóór elk smal QRS',
  brady: 'een P-golf vóór elk smal QRS, maar trager dan 60/min',
  tachy: 'een regelmatig ritme sneller dan 100/min met een normale P-golf vóór elk smal QRS',
  vkf: 'geen P-golven en een onregelmatig onregelmatig ritme van smalle QRS-complexen',
  vf: 'chaotische, ongecoördineerde activiteit zonder herkenbare QRS-complexen',
  vt: 'snelle, regelmatige, brede QRS-complexen zonder gekoppelde P-golven',
  av1: 'een PR-interval langer dan 200 ms, maar elke P wordt doorgeleid',
  wenckebach: 'een PR dat van slag tot slag langer wordt tot een P niet meer doorgeleid wordt en een QRS uitvalt',
  mobitz2: 'een constant PR-interval, maar plots een P zonder QRS, zonder voorafgaande verlenging',
  av3: 'P-golven en QRS-complexen die los van elkaar lopen (AV-dissociatie), met meer P-golven dan QRS-complexen',
  rbtb: 'een QRS breder dan 120 ms met een R′ (tweede positieve top) op het einde van het QRS in V1',
  lbtb: 'een QRS breder dan 120 ms met een diep negatief QRS in V1',
  stelevatie: 'een ST-segment dat hoger ligt dan de iso-elektrische lijn (het PR-segment)',
  stdepressie: 'een ST-segment dat lager ligt dan de iso-elektrische lijn (het PR-segment)',
  ves: 'een vroegtijdig, breed en afwijkend QRS zonder voorafgaande P-golf, gevolgd door een pauze',
}

/** Ritmes die je ermee kunt verwarren (eerst gebruikt als afleiders). */
export const VERWARBAAR: Record<Ritme, Ritme[]> = {
  sinus: ['brady', 'tachy', 'av1', 'vkf'],
  brady: ['sinus', 'av3', 'av1', 'mobitz2'],
  tachy: ['vt', 'sinus', 'vkf', 'vf'],
  vkf: ['vf', 'tachy', 'ves', 'sinus'],
  vf: ['vkf', 'vt', 'tachy'],
  vt: ['tachy', 'vf', 'rbtb', 'lbtb', 'ves'],
  av1: ['wenckebach', 'sinus', 'mobitz2', 'brady'],
  wenckebach: ['mobitz2', 'av1', 'av3', 'vkf'],
  mobitz2: ['wenckebach', 'av3', 'av1', 'brady'],
  av3: ['mobitz2', 'wenckebach', 'brady', 'av1'],
  rbtb: ['lbtb', 'vt', 'ves', 'sinus'],
  lbtb: ['rbtb', 'vt', 'ves', 'sinus'],
  stelevatie: ['stdepressie', 'sinus', 'vt', 'rbtb'],
  stdepressie: ['stelevatie', 'sinus', 'av1', 'brady'],
  ves: ['vkf', 'mobitz2', 'vt', 'rbtb'],
}

export type RitmeStrook = { ritme: Ritme; sporen: Spoor[]; duur: number; hf?: number; pr?: number; qrs?: number }

const DUUR = 6000

/** Normale sinusslagen met RR; eerste QRS rond `start`. */
function sinusReeks(rr: number, opt: { pr?: number; qrs?: number; st?: number; start?: number; R?: number; S?: number; Q?: number; ta?: number } = {}): Slag[] {
  const qt = Math.round(qtUitQtc(400, rr))
  const r: Slag[] = []
  for (let q = opt.start ?? 380; q < DUUR - 200; q += rr) {
    r.push(slag({ q, pr: opt.pr ?? 160, qrs: opt.qrs ?? 90, qt, st: opt.st, R: opt.R, S: opt.S, Q: opt.Q, ta: opt.ta }))
  }
  return r
}

/** Bouw een strook van 6 s voor dit ritme (lead II, bij bundeltakblok ook V1). */
export function maakRitme(ritme: Ritme, rng: Rng): RitmeStrook {
  const ii = (slagen: Slag[], extra?: Partial<Spoor>): Spoor => ({ naam: 'II', slagen, ...extra })
  switch (ritme) {
    case 'sinus':
    case 'brady':
    case 'tachy':
    case 'av1': {
      const hf = ritme === 'brady' ? geheel(38, 52, rng) : ritme === 'tachy' ? geheel(110, 150, rng) : geheel(62, 95, rng)
      const rr = Math.round(60000 / hf)
      const pr = ritme === 'av1' ? geheel(6, 8, rng) * 40 : geheel(3, 4, rng) * 40
      return { ritme, sporen: [ii(sinusReeks(rr, { pr, start: 300 + geheel(0, 5, rng) * 20 }))], duur: DUUR, hf, pr, qrs: 90 }
    }
    case 'stelevatie':
    case 'stdepressie': {
      const hf = geheel(65, 90, rng)
      const rr = Math.round(60000 / hf)
      const st = ritme === 'stelevatie' ? kies([0.2, 0.25, 0.3], rng) : kies([-0.15, -0.2], rng)
      return { ritme, sporen: [ii(sinusReeks(rr, { st, ta: ritme === 'stelevatie' ? 0.35 : 0.1 }))], duur: DUUR, hf }
    }
    case 'vkf': {
      const slagen: Slag[] = []
      let q = 200 + geheel(0, 200, rng)
      while (q < DUUR - 200) {
        const rr = geheel(380, 1050, rng)
        slagen.push(slag({ q, qrs: 90, qt: 320, geenP: true }))
        q += rr
      }
      return { ritme, sporen: [ii(slagen, { ruis: { soort: 'vkf', zaad: geheel(1, 1e6, rng) } })], duur: DUUR }
    }
    case 'vf':
      return { ritme, sporen: [ii([], { ruis: { soort: 'vf', zaad: geheel(1, 1e6, rng) } })], duur: DUUR }
    case 'vt': {
      const hf = geheel(150, 200, rng)
      const rr = Math.round(60000 / hf)
      const slagen: Slag[] = []
      for (let q = 150; q < DUUR - 250; q += rr) slagen.push(bredeSlag(q, 160, 1.3, 0.3, Math.min(rr - 40, 340), -0.4))
      return { ritme, sporen: [ii(slagen)], duur: DUUR, hf, qrs: 160 }
    }
    case 'wenckebach': {
      // atriaal regelmatig; PR 160 → 260 → 320 → P niet doorgeleid (4:3) of 160 → 280 → uitval (3:2)
      const pp = Math.round(60000 / geheel(72, 88, rng))
      const reeks = kies([[160, 260, 320], [160, 280]], rng)
      const slagen: Slag[] = []
      let i = 0
      for (let p = 150; p < DUUR - 350; p += pp, i++) {
        const k = i % (reeks.length + 1)
        if (k === reeks.length) slagen.push({ p, pd: 100, pa: 0.15 })
        else slagen.push(slag({ q: p + reeks[k], pr: reeks[k], qrs: 90, qt: 360 }))
      }
      return { ritme, sporen: [ii(slagen)], duur: DUUR }
    }
    case 'mobitz2': {
      const pp = Math.round(60000 / geheel(70, 90, rng))
      const n = kies([3, 4], rng)
      const slagen: Slag[] = []
      let i = 0
      for (let p = 150; p < DUUR - 350; p += pp, i++) {
        if (i % n === n - 1) slagen.push({ p, pd: 100, pa: 0.15 })
        else slagen.push(slag({ q: p + 160, pr: 160, qrs: 90, qt: 360 }))
      }
      return { ritme, sporen: [ii(slagen)], duur: DUUR }
    }
    case 'av3': {
      const pp = Math.round(60000 / geheel(72, 95, rng))
      const rr = Math.round(60000 / geheel(32, 42, rng))
      const slagen: Slag[] = []
      for (let p = 80 + geheel(0, 300, rng); p < DUUR - 120; p += pp) slagen.push({ p, pd: 100, pa: 0.15 })
      for (let q = 400 + geheel(0, 400, rng); q < DUUR - 450; q += rr) slagen.push(slag({ q, qrs: 100, qt: 440, geenP: true }))
      return { ritme, sporen: [ii(slagen)], duur: DUUR }
    }
    case 'rbtb':
    case 'lbtb': {
      const hf = geheel(62, 88, rng)
      const rr = Math.round(60000 / hf)
      const qrs = kies([140, 160], rng)
      const qt = Math.round(qtUitQtc(440, rr))
      const II: Slag[] = []
      const V1: Slag[] = []
      for (let q = 380; q < DUUR - 200; q += rr) {
        const p = { p: q - 160, pd: 100, pa: 0.15 }
        II.push({ ...p, q, k: [[0, 0], [0.3 * qrs, 1.0], [0.55 * qrs, 0.5], [0.8 * qrs, -0.25], [qrs, 0]], st: 0, ts: q + qt - 160, te: q + qt, ta: 0.25 })
        V1.push(ritme === 'rbtb'
          ? { ...p, pa: 0.08, q, k: [[0, 0], [0.15 * qrs, 0.3], [0.4 * qrs, -0.5], [0.72 * qrs, 0.9], [qrs, 0]], st: 0, ts: q + qt - 160, te: q + qt, ta: -0.2 }
          : { ...p, pa: 0.08, q, k: [[0, 0], [0.1 * qrs, 0.05], [0.5 * qrs, -1.6], [0.8 * qrs, -1.2], [qrs, 0]], st: 0, ts: q + qt - 160, te: q + qt, ta: 0.3 })
      }
      return { ritme, sporen: [ii(II), { naam: 'V1', slagen: V1 }], duur: DUUR, hf, qrs }
    }
    case 'ves': {
      const hf = geheel(62, 80, rng)
      const rr = Math.round(60000 / hf)
      const qt = Math.round(qtUitQtc(400, rr))
      const welke = geheel(2, 3, rng)
      const slagen: Slag[] = []
      let i = 0
      for (let q = 380; q < DUUR - 200; q += rr, i++) {
        if (i === welke) {
          // vroegtijdig breed complex zonder P; de sinusslag die volgt valt weg (pauze)
          slagen.push(bredeSlag(q - Math.round(rr * 0.42), 150, 1.4, 0.35, 380, -0.45))
          continue
        }
        slagen.push(slag({ q, pr: 160, qrs: 90, qt }))
      }
      return { ritme, sporen: [ii(slagen)], duur: DUUR, hf }
    }
  }
}

/** Gemiddelde ventrikelfrequentie op de strook (aantal QRS × 60 / duur). */
export function telQrs(sp: Spoor): number {
  return sp.slagen.filter((s) => s.q !== undefined).length
}

export { bazett }
