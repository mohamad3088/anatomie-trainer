// Epicurus en de dood (fi:gen:epicurus, H4): koppel argument en tegenargument. De waarheid komt uit argumenten.json
// (`epicurus-dood`: premissen, `tegen[].valtWeg`). Afleiders: de andere premissen of tegenargumenten van Epicurus, en
// premissen/tegenargumenten van de andere argumenten over de dood in H4 (Williams, Heidegger, drie pistes).
import type { Rng } from '../../../../lib/questions'
import { ARGUMENT_BY_ID } from '../../bank'
import type { Argument } from '../../schema'
import { kies, opties, type TrainerGenerator, type TrainerOptie } from './basis'

export const EPICURUS_ID = 'epicurus-dood'
const ANDERE = ['williams-verveling', 'heidegger-onmenselijk', 'dood-als-kwaad']
const epicurus = () => ARGUMENT_BY_ID.get(EPICURUS_ID)!
const andere = () => ANDERE.map((id) => ARGUMENT_BY_ID.get(id)).filter((a): a is Argument => !!a)
const nr = (i: number) => `premisse ${i + 1}`

function welkePremisse(rng: Rng) {
  const e = epicurus()
  const tegen = e.tegen.map((t, i) => ({ t, i })).filter((x) => x.t.valtWeg !== null && x.t.valtWeg < e.premissen.length)
  const { t, i } = kies(tegen, rng)
  const j = t.valtWeg!
  const fout: TrainerOptie[] = e.premissen.map((p, k) => ({ tekst: p, sleutel: `p${k}`, waarom: `dat is ${nr(k)} van Epicurus; dit tegenargument raakt ${nr(j)}.` })).filter((_, k) => k !== j)
  const a = kies(andere(), rng)
  const p = kies(a.premissen, rng)
  fout.push({ tekst: p, sleutel: `ander:${a.id}`, waarom: `dat is een premisse van «${a.titel}», niet van Epicurus.` })
  return {
    situatie: `Tegenargument: «${t.tekst}»`,
    vraag: 'Welke premisse van Epicurus («de dood belangt ons niet aan») haalt dit tegenargument onderuit?',
    opties: opties({ tekst: e.premissen[j], sleutel: `p${j}`, waarom: `dit tegenargument raakt ${nr(j)}.` }, fout.slice(-3), rng),
    controle: { vraag: 'premisse', tegen: i },
  }
}

function welkTegen(rng: Rng) {
  const e = epicurus()
  // alleen premissen met precies één tegenargument (anders zijn er twee juiste)
  const enkel = e.premissen.map((_, k) => k).filter((k) => e.tegen.filter((t) => t.valtWeg === k).length === 1)
  const k = kies(enkel, rng)
  const ti = e.tegen.findIndex((t) => t.valtWeg === k)
  const fout: TrainerOptie[] = e.tegen.flatMap((t, i) => (i === ti ? [] : [{ tekst: t.tekst, sleutel: `t${i}`, waarom: t.valtWeg === null ? 'dat raakt geen premisse rechtstreeks.' : `dat tegenargument raakt ${nr(t.valtWeg)}.` }]))
  for (const a of [...andere()].sort(() => rng() - 0.5)) {
    if (fout.length >= 3) break
    const t = a.tegen.length ? kies(a.tegen, rng) : null
    if (t && !fout.some((f) => f.tekst === t.tekst)) fout.push({ tekst: t.tekst, sleutel: `ander:${a.id}`, waarom: `dat is kritiek op «${a.titel}», niet op Epicurus.` })
  }
  return {
    situatie: `Epicurus, ${nr(k)}: «${e.premissen[k]}»`,
    vraag: 'Welk tegenargument haalt deze premisse onderuit?',
    opties: opties({ tekst: e.tegen[ti].tekst, sleutel: `t${ti}`, waarom: `dit tegenargument richt zich op ${nr(k)}.` }, fout.slice(0, 3), rng),
    controle: { vraag: 'tegen', premisse: k },
  }
}

function maak(rng: Rng) {
  const e = epicurus()
  const o = rng() < 0.6 ? welkePremisse(rng) : welkTegen(rng)
  return {
    kaartId: 'fi:gen:epicurus',
    label: 'Epicurus en de dood · H4',
    ...o,
    uitleg: `Epicurus: ${e.premissen.map((p, i) => `(${i + 1}) ${p}`).join(' ')} Conclusie: ${e.conclusie}`,
    bron: e.bron,
    tags: ['epicurus', 'absoluut', 'relatief'],
  }
}

export const EPICURUS: TrainerGenerator = {
  id: 'fi:gen:epicurus',
  naam: 'Epicurus en de dood',
  uitleg: 'Koppel de drie premissen van Epicurus ("waar ik ben, is de dood niet") aan de tegenargumenten uit H4: de waardering van het eigen leven, "niet meer" is niet "nog niet", en het relatieve kwaad.',
  hoofdstuk: 'FI4',
  bron: 'H4 › Twee antieke oplossingen voor de dood',
  tags: ['epicurus', 'absoluut', 'relatief'],
  maak,
}
