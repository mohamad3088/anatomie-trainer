// Rekenmotor: elke uitkomst en elke afleider wordt hier berekend.
// Rekenregels uit de samenvatting (H5, H6, H9, H10, H17, H19, H25).

import { fmt, geheel, getalOpties, kies, tekstOpties, type Generator, type GenOptie } from './types'

export const ATP_PER_NADH = 3
export const ATP_PER_FADH2 = 2
export const RT = (1.99 * 298) / 1000 // kcal/mol
export const FARADAY = 23.062 // kcal/(mol·V)

export type Shuttle = 'malaat-aspartaat' | 'glycerolfosfaat'

export const WEEFSELS: { naam: string; shuttle: Shuttle }[] = [
  { naam: 'de lever', shuttle: 'malaat-aspartaat' },
  { naam: 'de hartspier', shuttle: 'malaat-aspartaat' },
  { naam: 'de nier', shuttle: 'malaat-aspartaat' },
  { naam: 'skeletspier', shuttle: 'glycerolfosfaat' },
  { naam: 'de hersenen', shuttle: 'glycerolfosfaat' },
]

export type Balans = {
  nadhCytosol: number
  nadhMito: number
  fadh2: number
  /** Netto ATP/GTP buiten de oxidatieve fosforylering. */
  direct: number
}

export const atp = (b: Balans, shuttle: Shuttle = 'malaat-aspartaat') =>
  b.nadhCytosol * (shuttle === 'glycerolfosfaat' ? ATP_PER_FADH2 : ATP_PER_NADH) +
  b.nadhMito * ATP_PER_NADH +
  b.fadh2 * ATP_PER_FADH2 +
  b.direct

export const BRANDSTOF = {
  glucose: { nadhCytosol: 2, nadhMito: 8, fadh2: 2, direct: 4 },
  glycogeenglucose: { nadhCytosol: 2, nadhMito: 8, fadh2: 2, direct: 5 },
  pyruvaat: { nadhCytosol: 0, nadhMito: 4, fadh2: 1, direct: 1 },
  lactaat: { nadhCytosol: 1, nadhMito: 4, fadh2: 1, direct: 1 },
  glycerol: { nadhCytosol: 2, nadhMito: 4, fadh2: 1, direct: 2 },
  acetylCoA: { nadhCytosol: 0, nadhMito: 3, fadh2: 1, direct: 1 },
} satisfies Record<string, Balans>

const BRANDSTOF_NAAM: Record<keyof typeof BRANDSTOF, string> = {
  glucose: 'één molecule glucose',
  glycogeenglucose: 'één glucose-eenheid uit glycogeen (afgebroken door fosforolyse)',
  pyruvaat: 'één molecule pyruvaat',
  lactaat: 'één molecule lactaat',
  glycerol: 'één molecule glycerol',
  acetylCoA: 'één molecule acetyl-CoA',
}

export const formule = (b: Balans, shuttle: Shuttle) => {
  const nadhATP = b.nadhMito
  const fadATP = b.fadh2
  const delen: string[] = []
  if (b.nadhCytosol && shuttle === 'malaat-aspartaat') delen.push(`(${nadhATP + b.nadhCytosol}×3)`, `(${fadATP}×2)`)
  else if (b.nadhCytosol) delen.push(`(${nadhATP}×3)`, `(${fadATP + b.nadhCytosol}×2)`)
  else delen.push(`(${nadhATP}×3)`, `(${fadATP}×2)`)
  delen.push(String(b.direct))
  return delen.join(' + ')
}

/** Vetzuuroxidatie volgens de werkzitting: 8,5n − 6 voor een even, verzadigd vetzuur. */
export function vetzuur(n: number) {
  const rondes = n / 2 - 1
  const acetyl = n / 2
  const activatie = 1
  return {
    rondes,
    acetyl,
    nadh: rondes + acetyl * 3,
    fadh2: rondes + acetyl,
    atp: rondes * (ATP_PER_NADH + ATP_PER_FADH2) + acetyl * atp(BRANDSTOF.acetylCoA) - activatie,
  }
}

export const dGuitK = (k: number) => -RT * Math.log(k)
export const dGuitQ = (dG0: number, q: number) => dG0 + RT * Math.log(q)
export const dGuitE = (dE: number, n = 2) => -n * FARADAY * dE
export const michaelis = (vmax: number, km: number, s: number) => (vmax * s) / (km + s)

// ---------- opdrachten ----------

const atpBrandstof: Generator = {
  id: 'atp-brandstof',
  titel: 'ATP-opbrengst per brandstof',
  vaardigheid: 'rekenen',
  sectie: 'h10-s11',
  maak: (rng) => {
    const k = kies(rng, Object.keys(BRANDSTOF) as (keyof typeof BRANDSTOF)[])
    const b: Balans = BRANDSTOF[k]
    const w = kies(rng, WEEFSELS)
    const juist = atp(b, w.shuttle)
    const ander: Shuttle = w.shuttle === 'glycerolfosfaat' ? 'malaat-aspartaat' : 'glycerolfosfaat'
    const toon = (v: number, f?: string) => (f ? `${f} = ${v}` : `${v} ATP`)
    const fouten = [
      { waarde: atp(b, ander), hint: `Verkeerde shuttle: ${w.naam} gebruikt de ${w.shuttle}shuttle.`, toon: b.nadhCytosol ? toon(atp(b, ander), formule(b, ander)) : undefined },
      { waarde: juist - b.direct, hint: 'Je vergat het ATP/GTP uit substraatniveaufosforylering.' },
      { waarde: juist - b.fadh2 * 2 + b.fadh2 * 3, hint: 'FADH₂ levert 2 ATP, niet 3.' },
      { waarde: juist + 2, hint: 'Controleer de investering van ATP.' },
      { waarde: juist - 3, hint: 'Je vergat waarschijnlijk een NADH (bv. die van PDH).' },
    ].map((f) => ({ ...f, toon: f.toon ?? (b.nadhCytosol ? `${f.waarde} ATP` : undefined) }))
    const opties = getalOpties(juist, fouten, (n) => `${n} ATP`, 1, toon(juist, formule(b, w.shuttle)))
    return {
      vraag: `Hoeveel ATP levert de volledige oxidatie van ${BRANDSTOF_NAAM[k]} maximaal op in ${w.naam}?`,
      sub: 'Reken met 3 ATP per NADH en 2 ATP per FADH₂.',
      opties,
      uitleg: [
        b.nadhCytosol ? `Cytosolisch NADH: ${b.nadhCytosol} × ${w.shuttle === 'glycerolfosfaat' ? 2 : 3} ATP (${w.shuttle}shuttle in ${w.naam}).` : 'Er ontstaat geen NADH in het cytosol, dus de shuttle speelt geen rol.',
        `Mitochondriaal NADH: ${b.nadhMito} × 3 = ${b.nadhMito * 3}.`,
        `FADH₂: ${b.fadh2} × 2 = ${b.fadh2 * 2}.`,
        `Netto ATP/GTP rechtstreeks: ${b.direct}.`,
        `Totaal: ${juist} ATP.`,
      ].join('\n'),
    }
  },
}

const atpVetzuur: Generator = {
  id: 'atp-vetzuur',
  titel: 'ATP uit een vetzuur',
  vaardigheid: 'rekenen',
  sectie: 'h10-s6',
  maak: (rng) => {
    const n = kies(rng, [8, 10, 12, 14, 16, 18, 20])
    const v = vetzuur(n)
    return {
      vraag: `Hoeveel ATP levert de volledige oxidatie van een verzadigd vetzuur met ${n} C-atomen maximaal op?`,
      sub: 'Reken zoals in de werkzitting.',
      opties: getalOpties(
        v.atp,
        [
          { waarde: v.atp + 5, hint: `Er zijn ${v.rondes} rondes β-oxidatie, niet ${v.rondes + 1}: de laatste ronde levert twee acetyl-CoA tegelijk.` },
          { waarde: v.atp + 1, hint: 'Je vergat de activatie van het vetzuur af te trekken.' },
          { waarde: v.atp - v.acetyl, hint: 'Elk acetyl-CoA levert 12 ATP (ook het GTP meetellen).' },
          { waarde: v.atp - 5 },
        ],
        (x) => `${x} ATP`,
      ),
      uitleg: `${n}/2 − 1 = ${v.rondes} rondes β-oxidatie, elk 1 FADH₂ + 1 NADH = 5 ATP → ${v.rondes * 5}.\n${v.acetyl} acetyl-CoA × 12 ATP = ${v.acetyl * 12}.\nActivatie: −1 (werkzittingformule 8,5n − 6; strikt genomen worden 2 fosfoanhydridebindingen verbruikt).\nTotaal: ${v.atp} ATP.`,
    }
  },
}

const betaProducten: Generator = {
  id: 'beta-producten',
  titel: 'Rondes en producten van de β-oxidatie',
  vaardigheid: 'rekenen',
  sectie: 'h10-s6',
  maak: (rng) => {
    const n = kies(rng, [10, 12, 14, 16, 18, 20, 22])
    const v = vetzuur(n)
    const t = (r: number, a: number) => `${r} rondes en ${a} acetyl-CoA`
    return {
      vraag: `Een verzadigd vetzuur met ${n} C-atomen wordt volledig afgebroken in de β-oxidatie. Hoeveel rondes en hoeveel acetyl-CoA?`,
      opties: tekstOpties(t(v.rondes, v.acetyl), [t(v.acetyl, v.acetyl), t(v.rondes, v.rondes), t(v.rondes - 1, v.acetyl - 1), t(n - 1, n)]),
      uitleg: `Elke ronde knipt 2 C af; de laatste ronde levert twee acetyl-CoA. Dus ${v.rondes} rondes en ${v.acetyl} acetyl-CoA.`,
    }
  },
}

const cacTellen: Generator = {
  id: 'cac-tellen',
  titel: 'CO₂, NADH en FADH₂ tellen',
  vaardigheid: 'rekenen',
  sectie: 'h10-s5',
  maak: (rng) => {
    const g = geheel(rng, 1, 4)
    const gevraagd = kies(rng, [
      { naam: 'NADH in de mitochondriale matrix', per: 8, uitleg: 'per glucose 2 (PDH) + 6 (CAC)' },
      { naam: 'CO₂', per: 6, uitleg: 'per glucose 2 (PDH) + 4 (CAC)' },
      { naam: 'FADH₂ in de citroenzuurcyclus', per: 2, uitleg: 'per glucose 1 per toer, 2 toeren' },
      { naam: 'NADH in totaal (cytosol en matrix)', per: 10, uitleg: 'per glucose 2 (glycolyse) + 2 (PDH) + 6 (CAC)' },
    ])
    const juist = g * gevraagd.per
    return {
      vraag: `${g} molecule${g > 1 ? 's' : ''} glucose word${g > 1 ? 'en' : 't'} volledig geoxideerd. Hoeveel ${gevraagd.naam} ontstaa${g * gevraagd.per > 1 ? 'n' : 't'} er?`,
      opties: getalOpties(juist, [{ waarde: juist / 2, hint: 'Per glucose zijn er twee pyruvaat, dus alles na de splitsing telt dubbel.' }, { waarde: juist * 2 }, { waarde: juist + 2 * g }, { waarde: juist - 2 * g }], String, 1),
      uitleg: `${gevraagd.uitleg} = ${gevraagd.per} per glucose. × ${g} = ${juist}.`,
    }
  },
}

const gluconeoKost: Generator = {
  id: 'gluconeo-kost',
  titel: 'Energiekost van gluconeogenese en Cori-cyclus',
  vaardigheid: 'rekenen',
  sectie: 'h9-s7',
  maak: (rng) => {
    const g = geheel(rng, 1, 5)
    const soort = kies(rng, ['gluco', 'cori', 'zinloos'] as const)
    const per = soort === 'gluco' ? 6 : 4
    const juist = per * g
    const vraag =
      soort === 'gluco'
        ? `Hoeveel fosfoanhydridebindingen kost het om ${g} molecule(s) glucose te maken uit pyruvaat?`
        : soort === 'cori'
          ? `${g} molecule(s) glucose doorlopen de Cori-cyclus (spier → lactaat → lever → glucose). Hoeveel fosfoanhydridebindingen kost dat netto?`
          : `Glycolyse en gluconeogenese draaien tegelijk en zetten ${g} molecule(s) glucose rond. Hoeveel fosfoanhydridebindingen gaan er netto verloren?`
    return {
      vraag,
      opties: getalOpties(juist, [{ waarde: 2 * g, hint: 'Dat is de netto-opbrengst van de glycolyse.' }, { waarde: (soort === 'gluco' ? 4 : 6) * g, hint: 'Verwar de totale kost (6) niet met de netto kost (4).' }, { waarde: 8 * g }], String, g),
      uitleg:
        soort === 'gluco'
          ? `Per glucose: 2 ATP (pyruvaatcarboxylase) + 2 GTP (PEP-carboxykinase) + 2 ATP (fosfoglyceraatkinase) = 6. × ${g} = ${juist}.`
          : `Gluconeogenese kost 6, glycolyse levert 2: netto 4 per glucose. × ${g} = ${juist}.`,
    }
  },
}

const translatieKost: Generator = {
  id: 'translatie-kost',
  titel: 'Energiekost van eiwitsynthese',
  vaardigheid: 'rekenen',
  sectie: 'h19-s6',
  maak: (rng) => {
    const n = geheel(rng, 5, 40) * 10
    const juist = 4 * n
    return {
      vraag: `Hoeveel fosfoanhydridebindingen kost de elongatie voor een polypeptide van ${n} aminozuren (reken 4 per aminozuur, initiatie en terminatie niet meegeteld)?`,
      opties: getalOpties(juist, [{ waarde: 2 * n, hint: 'Je telde alleen de aminoacylering (ATP → AMP + PPᵢ).' }, { waarde: 3 * n, hint: 'De aminoacylering kost 2 bindingen, EF-Tu 1 en EF-G 1.' }, { waarde: n }], String, 10),
      uitleg: `Per aminozuur: 2 (aminoacyl-tRNA-synthetase) + 1 GTP (EF-Tu) + 1 GTP (EF-G) = 4. × ${n} = ${juist} (≈ ${fmt(juist * 7.3)} kcal/mol).`,
    }
  },
}

const protonen: Generator = {
  id: 'protonen',
  titel: 'Protonen, c-subeenheden en ATP',
  vaardigheid: 'rekenen',
  sectie: 'h10-s10',
  maak: (rng) => {
    if (rng() < 0.5) {
      const c = kies(rng, [8, 9, 12, 14, 15])
      const juist = c / 3
      return {
        vraag: `Een organisme heeft een ATP-synthase met ${c} c-subeenheden. Hoeveel protonen kost één ATP in de synthase?`,
        opties: getalOpties(juist, [{ waarde: c, hint: 'Een volledige toer levert 3 ATP, niet 1.' }, { waarde: 10 / 3, hint: 'Dat geldt voor de 10 c-subeenheden van de mens.' }, { waarde: 3 / (c / 10) }, { waarde: c / 2 }], (x) => fmt(x, 1), 0.7),
        uitleg: `Eén toer = ${c} protonen = 3 ATP (drie β-subeenheden). Dus ${c}/3 = ${fmt(juist, 1)} H⁺ per ATP.`,
      }
    }
    const nadh = geheel(rng, 1, 6)
    const fadh = geheel(rng, 1, 4)
    const juist = nadh * 10 + fadh * 6
    return {
      vraag: `Hoeveel protonen worden gepompt als ${nadh} NADH en ${fadh} FADH₂ hun elektronen aan O₂ afgeven?`,
      opties: getalOpties(juist, [{ waarde: (nadh + fadh) * 10, hint: 'FADH₂ slaat complex I over: 6 H⁺ in plaats van 10.' }, { waarde: nadh * 6 + fadh * 10, hint: 'NADH = 10 H⁺, FADH₂ = 6 H⁺.' }, { waarde: nadh * 3 + fadh * 2, hint: 'Dat is het aantal ATP, niet het aantal protonen.' }], String, 2),
      uitleg: `4-0-4-2: NADH = 10 H⁺, FADH₂ = 6 H⁺. ${nadh} × 10 + ${fadh} × 6 = ${juist}.`,
    }
  },
}

const dgK: Generator = {
  id: 'dg-evenwicht',
  titel: 'ΔG°′ en de evenwichtsconstante',
  vaardigheid: 'rekenen',
  sectie: 'h5-s7',
  maak: (rng) => {
    const e = kies(rng, [-4, -3, -2, -1, 1, 2, 3, 4])
    const juist = -1.36 * e
    const toon = (x: number) => `${fmt(x, 2)} kcal/mol`
    const kTekst = `10^${fmt(e)}`
    if (rng() < 0.5) {
      return {
        vraag: `Een reactie heeft K′eq = ${kTekst} (bij 25 °C). Wat is ΔG°′?`,
        opties: getalOpties(juist, [{ waarde: -juist, hint: 'Tekenfout: ΔG°′ = −RT ln K′eq.' }, { waarde: -e * RT, hint: 'Je gebruikte log in plaats van ln (factor 2,3).' }, { waarde: juist * 2 }], toon, 1.36),
        uitleg: `ΔG°′ = −RT ln K′eq = −1,36 × log K′eq = −1,36 × ${fmt(e)} = ${toon(juist)}.`,
      }
    }
    const opt = (x: number) => `10^${fmt(x)}`
    return {
      vraag: `Voor een reactie is ΔG°′ = ${toon(juist)}. Wat is K′eq?`,
      opties: tekstOpties(opt(e), [{ tekst: opt(-e), hint: 'Negatieve ΔG°′ betekent K′eq > 1.' }, opt(2 * e), opt(e > 0 ? e + 1 : e - 1)]),
      uitleg: `log K′eq = −ΔG°′ / 1,36 = ${fmt(e)}, dus K′eq = ${opt(e)}.`,
    }
  },
}

const dgActueel: Generator = {
  id: 'dg-actueel',
  titel: 'ΔG′ bij gegeven concentraties',
  vaardigheid: 'rekenen',
  sectie: 'h5-s7',
  maak: (rng) => {
    const dG0 = kies(rng, [-7.3, -4.0, -1.8, 1.7, 4.0, 5.5, 7.1])
    const e = kies(rng, [-5, -4, -3, -2, -1, 1, 2, 3])
    const juist = dG0 + 1.36 * e
    const toon = (x: number) => `${fmt(x, 1)} kcal/mol`
    const richting = juist < 0 ? 'naar de producten' : 'naar de reagentia'
    return {
      vraag: `ΔG°′ = ${toon(dG0)} en in de cel is [producten]/[reagentia] = 10^${fmt(e)}. Wat is ΔG′?`,
      opties: getalOpties(juist, [{ waarde: dG0 - 1.36 * e, hint: 'Tekenfout: ΔG′ = ΔG°′ + RT ln Q.' }, { waarde: dG0, hint: 'ΔG°′ geldt alleen onder standaardcondities.' }, { waarde: dG0 + RT * e, hint: 'Je gebruikte log in plaats van ln.' }, { waarde: -juist }], toon, 1.4),
      uitleg: `ΔG′ = ΔG°′ + 1,36 × log Q = ${fmt(dG0, 1)} + 1,36 × (${fmt(e)}) = ${toon(juist)}. De reactie loopt spontaan ${richting}.`,
    }
  },
}

const dgKoppeling: Generator = {
  id: 'dg-koppeling',
  titel: 'Gekoppelde reacties',
  vaardigheid: 'rekenen',
  sectie: 'h5-s8',
  maak: (rng) => {
    const a = geheel(rng, 20, 90) / 10
    const b = kies(rng, [-7.3, -10.3, -14.8])
    const juist = a + b
    const toon = (x: number) => `${fmt(x, 1)} kcal/mol`
    return {
      vraag: `Reactie A → B heeft ΔG°′ = +${toon(a)}. Ze wordt gekoppeld aan een reactie met ΔG°′ = ${toon(b)}. Wat is ΔG°′ van het geheel?`,
      opties: getalOpties(juist, [{ waarde: a - b, hint: 'Tel de waarden mét hun teken op.' }, { waarde: b - a }, { waarde: -juist }], toon, 1),
      uitleg: `ΔG van opeenvolgende (gekoppelde) reacties mag je optellen: ${fmt(a, 1)} + (${fmt(b, 1)}) = ${toon(juist)}. ${juist < 0 ? 'Het geheel is exergonisch.' : 'Het geheel blijft endergonisch.'}`,
    }
  },
}

const redox: Generator = {
  id: 'dg-redox',
  titel: 'ΔG°′ uit reductiepotentialen',
  vaardigheid: 'rekenen',
  sectie: 'h10-s8',
  maak: (rng) => {
    const paren = [
      { naam: 'NAD⁺/NADH', e: -0.32 },
      { naam: 'O₂/H₂O', e: 0.816 },
    ]
    const donor = rng() < 0.4 ? paren[0] : { naam: 'X/XH₂', e: geheel(rng, -50, -5) / 100 }
    const acceptor = donor === paren[0] && rng() < 0.6 ? paren[1] : { naam: 'Y/YH₂', e: geheel(rng, 5, 60) / 100 }
    const dE = acceptor.e - donor.e
    const juist = dGuitE(dE)
    const toon = (x: number) => `${fmt(x, 1)} kcal/mol`
    return {
      vraag: `Twee elektronen gaan van ${donor.naam} (E₀′ = ${fmt(donor.e, 3)} V) naar ${acceptor.naam} (E₀′ = ${fmt(acceptor.e, 3)} V). Wat is ΔG°′?`,
      sub: 'F = 23,062 kcal/(mol·V)',
      opties: getalOpties(juist, [{ waarde: dGuitE(dE, 1), hint: 'Er worden 2 elektronen overgedragen (n = 2).' }, { waarde: -juist, hint: 'ΔG°′ = −nFΔE₀′; een positieve ΔE₀′ geeft een negatieve ΔG°′.' }, { waarde: dGuitE(acceptor.e + donor.e), hint: 'ΔE₀′ = E₀′(acceptor) − E₀′(donor).' }], toon, 5),
      uitleg: `ΔE₀′ = ${fmt(acceptor.e, 3)} − (${fmt(donor.e, 3)}) = ${fmt(dE, 3)} V.\nΔG°′ = −2 × 23,062 × ${fmt(dE, 3)} = ${toon(juist)}.`,
    }
  },
}

const GROEPEN = {
  carboxyl: { naam: 'de α-carboxylgroep', pKa: 2, zuur: '–COOH', base: '–COO⁻' },
  amino: { naam: 'de α-aminogroep', pKa: 9, zuur: '–NH₃⁺', base: '–NH₂' },
  asp: { naam: 'de zijketen van Asp of Glu', pKa: 4, zuur: '–COOH', base: '–COO⁻' },
  lys: { naam: 'de zijketen van Lys', pKa: 11, zuur: '–NH₃⁺', base: '–NH₂' },
  his: { naam: 'de imidazoolgroep van His', pKa: 6, zuur: 'geprotoneerde vorm', base: 'gedeprotoneerde vorm' },
}

const henderson: Generator = {
  id: 'henderson',
  titel: 'Henderson-Hasselbalch',
  vaardigheid: 'rekenen',
  sectie: 'h3-s2',
  maak: (rng) => {
    const g = kies(rng, Object.values(GROEPEN))
    const pH = geheel(rng, Math.max(1, g.pKa - 3), Math.min(13, g.pKa + 3))
    const e = pH - g.pKa
    const toon = (x: number) => (x === 0 ? '1 : 1' : x > 0 ? `${10 ** x} : 1` : `1 : ${10 ** -x}`)
    return {
      vraag: `Wat is de verhouding base : zuur (${g.base} : ${g.zuur}) van ${g.naam} (pKa ≈ ${g.pKa}) bij pH ${pH}?`,
      opties: tekstOpties(toon(e), [{ tekst: toon(-e), hint: 'Omgedraaid: pH boven pKa betekent dat het proton weg is (meer base).' }, toon(e + 1), toon(e - 1), toon(e + 2)]),
      uitleg: `pH = pKa + log([base]/[zuur]) → log = ${pH} − ${g.pKa} = ${fmt(e)}, dus ${toon(e)}.`,
    }
  },
}

type Zij = { code: string; lading: (pH: number) => number }
const ZIJKETENS: Zij[] = [
  { code: 'Asp', lading: (pH) => (pH > 4 ? -1 : 0) },
  { code: 'Glu', lading: (pH) => (pH > 4 ? -1 : 0) },
  { code: 'Lys', lading: (pH) => (pH < 11 ? 1 : 0) },
  { code: 'His', lading: (pH) => (pH < 6 ? 1 : 0) },
  { code: 'Arg', lading: () => 1 },
  { code: 'Ala', lading: () => 0 },
  { code: 'Gly', lading: () => 0 },
  { code: 'Leu', lading: () => 0 },
  { code: 'Ser', lading: () => 0 },
  { code: 'Val', lading: () => 0 },
]

export const peptidelading = (codes: string[], pH: number) =>
  (pH < 9 ? 1 : 0) + (pH > 2 ? -1 : 0) + codes.reduce((s, c) => s + ZIJKETENS.find((z) => z.code === c)!.lading(pH), 0)

const lading: Generator = {
  id: 'peptidelading',
  titel: 'Lading van een peptide',
  vaardigheid: 'rekenen',
  sectie: 'h3-s3',
  maak: (rng) => {
    const pH = kies(rng, [1, 7, 7, 7, 12])
    const bruikbaar = ZIJKETENS.filter((z) => pH !== 12 || z.code !== 'Arg')
    const codes = Array.from({ length: geheel(rng, 4, 6) }, () => kies(rng, rng() < 0.65 ? bruikbaar.slice(0, 4) : bruikbaar).code)
    const juist = peptidelading(codes, pH)
    const toon = (x: number) => (x > 0 ? `+${x}` : fmt(x))
    const zij = juist - peptidelading([], pH)
    return {
      vraag: `Wat is de nettolading van het peptide ${codes.join('-')} bij pH ${pH}?`,
      sub: 'pKa: α-COOH ≈ 2, α-NH₃⁺ ≈ 9, Asp/Glu ≈ 4, His ≈ 6, Lys ≈ 11.',
      opties: getalOpties(juist, [{ waarde: zij + (pH < 9 ? 1 : 0), hint: 'Vergeet de C-terminus niet.' }, { waarde: zij - (pH > 2 ? 1 : 0), hint: 'Vergeet de N-terminus niet.' }, { waarde: -juist }, { waarde: peptidelading(codes, 7) }], toon, 1),
      uitleg: [`N-terminus: ${pH < 9 ? '+1' : '0'}; C-terminus: ${pH > 2 ? '−1' : '0'}.`, ...codes.map((c) => `${c}: ${toon(ZIJKETENS.find((z) => z.code === c)!.lading(pH))}`), `Som: ${toon(juist)}.`].join('\n'),
    }
  },
}

const michaelisMenten: Generator = {
  id: 'michaelis',
  titel: 'Michaelis-Menten',
  vaardigheid: 'rekenen',
  sectie: 'h6-s8',
  maak: (rng) => {
    const km = geheel(rng, 1, 10) * 2
    const vmax = geheel(rng, 2, 12) * 60
    const f = kies(rng, [1, 2, 3, 4, 5, 9])
    const s = km * f
    const v = michaelis(vmax, km, s)
    const soort = kies(rng, ['v', 's', 'vmax'] as const)
    if (soort === 'v') {
      return {
        vraag: `Een enzym heeft Km = ${km} mM en Vmax = ${vmax} µM/s. Wat is v₀ bij [S] = ${s} mM?`,
        opties: getalOpties(v, [{ waarde: vmax / 2, hint: '½ Vmax geldt alleen als [S] = Km.' }, { waarde: vmax, hint: 'Vmax wordt pas benaderd bij zeer hoge [S].' }, { waarde: (vmax * km) / (km + s), hint: 'In de teller staat [S], niet Km.' }, { waarde: vmax / f }], (x) => `${fmt(x)} µM/s`, 25),
        uitleg: `v₀ = Vmax·[S]/(Km + [S]) = ${vmax} × ${s} / (${km} + ${s}) = ${fmt(v)} µM/s.`,
      }
    }
    if (soort === 's') {
      return {
        vraag: `Een enzym heeft Km = ${km} mM. Bij welke [S] is v₀ = ${f}/${f + 1} van Vmax?`,
        opties: getalOpties(s, [{ waarde: km / f, hint: 'Omgekeerd: boven ½ Vmax moet [S] groter zijn dan Km.' }, { waarde: km * (f + 1) }, { waarde: km }, { waarde: (km * f) / (f + 1) }], (x) => `${fmt(x, x % 1 ? 1 : 0)} mM`, km),
        uitleg: `v₀/Vmax = [S]/(Km + [S]) = ${f}/${f + 1} → [S] = ${f} × Km = ${s} mM.`,
      }
    }
    return {
      vraag: `Een enzym heeft Km = ${km} mM. Bij [S] = ${s} mM meet je v₀ = ${fmt(v)} µM/s. Wat is Vmax (afgerond)?`,
      opties: getalOpties(vmax, [{ waarde: v, hint: 'v₀ ligt altijd onder Vmax.' }, { waarde: 2 * v, hint: 'v₀ = ½ Vmax alleen als [S] = Km.' }, { waarde: v * f }, { waarde: vmax * 1.5 }], (x) => `${fmt(x)} µM/s`, 30),
      uitleg: `Vmax = v₀ (Km + [S]) / [S] = ${fmt(v)} × ${km + s} / ${s} ≈ ${vmax} µM/s.`,
    }
  },
}

const kcat: Generator = {
  id: 'kcat',
  titel: 'kcat en enzymconcentratie',
  vaardigheid: 'rekenen',
  sectie: 'h6-s8',
  maak: (rng) => {
    const k = geheel(rng, 2, 20) * 50
    const e = geheel(rng, 1, 8)
    const vmax = k * e
    const factor = geheel(rng, 2, 5)
    if (rng() < 0.5) {
      return {
        vraag: `Vmax = ${vmax} µM/s bij een enzymconcentratie van ${e} µM. Wat is kcat?`,
        opties: getalOpties(k, [{ waarde: vmax * e, hint: 'kcat = Vmax / [E]ₜ.' }, { waarde: vmax }, { waarde: k * factor }], (x) => `${fmt(x)} s⁻¹`, 50),
        uitleg: `kcat = Vmax / [E]ₜ = ${vmax} / ${e} = ${k} s⁻¹.`,
      }
    }
    const t = (v: number, kc: number) => `Vmax = ${v} µM/s en kcat = ${kc} s⁻¹`
    return {
      vraag: `Een enzym heeft Vmax = ${vmax} µM/s en kcat = ${k} s⁻¹. Je maakt de enzymconcentratie ${factor} keer groter. Wat geldt dan?`,
      opties: tekstOpties(t(vmax * factor, k), [{ tekst: t(vmax * factor, k * factor), hint: 'kcat is een eigenschap van het enzym en hangt niet van [E] af.' }, t(vmax, k * factor), t(vmax, k)]),
      uitleg: 'Vmax is evenredig met de enzymconcentratie; kcat (en Km) veranderen niet.',
    }
  },
}

type Fase = { naam: string; chrom: 1 | 2; c: 1 | 2 | 4; chromatiden: 1 | 2 }
export const FASEN: Fase[] = [
  { naam: 'de G1-fase', chrom: 2, c: 2, chromatiden: 1 },
  { naam: 'de G2-fase', chrom: 2, c: 4, chromatiden: 2 },
  { naam: 'de metafase van de mitose', chrom: 2, c: 4, chromatiden: 2 },
  { naam: 'metafase I van de meiose', chrom: 2, c: 4, chromatiden: 2 },
  { naam: 'metafase II van de meiose', chrom: 1, c: 2, chromatiden: 2 },
  { naam: 'een gameet (na meiose II)', chrom: 1, c: 1, chromatiden: 1 },
  { naam: 'een dochtercel net na de mitose', chrom: 2, c: 2, chromatiden: 1 },
]

const ploidie: Generator = {
  id: 'ploidie',
  titel: 'Chromosomen, chromatiden en C-waarde',
  vaardigheid: 'rekenen',
  sectie: 'h25-s3',
  maak: (rng) => {
    const n = kies(rng, [3, 4, 6, 8, 23])
    const f = kies(rng, FASEN)
    const t = (chrom: number, chromatiden: number, c: number) => `${chrom} chromosomen, ${chromatiden} chromatiden, ${c}C`
    const juist = t(f.chrom * n, f.chrom * n * f.chromatiden, f.c)
    const alle = FASEN.map((x) => t(x.chrom * n, x.chrom * n * x.chromatiden, x.c))
    const extra = [t(f.chrom * n * 2, f.chrom * n * f.chromatiden, f.c), t(f.chrom * n, f.chrom * n, f.c)]
    const fouten = [...new Set([...alle, ...extra])].filter((x) => x !== juist).sort(() => rng() - 0.5)
    return {
      vraag: `Een diploïde soort heeft 2n = ${2 * n}. Wat bevat een cel in ${f.naam}?`,
      sub: 'C = de hoeveelheid DNA van één haploïde set vóór replicatie.',
      opties: tekstOpties(juist, fouten),
      uitleg: `In ${f.naam}: ${f.chrom === 2 ? '2n' : 'n'} = ${f.chrom * n} chromosomen, elk met ${f.chromatiden} chromatide(n), ${f.c}C DNA.`,
    }
  },
}

export const meselsonStahl = (generaties: number) => {
  const totaal = 2 ** generaties
  return { totaal, hybride: 2, licht: totaal - 2, zwaar: 0 }
}

const meselson: Generator = {
  id: 'meselson-stahl',
  titel: 'Meselson-Stahl na n generaties',
  vaardigheid: 'experimenten',
  sectie: 'h17-s3',
  maak: (rng) => {
    const g = geheel(rng, 2, 5)
    const m = meselsonStahl(g)
    const t = (zwaar: number, hybride: number, licht: number) => `${zwaar} zwaar : ${hybride} hybride : ${licht} licht`
    return {
      vraag: `Bacteriën met volledig ¹⁵N-DNA groeien ${g} generaties in ¹⁴N. Hoe is het DNA verdeeld (per oorspronkelijke dubbele helix)?`,
      opties: tekstOpties(t(0, m.hybride, m.licht), [
        { tekst: t(1, 0, m.totaal - 1), hint: 'Dat voorspelt het conservatieve model.' },
        { tekst: t(0, m.totaal, 0), hint: 'De twee oude strengen blijven apart: er komen niet meer hybride helices bij.' },
        t(0, m.totaal / 2, m.totaal / 2),
        t(0, 1, m.totaal - 1),
      ]),
      uitleg: `Na ${g} generaties zijn er ${m.totaal} helices. De 2 oude strengen zitten elk in een hybride helix; de andere ${m.licht} zijn volledig licht.`,
    }
  },
}

/** Fenotypekans bij kruisingen, door alle gameetcombinaties op te sommen. */
export function kruising(p1: string[], p2: string[], eis: boolean[]): number {
  const gameten = (g: string[]): string[] => g.reduce<string[]>((acc, gen) => acc.flatMap((a) => [a + gen[0], a + gen[1]]), [''])
  const a = gameten(p1)
  const b = gameten(p2)
  let treffer = 0
  for (const x of a)
    for (const y of b) if (eis.every((dominant, i) => (x[i] === x[i].toUpperCase() || y[i] === y[i].toUpperCase()) === dominant)) treffer++
  return treffer / (a.length * b.length)
}

export const breuk = (x: number) => {
  for (const n of [1, 2, 4, 8, 16, 32, 64]) if (Math.abs(x * n - Math.round(x * n)) < 1e-9) return n === 1 ? fmt(x) : `${Math.round(x * n)}/${n}`
  return fmt(x, 3)
}

const mendel: Generator = {
  id: 'mendel',
  titel: 'Mendeliaanse kruisingen',
  vaardigheid: 'rekenen',
  sectie: 'h25-s8',
  maak: (rng) => {
    const genen = geheel(rng, 1, 3)
    const letters = ['A', 'B', 'D'].slice(0, genen)
    const geno = (l: string) => kies(rng, [l + l.toLowerCase(), l + l.toLowerCase(), l.toLowerCase() + l.toLowerCase()])
    const p1 = letters.map((l) => l + l.toLowerCase())
    const p2 = letters.map(geno)
    const eis = letters.map(() => rng() < 0.5)
    const juist = kruising(p1, p2, eis)
    const fen = letters.map((l, i) => `${eis[i] ? 'dominant' : 'recessief'} voor ${l}`).join(', ')
    const fouten = [1 - juist, juist / 2, Math.min(1, juist * 2), 0.5, 0.25, 0.75, 1 / 16, 9 / 16, 3 / 8].map((waarde) => ({ waarde }))
    return {
      vraag: `Kruising ${p1.join('')} × ${p2.join('')} (genen niet gekoppeld, volledige dominantie). Wat is de kans op een nakomeling die ${fen} is?`,
      opties: getalOpties(juist, fouten, breuk, 0.125),
      uitleg: letters.map((l, i) => `${p1[i]} × ${p2[i]}: kans op ${eis[i] ? 'dominant' : 'recessief'} fenotype voor ${l} = ${breuk(kruising([p1[i]], [p2[i]], [eis[i]]))}`).join('\n') + `\nVermenigvuldig: ${breuk(juist)}.`,
    }
  },
}

const koppeling: Generator = {
  id: 'koppeling',
  titel: 'Koppeling en recombinatiefrequentie',
  vaardigheid: 'rekenen',
  sectie: 'h25-s9',
  maak: (rng) => {
    const rf = geheel(rng, 2, 20) * 2
    if (rng() < 0.5) {
      const recombinant = rng() < 0.5
      const gameet = recombinant ? kies(rng, ['Ab', 'aB']) : kies(rng, ['AB', 'ab'])
      const juist = recombinant ? rf / 2 : (100 - rf) / 2
      return {
        vraag: `Genen A en B zijn gekoppeld met een recombinatiefrequentie van ${rf} %. Een dubbel heterozygoot heeft AB op het ene en ab op het andere chromosoom. Welk percentage van de gameten is ${gameet}?`,
        opties: getalOpties(juist, [{ waarde: 25, hint: '25 % geldt alleen voor niet-gekoppelde genen.' }, { waarde: recombinant ? rf : 100 - rf, hint: 'Verdeel over de twee gameettypes van die soort.' }, { waarde: recombinant ? (100 - rf) / 2 : rf / 2, hint: 'Je verwisselde ouderlijke en recombinante gameten.' }, { waarde: 50 }], (x) => `${fmt(x)} %`, 3),
        uitleg: `Recombinanten (Ab, aB) samen ${rf} %, dus elk ${rf / 2} %. Ouderlijke (AB, ab) samen ${100 - rf} %, dus elk ${(100 - rf) / 2} %.`,
      }
    }
    const ab = geheel(rng, 3, 12)
    const bc = ab + geheel(rng, 2, 10)
    const midden = kies(rng, ['A', 'B', 'C'])
    const [x, y] = ['A', 'B', 'C'].filter((l) => l !== midden)
    const volg = (m: string) => {
      const [p, q] = ['A', 'B', 'C'].filter((l) => l !== m)
      return `${p} – ${m} – ${q}`
    }
    return {
      vraag: `Recombinatiefrequenties: ${x}–${midden} = ${ab} %, ${midden}–${y} = ${bc} %, ${x}–${y} = ${ab + bc} %. Wat is de volgorde van de genen?`,
      opties: tekstOpties(volg(midden), [volg(x), volg(y), 'Dat valt niet af te leiden']),
      uitleg: `De grootste afstand (${x}–${y}) heeft de buitenste genen; ${midden} ligt ertussen.`,
    }
  },
}

export const REKEN_GENERATOREN: Generator[] = [
  atpBrandstof,
  atpVetzuur,
  betaProducten,
  cacTellen,
  protonen,
  gluconeoKost,
  translatieKost,
  dgK,
  dgActueel,
  dgKoppeling,
  redox,
  henderson,
  lading,
  michaelisMenten,
  kcat,
  ploidie,
  meselson,
  mendel,
  koppeling,
]

export type { GenOptie }
