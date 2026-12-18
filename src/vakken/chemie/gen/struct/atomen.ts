// Generatoren voor H1 (atomen) en H2 (ionen): periodieke trends rangschikken (straal, I₁, χ; EA alleen kwalitatief),
// elektronenconfiguratie en ongepaarde elektronen, kwantumgetallen, fotonen, ionstralen, roosterenergie, bindingstype.
// Waarheid: ELEMENTEN (formularium), TRENDS/IE_DIPJES, IONSTRALEN, ROOSTER, UITZONDERINGEN in data/struct/atomen.ts.
// Numerieke I₁ en EA staan niet in de bronnen: rangschikken gebeurt alleen waar de trend ondubbelzinnig is.
import type { Moeilijkheid } from '../../types'
import { BRON_PSE, CONST, ELEMENTEN, IONSTRALEN, NAAM, ROOSTER, UITZONDERINGEN, type Element } from '../../data/struct/atomen'
import { begripOpgave, fmt, geheel, getalOpties, kans, kies, metBronId, neem, opgave, opties, redeneringen, shuffle, volgordeOpties, wet, type Begrip, type OptieIn, type Rng, type StructGenerator } from './basis'

const S1 = {
  licht: 'ch1-licht-golf-deeltje',
  kwantum: 'ch1-vier-kwantumgetallen',
  opvul: 'ch1-meer-elektronsystemen-opvulregels',
  pse: 'ch1-periodiek-systeem',
  eig: 'ch1-periodieke-eigenschappen',
}
const S2 = {
  binding: 'ch2-drie-soorten-chemische-bindingen',
  stabiel: 'ch2-welke-ionen-zijn-stabiel',
  grootte: 'ch2-grootte-ionen',
  rooster: 'ch2-ionpaar-naar-rooster-roosterenergie',
  eig: 'ch2-eigenschappen-die-volgen-uit',
  glazuur: 'ch2-tandglazuur-als-ionisch-kristal',
}

const HOOFD = ELEMENTEN.filter((e) => e.Z > 2 && e.Z <= 56 && [1, 2, 13, 14, 15, 16, 17].includes(e.groep))
const naam = (e: Element) => `${NAAM[e.sym] ?? e.sym} (${e.sym})`

// ---------------- 1. trends rangschikken ----------------

/** Rangorde van I₁ in periode 2, met de twee dipjes (dia H1_s57). */
const IE_P2 = ['Li', 'B', 'Be', 'C', 'O', 'N', 'F', 'Ne']

type Eig = 'straal' | 'ie' | 'chi'
/** a < b voor eigenschap e? null = niet ondubbelzinnig te bepalen met de trends uit de cursus. */
function kleiner(e: Eig, a: Element, b: Element): boolean | null {
  if (e === 'chi') {
    if (a.chi === undefined || b.chi === undefined || Math.abs(a.chi - b.chi) < 0.2) return null
    return a.chi < b.chi
  }
  if (e === 'ie') {
    if (a.periode === 2 && b.periode === 2) return IE_P2.indexOf(a.sym) < IE_P2.indexOf(b.sym)
    if (a.periode === b.periode) {
      const paar = [a.groep, b.groep].sort((x, y) => x - y).join('-')
      if (paar === '2-13' || paar === '15-16') return null // dipjes buiten periode 2: niet in de cursus
      return a.groep < b.groep
    }
    if (a.groep === b.groep && a.groep !== 13) return a.periode > b.periode
    return null
  }
  // straal: kleiner naar rechtsboven
  if (a.groep === 18 || b.groep === 18) return null
  if (['Ga', 'In'].includes(a.sym) || ['Ga', 'In'].includes(b.sym)) return null
  if (a.periode === b.periode) return a.groep > b.groep
  if (a.groep === b.groep) return a.periode < b.periode
  if (a.periode < b.periode && a.groep > b.groep) return true
  if (a.periode > b.periode && a.groep < b.groep) return false
  return null
}

const EIG_TEKST: Record<Eig, string> = { straal: 'atoomstraal', ie: 'eerste ionisatie-energie', chi: 'elektronegativiteit' }

function trendVraag(rng: Rng, m: Moeilijkheid) {
  if (kans(0.15, rng)) return eaVraag(rng, m)
  const e = kies(['straal', 'straal', 'ie', 'ie', 'chi'] as Eig[], rng)
  const pool = e === 'ie' ? [...HOOFD, ...ELEMENTEN.filter((x) => x.groep === 18 && x.Z > 2 && x.Z <= 54)] : HOOFD
  for (let i = 0; i < 500; i++) {
    const n = kies([3, 3, 4], rng)
    // kies uit één periode, één groep of (straal/χ) vrij
    const vorm = kies(['periode', 'groep', 'vrij'] as const, rng)
    const ref = kies(pool, rng)
    const kand = pool.filter((x) => (vorm === 'periode' ? x.periode === ref.periode : vorm === 'groep' ? x.groep === ref.groep : true))
    if (kand.length < n) continue
    const set = neem(kand, n, rng)
    const ok = set.every((a, j) => set.every((b, k) => j === k || kleiner(e, a, b) !== null))
    if (!ok) continue
    const op = [...set].sort((a, b) => (kleiner(e, a, b) ? -1 : 1))
    const dip = e === 'ie' && set.some((a) => set.some((b) => (a.sym === 'B' && b.sym === 'Be') || (a.sym === 'O' && b.sym === 'N')))
    const extra: OptieIn[] = []
    if (dip) {
      const naief = [...set].sort((a, b) => a.groep - b.groep).map((x) => x.sym).join(' < ')
      if (naief !== op.map((x) => x.sym).join(' < ')) extra.push({ tekst: naief, waarom: 'Puur volgens de groep gerangschikt: de dipjes (B < Be, O < N) vergeten.', mis: 'dipjes-vergeten' })
    }
    if (e === 'straal') {
      const chiOrde = [...set].sort((a, b) => (a.chi ?? 0) - (b.chi ?? 0)).map((x) => x.sym).join(' < ')
      if (chiOrde !== op.map((x) => x.sym).join(' < ')) extra.push({ tekst: chiOrde, waarom: 'Dat is de volgorde van de elektronegativiteit; de straal loopt net andersom.', mis: 'straal-chi-verward' })
      const zOrde = [...set].sort((a, b) => a.Z - b.Z).map((x) => x.sym).join(' < ')
      if (zOrde !== op.map((x) => x.sym).join(' < ') && vorm === 'periode') extra.push({ tekst: zOrde, waarom: 'Meer elektronen betekent niet groter: langs een periode stijgt Z_eff en krimpt het atoom.', mis: 'straal-stijgt-met-z' })
    }
    const trend = e === 'straal' ? 'daalt langs een periode (Z_eff stijgt) en stijgt in een groep (nieuwe schil)' : e === 'ie' ? 'stijgt langs een periode (met dipjes bij B en O) en daalt in een groep' : 'stijgt langs een periode en daalt in een groep'
    return opgave({
      variant: `trend:${e}:${set.map((x) => x.sym).sort().join(',')}`,
      hoofdstuk: 'CH1',
      sectie: S1.eig,
      vaardigheid: 'trends',
      moeilijkheid: m,
      klassieker: dip,
      stam: `Rangschik volgens stijgende ${EIG_TEKST[e]}: ${shuffle(set.map((x) => x.sym), rng).join(', ')}.`,
      opties: volgordeOpties(op.map((x) => x.sym), ' < ', rng, { omgekeerd: `Omgekeerd: de ${EIG_TEKST[e]} ${trend}.`, misOmgekeerd: 'trend-omgekeerd', wissel: (a, b) => `${a} en ${b} verwisseld: kijk naar hun plaats in het periodiek systeem.` }, extra),
      stappen: [
        `Plaats: ${set.map((x) => `${x.sym} (periode ${x.periode}, groep ${x.groep})`).join(', ')}.`,
        `De ${EIG_TEKST[e]} ${trend}.`,
        dip ? 'Dipjes: B (2p¹) ioniseert makkelijker dan Be (volle 2s² blijft); O (2p⁴) makkelijker dan N (O⁺ krijgt halfvolle 2p³).' : `Dus: ${op.map((x) => x.sym).join(' < ')}.`,
        ...(dip ? [`Dus: ${op.map((x) => x.sym).join(' < ')}.`] : []),
      ],
      redeneringen: redeneringen(
        `De ${EIG_TEKST[e]} ${trend}: ${op.map((x) => x.sym).join(' < ')}.`,
        [`${op.map((x) => x.sym).join(' < ')}, want ${e === 'straal' ? 'zwaardere atomen zijn altijd groter' : 'zwaardere atomen trekken harder'}.`, 'Juist antwoord, foute reden: het gaat om Z_eff en de schil (n), niet om de massa.'],
        [`Trend juist: ${e === 'straal' ? 'Z_eff stijgt naar rechts' : 'Z_eff stijgt naar rechts'}; daardoor ${e === 'straal' ? 'groeit het atoom' : 'daalt de ' + EIG_TEKST[e]}.`, 'Fout in de laatste stap: hogere Z_eff = kleiner atoom, hogere I₁ en χ.'],
        [`Elektronen in dezelfde schil schermen elkaar goed af, dus Z_eff blijft gelijk langs een periode.`, 'Verwisseld: diepere schillen schermen af; dezelfde schil nauwelijks.'],
      ),
      bron: `${BRON_PSE}; ${e === 'ie' ? 'H1 › Eerste ionisatie-energie (dia H1_s57)' : e === 'straal' ? 'H1 › Atoomstraal en effectieve kernlading' : 'H1 › Elektronegativiteit'}`,
      figuur: { soort: 'pse', data: { markeer: set.map((x) => x.sym) }, alt: 'Uitsnede van het periodiek systeem' },
    })
  }
  return eaVraag(rng, m)
}

function eaVraag(rng: Rng, m: Moeilijkheid) {
  const p = kies([2, 3, 4, 5], rng)
  const rij = ELEMENTEN.filter((x) => x.periode === p)
  const halo = rij.find((x) => x.groep === 17)!
  const edel = rij.find((x) => x.groep === 18)!
  const fouten: OptieIn[] = [
    { tekst: naam(edel), waarom: 'Een extra elektron moet bij een edelgas in een nieuwe schil: EA ≈ 0.', mis: 'edelgas-hoge-ea' },
    ...neem(rij.filter((x) => [1, 2, 13].includes(x.groep)), 3, rng).map((x) => ({ tekst: naam(x), waarom: `${x.sym} staat links: kleine Z_eff voor een extra elektron.` })),
  ]
  return opgave({
    variant: `trend:ea:${p}:${fouten.map((f) => f.tekst).join('|')}`,
    hoofdstuk: 'CH1',
    sectie: S1.eig,
    vaardigheid: 'trends',
    moeilijkheid: m,
    stam: `Welk element uit periode ${p} heeft de meest negatieve elektronenaffiniteit (de grootste "liefde" voor een extra elektron)?`,
    opties: opties({ tekst: naam(halo), waarom: 'Halogeen: mist nog één p-elektron en het extra elektron voelt een grote Z_eff.' }, fouten, rng),
    stappen: ['EA = energie bij het opnemen van een elektron (meestal negatief).', '|EA| stijgt langs een periode: halogenen zijn topscorers.', 'Edelgassen: het elektron moet in een nieuwe schil, EA ≈ 0.'],
    redeneringen: redeneringen(
      `${halo.sym} mist één elektron tot het edelgas en het extra elektron voelt een grote Z_eff.`,
      [`${halo.sym}, want het heeft de hoogste ionisatie-energie van de periode.`, 'Juist antwoord, foute reden: het edelgas heeft de hoogste I₁, maar EA ≈ 0.'],
      ['|EA| stijgt naar rechts; dus heeft het edelgas de meest negatieve EA.', 'Fout in de laatste stap: bij het edelgas moet het elektron in een nieuwe schil.'],
      ['EA is de energie om een elektron weg te nemen.', 'Verwisseld: dat is de ionisatie-energie.'],
    ),
    bron: 'Samenvatting H1, "Elektronenaffiniteit" (alleen kwalitatief)',
  })
}

// ---------------- 2. elektronenconfiguratie ----------------

const VOLG: [number, number][] = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1], [5, 0], [4, 2], [5, 1]]
const L = 'spdf'
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
const sup = (n: number) => String(n).split('').map((c) => SUP[c]).join('')
const KERN: [number, string][] = [[36, '[Kr]'], [18, '[Ar]'], [10, '[Ne]'], [2, '[He]']]

type Sub = { n: number; l: number; e: number }
function vul(Z: number, volgorde = VOLG): Sub[] {
  let rest = Z
  const uit: Sub[] = []
  for (const [n, l] of volgorde) {
    if (rest <= 0) break
    const k = Math.min(rest, 2 * (2 * l + 1))
    uit.push({ n, l, e: k })
    rest -= k
  }
  return uit
}
function schrijf(subs: Sub[], Z: number, kern = true): string {
  const k = kern ? KERN.find(([z]) => z < Z) : undefined
  let delen = subs
  if (k) {
    // haal de kern eruit
    let r = k[0]
    delen = []
    for (const s of subs) {
      if (r >= s.e) {
        r -= s.e
        continue
      }
      delen.push(s)
    }
  }
  return `${k ? k[1] + ' ' : ''}${delen.map((s) => `${s.n}${L[s.l]}${sup(s.e)}`).join(' ')}`.trim()
}
function ongepaard(subs: Sub[]): number {
  let u = 0
  for (const s of subs) {
    const orb = 2 * s.l + 1
    u += s.e <= orb ? s.e : 2 * orb - s.e
  }
  return u
}
const EL_Z = ELEMENTEN.filter((e) => e.Z >= 3 && e.Z <= 36 && e.sym !== 'Cr' && e.sym !== 'Cu')

function configVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['config', 'config', 'ongepaard', 'uitzondering'] as const, rng)
  if (vorm === 'uitzondering') {
    const u = kies(UITZONDERINGEN, rng)
    const b: Begrip = {
      id: `uitz-${u.el}`, sectie: S1.opvul, klassieker: u.el === 'Ag' || u.el === 'Au',
      stammen: [`${NAAM[u.el]} heeft als configuratie ${u.werkelijk} in plaats van ${u.verwacht}. Waarom?`, `Waarom "steelt" de d-subschil van ${u.el} een elektron uit de s-subschil?`],
      juist: `een ${u.el === 'Cr' ? 'halfvolle' : 'volle'} d-subschil geeft een bolsymmetrischere verdeling en is energetisch gunstiger`, jw: 'Volle en halfvolle subschillen zijn extra stabiel.',
      fouten: [[`de ${u.werkelijk.includes('3d') ? '3d' : 'd'}-orbitalen liggen altijd lager dan de s-orbitalen van de volgende schil`, 'Volgens de opbouw wordt ns eerst gevuld; de uitzondering komt van de stabiliteit van een (half)volle d.', '3d-voor-4s'], ['de regel van Hund verbiedt twee elektronen in het s-orbitaal', 'Twee elektronen met tegengestelde spin in één orbitaal mogen (Pauli).', 'pauli-geschonden'], ['het s-elektron wordt geïoniseerd en komt in de d terug', 'Er wordt niets geïoniseerd; het is de grondtoestand.'], ['zo krijgt het atoom een edelgasconfiguratie', 'Een (half)volle d is geen edelgasconfiguratie.']],
      stappen: ['Volgens opbouw en Hund verwacht je ' + u.verwacht + '.', `Een ${u.el === 'Cr' ? 'halfvolle d⁵' : 'volle d¹⁰'} is bolsymmetrischer en lager in energie.`, `Daarom: ${u.werkelijk}.${u.el === 'Ag' || u.el === 'Au' ? ` Gevolg: ${u.el}⁺ (pseudo-edelgas, d¹⁰) is een stabiel ion.` : ''}`],
      red: [`Een ${u.el === 'Cr' ? 'halfvolle' : 'volle'} d-subschil is extra stabiel; één s-elektron verhuizen loont.`, [`Omdat ${u.el} een transitiemetaal is en die nooit de regels volgen.`, 'Juist besluit, foute reden: het gaat om de stabiliteit van (half)volle subschillen.'], ['Halfvol en vol zijn stabiel; dus houdt het atoom ns² en laat het de d onvolledig.', 'Fout in de laatste stap: de d wordt aangevuld met een s-elektron.'], ['De regel van Hund zegt dat orbitalen eerst gepaard gevuld worden.', 'Verwisseld: Hund = eerst enkel, met parallelle spin.']],
      bron: 'Samenvatting H1, "Uitzonderingen: halfvol en vol is extra stabiel" (niet te reproduceren, wel te verklaren)',
    }
    return begripOpgave(b, 'CH1', rng, m, 'config')
  }
  const el = kies(EL_Z, rng)
  const subs = vul(el.Z)
  if (vorm === 'ongepaard') {
    const u = ongepaard(subs)
    const laatste = subs[subs.length - 1]
    const orb = 2 * laatste.l + 1
    const paarEerst = laatste.e % 2 // alles eerst paren
    const o = getalOpties(
      u,
      [
        { waarde: paarEerst + subs.slice(0, -1).reduce((s, x) => s + ongepaard([x]), 0), waarom: 'Eerst gepaard gevuld: Hund zegt eerst elk orbitaal enkel, met parallelle spin.', mis: 'hund-eerst-paren' },
        { waarde: laatste.e, waarom: 'Alle elektronen van de laatste subschil als ongepaard geteld.', mis: 'pauli-geschonden' },
        { waarde: orb, waarom: 'Het aantal orbitalen is niet het aantal ongepaarde elektronen.' },
        { waarde: 0, waarom: 'Er blijven ongepaarde elektronen in de onvolledige subschil.' },
      ],
      String,
      1,
      [u + 1, u + 2, u - 1, u + 3, u + 4].map((w) => ({ waarde: w, waarom: 'Verkeerd geteld.' })),
      4,
      [0, 10],
    )
    return opgave({
      variant: `config:ong:${el.sym}`,
      hoofdstuk: 'CH1',
      sectie: S1.opvul,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      stam: `Hoeveel ongepaarde elektronen heeft een ${NAAM[el.sym] ?? el.sym}atoom (${el.sym}, Z = ${el.Z}) in de grondtoestand?`,
      opties: o,
      stappen: [`Configuratie: ${schrijf(subs, el.Z)}.`, `Laatste subschil ${laatste.n}${L[laatste.l]}${sup(laatste.e)}: ${orb} orbitalen.`, `Hund: eerst elk orbitaal één elektron (parallelle spin), daarna paren → ${u} ongepaard.`],
      redeneringen: redeneringen(
        `${laatste.n}${L[laatste.l]}${sup(laatste.e)} over ${orb} orbitalen volgens Hund: ${u} ongepaard.`,
        [`${u}, want het aantal ongepaarde elektronen is gelijk aan de groep.`, 'Juist getal, foute reden: het volgt uit Hund in de laatste subschil.'],
        [`${laatste.e} elektronen over ${orb} orbitalen; eerst paren vormen.`, 'Fout in de laatste stap: Hund = eerst enkel.'],
        ['Pauli zegt dat elk orbitaal eerst één elektron krijgt.', 'Verwisseld: dat is Hund; Pauli = max. 2 per orbitaal met tegengestelde spin.'],
      ),
      bron: 'Samenvatting H1, "Meer-elektronsystemen: de opvulregels"',
    })
  }
  const juist = schrijf(subs, el.Z)
  const fouten: OptieIn[] = []
  if (el.Z > 18) {
    const verkeerd = vul(el.Z, VOLG.map(([n, l]) => [n, l] as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]))
    const t = schrijf(verkeerd, el.Z)
    if (t !== juist) fouten.push({ tekst: t, waarom: '3d vóór 4s gevuld: in meer-elektronsystemen ligt 4s lager en wordt eerst gevuld.', mis: '3d-voor-4s' })
  }
  fouten.push({ tekst: schrijf(vul(el.Z + 1), el.Z + 1).replace(/^\[\w+\] /, juist.match(/^\[\w+\] /)?.[0] ?? ''), waarom: `Eén elektron te veel: Z = ${el.Z}.` })
  fouten.push({ tekst: schrijf(vul(el.Z - 1), el.Z - 1).replace(/^\[\w+\] /, juist.match(/^\[\w+\] /)?.[0] ?? ''), waarom: `Eén elektron te weinig: Z = ${el.Z}.` })
  // Pauli: p of d overvol
  const pauli = subs.map((s) => ({ ...s }))
  const lst = pauli[pauli.length - 1]
  if (pauli.length >= 2 && lst.l > 0) {
    const vorige = pauli[pauli.length - 2]
    if (vorige.e >= 1) {
      fouten.push({ tekst: schrijf([...pauli.slice(0, -2), { ...vorige, e: vorige.e - 1 }, { ...lst, e: lst.e + 1 }], el.Z), waarom: `Elektron verschoven: ${vorige.n}${L[vorige.l]} moet eerst vol.` })
    }
  }
  const kernVan = juist.match(/^\[\w+\] /)?.[0] ?? ''
  fouten.push({ tekst: schrijf(vul(el.Z + 2), el.Z + 2).replace(/^\[\w+\] /, kernVan), waarom: `Twee elektronen te veel: Z = ${el.Z}.` })
  const valentie = juist.replace(/^\[\w+\] /, '')
  fouten.push({ tekst: kernVan + valentie.replace(/(^| )(\d)([sp])/g, (_, a: string, n: string, l: string) => `${a}${Number(n) + 1}${l}`), waarom: `Verkeerde schil: ${el.sym} staat in periode ${el.periode}, dus de buitenste elektronen zitten in n = ${el.periode}.` })
  return opgave({
    variant: `config:${el.sym}`,
    hoofdstuk: 'CH1',
    sectie: S1.opvul,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    stam: `Wat is de elektronenconfiguratie van ${naam(el)}, Z = ${el.Z}, in de grondtoestand?`,
    opties: opties({ tekst: juist, waarom: 'Opbouwprincipe (diagonaalregel), Pauli en Hund.' }, fouten.filter((f) => f.waarom && f.tekst !== juist), rng),
    stappen: [`Z = ${el.Z}: ${el.Z} elektronen.`, 'Vul volgens de diagonaalregel: 1s 2s 2p 3s 3p 4s 3d 4p … (het periodiek systeem leest als een boek).', `Max. 2 per orbitaal (s 2, p 6, d 10): ${juist}.`],
    redeneringen: redeneringen(
      `${el.Z} elektronen volgens de opvulvolgorde (4s vóór 3d): ${juist}.`,
      [`${juist}, want ${el.sym} staat in groep ${el.groep}.`, 'Juist antwoord, foute reden: de groep geeft alleen de valentie-elektronen; de configuratie volgt uit de opvulvolgorde.'],
      [`Opvulvolgorde juist; de laatste subschil krijgt ${el.Z} − (vorige) elektronen, maar een p-subschil mag er 8 bevatten.`, 'Fout in de laatste stap: p max. 6 (3 orbitalen × 2).'],
      ['De volgorde van opvullen is 1s 2s 2p 3s 3p 3d 4s.', 'Verwisseld: 4s ligt lager dan 3d en wordt eerst gevuld.'],
    ),
    bron: 'Samenvatting H1, "Meer-elektronsystemen: de opvulregels"',
  })
}

// ---------------- 3. kwantumgetallen ----------------

function kwantumVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['set', 'set', 'knoop', 'aantal'] as const, rng)
  if (vorm === 'set') {
    const geldig = () => {
      const n = geheel(1, 4, rng)
      const l = geheel(0, n - 1, rng)
      const ml = geheel(-l, l, rng)
      return [n, l, ml, kans(0.5, rng) ? '+½' : '−½'] as const
    }
    const t = (s: readonly [number, number, number, string]) => `n = ${s[0]}, l = ${s[1]}, m = ${s[2] < 0 ? '−' + -s[2] : s[2]}, s = ${s[3]}`
    const n = geheel(1, 4, rng)
    const fout = kies(['l', 'm', 's'] as const, rng)
    const ongeldig: [number, number, number, string] =
      fout === 'l' ? [n, n, 0, '+½'] : fout === 'm' ? [Math.max(n, 2), 1, 2, '−½'] : [n, 0, 0, '+1']
    const waarom = fout === 'l' ? `l gaat maar tot n − 1 = ${n - 1}.` : fout === 'm' ? 'm loopt van −l tot +l: bij l = 1 kan m = 2 niet.' : 's is +½ of −½.'
    const set = new Set<string>()
    const fs: OptieIn[] = []
    while (fs.length < 3) {
      const g = t(geldig())
      if (set.has(g)) continue
      set.add(g)
      fs.push({ tekst: g, waarom: 'Toegestaan: l ≤ n − 1, −l ≤ m ≤ +l, s = ±½.' })
    }
    return opgave({
      variant: `kw:set:${t(ongeldig)}:${[...set].sort().join('|')}`,
      hoofdstuk: 'CH1',
      sectie: S1.kwantum,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      stam: 'Welke set kwantumgetallen is NIET toegestaan voor een elektron?',
      opties: opties({ tekst: t(ongeldig), waarom: `Niet toegestaan: ${waarom}` }, fs, rng),
      stappen: ['n = 1, 2, 3 …', 'l = 0 … n − 1 (s, p, d, f).', 'm = −l … +l; s = +½ of −½.'],
      redeneringen: redeneringen(
        `Toets elke set: ${waarom}`,
        ['Niet toegestaan, want twee elektronen mogen nooit dezelfde n hebben.', 'Juiste keuze, foute reden: Pauli verbiedt vier gelijke kwantumgetallen, niet dezelfde n.'],
        ['l loopt van 0 tot n; dus l = n is toegestaan.', 'Fout in de laatste stap: l gaat tot n − 1.'],
        ['m bepaalt de vorm, l de oriëntatie.', 'Verwisseld: l = vorm, m = oriëntatie.'],
      ),
      bron: 'Samenvatting H1, "De vier kwantumgetallen"',
    })
  }
  const n = geheel(1, 4, rng)
  const l = geheel(0, n - 1, rng)
  const orb = `${n}${L[l]}`
  if (vorm === 'knoop') {
    const o = getalOpties(n - 1, [{ waarde: n, waarom: 'Knoopvlakken = n − 1, niet n.', mis: 'knoopvlakken-gelijk-n' }, { waarde: l, waarom: 'Het aantal knoopvlakken hangt af van n (n − 1), niet alleen van l.', mis: 'n-bepaalt-vorm' }, { waarde: 2 * l + 1, waarom: 'Dat is het aantal orbitalen in de subschil.' }], String, 1, [n + 1, n + 2].map((w) => ({ waarde: w, waarom: 'Verkeerd.' })), 4, [0, 10])
    return opgave({
      variant: `kw:knoop:${orb}`,
      hoofdstuk: 'CH1',
      sectie: S1.kwantum,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      stam: `Hoeveel knoopvlakken heeft een ${orb}-orbitaal?`,
      opties: o,
      stappen: ['Het aantal knoopvlakken is steeds n − 1.', `${orb}: n = ${n} → ${n - 1}.`],
      redeneringen: redeneringen(
        `Knoopvlakken = n − 1 = ${n - 1}.`,
        [`${n - 1}, want l = ${l}.`, 'Juist getal (toevallig?), foute reden: het aantal knoopvlakken volgt uit n.'],
        [`Knoopvlakken = n − 1; n = ${n}, dus ${n}.`, 'Fout in de laatste stap.'],
        ['l bepaalt de energie, n de vorm.', 'Verwisseld: n = schil/energie/grootte, l = vorm.'],
      ),
      bron: 'Samenvatting H1, "De vier kwantumgetallen" (knoopvlakken = n − 1)',
    })
  }
  const wat = kies(['orbitalen in de subschil', 'elektronen in de schil', 'orbitalen in de schil'] as const, rng)
  const juist = wat === 'orbitalen in de subschil' ? 2 * l + 1 : wat === 'elektronen in de schil' ? 2 * n * n : n * n
  const o = getalOpties(
    juist,
    [
      { waarde: 2 * (2 * l + 1), waarom: 'Dat is het aantal elektronen in de subschil.' },
      { waarde: n * n, waarom: 'Dat is het aantal orbitalen in de schil.' },
      { waarde: 2 * n * n, waarom: 'Dat is het aantal elektronen in de schil.' },
      { waarde: 2 * l + 1, waarom: 'Dat is het aantal orbitalen in de subschil.' },
      { waarde: n, waarom: 'n is het hoofdkwantumgetal, niet het aantal.' },
    ],
    String,
    1,
    [juist + 1, juist + 2, juist + 3].map((w) => ({ waarde: w, waarom: 'Verkeerd geteld.' })),
  )
  return opgave({
    variant: `kw:aantal:${wat}:${wat.includes('subschil') ? orb : n}`,
    hoofdstuk: 'CH1',
    sectie: S1.kwantum,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    stam: wat === 'orbitalen in de subschil' ? `Hoeveel ${orb}-orbitalen zijn er?` : `Hoeveel ${wat === 'elektronen in de schil' ? 'elektronen kunnen er maximaal in' : 'orbitalen bevat'} de schil met n = ${n}?`,
    opties: o,
    stappen: ['Per l: 2l + 1 orbitalen (m = −l … +l).', 'Per schil n: l = 0 … n − 1 → n² orbitalen.', 'Max. 2 elektronen per orbitaal (Pauli): 2n² per schil.'],
    redeneringen: redeneringen(
      wat === 'orbitalen in de subschil' ? `2l + 1 = ${2 * l + 1}.` : wat === 'elektronen in de schil' ? `n² orbitalen × 2 = ${2 * n * n}.` : `Som van 2l + 1 voor l = 0 … ${n - 1} = ${n * n}.`,
      [`${juist}, want zo staat het in het periodiek systeem.`, 'Juist getal, foute reden: het volgt uit de toegestane kwantumgetallen.'],
      ['m loopt van −l tot +l: dat zijn 2l waarden.', 'Fout: 2l + 1 waarden (0 meegeteld).'],
      ['Elk orbitaal bevat maximaal één elektron.', 'Verwisseld: Pauli laat 2 per orbitaal toe (tegengestelde spin).'],
    ),
    bron: 'Samenvatting H1, "De vier kwantumgetallen"',
  })
}

// ---------------- 4. fotonen ----------------

function fotonVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['aantal', 'energie', 'begrip'] as const, rng)
  if (vorm === 'begrip') {
    return begripOpgave(
      {
        id: 'foto', sectie: S1.licht, klassieker: true,
        stammen: ['Met een felle rode lamp slaag je er niet in elektronen uit een metaal te slaan, met een zwakke blauwe lamp wel. Waarom?', 'Wat bepaalt of licht een elektron uit een metaal kan slaan (foto-elektrisch effect)?'],
        juist: 'de energie per foton (E = hν), en die hangt af van de frequentie, niet van de intensiteit', jw: 'Intensiteit = aantal fotonen; energie per foton = hν.',
        fouten: [['de intensiteit: een fellere lamp geeft energierijkere fotonen', 'Intensiteit is het aantal fotonen.', 'intensiteit-is-fotonenergie'], ['rood licht heeft een kortere golflengte en dus minder energie', 'Rood heeft een langere golflengte.', 'golflengte-frequentie-recht'], ['licht is een golf, dus het kan geen deeltjes wegslaan', 'Het foto-elektrisch effect bewijst net het deeltjeskarakter.', 'interferentie-deeltje'], ['een langere golflengte geeft een hogere frequentie', 'ν = c/λ: langere λ = lagere ν.', 'golflengte-frequentie-recht']],
        stappen: ['Licht bestaat uit fotonen met E = hν = hc/λ.', 'Blauw: kortere λ, hogere ν, meer energie per foton.', 'Fellere lamp = meer fotonen, niet energierijkere.'],
        red: ['Eén foton moet genoeg energie hebben: E = hν; rood heeft te lage ν, hoe fel ook.', ['Blauw lukt, want blauw licht is feller.', 'Juist besluit, foute reden: het gaat om de energie per foton.'], ['E = hν; rood heeft een kleinere golflengte dan blauw, dus minder energie.', 'Fout: rood heeft een langere golflengte.'], ['Intensiteit = energie per foton; frequentie = aantal fotonen.', 'Verwisseld.']],
        bron: 'Samenvatting H1, "Licht: golf én deeltje"',
      },
      'CH1', rng, m, 'foton',
    )
  }
  const l = kies([400, 420, 450, 470, 500, 530, 550, 600, 633, 650, 700], rng)
  const E = (CONST.h * CONST.c) / (l * 1e-9)
  if (vorm === 'energie') {
    const o = getalOpties(
      E,
      [
        { waarde: CONST.h * l * 1e-9 / CONST.c, waarom: 'ν = λ/c gebruikt: ν = c/λ.', mis: 'golflengte-frequentie-recht' },
        { waarde: (CONST.h * CONST.c) / l, waarom: 'nm niet omgezet naar m (× 10⁻⁹).' },
        { waarde: CONST.h * CONST.c * l * 1e-9, waarom: 'Vermenigvuldigd met λ in plaats van gedeeld.' },
      ],
      (x) => `${wet(x)} J`,
      E * 0.5,
      [E * 10, E / 10, E * 100].map((w) => ({ waarde: w, waarom: 'Macht van 10 fout.' })),
    )
    return opgave({
      variant: `foton:E:${l}`,
      hoofdstuk: 'CH1',
      sectie: S1.licht,
      vaardigheid: 'rekenen',
      moeilijkheid: m,
      stam: `Wat is de energie van één foton met golflengte ${l} nm? (h = 6,626·10⁻³⁴ J·s, c = 3·10⁸ m/s)`,
      opties: o,
      stappen: [`ν = c/λ = 3·10⁸ / ${l}·10⁻⁹ = ${wet(CONST.c / (l * 1e-9))} Hz.`, `E = hν = 6,626·10⁻³⁴ · ${wet(CONST.c / (l * 1e-9))} = ${wet(E)} J.`],
      redeneringen: redeneringen(
        `E = hc/λ met λ in meter: ${wet(E)} J.`,
        [`${wet(E)} J, want E = h/λ.`, 'Juist getal, foute reden: E = hν = hc/λ.'],
        [`ν = c/λ juist; E = h/ν.`, 'Fout in de laatste stap: E = h · ν.'],
        ['Hoe langer de golflengte, hoe meer energie per foton.', 'Verwisseld: langere λ = minder energie.'],
      ),
      bron: 'Samenvatting H1, "Licht: golf én deeltje" (rekenvoorbeeld blauwe lamp)',
    })
  }
  const P = kies([10, 20, 40, 60, 100], rng)
  const N = P / E
  const o = getalOpties(
    N,
    [
      { waarde: P * E, waarom: 'Vermenigvuldigd met E in plaats van gedeeld.' },
      { waarde: P / (CONST.h * l * 1e-9 / CONST.c), waarom: 'ν = λ/c gebruikt.', mis: 'golflengte-frequentie-recht' },
      { waarde: P / ((CONST.h * CONST.c) / l), waarom: 'nm niet omgezet naar m.' },
    ],
    (x) => wet(x),
    N * 0.5,
    [N * 10, N / 10, N * 100].map((w) => ({ waarde: w, waarom: 'Macht van 10 fout.' })),
  )
  return opgave({
    variant: `foton:N:${P}:${l}`,
    hoofdstuk: 'CH1',
    sectie: S1.licht,
    vaardigheid: 'rekenen',
    moeilijkheid: m,
    klassieker: true,
    stam: `Hoeveel fotonen zendt een lamp van ${P} W per seconde uit als al het licht een golflengte van ${l} nm heeft? (h = 6,626·10⁻³⁴ J·s, c = 3·10⁸ m/s)`,
    opties: o,
    stappen: [`${P} W = ${P} J per seconde.`, `E per foton = hc/λ = ${wet(E)} J.`, `N = ${P} / ${wet(E)} = ${wet(N)} fotonen.`],
    redeneringen: redeneringen(
      `Energie per seconde / energie per foton: ${P} / ${wet(E)} = ${wet(N)}.`,
      [`${wet(N)}, want een fellere lamp zendt energierijkere fotonen uit.`, 'Juist getal, foute reden: fellere lamp = meer fotonen.'],
      [`E per foton = ${wet(E)} J; N = ${P} · E.`, 'Fout in de laatste stap: delen.'],
      ['Het vermogen bepaalt de energie per foton.', 'Verwisseld: de golflengte bepaalt de energie per foton, het vermogen het aantal.'],
    ),
    bron: 'Samenvatting H1, "Licht: golf én deeltje" (rekenvoorbeeld blauwe lamp 40 W)',
  })
}

// ---------------- 5. bindingstype (H2) ----------------

const NIETMETAAL = ELEMENTEN.filter((e) => e.chi !== undefined && e.chi > 2.2 && e.groep >= 14)
const METAAL = ELEMENTEN.filter((e) => e.chi !== undefined && e.chi <= 1.9 && e.Z <= 56 && e.groep <= 13 && e.sym !== 'H')

function bindingVraag(rng: Rng, m: Moeilijkheid) {
  const soort = kies(['ionisch', 'covalent', 'metallisch'] as const, rng)
  const [a, b] =
    soort === 'ionisch' ? [kies(METAAL, rng), kies(NIETMETAAL, rng)]
    : soort === 'covalent' ? [kies(NIETMETAAL, rng), kies(NIETMETAAL, rng)]
    : [kies(METAAL, rng), kies(METAAL, rng)]
  const paar = a.sym === b.sym ? `${naam(a)} met zichzelf` : `${naam(a)} en ${naam(b)}`
  const T = { ionisch: 'ionisch', covalent: 'covalent', metallisch: 'metallisch' }
  const W = {
    ionisch: 'één partner heeft χ > 2,2 en de andere een lage χ: het elektronegatieve atoom neemt het elektron over.',
    covalent: 'beide hebben een hoge χ (> 2,2): ze delen de elektronen.',
    metallisch: 'geen van beide heeft χ > 2,2: alle atomen geven elektronen af aan een gemeenschappelijke zee (rooster).',
  }
  const fouten: OptieIn[] = (['ionisch', 'covalent', 'metallisch'] as const).filter((x) => x !== soort).map((x) => ({ tekst: T[x], waarom: `Niet ${x}: ${W[soort]}`, mis: 'bindingstype-verwisseld' }))
  fouten.push({ tekst: 'waterstofbrug', waarom: 'Dat is een secundaire interactie, geen chemische binding.' })
  return opgave({
    variant: `binding:${[a.sym, b.sym].sort().join('-')}`,
    hoofdstuk: 'CH2',
    sectie: S2.binding,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    stam: `Welk type binding verwacht je tussen ${paar}? (χ: ${a.sym} ${fmt(a.chi!, 1)}${a.sym !== b.sym ? `, ${b.sym} ${fmt(b.chi!, 1)}` : ''})`,
    opties: opties({ tekst: T[soort], waarom: W[soort] }, fouten, rng),
    stappen: ['Vuistregel: heeft minstens één atoom χ > 2,2 (de χ van H)? Zo nee: metallisch.', 'Zo ja: heeft de partner ook een hoge χ → covalent; een lage χ → ionisch.', `${paar}: ${soort}.`],
    redeneringen: redeneringen(
      `${a.sym} ${fmt(a.chi!, 1)}, ${b.sym} ${fmt(b.chi!, 1)}: ${W[soort]}`,
      [`${T[soort]}, want ${soort === 'metallisch' ? 'twee metaalatomen vormen samen één metaalbinding' : 'beide zijn vaste stoffen'}.`, soort === 'metallisch' ? 'Juist antwoord, foute reden: een metaalbinding ontstaat nooit tussen twee losse atomen, alleen in een rooster.' : 'Juist antwoord, foute reden: het gaat om de elektronegativiteit.'],
      [`Hoge χ bij ${soort === 'metallisch' ? 'geen van beide' : 'minstens één'}; dus ${soort === 'ionisch' ? 'covalent' : soort === 'covalent' ? 'ionisch' : 'ionisch'}.`, 'Fout in de laatste stap: verkeerde tak van de vuistregel.'],
      ['Twee liefhebbers van elektronen geven een ionische binding.', 'Verwisseld: twee liefhebbers delen (covalent); liefhebber + niet-liefhebber = ionisch.'],
    ),
    bron: 'Samenvatting H2, "Drie soorten chemische bindingen" (vuistregel χ > 2,2); formularium p. 9',
    teControleren: undefined,
  })
}

// ---------------- 6. roosterenergie en ionstralen ----------------

function roosterVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['rang', 'rang', 'lading', 'ion'] as const, rng)
  if (vorm === 'rang') {
    const enkel = ROOSTER.filter((r) => r.zout !== 'MgO')
    for (let i = 0; i < 200; i++) {
      const set = neem(enkel, 3, rng)
      const Us = set.map((r) => r.U).sort((a, b) => a - b)
      if (Us.some((u, j) => j && u - Us[j - 1] < 25)) continue
      const op = [...set].sort((a, b) => a.U - b.U)
      return opgave({
        variant: `rooster:rang:${set.map((r) => r.zout).sort().join(',')}`,
        hoofdstuk: 'CH2',
        sectie: S2.rooster,
        vaardigheid: 'trends',
        moeilijkheid: m,
        klassieker: set.some((r) => r.zout === 'LiF'),
        stam: `Rangschik volgens stijgende roosterenergie U: ${shuffle(set.map((r) => r.zout), rng).join(', ')}.`,
        opties: volgordeOpties(op.map((r) => r.zout), ' < ', rng, { omgekeerd: 'Omgekeerd: kleinere ionen → kleinere r₀ → GROTERE U.', misOmgekeerd: 'groter-ion-hogere-u', wissel: (a, b) => `${a} en ${b} verwisseld: vergelijk de ionstralen (r₀ = som van de ionstralen).` }),
        stappen: ['Alle ionen zijn enkelvoudig geladen en de Madelungconstanten verschillen nauwelijks.', 'U ∝ 1/r₀: kleinere ionen (Li⁺ < Na⁺ < K⁺; F⁻ < Cl⁻ < Br⁻ < I⁻) geven een grotere U.', `U: ${op.map((r) => `${r.zout} ${r.U}`).join(', ')} kJ/mol.`],
        redeneringen: redeneringen(
          'Gelijke ladingen en M: U = −N_A k Q₁Q₂M/r₀ wordt groter naarmate r₀ kleiner is.',
          ['Juiste volgorde, want zwaardere ionen geven een hogere U.', 'Juist antwoord, foute reden: zwaardere ionen zijn groter en geven net een kleinere U.'],
          ['U ∝ 1/r₀; grotere ionen geven dus een grotere U.', 'Fout in de laatste stap: grotere r₀ = kleinere U.'],
          ['M in de formule is de molaire massa van het zout.', 'Verwisseld: M is de Madelungconstante.'],
        ),
        bron: `Samenvatting ${op[0].bron}`,
      })
    }
  }
  if (vorm === 'lading') {
    return begripOpgave(
      {
        id: 'mgo', sectie: S2.rooster, klassieker: true,
        stammen: ['NaF en MgO hebben bijna dezelfde structuur en bindingsafstand. Hoe verhouden hun roosterenergieën zich?', 'Waarom is U(MgO) = 3795 kJ/mol ongeveer vier keer U(NaF) = 923 kJ/mol?'],
        juist: 'U(MgO) ≈ 4 × U(NaF): Q₁Q₂ = (+2)(−2) = 4 tegenover (+1)(−1) = 1', jw: 'U ∝ Q₁Q₂ bij gelijke r₀ en M.',
        fouten: [['U(MgO) ≈ 2 × U(NaF): de ladingen zijn dubbel zo groot', 'Het product Q₁Q₂ telt: 2 × 2 = 4.', 'lading-factor-twee'], ['ongeveer gelijk: de afstand is dezelfde', 'De ladingen verschillen.'], ['U(MgO) is groter omdat MgO zwaarder is', 'Massa speelt geen rol; M is de Madelungconstante.', 'madelung-massa'], ['U(NaF) is groter omdat F elektronegatiever is dan O', 'U volgt uit Q₁Q₂/r₀, niet uit χ.']],
        stappen: ['U = −N_A k Q₁Q₂ M / r₀.', 'r₀ en M bijna gelijk.', 'Q₁Q₂: 4 tegenover 1 → factor 4 (3795 ≈ 4 × 923). Gevolg: MgO harder, hoger smeltpunt, nagenoeg onoplosbaar.'],
        red: ['Bij gelijke r₀ en M is U evenredig met Q₁Q₂: 4 tegenover 1.', ['Factor 4, want Mg heeft twee keer zoveel protonen.', 'Juist besluit, foute reden: het gaat om de ionladingen.'], ['U ∝ Q₁Q₂; de ladingen zijn dubbel, dus U dubbel.', 'Fout in de laatste stap: 2 × 2 = 4.'], ['U is de energie die vrijkomt bij het smelten.', 'Verwisseld: U is de energie om het rooster te breken (in losse gasvormige ionen).']],
        bron: 'Samenvatting H2, "Waarvan hangt U af?"',
      },
      'CH2', rng, m, 'rooster',
    )
  }
  // ionstralen
  const vraag = kies(['fe', 'halo', 'atoom'] as const, rng)
  if (vraag === 'fe') {
    return begripOpgave(
      {
        id: 'fe', sectie: S2.grootte,
        stammen: ['Welk ion is het kleinst: Fe²⁺ of Fe³⁺?', 'Hoe verhoudt de straal van Fe³⁺ zich tot die van Fe²⁺?'],
        juist: 'Fe³⁺ (64,5 pm) is kleiner dan Fe²⁺ (78 pm)', jw: 'Meer elektronen afgestaan = kleiner kation.',
        fouten: [['Fe³⁺ is groter: meer lading geeft een groter ion', 'Omgekeerd.', 'meer-lading-groter-kation'], ['ze zijn even groot: het is hetzelfde element', 'De ionstraal hangt af van het aantal elektronen.'], ['Fe²⁺ is kleiner omdat het minder protonen heeft', 'Beide hebben 26 protonen.']],
        stappen: ['Een kation is kleiner dan het atoom.', 'Hoe meer elektronen weg, hoe minder afstoting en hoe harder de rest aangetrokken wordt.', 'Fe²⁺ 78 pm > Fe³⁺ 64,5 pm.'],
        red: ['Fe³⁺ heeft één elektron minder dan Fe²⁺ bij dezelfde kernlading: kleiner.', ['Fe³⁺, want het is zwaarder.', 'Juist antwoord, foute reden: beide hebben bijna dezelfde massa.'], ['Fe³⁺ heeft minder elektronen; dus meer afstoting en een grotere wolk.', 'Fout in de laatste stap: minder elektronen = minder afstoting = kleiner.'], ['Anionen zijn kleiner dan het atoom, kationen groter.', 'Verwisseld.']],
        bron: `Samenvatting ${IONSTRALEN[3].bron}`,
      },
      'CH2', rng, m, 'ion',
    )
  }
  if (vraag === 'halo') {
    const ionen = IONSTRALEN.slice(0, 3)
    const op = [...ionen].sort((a, b) => a.r - b.r)
    return opgave({
      variant: 'ion:halo',
      hoofdstuk: 'CH2',
      sectie: S2.glazuur,
      vaardigheid: 'trends',
      moeilijkheid: m,
      klassieker: true,
      stam: `Rangschik volgens stijgende ionstraal: ${shuffle(ionen.map((i) => i.ion), rng).join(', ')}. Wat volgt daaruit voor het apatietrooster?`,
      opties: opties(
        { tekst: `${op.map((i) => i.ion).join(' < ')}: F⁻ in de kolommen geeft het stabielste rooster`, waarom: 'Kleinste ion → kleinste r₀ → grootste U (fluoroapatiet).' },
        [
          { tekst: `${[...op].reverse().map((i) => i.ion).join(' < ')}: Cl⁻ geeft het stabielste rooster`, waarom: 'Omgekeerd: Cl⁻ is het grootst.', mis: 'groter-ion-hogere-u' },
          { tekst: 'F⁻ < Cl⁻ < OH⁻: alle halogeniden versterken het glazuur evenveel', waarom: 'Cl⁻ (181 pm) is groter dan OH⁻ (153 pm) en verzwakt het rooster.', mis: 'halogeen-zelfde-effect' },
          { tekst: `${op.map((i) => i.ion).join(' < ')}: F⁻ vervangt Ca²⁺ in het rooster`, waarom: 'F⁻ vervangt OH⁻ in de kolommen; Ca²⁺ en fosfaat blijven.', mis: 'fluoride-vervangt-verkeerd-ion' },
          { tekst: `${op.map((i) => i.ion).join(' < ')}: daarom zit er chloride in tandpasta`, waarom: 'Tandpasta bevat fluoride, geen chloride; Cl⁻ zou het rooster verzwakken.', mis: 'chloride-tandpasta' },
        ],
        rng,
      ),
      stappen: ['Ionstralen: F⁻ 133, OH⁻ 153, Cl⁻ 181 pm.', 'In apatiet verandert alleen het ion in de kolommen (OH⁻, F⁻ of Cl⁻).', 'Kleiner ion → kleinere r₀ → grotere U: fluoroapatiet is stabieler (minder oplosbaar in zuur).'],
      redeneringen: redeneringen(
        'F⁻ is kleiner dan OH⁻: kleinere r₀, grotere roosterenergie, stabieler glazuur.',
        ['F⁻ versterkt, want fluor is het meest elektronegatieve element.', 'Juist besluit, foute reden: het gaat om de grootte van het ion (r₀), niet om χ.'],
        ['F⁻ is het kleinst; een kleiner ion geeft een kleinere roosterenergie.', 'Fout in de laatste stap: kleiner r₀ = grotere U.'],
        ['F⁻ vervangt Ca²⁺ in het rooster.', 'Verwisseld: F⁻ vervangt OH⁻ in de kolommen.'],
      ),
      bron: `Samenvatting ${IONSTRALEN[0].bron}; H2 › Demineralisatie, remineralisatie en fluoride`,
    })
  }
  const el = kies(HOOFD.filter((e) => [1, 2, 16, 17].includes(e.groep) && e.periode <= 5), rng)
  const kation = el.groep <= 2
  const ion = `${el.sym}${kation ? (el.groep === 1 ? '⁺' : '²⁺') : el.groep === 17 ? '⁻' : '²⁻'}`
  return opgave({
    variant: `ion:atoom:${el.sym}`,
    hoofdstuk: 'CH2',
    sectie: S2.grootte,
    vaardigheid: 'trends',
    moeilijkheid: m,
    stam: `Hoe verhoudt de straal van ${ion} zich tot die van het neutrale ${el.sym}-atoom?`,
    opties: opties(
      { tekst: kation ? `${ion} is kleiner` : `${ion} is groter`, waarom: kation ? 'Kation: minder elektronen, vaak een schil minder: kleiner.' : 'Anion: meer elektronen, meer afstoting: de wolk zwelt.' },
      [
        { tekst: kation ? `${ion} is groter` : `${ion} is kleiner`, waarom: kation ? 'Kationen zijn altijd kleiner dan het atoom.' : 'Anionen zijn altijd groter dan het atoom.', mis: kation ? undefined : 'anion-kleiner' },
        { tekst: 'even groot: de kernlading verandert niet', waarom: 'Het aantal elektronen (afstoting, schillen) verandert wel.', mis: 'zeff-is-z' },
        { tekst: 'dat hangt af van het roostertype', waarom: 'Kation altijd kleiner, anion altijd groter dan het atoom.' },
      ],
      rng,
    ),
    stappen: [kation ? `${el.sym} geeft ${el.groep} elektron(en) af: de buitenste schil verdwijnt.` : `${el.sym} neemt ${18 - el.groep} elektron(en) op.`, kation ? 'Minder afstoting en een schil minder: kleiner.' : 'Meer onderlinge afstoting: de wolk zwelt, groter.'],
    redeneringen: redeneringen(
      kation ? 'Kation: elektronen weg (vaak de hele buitenste schil): kleiner.' : 'Anion: extra elektronen geven meer afstoting: groter.',
      [kation ? 'Kleiner, want het kation is lichter.' : 'Groter, want het anion is zwaarder.', 'Juist antwoord, foute reden: het gaat om elektronen en afstoting, niet om massa.'],
      [kation ? 'Er gaan elektronen weg; dus minder aantrekking en een grotere wolk.' : 'Er komen elektronen bij; die worden sterker aangetrokken, dus kleiner.', 'Fout in de laatste stap.'],
      ['Een anion is kleiner dan het atoom omdat de lading negatief is.', 'Verwisseld: anionen zijn groter.'],
    ),
    bron: 'Samenvatting H2, "De grootte van ionen"; H1 › Elektronenaffiniteit',
  })
}

// ---------------- 7. eigenschappen ionische stoffen en fluoride (begrip) ----------------

const ION_BEGRIP: Begrip[] = [
  {
    id: 'geleiding', sectie: S2.eig,
    stammen: ['Wanneer geleidt een ionische stof zoals NaCl elektrische stroom?', 'Welke uitspraak over de geleidbaarheid van ionische stoffen is juist?'],
    juist: 'alleen opgelost in water: als kristal en als smelt zitten de ionen te vast', jw: 'Volgens de samenvatting: slechte geleiders als kristal én als smelt; opgelost wel.',
    fouten: [['als kristal: de ionen zijn geladen', 'In het kristal zitten de ionen vast.', 'ionisch-kristal-geleidt'], ['altijd: ionen zijn ladingsdragers', 'Ze moeten vrij kunnen bewegen.', 'ionisch-kristal-geleidt'], ['nooit, ook niet opgelost', 'Opgelost in water vormen zich losse ionen: hoge geleidbaarheid.']],
    stappen: ['Geleiding vraagt vrij bewegende ladingen.', 'In het kristal (en volgens de cursus ook in de smelt) zitten de ionen te vast.', 'Opgelost in water: losse ionen, hoge geleidbaarheid.'],
    red: ['Alleen opgeloste, losse ionen kunnen vrij bewegen en stroom geleiden.', ['Opgelost, want water geleidt zelf stroom.', 'Juist besluit, foute reden: het zijn de losse ionen die geleiden.'], ['Ionen zijn ladingsdragers; dus geleidt ook het kristal.', 'Fout in de laatste stap: de ionen moeten vrij kunnen bewegen.'], ['Ionische kristallen geleiden via een elektronenzee.', 'Verwisseld: dat is metaalbinding.']],
    bron: 'Samenvatting H2, "Eigenschappen die volgen uit de roosterenergie"',
  },
  {
    id: 'oplos', sectie: S2.eig, klassieker: true,
    stammen: ['Hoe verhoudt de oplosbaarheid in water zich tot de roosterenergie?', 'Waarom lost MgO veel slechter op in water dan NaF?'],
    juist: 'hoe hoger U, hoe slechter oplosbaar (MgO 0,65 mg/100 ml tegenover NaF 4,13 g/100 ml)', jw: 'Een sterk rooster laat moeilijk ionen los.',
    fouten: [['hoe hoger U, hoe beter oplosbaar', 'Omgekeerd.', 'hoge-u-beter-oplosbaar'], ['de oplosbaarheid hangt niet af van U', 'Ze daalt met U.'], ['MgO lost slecht op omdat Mg een metaal is', 'Het gaat om de roosterenergie (lading 2+/2−).']],
    stappen: ['U meet hoe sterk het rooster is.', 'Hoe groter U, hoe moeilijker de ionen eruit gaan.', 'U(MgO) 3795 ≫ U(NaF) 923: MgO is nagenoeg onoplosbaar.'],
    red: ['Een hogere U houdt de ionen steviger vast: minder oplosbaar.', ['Slechter oplosbaar, want MgO is zwaarder.', 'Juist besluit, foute reden: het gaat om U.'], ['U(MgO) is groter; dus lost MgO beter op.', 'Fout in de laatste stap.'], ['U is de energie die vrijkomt bij het oplossen.', 'Verwisseld: U is de energie om het rooster te breken.']],
    bron: 'Samenvatting H2, "Eigenschappen die volgen uit de roosterenergie"',
  },
  {
    id: 'paar', sectie: S2.rooster,
    stammen: ['Waarom is een NaCl-kristal stabieler dan dezelfde hoeveelheid losse NaCl-ionparen?', 'Waarom ligt een ionrooster lager in energie dan losse ionparen?'],
    juist: 'elk ion voelt alle omringende ionen (Madelungconstante), hoewel ze iets verder uit elkaar zitten (282 tegenover 236 pm)', jw: 'De som over alle buren (M ≈ 1,75) weegt op tegen de grotere afstand.',
    fouten: [['de ionen zitten in het rooster dichter bij elkaar', 'Ze zitten net iets verder uit elkaar.', 'rooster-dichter-dan-paar'], ['in het rooster vormen de ionen covalente bindingen', 'Het blijft ionische (elektrostatische) aantrekking.'], ['het rooster heeft een grotere massa', 'Massa speelt geen rol.', 'madelung-massa']],
    stappen: ['Los paar: −589 kJ/mol (r = 236 pm).', 'Rooster: elk ion voelt afwisselend aantrekking en afstoting van alle ionen: factor M ≈ 1,75.', 'Bij r₀ = 282 pm: −863 kJ/mol: lager dan de paren.'],
    red: ['De Madelungconstante telt de bijdrage van alle omringende ionen op: netto meer aantrekking.', ['Stabieler, want een kristal is een vaste stof.', 'Juist besluit, foute reden: het gaat om de som over alle ionen.'], ['Alle ionen dragen bij; daarom zitten ze dichter bij elkaar.', 'Fout in de laatste stap: ze zitten verder uit elkaar (282 pm).'], ['M in de formule is de massa van het rooster.', 'Verwisseld: M is de Madelungconstante.']],
    bron: 'Samenvatting H2, "Van ionpaar naar rooster: de roosterenergie"',
  },
  {
    id: 'lading', sectie: S2.stabiel,
    stammen: ['Waarom vormen zilver en goud vooral +1-ionen?', 'Waarom is Ag⁺ een stabiel ion?'],
    juist: 'na verlies van het ene s-elektron blijft een volle d¹⁰ over: een pseudo-edelgasconfiguratie', jw: 'ns² np⁶ nd¹⁰.',
    fouten: [['ze hebben maar één elektron', 'Ag heeft 47 elektronen; het gaat om het ene s-elektron boven de volle d¹⁰.'], ['zo bereiken ze de configuratie van het voorgaande edelgas', 'Het is een pseudo-edelgasconfiguratie (met d¹⁰), geen echte.'], ['omdat hun ionisatie-energie zeer hoog is', 'Een hoge I₁ maakt kationvorming net moeilijker.', 'hoge-ie-makkelijk-kation']],
    stappen: ['Ag: [Kr] 4d¹⁰ 5s¹ (uitzondering: volle d).', 'Het 5s-elektron gaat eraf: [Kr] 4d¹⁰.', 'Volle d¹⁰ = bolsymmetrisch, stabiel: pseudo-edelgasconfiguratie.'],
    red: ['Eén s-elektron weg laat een volle, bolsymmetrische d¹⁰ over.', ['+1, want zilver staat in groep 1.', 'Juist besluit, foute reden: Ag staat in groep 11.'], ['Het s-elektron gaat eraf; dan blijft d⁹ over, dus nog een elektron weg voor d¹⁰.', 'Fout: Ag heeft al d¹⁰ en 5s¹.'], ['Hoe hoger I₁, hoe makkelijker het kation.', 'Verwisseld: hoge I₁ = elektron sterk gebonden = moeilijker kation.']],
    bron: 'Samenvatting H2, "Welke ionen zijn stabiel?"; H1 › Uitzonderingen',
  },
]

export const ATOOM_GENERATOREN: StructGenerator[] = metBronId([
  { id: 'ch:gen:pse-trend', titel: 'Periodieke trends rangschikken', hoofdstuk: 'CH1', vaardigheid: 'trends', sectie: S1.eig, klassieker: true, maak: trendVraag },
  { id: 'ch:gen:configuratie', titel: 'Elektronenconfiguratie en ongepaarde elektronen', hoofdstuk: 'CH1', vaardigheid: 'structuur', sectie: S1.opvul, maak: configVraag },
  { id: 'ch:gen:kwantumgetallen', titel: 'Kwantumgetallen', hoofdstuk: 'CH1', vaardigheid: 'structuur', sectie: S1.kwantum, maak: kwantumVraag },
  { id: 'ch:gen:foton', titel: 'Fotonen: E = hν', hoofdstuk: 'CH1', vaardigheid: 'rekenen', sectie: S1.licht, maak: fotonVraag },
  { id: 'ch:gen:bindingstype', titel: 'Bindingstype uit χ', hoofdstuk: 'CH2', vaardigheid: 'structuur', sectie: S2.binding, maak: bindingVraag },
  { id: 'ch:gen:rooster', titel: 'Roosterenergie en ionstralen', hoofdstuk: 'CH2', vaardigheid: 'trends', sectie: S2.rooster, klassieker: true, maak: roosterVraag },
  { id: 'ch:gen:ion-begrip', titel: 'Ionische stoffen en glazuur (begrip)', hoofdstuk: 'CH2', vaardigheid: 'stellingen', sectie: S2.eig, maak: (rng, m) => begripOpgave(kies(ION_BEGRIP, rng), 'CH2', rng, m, 'ionb') },
])
