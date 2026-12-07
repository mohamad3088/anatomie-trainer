// Vragen over ionenstromen en gekoppeld transport; de uitkomst volgt uit membraan.ts.
import type { Rng } from '../../../lib/questions'
import { fmt, kans, kies, metTeken, neem, tekstOpties, tweeStellingen, wet } from '../basis'
import { analyseer, sgltVerhouding, synapsEffect } from '../membraan'
import type { Generator, Opgave, Optie } from '../types'

const ION = [
  { naam: 'K⁺', z: 1, co: 5, ci: 150 },
  { naam: 'Na⁺', z: 1, co: 150, ci: 15 },
  { naam: 'Cl⁻', z: -1, co: 120, ci: 12 },
  { naam: 'Cl⁻', z: -1, co: 120, ci: 40 },
  { naam: 'Ca²⁺', z: 2, co: 1, ci: 0.0001 },
  { naam: 'H⁺', z: 1, co: 0.00004, ci: 0.0001 },
]
const mv = (x: number) => `${metTeken(Math.round(x))} mV`
const conc = (x: number) => (x < 0.001 ? `${fmt(x * 1e6)} nM` : `${fmt(x)} mM`)

function richting(rng: Rng): Opgave {
  for (;;) {
    const ion = kies(ION, rng)
    const vm = kies([-100, -90, -70, -60, -30, 0, 30, 80, 140], rng)
    const r = analyseer({ ...ion, vm })
    if (Math.abs(r.drijvend) < 8) continue
    const ez = Math.round(r.E)
    const opties: Optie[] = (['uitwaarts', 'inwaarts'] as const).flatMap((s) =>
      (['naar buiten', 'naar binnen'] as const).map((f) => {
        const ok = s === r.stroom && f === r.flux
        return { tekst: `Stroom ${s}, ${ion.naam} beweegt ${f}`, juist: ok, mis: ok ? undefined : s === r.stroom ? 'stroom-flux-anion' : 'drijvende-kracht-omgekeerd' }
      }),
    )
    const gegeven = kans(0.5, rng)
      ? `E van ${ion.naam} is ${mv(ez)}`
      : `[${ion.naam}] is ${conc(ion.co)} buiten en ${conc(ion.ci)} binnen`
    return {
      vorm: 'mc',
      vraag: `${gegeven}. De membraanpotentiaal is ${mv(vm)} en er openen kanalen voor ${ion.naam}. Wat gebeurt er?`,
      opties,
      uitleg: [
        `E = ${mv(r.E)}; drijvende kracht Vm − E = ${mv(r.drijvend)}.`,
        `Positieve drijvende kracht geeft een uitwaartse stroom. Voor een ${ion.z > 0 ? 'kation beweegt het ion in de richting van de stroom' : 'anion beweegt het ion tegen de stroomrichting in'}.`,
      ],
    }
  }
}

function synaps(rng: Rng): Opgave {
  const vm = kies([-80, -70, -65, -60], rng)
  const ion = kies([{ n: 'Cl⁻', E: [-90, -80, vm, -50] }, { n: 'Cl⁻', E: [-85, vm, -45, -75] }], rng)
  const E = kies(ion.E, rng)
  const juist = synapsEffect(E, vm)
  const alle = ['depolarisatie (EPSP)', 'hyperpolarisatie (IPSP)', 'geen verandering van Vm (shunting)', 'een actiepotentiaal door de uitstroom van Na⁺']
  return {
    vorm: 'mc',
    vraag: kies(
      [
        `Een neuron heeft een rustpotentiaal van ${mv(vm)} en E_Cl = ${mv(E)}. GABA opent Cl⁻-kanalen. Wat gebeurt er met de membraanpotentiaal?`,
        `In een neuron is Vm = ${mv(vm)}. Voor Cl⁻ is de drijvende kracht (Vm − E_Cl) ${mv(vm - E)}. Een GABA_A-receptor opent. Wat verwacht je?`,
      ],
      rng,
    ),
    opties: alle.map((t) => ({ tekst: t.charAt(0).toUpperCase() + t.slice(1), juist: t === juist, mis: t === juist ? undefined : 'epsp-ipsp' })),
    uitleg: [`Vm beweegt in de richting van E_Cl = ${mv(E)}.`, `E_Cl ${E > vm + 0.5 ? 'ligt boven' : E < vm - 0.5 ? 'ligt onder' : 'is gelijk aan'} Vm (${mv(vm)}): ${juist}.`],
  }
}

function tweeNeuronen(rng: Rng): Opgave {
  const vmA = kies([-70, -65, -60], rng)
  const dfA = kies([10, 15, 20, -10], rng)
  const eA = vmA - dfA
  const gelijk = kans(0.6, rng)
  const vmB = gelijk ? eA : kies([-80, -75, -55], rng)
  const dfB = 0
  const eB = vmB - dfB
  const a = {
    t: `In neuron A geeft GABA een ${dfA > 0 ? 'IPSP' : 'depolarisatie'} en in neuron B shunting inhibitie.`,
    w: true,
  }
  const b = { t: 'De intracellulaire Cl⁻-concentratie is in beide neuronen gelijk (bij gelijke extracellulaire Cl⁻).', w: eA === eB, waarom: `E_Cl in A = ${mv(eA)}, in B = ${mv(eB)}.`, mis: 'conc-term-vergeten' }
  const fout = { t: `In neuron A geeft GABA shunting inhibitie en in neuron B een IPSP.`, w: false, waarom: 'B heeft drijvende kracht nul: daar verandert Vm niet.', mis: 'epsp-ipsp' }
  const o = tweeStellingen(kans(0.6, rng) ? a : fout, b, `Neuron A: Vm = ${mv(vmA)}, drijvende kracht voor Cl⁻ = ${mv(dfA)}. Neuron B: Vm = ${mv(vmB)}, drijvende kracht ${mv(dfB)}. GABA opent Cl⁻-kanalen.`)
  return { ...o, uitleg: [`E_Cl = Vm − drijvende kracht: A ${mv(eA)}, B ${mv(eB)}.`, ...o.uitleg] }
}

function actiefPassief(rng: Rng): Opgave {
  for (;;) {
    const ion = kies(ION.slice(0, 5), rng)
    const vm = kies([-70, -60, -30, 0, 30], rng)
    const naarBinnen = kans(0.5, rng)
    const r = analyseer({ ...ion, vm })
    const dG = naarBinnen ? r.dGin : -r.dGin
    if (Math.abs(dG) < 1500) continue
    const actief = dG > 0
    const opties: Optie[] = [
      { tekst: 'Actief: ΔG > 0, er is energie nodig', juist: actief },
      { tekst: 'Passief: ΔG < 0, het kan door een kanaal', juist: !actief },
      { tekst: 'In evenwicht: ΔG = 0', juist: false },
      { tekst: 'Dat kan je niet bepalen zonder de permeabiliteit', juist: false, mis: 'onnodig-opgegeven' },
    ]
    return {
      vorm: 'mc',
      vraag: `[${ion.naam}] is ${conc(ion.co)} buiten en ${conc(ion.ci)} binnen; Vm = ${mv(vm)}. Men verplaatst ${ion.naam} ${naarBinnen ? 'de cel in' : 'de cel uit'}. Is dat transport actief of passief?`,
      opties: opties.map((o) => (o.juist || o.mis ? o : { ...o, mis: 'actief-passief' })),
      formule: 'ΔG(in) = 6000·log(Cᵢ/Cₒ) + z·100·Vm  (J/mol, Vm in mV)',
      uitleg: [`ΔG naar binnen = 6000·log(${conc(ion.ci)}/${conc(ion.co)}) + (${ion.z})·100·(${mv(vm)}) = ${fmt(r.dGin)} J/mol.`, `Voor de gevraagde richting is ΔG = ${fmt(dG)} J/mol: ${actief ? 'actief' : 'passief'}.`],
    }
  }
}

function minimaal(rng: Rng): Opgave {
  const vragen = [
    {
      v: 'Welke gegevens heb je minimaal nodig om te voorspellen in welke richting een ion door een open kanaal stroomt?',
      j: 'De concentraties binnen en buiten, de valentie en Vm',
      f: ['De concentraties binnen en buiten en de permeabiliteit', 'Alleen de concentraties binnen en buiten', 'De conductantie, de temperatuur en Vm'],
      u: 'De richting volgt uit Vm − E; E hangt af van de concentraties en de valentie. Conductantie en permeabiliteit bepalen alleen de grootte.',
    },
    {
      v: 'Wat heb je minimaal nodig om de evenwichtspotentiaal van een ion bij 37 °C te berekenen?',
      j: 'De concentraties aan beide zijden en de valentie',
      f: ['De concentraties en Vm', 'De concentraties en de conductantie', 'Vm, de valentie en het aantal kanalen'],
      u: 'E = (60/z)·log(Co/Ci).',
    },
    {
      v: 'Wat heb je minimaal nodig om de richting van de waterflux over een celmembraan te voorspellen?',
      j: 'De osmotisch effectieve concentratie aan beide zijden',
      f: ['De totale massa opgeloste stof aan beide zijden', 'Het aantal aquaporines', 'De membraanpotentiaal en de temperatuur'],
      u: 'Water volgt de effectieve osmolariteit; aquaporines bepalen alleen de snelheid.',
    },
  ]
  const x = kies(vragen, rng)
  return { vorm: 'mc', vraag: x.v, opties: tekstOpties(x.j, x.f.map((t) => ({ tekst: t, mis: 'gegeven-gemist' }))), uitleg: [x.u] }
}

function nbc(rng: Rng): Opgave {
  const uit = kans(0.5, rng)
  const juist = uit ? 'Na⁺ en HCO₃⁻ gaan de cel in' : 'Na⁺ en HCO₃⁻ gaan de cel uit'
  return {
    vorm: 'mc',
    vraag: `Een cotransporter vervoert 1 Na⁺ samen met 2 HCO₃⁻ in dezelfde richting. Men meet een ${uit ? 'uitwaartse' : 'inwaartse'} stroom door deze transporter. Wat gebeurt er?`,
    opties: tekstOpties(juist, [
      { tekst: uit ? 'Na⁺ en HCO₃⁻ gaan de cel uit' : 'Na⁺ en HCO₃⁻ gaan de cel in', mis: 'stroom-flux-anion' },
      { tekst: 'Na⁺ gaat de cel in en HCO₃⁻ de cel uit', mis: 'eigenschap-verwisseld' },
      { tekst: 'Er loopt geen netto lading, dus de richting is niet te bepalen', mis: 'elektroneutraal' },
    ]),
    uitleg: [`Per cyclus verplaatst men netto lading −1. Een ${uit ? 'uitwaartse' : 'inwaartse'} stroom betekent dat negatieve lading de cel ${uit ? 'in' : 'uit'} gaat.`, `${juist}.`],
  }
}

function nhe(rng: Rng): Opgave {
  const macht = kies([1, 1, 2], rng)
  const pHo = kies([7.4, 7.0, 6.8], rng)
  const naO = 150
  const naI = naO / 10 ** macht
  const pHi = pHo + macht
  const toon = (x: number) => `pHi = ${fmt(x, 2)}`
  const gezien = new Set<string>()
  const opties: Optie[] = [
    { tekst: toon(pHi), juist: true },
    { tekst: toon(pHo - macht), mis: 'richting-omgekeerd' },
    { tekst: toon(pHo), mis: 'conc-term-vergeten' },
    { tekst: 'Dat hangt af van de membraanpotentiaal', mis: 'elektroneutraal' },
  ].filter((o) => !gezien.has(o.tekst) && gezien.add(o.tekst))
  return {
    vorm: 'reken',
    vraag: `De Na⁺/H⁺-wisselaar (1 : 1) werkt tot evenwicht. [Na⁺] buiten = ${naO} mM, binnen = ${fmt(naI)} mM; pHo = ${fmt(pHo, 2)}. Welke pHi wordt bereikt?`,
    opties,
    uitleg: ['NHE is elektroneutraal: Vm speelt geen rol.', `Evenwicht: [H⁺]ᵢ/[H⁺]ₒ = [Na⁺]ᵢ/[Na⁺]ₒ = ${wet(10 ** -macht)}.`, `Dus pHi = pHo + ${macht} = ${fmt(pHi, 2)}.`],
  }
}

function glucose(rng: Rng): Opgave {
  const n = kies([1, 2], rng)
  const verh = 10
  const vm = kies([0, -60], rng)
  const r = sgltVerhouding(n, verh, vm)
  const glut = kans(0.2, rng)
  const juist = glut ? 1 : r
  const kandidaten = [1, 10, 100, 1000, 10000].filter((x) => x !== juist)
  const keuze = [juist, ...neem(kandidaten, 3, rng)].sort((a, b) => a - b)
  return {
    vorm: 'reken',
    vraag: glut
      ? `Een cel neemt glucose op via GLUT (uniporter) en fosforyleert het niet. Vm = ${mv(vm)}. Welke verhouding [glucose]ᵢ/[glucose]ₒ wordt maximaal bereikt?`
      : `Een cel neemt glucose op via ${n === 2 ? 'SGLT1 (2 Na⁺ per glucose)' : 'SGLT2 (1 Na⁺ per glucose)'}. [Na⁺]ₒ/[Na⁺]ᵢ = ${verh} en Vm = ${mv(vm)}. Welke verhouding [glucose]ᵢ/[glucose]ₒ kan maximaal bereikt worden?`,
    vast: true,
    opties: keuze.map((x) => ({ tekst: fmt(x, 1), juist: x === juist, mis: x === juist ? undefined : glut ? 'actief-passief' : x < juist ? 'stoichiometrie-genegeerd' : 'rekenfout-factor' })),
    uitleg: glut
      ? ['Een uniporter is passief: netto transport stopt wanneer de concentraties gelijk zijn.']
      : [
          `Elke Na⁺ levert een factor ${verh} uit de concentratiegradiënt${vm ? ' en een factor 10 uit de membraanpotentiaal (−60 mV)' : '; bij Vm = 0 levert de potentiaal niets'}.`,
          `Met ${n} Na⁺: (${verh}${vm ? ' × 10' : ''})^${n} = ${fmt(r, 1)}.`,
        ],
  }
}

const gen = (id: string, titel: string, sectie: string, klassieker: string, hoofdstuk: Generator['hoofdstuk'], maak: Generator['maak'], vaardigheid: Generator['vaardigheid'] = 'rekenen'): Generator => ({
  id: `cb:gen:mem-${id}`,
  titel,
  hoofdstuk,
  vaardigheid,
  vormen: ['mc'],
  sectie,
  klassieker,
  maak,
})

export const MEMBRAAN_GENERATOREN: Generator[] = [
  gen('richting', 'Stroom- en fluxrichting', 'cb3-evenwichtspotentiaal', 'erev', 3, richting),
  gen('synaps', 'EPSP, IPSP of shunting', 'cb4-postsynaps-ligandgestuurde-ionenkanalen', 'epsp', 4, synaps),
  gen('neuronen', 'Twee neuronen en Cl⁻', 'cb4-integratie-epsp-ipsp-czs', 'epsp', 4, tweeNeuronen),
  gen('actief', 'Actief of passief', 'cb3-evenwichtspotentiaal', 'minimaal', 3, actiefPassief),
  gen('minimaal', 'Welke gegevens zijn nodig', 'cb3-evenwichtspotentiaal', 'minimaal', 3, minimaal),
  gen('nbc', 'Na⁺/2HCO₃⁻ en stroomrichting', 'cb3-secundair-actief-transport', 'iv', 3, nbc),
  gen('nhe', 'Evenwicht van de Na⁺/H⁺-wisselaar', 'cb3-intracellulaire-ph-regulatie', 'buffer', 3, nhe),
  gen('glucose', 'GLUT versus SGLT', 'cb3-secundair-actief-transport', 'bacterie', 3, glucose),
]
