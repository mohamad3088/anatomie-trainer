// Rekentrainer zonder rekenmachine (H3, H5, H7, H8, H11, H12). Elke foute optie is een benoemde rekenfout.
// Elke maker geeft ook de getoonde getallen terug (`invoer`), zodat gen.test.ts het antwoord onafhankelijk herrekent.
import { dec, duizend, generator, geheel, kans, kies, nl, oplopend, schud, tot, vier, type Deel, type Kandidaat, type Meta, type Rng } from './basis'
import type { Generator, OpgaveOptie } from '../types'

export type Invoer = Record<string, number | string>
export type Reken = { deel: Deel; invoer: Invoer }
type Maker = (rng: Rng) => Reken

/** Numerieke opties oplopend tonen. */
const getal = (o: OpgaveOptie[]) => oplopend(o, (x) => Number(x.tekst.replace(/[^\d,−-]/g, '').replace(',', '.').replace('−', '-')))

// ---------------------------------------------------------------- vrijheidsgraden
const dfR: Maker = (rng) =>
  tot(
    () => {
      const r = geheel(2, 6, rng)
      const k = geheel(2, 7, rng)
      const vorm = kies(['tabel', 'groepen'] as const, rng)
      const j = (r - 1) * (k - 1)
      const fout: Kandidaat[] = [
        { tekst: String(r * k), waarom: `${r} × ${k} = aantal cellen; de totalen liggen vast: (r − 1)(k − 1).` },
        { tekst: String(r + k - 2), waarom: '(r − 1) + (k − 1): je moet vermenigvuldigen, niet optellen.' },
        { tekst: String(r * k - 1), waarom: 'r · k − 1: ook de rij- en kolomtotalen liggen vast.' },
        { tekst: String((r - 1) * k), waarom: '(r − 1) · k: je vergat ook 1 af te trekken van het aantal kolommen.' },
      ]
      const stam =
        vorm === 'tabel'
          ? `Je toetst met een χ²-toets een verband in een kruistabel met ${r} rijen en ${k} kolommen. **Hoeveel vrijheidsgraden heeft de toets?**`
          : `${r} groepen worden vergeleken op een variabele met ${k} categorieën (χ²-toets). **Hoeveel vrijheidsgraden heeft de toets?**`
      return { deel: { variant: `${vorm}:${r}x${k}`, stam, opties: getal(vier({ tekst: String(j) }, fout)), vasteVolgorde: true, uitleg: `df = (r − 1)(k − 1) = ${r - 1} × ${k - 1} = ${j}.` }, invoer: { r, k } }
    },
    (x) => new Set(x.deel.opties.map((o) => o.tekst)).size === 4,
  )

// ---------------------------------------------------------------- verwacht aantal
const kruistabel = (a: number, b: number, c: number, d: number, rij: [string, string], kol: [string, string]) =>
  `| | ${kol[0]} | ${kol[1]} | Totaal |\n|---|---|---|---|\n| ${rij[0]} | ${a} | ${b} | ${a + b} |\n| ${rij[1]} | ${c} | ${d} | ${c + d} |\n| Totaal | ${a + c} | ${b + d} | ${a + b + c + d} |`

const verwacht: Maker = (rng) =>
  tot(
    () => {
      const N = kies([50, 100, 200, 400], rng)
      const r1 = (N / 10) * geheel(2, 8, rng)
      const k1 = (N / 10) * geheel(2, 8, rng)
      const a = geheel(Math.max(1, r1 + k1 - N + 1), Math.min(r1, k1) - 1, rng)
      const [b, c] = [r1 - a, k1 - a]
      const d = N - a - b - c
      const cel = kies([0, 1, 2, 3], rng)
      const rt = cel < 2 ? r1 : N - r1
      const kt = cel % 2 === 0 ? k1 : N - k1
      const o = [a, b, c, d][cel]
      const E = (rt * kt) / N
      const naam = ['links boven', 'rechts boven', 'links onder', 'rechts onder'][cel]
      const fout: Kandidaat[] = [
        { tekst: nl(o, 1), waarom: 'Dat is het geobserveerde aantal, niet het verwachte.' },
        { tekst: nl(rt * kt, 1), waarom: 'Je vergat te delen door het totaal N.' },
        { tekst: nl(N / 4, 1), waarom: 'N/4 veronderstelt dat alle cellen even groot zijn; gebruik de randtotalen.' },
        { tekst: nl((rt + kt) / 2, 1), waarom: 'Het verwachte aantal is rijtotaal × kolomtotaal / N, geen gemiddelde van de totalen.' },
      ]
      return {
        deel: {
          variant: `${a}.${b}.${c}.${d}:${cel}`,
          stam: `${kruistabel(a, b, c, d, ['Groep A', 'Groep B'], ['Ja', 'Nee'])}\n\n**Wat is het verwachte aantal in de cel ${naam} onder H₀ (geen verband)?**`,
          opties: getal(vier({ tekst: nl(E, 1) }, fout)),
          vasteVolgorde: true,
          uitleg: `E = rijtotaal × kolomtotaal / N = ${rt} × ${kt} / ${N} = ${nl(E, 1)}.`,
        },
        invoer: { a, b, c, d, cel },
      }
    },
    (x) => new Set(x.deel.opties.map((o) => o.tekst)).size === 4 && [x.invoer.a, x.invoer.b, x.invoer.c, x.invoer.d].every((v) => (v as number) > 0),
  )

// ---------------------------------------------------------------- χ² van een kleine 2×2
export const chi2van = (a: number, b: number, c: number, d: number) => {
  const N = a + b + c + d
  const E = [((a + b) * (a + c)) / N, ((a + b) * (b + d)) / N, ((c + d) * (a + c)) / N, ((c + d) * (b + d)) / N]
  return { E, x2: [a, b, c, d].reduce((s, o, i) => s + (o - E[i]) ** 2 / E[i], 0) }
}
const chi2: Maker = (rng) =>
  tot(
    () => {
      const N = kies([60, 100, 120, 200], rng)
      const r1 = N / 2
      const k1 = kies([N / 2, (N * 2) / 5, (N * 3) / 10], rng)
      const E0 = (r1 * k1) / N
      const delta = geheel(2, Math.min(10, Math.floor(E0) - 1), rng) * (kans(0.5, rng) ? 1 : -1)
      const a = E0 + delta
      const b = r1 - a
      const c = k1 - a
      const d = N - a - b - c
      const { E, x2 } = chi2van(a, b, c, d)
      const D = Math.abs(delta)
      const s1E = E.reduce((s, e) => s + 1 / e, 0)
      const fout: Kandidaat[] = [
        { tekst: nl(4 * D * D, 2), waarom: 'Je vergat elke (O − E)² te delen door E.' },
        { tekst: nl((D - 0.5) ** 2 * s1E, 2), waarom: 'Dat is de waarde met continuïteitscorrectie (|O − E| − 0,5); gevraagd is de gewone Pearson χ².' },
        { tekst: nl([a, b, c, d].reduce((s, o, i) => s + (o - E[i]) ** 2 / o, 0), 2), waarom: 'Je deelde door O in plaats van door E.' },
        { tekst: nl((D * D) / E[0], 2), waarom: 'Dat is maar één cel; tel de bijdragen van alle vier de cellen op.' },
        { tekst: nl(D * s1E, 2), waarom: 'Je vergat het verschil O − E te kwadrateren.' },
      ]
      return {
        deel: {
          variant: `${a}.${b}.${c}.${d}`,
          stam: `${kruistabel(a, b, c, d, ['Behandeling', 'Controle'], ['Genezen', 'Niet genezen'])}\n\nDe verwachte aantallen onder H₀ zijn ${E.map((e) => nl(e, 1)).join(', ')} (in dezelfde volgorde als de cellen: links boven, rechts boven, links onder, rechts onder).\n\n**Hoe groot is de Pearson χ²-toetsstatistiek?** (Tip: in een 2 × 2-tabel is |O − E| in elke cel even groot.)`,
          opties: getal(vier({ tekst: nl(x2, 2) }, schud(fout, rng))),
          vasteVolgorde: true,
          uitleg: `|O − E| = ${D} in elke cel, dus X² = ${D}² × (${E.map((e) => `1/${nl(e, 1)}`).join(' + ')}) = ${nl(x2, 2)}. ${x2 > 3.84 ? 'Groter dan 3,84 (df 1): significant.' : 'Kleiner dan 3,84 (df 1): niet significant.'}`,
        },
        invoer: { a, b, c, d },
      }
    },
    (x) => new Set(x.deel.opties.map((o) => o.tekst)).size === 4 && [x.invoer.a, x.invoer.b, x.invoer.c, x.invoer.d].every((v) => (v as number) > 0),
  )

// ---------------------------------------------------------------- 95%-BI met 1,96
const bi: Maker = (rng) =>
  tot(
    () => {
      const n = kies([16, 25, 36, 49, 64, 100, 144], rng)
      const se = kies([0.5, 1, 1.5, 2, 2.5, 3, 4, 5], rng)
      const s = se * Math.sqrt(n)
      const m = geheel(20, 180, rng)
      const ctx = kies(['de systolische bloeddruk (mmHg)', 'het gewicht (kg)', 'de speekselvloed (× 0,01 ml/min)', 'de MMSE-score (× 0,1)', 'de pocketdiepte (× 0,1 mm)'], rng)
      const iv = (h: number) => `[${nl(m - h, 2)}; ${nl(m + h, 2)}]`
      const fout: Kandidaat[] = [
        { tekst: iv(1.96 * (s / n)), waarom: 'Je deelde s door n in plaats van door √n.' },
        { tekst: iv(1.96 * s), waarom: 'Je vergat door √n te delen: dat is de spreiding van individuele metingen.' },
        { tekst: iv(se), waarom: 'Dat is ± 1 standaardfout (ongeveer 68 %), niet 95 %.' },
        { tekst: iv(2.58 * se), waarom: 'Met 2,58 krijg je een 99%-interval.' },
      ]
      return {
        deel: {
          variant: `${n}.${s}.${m}`,
          stam: `Bij ${n} personen meet je ${ctx}: gemiddelde $\\bar{x} = ${m}$, standaardafwijking $s = ${nl(s, 2).replace(',', '{,}')}$. **Wat is het 95%-betrouwbaarheidsinterval voor het populatiegemiddelde?**`,
          opties: vier({ tekst: iv(1.96 * se) }, schud(fout, rng)),
          uitleg: `SE = s/√n = ${nl(s, 2)}/${Math.sqrt(n)} = ${nl(se, 2)}; 1,96 × ${nl(se, 2)} = ${nl(1.96 * se, 2)}; BI = ${iv(1.96 * se)}.`,
        },
        invoer: { n, s, m },
      }
    },
    (x) => new Set(x.deel.opties.map((o) => o.tekst)).size === 4,
  )

// ---------------------------------------------------------------- gepaarde t-statistiek
const tStat: Maker = (rng) =>
  tot(
    () => {
      const n = kies([9, 16, 25, 36, 49, 64, 100], rng)
      const se = kies([0.5, 1, 1.5, 2, 2.5, 4], rng)
      const sd = se * Math.sqrt(n)
      const t = kies([1.2, 1.5, 2, 2.5, 3, 4, 5, 6], rng)
      const md = t * se
      const fout: Kandidaat[] = [
        { tekst: nl(md / sd, 2), waarom: 'Je deelde door de standaardafwijking van de verschillen, niet door de standaardfout (s/√n).' },
        { tekst: nl(md / (sd / n), 2), waarom: 'De standaardfout is s/√n, niet s/n.' },
        { tekst: nl(se / md, 2), waarom: 'Omgekeerd: t = verschil / standaardfout (signaal / ruis).' },
        { tekst: nl(md * Math.sqrt(n), 2), waarom: 'Je vergat door de standaardafwijking te delen.' },
      ]
      return {
        deel: {
          variant: `${n}.${sd}.${md}`,
          stam: `Bij ${n} patiënten is het gemiddelde verschil (voor − na) $\\bar{d} = ${nl(md, 2).replace(',', '{,}')}$ met standaardafwijking van de verschillen $s_d = ${nl(sd, 2).replace(',', '{,}')}$. **Hoe groot is de t-statistiek van de gepaarde t-toets?**`,
          opties: getal(vier({ tekst: nl(t, 2) }, schud(fout, rng))),
          vasteVolgorde: true,
          uitleg: `SE = s_d/√n = ${nl(sd, 2)}/${Math.sqrt(n)} = ${nl(se, 2)}; t = ${nl(md, 2)} / ${nl(se, 2)} = ${nl(t, 2)} (df = ${n - 1}).`,
        },
        invoer: { n, sd, md },
      }
    },
    (x) => new Set(x.deel.opties.map((o) => o.tekst)).size === 4,
  )

// ---------------------------------------------------------------- impactfactor
export const GEEN = 'Geen van onderstaande'
const impact: Maker = (rng) =>
  tot(
    () => {
      const X = geheel(2015, 2025, rng)
      const a1 = geheel(250, 450, rng)
      const a2 = geheel(250, 450, rng)
      const a3 = geheel(250, 450, rng)
      const c1 = geheel(1500, 6000, rng)
      const c2 = geheel(1500, 6000, rng)
      const c3 = geheel(800, 3000, rng)
      const IF = (c1 + c2) / (a1 + a2)
      const r = (x: number) => dec(Math.round(x * 10) / 10, 1)
      const fouten: Kandidaat[] = [
        { tekst: r((c1 + c2 + c3) / (a1 + a2)), waarom: `Je telde ook de citaties naar artikels uit ${X - 3} mee.` },
        { tekst: r((c1 + c2 + c3) / (a1 + a2 + a3)), waarom: `Enkel de artikels uit ${X - 1} en ${X - 2} tellen mee (citaties en noemer).` },
        { tekst: r((c1 + c2) / a1), waarom: `De noemer is het aantal artikels uit ${X - 1} én ${X - 2}.` },
        { tekst: r(c1 / a1), waarom: `De impactfactor kijkt naar twee jaar (${X - 1} en ${X - 2}), niet één.` },
      ]
      const metJuist = !kans(0.3, rng)
      const gekozen = schud(fouten.filter((f) => f.tekst !== r(IF)), rng).slice(0, metJuist ? 2 : 3)
      const opties: OpgaveOptie[] = metJuist
        ? [{ tekst: r(IF), juist: true }, ...gekozen.map((f) => ({ tekst: f.tekst, juist: false, waarom: f.waarom }))]
        : gekozen.map((f) => ({ tekst: f.tekst, juist: false, waarom: f.waarom }))
      const getallen = getal(opties)
      getallen.push({ tekst: GEEN, juist: !metJuist, waarom: metJuist ? `Het juiste antwoord (${r(IF)}) staat erbij.` : undefined })
      const tabel = `| | artikels gepubliceerd | citaties in ${X} naar die artikels |\n|---|---|---|\n| ${X - 1} | ${a1} | ${duizend(c1)} |\n| ${X - 2} | ${a2} | ${duizend(c2)} |\n| ${X - 3} | ${a3} | ${duizend(c3)} |`
      return {
        deel: {
          variant: `${X}.${a1}.${a2}.${c1}.${c2}.${c3}.${metJuist ? 'j' : 'g'}`,
          stam: `Gegevens van een tandheelkundig tijdschrift:\n\n${tabel}\n\n**Wat is de impactfactor van het tijdschrift in ${X}?** (afgerond op 1 decimaal)`,
          opties: getallen,
          vasteVolgorde: true,
          uitleg: `IF ${X} = citaties in ${X} naar artikels uit ${X - 1} en ${X - 2} / aantal artikels uit ${X - 1} en ${X - 2} = (${duizend(c1)} + ${duizend(c2)}) / (${a1} + ${a2}) = ${duizend(c1 + c2)} / ${a1 + a2} ≈ ${r(IF)}.${metJuist ? '' : ' Dat staat niet tussen de opties: "geen van onderstaande".'}`,
        },
        invoer: { X, a1, a2, a3, c1, c2, c3 },
      }
    },
    (x) => {
      const t = x.deel.opties.map((o) => o.tekst)
      if (new Set(t).size !== 4) return false
      const IF = ((x.invoer.c1 as number) + (x.invoer.c2 as number)) / ((x.invoer.a1 as number) + (x.invoer.a2 as number))
      // geen afleider die afgerond hetzelfde is als het juiste antwoord of er maar 0,1 naast ligt
      return x.deel.opties.filter((o) => o.tekst !== GEEN && !o.juist).every((o) => Math.abs(Number(o.tekst.replace(',', '.')) - IF) > 0.25)
    },
  )

// ---------------------------------------------------------------- diagnostiek
export const MATEN = ['sens', 'spec', 'ppv', 'npv', 'lrp', 'lrn'] as const
export type Maat = (typeof MATEN)[number]
export const diagMaten = (tp: number, fp: number, fn: number, tn: number): Record<Maat, number> => {
  const sens = tp / (tp + fn)
  const spec = tn / (tn + fp)
  return { sens, spec, ppv: tp / (tp + fp), npv: tn / (tn + fn), lrp: sens / (1 - spec), lrn: (1 - sens) / spec }
}
const MAAT_NAAM: Record<Maat, string> = { sens: 'de sensitiviteit', spec: 'de specificiteit', ppv: 'de positief predictieve waarde (PPV)', npv: 'de negatief predictieve waarde (NPV)', lrp: 'de positieve likelihood ratio (LR+)', lrn: 'de negatieve likelihood ratio (LR−)' }
const MAAT_FORMULE: Record<Maat, string> = { sens: 'TP/(TP + FN)', spec: 'TN/(TN + FP)', ppv: 'TP/(TP + FP)', npv: 'TN/(TN + FN)', lrp: 'sens/(1 − spec)', lrn: '(1 − sens)/spec' }
const isLR = (m: Maat) => m === 'lrp' || m === 'lrn'
export const maatTekst = (m: Maat, x: number) => (isLR(m) ? nl(x, 2) : `${nl(x * 100, 0)}\u00a0%`)
const diagnose: Maker = (rng) =>
  tot(
    () => {
      const tp = geheel(4, 60, rng)
      const fn = geheel(1, 30, rng)
      const fp = geheel(2, 40, rng)
      const tn = geheel(5, 90, rng)
      const m = diagMaten(tp, fp, fn, tn)
      const doel = kies(MATEN, rng)
      const N = tp + fp + fn + tn
      const fout: Kandidaat[] = []
      const extra: Record<Maat, Kandidaat[]> = {
        sens: [{ tekst: maatTekst('sens', tp / N), waarom: 'Je deelde door het totaal; sensitiviteit = TP/(TP + FN), enkel de zieken.' }, { tekst: maatTekst('sens', fn / (tp + fn)), waarom: 'Dat is de fractie vals-negatieven (1 − sensitiviteit).' }],
        spec: [{ tekst: maatTekst('spec', fp / (fp + tn)), waarom: 'Dat is de fractie vals-positieven (1 − specificiteit).' }, { tekst: maatTekst('spec', tn / N), waarom: 'Je deelde door het totaal; specificiteit = TN/(TN + FP), enkel de gezonden.' }],
        ppv: [{ tekst: maatTekst('ppv', tp / N), waarom: 'Je deelde door het totaal; PPV = TP/(TP + FP), enkel wie positief test.' }],
        npv: [{ tekst: maatTekst('npv', tn / N), waarom: 'Je deelde door het totaal; NPV = TN/(TN + FN), enkel wie negatief test.' }],
        lrp: [{ tekst: maatTekst('lrp', m.sens / m.spec), waarom: 'LR+ = sens/(1 − spec), niet sens/spec.' }, { tekst: maatTekst('lrp', (1 - m.spec) / m.sens), waarom: 'Omgekeerd: LR+ = sens/(1 − spec).' }],
        lrn: [{ tekst: maatTekst('lrn', (1 - m.sens) / (1 - m.spec)), waarom: 'LR− = (1 − sens)/spec, niet gedeeld door (1 − spec).' }, { tekst: maatTekst('lrn', m.spec / (1 - m.sens)), waarom: 'Omgekeerd: LR− = (1 − sens)/spec.' }],
      }
      for (const x of MATEN) if (x !== doel && isLR(x) === isLR(doel)) fout.push({ tekst: maatTekst(doel, m[x]), waarom: `Dat is ${MAAT_NAAM[x]} (${MAAT_FORMULE[x]}), niet ${MAAT_NAAM[doel]}.` })
      fout.push(...extra[doel])
      const tabel = `| | Ziek | Niet ziek | Totaal |\n|---|---|---|---|\n| Test positief | ${tp} | ${fp} | ${tp + fp} |\n| Test negatief | ${fn} | ${tn} | ${fn + tn} |\n| Totaal | ${tp + fn} | ${fp + tn} | ${N} |`
      return {
        deel: {
          variant: `${doel}:${tp}.${fp}.${fn}.${tn}`,
          stam: `Een nieuwe test voor approximale cariës wordt vergeleken met de referentiestandaard (röntgenfoto):\n\n${tabel}\n\n**Wat is ${MAAT_NAAM[doel]}?**${isLR(doel) ? ' (2 decimalen)' : ' (afgerond)'}`,
          opties: getal(vier({ tekst: maatTekst(doel, m[doel]) }, schud(fout, rng))),
          vasteVolgorde: true,
          uitleg: `${MAAT_NAAM[doel].charAt(0).toUpperCase() + MAAT_NAAM[doel].slice(1)} = ${MAAT_FORMULE[doel]}${isLR(doel) ? ` = ${maatTekst(doel, m[doel])} (sens ${maatTekst('sens', m.sens)}, spec ${maatTekst('spec', m.spec)})` : ` = ${maatTekst(doel, m[doel])}`}.`,
          sectie: isLR(doel) ? 'tbs12-voorkans-nakans-likelihood-ratios' : 'tbs12-maten',
          concepten: [{ sens: 'sensitiviteit', spec: 'specificiteit', ppv: 'ppv', npv: 'npv', lrp: 'likelihood-ratio', lrn: 'likelihood-ratio' }[doel]],
        },
        invoer: { tp, fp, fn, tn, doel },
      }
    },
    (x) => {
      if (new Set(x.deel.opties.map((o) => o.tekst)).size !== 4) return false
      const m = diagMaten(x.invoer.tp as number, x.invoer.fp as number, x.invoer.fn as number, x.invoer.tn as number)
      // Alleen geloofwaardige tests (H12: LR+ > 1, LR− < 1): sensitiviteit en specificiteit elk boven 50 %.
      return m.sens > 0.5 && m.spec > 0.5 && m.sens + m.spec > 1 && m.spec < 1 && m.sens < 1 && m.lrp < 50
    },
  )

// ---------------------------------------------------------------- RCT: RR, ARR, RRR, NNT
export const rctMaten = (a: number, na: number, c: number, nc: number) => {
  const rt = a / na
  const rc = c / nc
  const arr = rc - rt
  return { rt, rc, rr: rt / rc, arr, rrr: arr / rc, nnt: 1 / arr }
}
export const RCT_DEC = { rr: 2, arr: 3, rrr: 2, nnt: 1 } as const
const rct: Maker = (rng) =>
  tot(
    () => {
      const na = kies([100, 200, 250, 400, 500], rng)
      const nc = kies([100, 200, 250, 400, 500].filter((x) => x !== na), rng)
      const pc = geheel(10, 45, rng) / 100
      const pt = pc * geheel(30, 80, rng) / 100
      const a = Math.max(1, Math.round(na * pt))
      const c = Math.round(nc * pc)
      const m = rctMaten(a, na, c, nc)
      const doel = kies(['rr', 'arr', 'rrr', 'nnt'] as const, rng)
      const f = (x: number) => dec(x, RCT_DEC[doel])
      const fout: Record<typeof doel, Kandidaat[]> = {
        rr: [
          { tekst: f(1 / m.rr), waarom: 'Omgekeerd: RR = risico in de behandelgroep / risico in de controlegroep.' },
          { tekst: f(a / c), waarom: 'Je deelde de aantallen in plaats van de risico’s (de groepen zijn niet even groot).' },
          { tekst: f((a * (nc - c)) / ((na - a) * c)), waarom: 'Dat is de odds ratio, niet het relatief risico.' },
          { tekst: f(m.arr), waarom: 'Dat is het verschil in risico (ARR), geen verhouding.' },
        ],
        arr: [
          { tekst: f(m.rrr), waarom: 'Dat is de relatieve risicoreductie (ARR / risico controle).' },
          { tekst: f(m.rc), waarom: 'Dat is enkel het risico in de controlegroep.' },
          { tekst: f((c - a) / (na + nc)), waarom: 'Je deelde het verschil in aantallen door het totaal; neem het verschil van de risico’s.' },
          { tekst: f(1 - m.rr), waarom: 'Dat is de RRR (1 − RR), niet de absolute reductie.' },
        ],
        rrr: [
          { tekst: f(m.arr), waarom: 'Dat is de absolute risicoreductie; deel nog door het risico in de controlegroep.' },
          { tekst: f(m.rr), waarom: 'Dat is het relatief risico; RRR = 1 − RR.' },
          { tekst: f(m.arr / m.rt), waarom: 'Je deelde door het risico in de behandelgroep; RRR = ARR / risico controle.' },
        ],
        nnt: [
          { tekst: f(1 / m.rrr), waarom: 'NNT = 1/ARR, niet 1/RRR.' },
          { tekst: f(m.arr * 100), waarom: 'Dat is de ARR in procent, niet het aantal te behandelen patiënten.' },
          { tekst: f(1 / m.rt), waarom: 'NNT = 1/ARR (verschil in risico), niet 1/risico behandeling.' },
          { tekst: f(1 / m.rc), waarom: 'NNT = 1/ARR (verschil in risico), niet 1/risico controle.' },
        ],
      }
      const naam = { rr: 'het relatief risico (RR)', arr: 'de absolute risicoreductie (ARR)', rrr: 'de relatieve risicoreductie (RRR)', nnt: 'de number needed to treat (NNT)' }[doel]
      const formule = { rr: `(${a}/${na}) / (${c}/${nc})`, arr: `${c}/${nc} − ${a}/${na}`, rrr: `ARR / (${c}/${nc})`, nnt: '1 / ARR' }[doel]
      return {
        deel: {
          variant: `${doel}:${a}.${na}.${c}.${nc}`,
          stam: `RCT naar de preventie van alveolitis na een extractie:\n\n| | Alveolitis | Geen alveolitis | Totaal |\n|---|---|---|---|\n| Behandeling | ${a} | ${na - a} | ${na} |\n| Controle | ${c} | ${nc - c} | ${nc} |\n\n**Wat is ${naam}?**`,
          opties: getal(vier({ tekst: f(m[doel]) }, schud(fout[doel], rng))),
          vasteVolgorde: true,
          uitleg: `Risico behandeling = ${a}/${na} = ${nl(m.rt, 3)}; risico controle = ${c}/${nc} = ${nl(m.rc, 3)}. ${naam.charAt(0).toUpperCase() + naam.slice(1)} = ${formule} = ${f(m[doel])}.`,
          concepten: doel === 'nnt' ? ['nnt'] : ['rrr-arr'],
        },
        invoer: { a, na, c, nc, doel },
      }
    },
    (x) => {
      const o = x.deel.opties.map((y) => y.tekst)
      return new Set(o).size === 4 && o.every((t) => t !== '0' && t !== '0,0' && t !== '0,00' && t !== '0,000') && (x.invoer.c as number) > (x.invoer.a as number) * ((x.invoer.nc as number) / (x.invoer.na as number))
    },
  )

// ---------------------------------------------------------------- best/worst case bij uitval
export const uitvalWaarden = (N: number, m1: number, e1: number, m2: number, e2: number) => ({
  best: { beh: e1, ctl: e2 + (N - m2) },
  worst: { beh: e1 + (N - m1), ctl: e2 },
})
const uitval: Maker = (rng) =>
  tot(
    () => {
      const N = kies([100, 200, 250, 500], rng)
      const m1 = N - geheel(2, 15, rng) * (N / 100) * 2
      const m2 = N - geheel(2, 15, rng) * (N / 100) * 2
      const e1 = geheel(5, Math.round(m1 * 0.2), rng)
      const e2 = geheel(5, Math.round(m2 * 0.3), rng)
      const sc = kies(['best', 'worst'] as const, rng)
      const arm = kies(['beh', 'ctl'] as const, rng)
      const w = uitvalWaarden(N, m1, e1, m2, e2)
      const juist = w[sc][arm]
      const ander = sc === 'best' ? 'worst' : 'best'
      const t = (x: number) => `${x}/${N}`
      const eigen = arm === 'beh' ? { e: e1, m: m1 } : { e: e2, m: m2 }
      const fout: Kandidaat[] = [
        { tekst: t(w[ander][arm]), waarom: `Dat is het ${ander}-case-scenario voor deze groep.` },
        { tekst: `${eigen.e}/${eigen.m}`, waarom: 'Dat is de complete-caseanalyse: alleen wie overbleef. Best/worst case delen door alle gerandomiseerden.' },
        { tekst: t(eigen.e + (arm === 'beh' ? N - m2 : N - m1)), waarom: 'Je telde de uitvallers van de andere groep op.' },
        juist === eigen.e
          ? { tekst: t(N - eigen.m), waarom: 'Dat zijn enkel de uitvallers; in dit scenario tellen de uitvallers van deze groep niet als event.' }
          : { tekst: t(eigen.e), waarom: 'In dit scenario tellen de uitvallers van deze groep wél als event.' },
      ]
      const scTekst = sc === 'best' ? 'best-case-analyse** (alle twijfel in het voordeel van de behandeling)' : 'worst-case-analyse** (alle twijfel in het nadeel van de behandeling)'
      return {
        deel: {
          variant: `${sc}:${arm}:${N}.${m1}.${e1}.${m2}.${e2}`,
          stam: `In een RCT worden ${N} patiënten per arm gerandomiseerd. In de behandelgroep blijven er ${m1} over bij follow-up, met ${e1} events; in de controlegroep ${m2}, met ${e2} events.\n\n**Wat is het risico in de ${arm === 'beh' ? 'behandelgroep' : 'controlegroep'} in de ${scTekst}?`,
          opties: vier({ tekst: t(juist) }, fout),
          uitleg: `Best case: alle uitvallers van de behandelgroep hadden géén event, alle uitvallers van de controlegroep wél (behandeling ${t(w.best.beh)}, controle ${t(w.best.ctl)}). Worst case: omgekeerd (behandeling ${t(w.worst.beh)}, controle ${t(w.worst.ctl)}).`,
        },
        invoer: { N, m1, e1, m2, e2, sc, arm },
      }
    },
    (x) => new Set(x.deel.opties.map((o) => o.tekst)).size === 4 && x.invoer.m1 !== x.invoer.m2,
  )

// ---------------------------------------------------------------- registreren
export const MAKERS: Record<string, Maker> = {
  'reken-df': dfR,
  'reken-verwacht': verwacht,
  'reken-chi2': chi2,
  'reken-bi': bi,
  'reken-t': tStat,
  'reken-impact': impact,
  'reken-diagnose': diagnose,
  'reken-rct': rct,
  'reken-uitval': uitval,
}
const META: Record<string, Omit<Meta, 'id' | 'vaardigheid'>> = {
  'reken-df': { naam: 'Rekenen: vrijheidsgraden χ²', hoofdstuk: 7, blok: 'molenberghs', concepten: ['vrijheidsgraden-chi2'], sectie: 'tbs7-vrijheidsgraden' },
  'reken-verwacht': { naam: 'Rekenen: verwacht aantal', hoofdstuk: 7, blok: 'molenberghs', concepten: ['verwachte-aantallen'], sectie: 'tbs7-geobserveerd-tegenover-verwacht' },
  'reken-chi2': { naam: 'Rekenen: χ² van een 2 × 2-tabel', hoofdstuk: 7, blok: 'molenberghs', concepten: ['chi2-onafhankelijkheid'], sectie: 'tbs7-toetsstatistiek' },
  'reken-bi': { naam: 'Rekenen: 95%-BI', hoofdstuk: 5, blok: 'molenberghs', concepten: ['bi', 'standaardfout'], sectie: 'tbs5-getal-1-96' },
  'reken-t': { naam: 'Rekenen: t-statistiek', hoofdstuk: 8, blok: 'molenberghs', concepten: ['gepaarde-t'], sectie: 'tbs8-gepaarde-t-toets' },
  'reken-impact': { naam: 'Rekenen: impactfactor', hoofdstuk: 3, blok: 'vandamme', concepten: ['impactfactor'], sectie: 'tbs3-impactfactor' },
  'reken-diagnose': { naam: 'Rekenen: diagnostische maten', hoofdstuk: 12, blok: 'verbakel', concepten: ['sensitiviteit', 'specificiteit'], sectie: 'tbs12-maten' },
  'reken-rct': { naam: 'Rekenen: RR, ARR, RRR, NNT', hoofdstuk: 11, blok: 'verbakel', concepten: ['rrr-arr', 'nnt'], sectie: 'tbs11-resultaten-vierveldentabel' },
  'reken-uitval': { naam: 'Rekenen: best en worst case', hoofdstuk: 11, blok: 'verbakel', concepten: ['uitval'], sectie: 'tbs11-5-follow-up-uitval' },
}
export const REKEN_GENERATOREN: Generator[] = Object.entries(MAKERS).map(([id, maak]) =>
  generator({ id, vaardigheid: 'rekenen', ...META[id] }, (rng) => ({ ...maak(rng).deel, label: META[id].naam })),
)
