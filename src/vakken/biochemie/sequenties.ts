// Sequentievragen. Alle sequenties worden willekeurig gemaakt en in code vertaald.
// Standaard genetische code (H19); de codontabel is bij deze vragen zichtbaar.

import { geheel, kies, tekstOpties, type Generator } from './types'
import type { Rng } from '../../lib/questions'

export const BASEN = ['U', 'C', 'A', 'G'] as const
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
const DRIE: Record<string, string> = {
  F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg',
  I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stop',
}

export const aminozuur = (codon: string): string => {
  const i = BASEN.indexOf(codon[0] as 'U') * 16 + BASEN.indexOf(codon[1] as 'U') * 4 + BASEN.indexOf(codon[2] as 'U')
  return DRIE[AA[i]]
}

export const CODONS: string[] = BASEN.flatMap((a) => BASEN.flatMap((b) => BASEN.map((c) => a + b + c)))

const PAAR_DNA: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' }
const PAAR_RNA: Record<string, string> = { A: 'U', U: 'A', G: 'C', C: 'G', T: 'A' }

const keer = (s: string) => [...s].reverse().join('')
/** Complement, in dezelfde schrijfrichting (dus 3′→5′ als de invoer 5′→3′ was). */
export const complementDNA = (s: string) => [...s].map((b) => PAAR_DNA[b]).join('')
export const reverseComplementDNA = (s: string) => keer(complementDNA(s))
/** mRNA (5′→3′) van een matrijsstreng die 5′→3′ gegeven is. */
export const transcribeer = (matrijs53: string) => keer([...matrijs53].map((b) => PAAR_RNA[b]).join(''))
export const naarRNA = (dna: string) => dna.replace(/T/g, 'U')
export const naarDNA = (rna: string) => rna.replace(/U/g, 'T')

/** Vertaalt vanaf de eerste AUG tot een stopcodon of het einde. */
export function vertaal(mrna: string): string[] {
  const start = mrna.indexOf('AUG')
  if (start < 0) return []
  const uit: string[] = []
  for (let i = start; i + 3 <= mrna.length; i += 3) {
    const a = aminozuur(mrna.slice(i, i + 3))
    if (a === 'Stop') break
    uit.push(a)
  }
  return uit
}

export type Mutatie = 'stil' | 'missense' | 'nonsense' | 'nonstop'

export function mutatieType(van: string, naar: string): Mutatie {
  const a = aminozuur(van)
  const b = aminozuur(naar)
  if (a === b) return 'stil'
  if (b === 'Stop') return 'nonsense'
  if (a === 'Stop') return 'nonstop'
  return 'missense'
}

const basis = (rng: Rng) => kies(rng, BASEN)
const codon = (rng: Rng, geenStop = true): string => {
  for (;;) {
    const c = basis(rng) + basis(rng) + basis(rng)
    if (!geenStop || aminozuur(c) !== 'Stop') return c
  }
}

/** Een open leesraam: AUG, enkele codons, stopcodon. */
export const orf = (rng: Rng, n: number) => 'AUG' + Array.from({ length: n }, () => codon(rng)).join('') + kies(rng, ['UAA', 'UAG', 'UGA'])

const p = (s: string) => `5′-${s}-3′`
const q = (s: string) => `3′-${s}-5′`
const peptide = (a: string[]) => (a.length ? a.join('-') : 'geen peptide')
const tabel = { soort: 'codontabel' } as const

const transcriptie: Generator = {
  id: 'seq-transcriptie',
  titel: 'Van DNA naar mRNA',
  vaardigheid: 'sequenties',
  sectie: 'h18-s3',
  maak: (rng) => {
    const mrna = orf(rng, geheel(rng, 1, 2))
    const coderend = naarDNA(mrna)
    const matrijs = reverseComplementDNA(coderend)
    const isMatrijs = rng() < 0.65
    const gegeven = isMatrijs ? matrijs : coderend
    return {
      vraag: `${isMatrijs ? 'De matrijsstreng' : 'De coderende streng'} van een gen is ${p(gegeven)}. Welk mRNA wordt afgeschreven?`,
      opties: tekstOpties(p(mrna), [
        { tekst: p(naarRNA(complementDNA(gegeven))), hint: 'Je draaide de richting niet om: strengen zijn antiparallel.' },
        { tekst: p(isMatrijs ? naarRNA(gegeven) : transcribeer(gegeven)), hint: isMatrijs ? 'Dat is de matrijsstreng zelf met U; het RNA is er complementair aan.' : 'De coderende streng heeft dezelfde sequentie als het mRNA.' },
        { tekst: p(keer(mrna)), hint: 'Let op 5′ en 3′.' },
        { tekst: p(naarRNA(reverseComplementDNA(mrna.replace(/U/g, 'T')))) },
      ]),
      uitleg: isMatrijs
        ? `Het mRNA is complementair en antiparallel aan de matrijsstreng ${q(keer(matrijs))}: ${p(mrna)}.`
        : `Het mRNA is gelijk aan de coderende streng met U in plaats van T: ${p(mrna)}.`,
    }
  },
}

const translatie: Generator = {
  id: 'seq-translatie',
  titel: 'Van DNA of mRNA naar eiwit',
  vaardigheid: 'sequenties',
  sectie: 'h19-s3',
  maak: (rng) => {
    const mrna = basis(rng) + orf(rng, geheel(rng, 2, 3))
    const vorm = kies(rng, ['mrna', 'matrijs'] as const)
    const juist = vertaal(mrna)
    const matrijs = reverseComplementDNA(naarDNA(mrna))
    const zonderStart = Array.from({ length: Math.floor(mrna.length / 3) }, (_, i) => aminozuur(mrna.slice(i * 3, i * 3 + 3))).filter((a) => a !== 'Stop')
    const andereKant = vertaal(naarRNA(vorm === 'matrijs' ? complementDNA(matrijs) : keer(mrna)))
    const gewisseld = [...juist].reverse()
    const verschoven = [...juist.slice(0, -1), aminozuur(codon(rng))]
    return {
      vraag: vorm === 'mrna' ? `Welk peptide codeert dit mRNA? ${p(mrna)}` : `De matrijsstreng is ${p(matrijs)}. Welk peptide wordt gemaakt?`,
      opties: tekstOpties(peptide(juist), [
        { tekst: peptide(zonderStart), hint: 'Translatie begint pas bij het eerste AUG.' },
        { tekst: peptide(andereKant), hint: 'Je las de sequentie in de verkeerde richting.' },
        { tekst: peptide(verschoven) },
        { tekst: peptide(gewisseld), hint: 'Het mRNA wordt 5′ → 3′ gelezen, van N- naar C-terminus.' },
        { tekst: peptide(juist.slice(1)) },
        { tekst: peptide([...juist, aminozuur(codon(rng))]) },
      ]),
      uitleg: `mRNA: ${p(mrna)}. Start bij het eerste AUG en lees per drie tot het stopcodon: ${peptide(juist)}.`,
      visual: tabel,
    }
  },
}

const MUTATIE_LABEL: Record<Mutatie | 'frameshift', string> = {
  stil: 'stille mutatie',
  missense: 'missense-mutatie',
  nonsense: 'nonsense-mutatie',
  nonstop: 'nonstop-mutatie',
  frameshift: 'frameshift',
}

const mutatie: Generator = {
  id: 'seq-mutatie',
  titel: 'Soort mutatie',
  vaardigheid: 'sequenties',
  sectie: 'h19-s8',
  maak: (rng) => {
    const soort = kies(rng, ['stil', 'missense', 'nonsense', 'frameshift', 'nonstop'] as const)
    for (let poging = 0; ; poging++) {
      const mrna = orf(rng, 3)
      let nieuw: string
      let uitleg: string
      if (soort === 'frameshift') {
        const i = geheel(rng, 3, mrna.length - 5)
        const n = kies(rng, [1, 2])
        const invoegen = rng() < 0.5
        nieuw = invoegen ? mrna.slice(0, i) + Array.from({ length: n }, () => basis(rng)).join('') + mrna.slice(i) : mrna.slice(0, i) + mrna.slice(i + n)
        uitleg = `Er ${invoegen ? 'zijn' : 'ontbreken'} ${n} nucleotide(n)${invoegen ? ' toegevoegd' : ''}: geen veelvoud van 3, dus het leesraam verschuift.`
      } else {
        const k = soort === 'nonstop' ? 4 : geheel(rng, 1, 3)
        const oud = mrna.slice(k * 3, k * 3 + 3)
        const kandidaten = CODONS.filter((c) => [...c].filter((b, j) => b !== oud[j]).length === 1 && mutatieType(oud, c) === soort)
        if (!kandidaten.length && poging < 200) continue
        const c = kies(rng, kandidaten)
        nieuw = mrna.slice(0, k * 3) + c + mrna.slice(k * 3 + 3)
        uitleg = `Codon ${oud} (${aminozuur(oud)}) wordt ${c} (${aminozuur(c)}): ${MUTATIE_LABEL[soort]}.`
      }
      return {
        vraag: `Normaal mRNA: ${p(mrna)}\nGemuteerd mRNA: ${p(nieuw)}\nWelke soort mutatie is dit?`,
        opties: tekstOpties(
          MUTATIE_LABEL[soort],
          (Object.keys(MUTATIE_LABEL) as (keyof typeof MUTATIE_LABEL)[]).filter((m) => m !== soort).sort(() => rng() - 0.5).map((m) => MUTATIE_LABEL[m]),
        ),
        uitleg,
        visual: tabel,
      }
    }
  },
}

const anticodonP: Generator = {
  id: 'seq-anticodon',
  titel: 'Ribosoomplaatsen en anticodons',
  vaardigheid: 'sequenties',
  sectie: 'h19-s6',
  maak: (rng) => {
    const mrna = orf(rng, 4)
    const codons = Array.from({ length: 5 }, (_, i) => mrna.slice(i * 3, i * 3 + 3))
    const k = geheel(rng, 2, 4)
    const anti = (c: string) => transcribeer(c)
    const vraagP = rng() < 0.6
    const doel = vraagP ? codons[k - 1] : codons[k]
    const andere = vraagP ? codons[k] : codons[k - 1]
    return {
      vraag: `mRNA: ${p(mrna)}\nHet codon ${codons[k]} (codon ${k + 1}) zit in de A-plaats. Welk anticodon heeft het tRNA in de ${vraagP ? 'P' : 'A'}-plaats?`,
      opties: tekstOpties(p(anti(doel)), [
        { tekst: p(anti(andere)), hint: 'Verkeerde plaats: de P-plaats bevat het vorige codon (5′-zijde).' },
        { tekst: p(keer(anti(doel))), hint: 'Codon en anticodon zijn antiparallel.' },
        { tekst: p(doel), hint: 'Dat is het codon zelf.' },
        { tekst: p(anti(codons[(k + 1) % 5])) },
        { tekst: p(keer(anti(andere))) },
      ]),
      uitleg: `Volgorde op het mRNA (5′ → 3′): E, P, A. In de ${vraagP ? 'P' : 'A'}-plaats zit codon ${doel}; het anticodon is complementair en antiparallel: ${p(anti(doel))}.`,
    }
  },
}

/** Welke codons herkent een anticodon (geschreven 5′→3′) door wobble. */
export function wobbleCodons(anticodon53: string): string[] {
  const [eerste, midden, derde] = anticodon53
  const wobble: Record<string, string[]> = { G: ['C', 'U'], U: ['A', 'G'], I: ['U', 'C', 'A'], C: ['G'], A: ['U'] }
  return wobble[eerste].map((x) => PAAR_RNA[derde] + PAAR_RNA[midden] + x)
}

const wobble: Generator = {
  id: 'seq-wobble',
  titel: 'Wobble-basenparing',
  vaardigheid: 'sequenties',
  sectie: 'h19-s4',
  maak: (rng) => {
    const anti = kies(rng, ['G', 'U', 'I']) + basis(rng) + basis(rng)
    const juist = wobbleCodons(anti)
    const t = (c: string[]) => [...c].sort().join(', ')
    const stam = juist[0].slice(0, 2)
    const lijst = (laatste: string) => [...laatste].map((l) => stam + l)
    const fout = lijst('UC').map((c) => c)
    const keerStam = keer(stam)
    return {
      vraag: `Een tRNA heeft het anticodon ${p(anti)}. Welke codons (5′ → 3′) kan het herkennen?`,
      sub: 'Wobble op de eerste anticodonpositie: G paart met C of U, U met A of G, I met U, C of A.',
      opties: tekstOpties(t(juist), [t(lijst('AG')), t(fout), t(lijst('UCA')), t(juist.map((c) => keerStam + c[2])), t([juist[0]]), t(lijst('G'))]),
      uitleg: `De codonbasen 1 en 2 zijn complementair aan anticodonbasen 3 en 2 (${stam}). Op codonpositie 3 geeft ${anti[0]} wobble: ${t(juist)}.`,
    }
  },
}

const replicatie: Generator = {
  id: 'seq-complement',
  titel: 'Complementaire streng en primer',
  vaardigheid: 'sequenties',
  sectie: 'h17-s4',
  maak: (rng) => {
    const s = Array.from({ length: 9 }, () => kies(rng, ['A', 'T', 'G', 'C'])).join('')
    const primer = rng() < 0.5
    const juist = primer ? naarRNA(reverseComplementDNA(s)) : reverseComplementDNA(s)
    const andere = primer ? reverseComplementDNA(s) : naarRNA(reverseComplementDNA(s))
    return {
      vraag: primer
        ? `Primase maakt een RNA-primer op de matrijs ${p(s)}. Wat is de sequentie van de primer?`
        : `Wat is de complementaire DNA-streng van ${p(s)}?`,
      opties: tekstOpties(p(juist), [
        { tekst: p(primer ? naarRNA(complementDNA(s)) : complementDNA(s)), hint: 'De complementaire streng loopt antiparallel: draai de volgorde om.' },
        { tekst: p(andere), hint: primer ? 'Een primer is RNA: U in plaats van T.' : 'DNA bevat T, geen U.' },
        { tekst: p(keer(s)) },
        { tekst: p(primer ? naarRNA(s) : s) },
      ]),
      uitleg: `Complementair (A–${primer ? 'U/T' : 'T'}, G–C) en antiparallel: ${p(juist)}.`,
    }
  },
}

const crispr: Generator = {
  id: 'seq-crispr',
  titel: 'Gids-RNA voor CRISPR/Cas9',
  vaardigheid: 'sequenties',
  sectie: 'h17-s11',
  maak: (rng) => {
    const doel = Array.from({ length: 10 }, () => kies(rng, ['A', 'T', 'G', 'C'])).join('')
    const juist = naarRNA(reverseComplementDNA(doel))
    return {
      vraag: `Het gids-RNA moet basenparen met de DNA-streng ${p(doel)}. Welke sequentie heeft dat deel van het gids-RNA?`,
      opties: tekstOpties(p(juist), [
        { tekst: p(naarRNA(complementDNA(doel))), hint: 'RNA en DNA paren antiparallel.' },
        { tekst: p(naarRNA(doel)), hint: 'Het gids-RNA is complementair, niet identiek aan de streng waarmee het paart.' },
        { tekst: p(reverseComplementDNA(doel)), hint: 'Een gids-RNA bevat U, geen T.' },
        { tekst: p(naarRNA(keer(doel))) },
      ]),
      uitleg: `Complementair en antiparallel, met U: ${p(juist)}. Cas9 knipt daarna beide DNA-strengen naast het PAM-motief.`,
    }
  },
}

export const SEQUENTIE_GENERATOREN: Generator[] = [transcriptie, translatie, mutatie, anticodonP, wobble, replicatie, crispr]
