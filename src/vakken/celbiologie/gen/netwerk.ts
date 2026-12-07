// Vragen uit de netwerken: gevolg voorspellen, juiste ingreep kiezen, mutatie herstellen.
import type { Rng } from '../../../lib/questions'
import { kans, kies, neem } from '../basis'
import { MODULES, herstelt, propageer, type Ingreep, type Module } from '../netwerk'
import type { Generator, Opgave, Optie } from '../types'

const woord = (s: number) => (s > 0 ? 'stijgt' : 'daalt')
const hoofd = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Twee metingen stroomafwaarts: vier combinaties stijgt/daalt. */
export function gevolgVraag(m: Module, rng: Rng): Opgave | null {
  const kandidaten = m.ingrepen.filter((i) => [...propageer(m, i.knoop, i.richting)].filter(([k, s]) => k !== i.knoop && s !== 0).length >= 2)
  if (!kandidaten.length) return null
  const ingreep = kies(kandidaten, rng)
  const effect = propageer(m, ingreep.knoop, ingreep.richting)
  const metingen = neem([...effect].filter(([k, s]) => k !== ingreep.knoop && s !== 0).map(([k]) => k), 2, rng)
  const [a, b] = Object.keys(m.knopen).filter((k) => metingen.includes(k))
  const juist = [effect.get(a)!, effect.get(b)!]
  const opties: Optie[] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ].map(([x, y]) => {
    const ok = x === juist[0] && y === juist[1]
    return {
      tekst: `${hoofd(m.knopen[a])} ${woord(x)}; ${m.knopen[b]} ${woord(y)}`,
      juist: ok,
      mis: ok ? undefined : x !== juist[0] && y !== juist[1] ? 'richting-omgekeerd' : 'activeren-inhiberen',
      waarom: ok ? undefined : `Fout voor ${[x !== juist[0] ? m.knopen[a] : '', y !== juist[1] ? m.knopen[b] : ''].filter(Boolean).join(' en ')}.`,
    }
  })
  const wat = ingreep.mutatie ? `Door ${ingreep.naam} verandert de cascade.` : `Men voegt ${ingreep.naam} toe.`
  return {
    vorm: 'mc',
    vraag: kies([`${m.context} ${wat} Wat verwacht je?`, `${m.context} ${wat} Welke combinatie van veranderingen klopt?`], rng),
    vast: true,
    opties,
    uitleg: [
      `${hoofd(ingreep.naam)}: ${ingreep.werking}.`,
      ...Object.keys(m.knopen).filter((k) => effect.has(k) && effect.get(k) !== 0).map((k) => `${hoofd(m.knopen[k])} ${woord(effect.get(k)!)}.`),
    ],
  }
}

/** Welke ingreep geeft dit effect? Eén juiste, drie die het tegengestelde of niets doen. */
export function ingreepVraag(m: Module, rng: Rng): Opgave | null {
  const metingen = Object.keys(m.knopen).filter((k) => m.kanten.some(([, b]) => b === k))
  for (let poging = 0; poging < 20; poging++) {
    const meting = kies(metingen, rng)
    const gewenst = kans(0.5, rng) ? 1 : -1
    const eff = (i: Ingreep) => propageer(m, i.knoop, i.richting).get(meting)
    const goed = m.ingrepen.filter((i) => !i.mutatie && eff(i) === gewenst)
    const fout = m.ingrepen.filter((i) => !i.mutatie && eff(i) !== gewenst && eff(i) !== 0)
    if (!goed.length || !fout.length) continue
    const juist = kies(goed, rng)
    let afleiders = neem(fout, 3, rng)
    if (afleiders.length < 3) {
      const elders = MODULES.filter((x) => x.id !== m.id).flatMap((x) => x.ingrepen.filter((i) => !i.mutatie && !m.ingrepen.some((j) => j.naam === i.naam)))
      afleiders = [...afleiders, ...neem(elders.filter((i) => !ELDERS_RISICO.has(i.naam)), 3 - afleiders.length, rng)]
    }
    if (afleiders.length < 3 || new Set([juist, ...afleiders].map((i) => i.naam)).size < 4) continue
    return {
      vorm: 'mc',
      vraag: `${m.context} Welke ingreep zorgt ervoor dat de ${m.knopen[meting]} ${woord(gewenst)}?`,
      opties: [juist, ...afleiders].map((i) => {
        const e = m.ingrepen.includes(i) ? eff(i) : undefined
        return {
          tekst: hoofd(i.naam),
          juist: i === juist,
          mis: i === juist ? undefined : e === undefined ? 'eigenschap-verwisseld' : 'activeren-inhiberen',
          waarom: i === juist ? undefined : e === undefined ? `${hoofd(i.werking)}: dat grijpt niet in op deze route.` : `${hoofd(i.werking)}, waardoor de ${m.knopen[meting]} ${e === undefined ? 'niet verandert' : woord(e)}.`,
        }
      }),
      uitleg: [`${hoofd(juist.naam)}: ${juist.werking}.`, `Daardoor geldt: de ${m.knopen[meting]} ${woord(gewenst)}.`],
    }
  }
  return null
}

// ingrepen die via een ander mechanisme toch overal zouden kunnen werken
const ELDERS_RISICO = new Set(['tetrodotoxine', 'lidocaïne', 'een K⁺-kanaalopener', 'een blokker van spanningsafhankelijke Ca²⁺-kanalen', 'een stof die calmoduline wegvangt'])

/** Welke ingreep heft het effect van een mutatie op? */
export function herstelVraag(m: Module, rng: Rng): Opgave | null {
  const eind = Object.keys(m.knopen).filter((k) => !m.kanten.some(([a]) => a === k))
  const gevallen = m.ingrepen
    .filter((x) => x.mutatie)
    .flatMap((mut) =>
      eind.flatMap((meting) => {
        const goed = m.ingrepen.filter((i) => !i.mutatie && herstelt(m, mut, i, meting) === 'ja')
        const fout = m.ingrepen.filter((i) => !i.mutatie && herstelt(m, mut, i, meting) === 'nee')
        return goed.length && fout.length >= 3 ? [{ mut, meting, goed, fout }] : []
      }),
    )
  if (!gevallen.length) return null
  const g = kies(gevallen, rng)
  const juist = kies(g.goed, rng)
  const afleiders = neem(g.fout, 3, rng)
  const verstoord = propageer(m, g.mut.knoop, g.mut.richting).get(g.meting)!
  const effect = (i: Ingreep) => propageer(m, i.knoop, i.richting).get(g.meting)
  return {
    vorm: 'mc',
    vraag: `${m.context} Door ${g.mut.naam} is de ${m.knopen[g.meting]} blijvend ${verstoord > 0 ? 'verhoogd' : 'verlaagd'}. Welke behandeling kan dit tegengaan?`,
    opties: [juist, ...afleiders].map((i) => {
      const ok = i === juist
      const e = effect(i)
      const stroomop = !ok && e === -verstoord
      return {
        tekst: hoofd(i.naam),
        juist: ok,
        mis: ok ? undefined : stroomop ? 'stroomop-stroomaf' : 'activeren-inhiberen',
        waarom: ok ? undefined : stroomop ? `Dit grijpt in vóór of naast het defect: de mutatie (op het niveau van de ${m.knopen[g.mut.knoop]}) trekt zich daar niets van aan.` : e === undefined || e === 0 ? 'Dit beïnvloedt de gemeten grootheid niet.' : 'Dit versterkt het probleem nog.',
      }
    }),
    uitleg: [`De mutatie: ${g.mut.werking}.`, 'Grijp in op het gemuteerde eiwit zelf of stroomafwaarts ervan, in de tegenovergestelde richting.', `${hoofd(juist.naam)}: ${juist.werking}.`],
  }
}

const MAKERS = [gevolgVraag, ingreepVraag, herstelVraag]

export const NETWERK_GENERATOREN: Generator[] = MODULES.map((m) => ({
  id: `cb:gen:net-${m.id}`,
  titel: m.titel,
  hoofdstuk: m.hoofdstuk,
  vaardigheid: 'netwerk',
  vormen: ['mc'],
  sectie: m.sectie,
  klassieker: m.klassieker,
  maak: (rng) => {
    const eerste = Math.floor(rng() * MAKERS.length)
    for (let i = 0; i < MAKERS.length; i++) {
      const o = MAKERS[(eerste + i) % MAKERS.length](m, rng)
      if (o) return o
    }
    throw new Error(`geen vraag mogelijk voor ${m.id}`)
  },
}))
