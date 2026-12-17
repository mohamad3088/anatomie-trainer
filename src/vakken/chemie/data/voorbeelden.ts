// TIJDELIJK (fase 1): drie voorbeeldopgaven om de runner te testen. Ze worden in fase 2–4 vervangen door de
// generatoren, de handgeschreven bank en de oude examenvragen. Elk feit komt uit de samenvatting (bron).
import type { Opgave } from '../types'

export const VOORBEELDEN: { id: string; opgave: Opgave }[] = [
  {
    id: 'ch:hand:demo-water-opwarmen',
    opgave: {
      variant: 'v1',
      hoofdstuk: 'CH7',
      sectie: 'ch7-7-2-zuurtegraad-waterige',
      vaardigheid: 'lechatelier',
      moeilijkheid: 2,
      klassieker: true,
      stam: 'De autoprotolyse van water is endotherm. Je warmt zuiver water op van 25 °C tot 70 °C. Wat gebeurt er met de pH en de pOH?',
      opties: [
        { tekst: 'pH en pOH dalen allebei', juist: true, waarom: 'K_w stijgt, dus [H₃O⁺] en [OH⁻] stijgen allebei even sterk: beide p-waarden dalen (pK_w daalt).' },
        { tekst: 'De pH daalt en de pOH stijgt: het water wordt zuur', juist: false, waarom: 'Dat geldt als je zuur toevoegt. Hier blijft [H₃O⁺] = [OH⁻]: het water blijft neutraal.', misvatting: 'water-warm-zuur' },
        { tekst: 'pH en pOH blijven 7, want water blijft neutraal', juist: false, waarom: 'Neutraal betekent [H₃O⁺] = [OH⁻], niet pH 7. Bij 70 °C ligt het neutrale punt bij pH 6,41.' },
        { tekst: 'pH en pOH stijgen allebei', juist: false, waarom: 'Verkeerde richting van Le Châtelier: een endotherme reactie wordt bij een hogere temperatuur bevorderd, K_w stijgt.' },
      ],
      stappen: [
        'De autoprotolyse 2 H₂O ⇌ H₃O⁺ + OH⁻ is endotherm (ΔH° = 51 kJ/mol).',
        'Le Châtelier: bij een hogere temperatuur verschuift een endotherm evenwicht naar rechts, dus K_w stijgt.',
        'In zuiver water blijft [H₃O⁺] = [OH⁻] = √K_w; beide concentraties worden groter.',
        'Dus dalen pH én pOH (pK_w daalt); het water blijft neutraal, het neutrale punt ligt nu lager (pH 6,41 bij 70 °C).',
      ],
      redeneringen: [
        { tekst: 'De reactie is endotherm, dus K_w stijgt bij opwarmen; [H₃O⁺] en [OH⁻] stijgen evenveel, dus dalen pH en pOH allebei en blijft het water neutraal.', juist: true },
        { tekst: 'Warm water dissocieert meer, dus er komt meer H₃O⁺ bij: de pH daalt en de pOH stijgt, het water wordt zuur.', juist: false, soort: 'laatsteStap', waarom: 'Ook [OH⁻] stijgt even sterk; pH + pOH = pK_w daalt, dus ook de pOH daalt.' },
        { tekst: 'De reactie is exotherm, dus bij opwarmen verschuift het evenwicht naar links en dalen pH en pOH.', juist: false, soort: 'fouteReden', waarom: 'Het juiste antwoord om de verkeerde reden: de autoprotolyse is endotherm, en een verschuiving naar links zou pH en pOH doen stijgen.' },
        { tekst: 'Een temperatuurverandering verandert K niet, alleen de ligging van het evenwicht; pH en pOH blijven dus gelijk.', juist: false, soort: 'verwisseld', waarom: 'Verwisseld principe: druk of concentratie veranderen K niet, de temperatuur wel.' },
      ],
      rubriek: [
        { tekst: 'Autoprotolyse is endotherm' },
        { tekst: 'Le Châtelier: hogere T bevordert de endotherme richting, K_w stijgt' },
        { tekst: '[H₃O⁺] = [OH⁻] blijft gelden, beide stijgen' },
        { tekst: 'Besluit: pH en pOH dalen, het water blijft neutraal' },
      ],
      modelantwoord: 'De autoprotolyse van water is endotherm. Volgens Le Châtelier verschuift ze bij opwarmen naar rechts: K_w stijgt (bij 70 °C 1,5·10⁻¹³). In zuiver water blijft [H₃O⁺] = [OH⁻] = √K_w; beide worden groter, dus dalen pH én pOH (pH = pOH = 6,41). Het water is niet zuurder: het blijft neutraal.',
      bron: 'Samenvatting H7, 7.2 De zuurtegraad van waterige oplossingen, "Invloed van de temperatuur" (examenvraag 2024-2025)',
    },
  },
  {
    id: 'ch:hand:demo-nh4cl-drop',
    opgave: {
      variant: 'v1',
      hoofdstuk: 'CH7',
      sectie: 'ch7-7-7-zouten',
      vaardigheid: 'zuurbase',
      moeilijkheid: 1,
      klassieker: true,
      stam: 'Aan drop wordt ammoniumchloride (NH₄Cl) toegevoegd. Welk effect heeft dat op tanderosie?',
      opties: [
        { tekst: 'Het draagt bij aan tanderosie', juist: true, waarom: 'NH₄⁺ is het geconjugeerde zuur van de zwakke base NH₃ en reageert zuur; Cl⁻ is neutraal. De pH daalt.' },
        { tekst: 'Het heeft geen effect: NH₄Cl is een zout van een zuur en een base, dus neutraal', juist: false, waarom: 'Je moet naar de ionen kijken: NH₄⁺ komt van een zwakke base en is dus zuur.' },
        { tekst: 'Het voorkomt tanderosie: ammoniak is een base', juist: false, waarom: 'In het zout zit NH₄⁺, niet NH₃: het ion staat een proton af en werkt zuur.' },
        { tekst: 'Het draagt bij aan erosie omdat Cl⁻ zuur reageert', juist: false, waarom: 'Cl⁻ is de geconjugeerde base van het sterke zuur HCl en reageert neutraal; het effect komt van NH₄⁺.' },
      ],
      stappen: [
        'NH₄Cl lost in water op tot NH₄⁺ en Cl⁻.',
        'NH₄⁺ is het geconjugeerde zuur van de zwakke base NH₃: NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺.',
        'Cl⁻ is de geconjugeerde base van het sterke zuur HCl en reageert neutraal.',
        'De pH in de mond daalt; H₃O⁺ neemt OH⁻ en PO₄³⁻ weg, zodat hydroxyapatiet beter oplost (Le Châtelier): erosie.',
      ],
      redeneringen: [
        { tekst: 'NH₄⁺ is het geconjugeerde zuur van de zwakke base NH₃ en reageert zuur, Cl⁻ is neutraal: de pH daalt en hydroxyapatiet lost beter op.', juist: true },
        { tekst: 'Cl⁻ reageert zuur omdat het van HCl komt; daardoor daalt de pH en lost glazuur op.', juist: false, soort: 'fouteReden', waarom: 'Het juiste antwoord om de verkeerde reden: Cl⁻ is de base van een sterk zuur en dus neutraal.' },
        { tekst: 'NH₄⁺ reageert zuur, dus de pH daalt; een lagere pH remt het oplossen van hydroxyapatiet.', juist: false, soort: 'laatsteStap', waarom: 'Fout in de laatste stap: H₃O⁺ neemt OH⁻ en PO₄³⁻ weg, dus hydroxyapatiet lost juist beter op.' },
        { tekst: 'NH₄⁺ is een zwakke base en neemt H₃O⁺ op; de pH stijgt en het glazuur is beschermd.', juist: false, soort: 'verwisseld', waarom: 'Zuur en base verwisseld: NH₃ is de base, NH₄⁺ het geconjugeerde zuur.' },
      ],
      rubriek: [
        { tekst: 'NH₄Cl splitst in NH₄⁺ en Cl⁻' },
        { tekst: 'NH₄⁺ = geconjugeerd zuur van de zwakke base NH₃: reageert zuur' },
        { tekst: 'Cl⁻ = base van een sterk zuur: neutraal' },
        { tekst: 'pH daalt → hydroxyapatiet lost beter op (Le Châtelier) → erosie' },
      ],
      modelantwoord: 'NH₄Cl lost op in NH₄⁺ en Cl⁻. NH₄⁺ is het geconjugeerde zuur van de zwakke base NH₃ en reageert zuur (NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺); Cl⁻ is de base van het sterke zuur HCl en reageert neutraal. De pH in de mond daalt; H₃O⁺ neemt OH⁻ en PO₄³⁻ weg, zodat hydroxyapatiet beter oplost. Het draagt dus bij aan tanderosie.',
      bron: 'Samenvatting H7, 7.7 Zouten; Z2 oude examenvraag 4 (2024-2025)',
    },
  },
  {
    id: 'ch:hand:demo-ionen-ph',
    opgave: {
      variant: 'v1',
      hoofdstuk: 'CH7',
      sectie: 'ch7-7-7-zouten',
      vaardigheid: 'zuurbase',
      moeilijkheid: 2,
      stam: 'Welke van deze ionen veranderen de pH van zuiver water als je hun zout (met een neutraal tegenion) oplost? Meerdere antwoorden kunnen juist zijn.',
      meerdereJuist: true,
      opties: [
        { tekst: 'F⁻', juist: true, waarom: 'HF is een zwak zuur, dus F⁻ is een zwakke base: de pH stijgt.' },
        { tekst: 'NH₄⁺', juist: true, waarom: 'Geconjugeerd zuur van de zwakke base NH₃: de pH daalt.' },
        { tekst: 'Cl⁻', juist: false, waarom: 'Base van het sterke zuur HCl: reageert neutraal.' },
        { tekst: 'Na⁺', juist: false, waarom: 'Alkalimetaalion: te kleine ladingsdichtheid, reageert neutraal.' },
      ],
      stappen: [
        'Bij een zout kijk je naar wat elk ion apart doet.',
        'Een anion van een zwak zuur (F⁻) is een zwakke base; een anion van een sterk zuur (Cl⁻) is neutraal.',
        'Een kation dat het zuur van een zwakke base is (NH₄⁺) reageert zuur; alkali-ionen (Na⁺) zijn neutraal.',
        'Dus F⁻ en NH₄⁺ veranderen de pH, Cl⁻ en Na⁺ niet.',
      ],
      redeneringen: [
        { tekst: 'F⁻ is de base van het zwakke zuur HF en NH₄⁺ het zuur van de zwakke base NH₃; Cl⁻ (base van een sterk zuur) en Na⁺ (alkali-ion) zijn neutraal.', juist: true },
        { tekst: 'Alle halogeniden zijn basen van sterke zuren, dus F⁻ en Cl⁻ zijn neutraal; alleen NH₄⁺ verandert de pH.', juist: false, soort: 'verwisseld', waarom: 'HF is, anders dan HCl, HBr en HI, een zwak zuur: F⁻ is wel een base.' },
        { tekst: 'Geladen deeltjes veranderen altijd de pH, dus alle vier.', juist: false, soort: 'fouteReden', waarom: 'Alleen ionen die een proton opnemen of afstaan veranderen de pH.' },
      ],
      rubriek: [
        { tekst: 'Per ion beoordelen' },
        { tekst: 'F⁻: base van het zwakke zuur HF' },
        { tekst: 'NH₄⁺: zuur van de zwakke base NH₃' },
        { tekst: 'Cl⁻ en Na⁺ neutraal (sterk zuur / alkali-ion)' },
      ],
      modelantwoord: 'F⁻ is de geconjugeerde base van het zwakke zuur HF en neemt protonen op (pH stijgt). NH₄⁺ is het geconjugeerde zuur van de zwakke base NH₃ (pH daalt). Cl⁻ komt van het sterke zuur HCl en Na⁺ is een alkali-ion met een te kleine ladingsdichtheid: beide neutraal.',
      bron: 'Samenvatting H7, 7.3 De sterkte van zuren en basen ("fluoride is belangrijk voor jullie") en 7.7 Zouten',
    },
  },
]
