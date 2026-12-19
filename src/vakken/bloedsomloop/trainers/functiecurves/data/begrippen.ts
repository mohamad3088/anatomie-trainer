// Kernbegrippen van de functiecurves (H6, H7, H9, H2), elk met de juiste uitspraak en benoemde foute opties.
export type Begrip = {
  id: string
  vraag: string
  juist: string
  fouten: { tekst: string; fout: string }[]
  uitleg: string
  sectie: string
  niveau: 1 | 2 | 3
}

export const BEGRIPPEN: Begrip[] = [
  {
    id: 'assen', niveau: 1, sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen',
    vraag: 'Wat staat er op de assen als je de cardiale en de vasculaire functiecurve in één grafiek tekent?',
    juist: 'x-as: RAP (mmHg); y-as: CO of veneuze return (l/min)',
    fouten: [
      { tekst: 'x-as: CO (l/min); y-as: RAP (mmHg)', fout: 'Assen omgewisseld: de vullingsdruk (RAP) staat op de x-as, de output (CO = VR) op de y-as.' },
      { tekst: 'x-as: EDV (ml); y-as: LV-druk (mmHg)', fout: 'Dat zijn de assen van de PV-lus (H6), niet van de functiecurves.' },
      { tekst: 'x-as: tijd (s); y-as: druk (mmHg)', fout: 'Dat is een Wiggers-diagram (H5).' },
      { tekst: 'x-as: MAP (mmHg); y-as: SVR', fout: 'De functiecurves zetten de output uit tegen de vullingsdruk (RAP), niet de weerstand tegen de MAP.' },
    ],
    uitleg: 'H7: teken beide curves in één grafiek met dezelfde assen: x = RAP (± CVP, mmHg), y = CO of veneuze return (l/min). H6: alternatieven voor de x-as zijn LVEDP, LVEDV of LA-druk, voor de y-as SV of stroke work.',
  },
  {
    id: 'normaal-snijpunt', niveau: 1, sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen',
    vraag: 'Welke normaalwaarden horen bij het snijpunt van de cardiale en de vasculaire functiecurve (steady state)?',
    juist: 'CO ≈ 5 l/min bij een RAP van ± 0–2 mmHg',
    fouten: [
      { tekst: 'CO ≈ 5 l/min bij een RAP van ± 7 mmHg', fout: '7 mmHg is de MSFP: daar snijdt de vasculaire curve de x-as (VR = 0), niet het snijpunt van beide curves.' },
      { tekst: 'CO ≈ 0 l/min bij een RAP van ± 7 mmHg', fout: 'Dat is het punt bij hartstilstand (de MSFP), niet de steady state.' },
      { tekst: 'CO ≈ 25 l/min bij een RAP van ± 2 mmHg', fout: '25 l/min is de CO bij maximale inspanning (H9), niet in rust.' },
      { tekst: 'CO ≈ 5 l/min bij een RAP van ± 95 mmHg', fout: '95 mmHg is een MAP; de RAP ligt rond 0–2 mmHg.' },
    ],
    uitleg: 'Examen 2025–2026 (open vraag A): kruispunt A: CO = VR ≈ 5 l/min bij een RAP van ± 0–2 mmHg. De vasculaire curve snijdt de x-as bij de MSFP (± 7 mmHg).',
  },
  {
    id: 'msfp', niveau: 1, sectie: 'bl7-de-vasculaire-functiecurve',
    vraag: 'Waar snijdt de vasculaire functiecurve de x-as (RAP), en wat stelt dat punt voor?',
    juist: 'Bij de MSFP (± 7 mmHg): de druk die overal heerst als het hart stilstaat',
    fouten: [
      { tekst: 'Bij een RAP van 0 mmHg: daar vallen de venen dicht', fout: 'Bij negatieve RAP vallen de venen dicht en wordt de curve vlak (plateau); de x-as wordt pas bij de MSFP gesneden.' },
      { tekst: 'Bij ± 2 mmHg: het normale snijpunt met de cardiale curve', fout: 'Het snijpunt met de cardiale curve ligt bij CO ≈ 5 l/min, niet op de x-as.' },
      { tekst: 'Bij ± 25 mmHg: de druk in de a. pulmonalis', fout: 'De vasculaire curve gaat over de systemische veneuze return; ze snijdt de x-as bij de MSFP (± 7 mmHg).' },
    ],
    uitleg: 'H7: leg het hart stil: de CO wordt nul en overal stelt zich dezelfde druk in, de mean systemic filling pressure (± 7 mmHg). Dat is het punt waar de curve de RAP-as snijdt (VR = 0 bij RAP = MSFP).',
  },
  {
    id: 'msfp-bepaald', niveau: 2, sectie: 'bl7-de-vasculaire-functiecurve',
    vraag: 'Waarvan hangt de mean systemic filling pressure (MSFP) af?',
    juist: 'Van het bloedvolume en de compliantie van het hele vaatstelsel',
    fouten: [
      { tekst: 'Van de contractiliteit van het hart', fout: 'De MSFP wordt gemeten bij hartstilstand: de contractiliteit speelt geen rol (die verschuift de cardiale curve).' },
      { tekst: 'Vooral van de arteriolaire tonus', fout: 'De arteriolaire tonus draait de curve maar verandert de MSFP ± niet: de arteriolen bevatten weinig bloed.' },
      { tekst: 'Van de hartfrequentie en het slagvolume', fout: 'HR en SV bepalen de CO, niet de vullingsdruk bij stilstand.' },
    ],
    uitleg: 'H7: MSFP = bloedvolume / compliantie van het vaatstelsel. Meer volume of venoconstrictie (minder veneuze compliantie) verhoogt de MSFP.',
  },
  {
    id: 'plateau-vasculair', niveau: 1, sectie: 'bl7-de-vasculaire-functiecurve',
    vraag: 'Waarom vlakt de vasculaire functiecurve af bij een negatieve RAP?',
    juist: 'De grote venen vallen dicht (negatieve transmurale druk), zodat de veneuze return niet verder stijgt',
    fouten: [
      { tekst: 'Het hart bereikt het plateau van Frank-Starling', fout: 'Het Frank-Starling-plateau hoort bij de cardiale curve, bij hoge vullingsdruk.' },
      { tekst: 'De arteriolen trekken samen door de baroreflex', fout: 'De afvlakking is mechanisch: de venen vallen dicht, er is geen reflex voor nodig.' },
      { tekst: 'De MSFP daalt naar nul', fout: 'De MSFP hangt af van volume en compliantie, niet van de RAP.' },
    ],
    uitleg: 'H7: een hogere CO doet de RAP dalen. Bij een negatieve RAP vallen de grote venen dicht (de transmurale druk wordt negatief) en kan de veneuze return niet verder stijgen: een plateau.',
  },
  {
    id: 'plateau-cardiaal', niveau: 1, sectie: 'bl6-de-cardiale-functiecurve',
    vraag: 'Welke wet beschrijft de cardiale functiecurve en hoe ziet ze eruit?',
    juist: 'Frank-Starling: de CO stijgt eerst steil met de RAP en vlakt dan af (plateau)',
    fouten: [
      { tekst: 'Laplace: de CO daalt lineair met de RAP', fout: 'Een dalende curve is de vasculaire functiecurve; Laplace gaat over wandspanning.' },
      { tekst: 'Poiseuille: de CO stijgt met de vierde macht van de RAP', fout: 'Poiseuille beschrijft stroming door een buis, niet de pompwerking van het hart.' },
      { tekst: 'Frank-Starling: de CO blijft gelijk, wat de RAP ook is', fout: 'Volgens Frank-Starling geeft meer vulling meer output, tot aan het plateau.' },
    ],
    uitleg: 'H6: de cardiale functiecurve is de Frank-Starling-curve voor het hele hart: x = vullingsdruk (RAP), y = CO. Ze stijgt eerst steil en vlakt dan af.',
  },
  {
    id: 'helling', niveau: 2, sectie: 'bl7-de-vasculaire-functiecurve',
    vraag: 'Wat verandert de helling van de vasculaire functiecurve (rotatie) zonder de MSFP te veranderen?',
    juist: 'De arteriolaire tonus (weerstand)',
    fouten: [
      { tekst: 'Het bloedvolume', fout: 'Het bloedvolume verschuift de curve parallel (MSFP verandert).' },
      { tekst: 'De venomotortonus', fout: 'Venoconstrictie of -dilatatie verandert de veneuze compliantie en dus de MSFP: parallelle verschuiving.' },
      { tekst: 'De contractiliteit', fout: 'Contractiliteit verschuift de cardiale curve, niet de vasculaire.' },
    ],
    uitleg: 'H7: arteriolaire dilatatie laat de curve omhoog draaien (steiler), constrictie omlaag. De MSFP blijft ± gelijk. In het model is de helling −1/RVR (RVR = weerstand tegen de veneuze return).',
  },
  {
    id: 'cardiaal-verschuift', niveau: 2, sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen',
    vraag: 'Welke factor verschuift de cardiale functiecurve NIET?',
    juist: 'Het bloedvolume',
    fouten: [
      { tekst: 'De inotropie', fout: 'Inotropie verschuift wel de cardiale curve (omhoog bij ↑, omlaag bij ↓).' },
      { tekst: 'De afterload', fout: 'De afterload verschuift wel de cardiale curve (↓ afterload = omhoog).' },
      { tekst: 'De diastolische functie', fout: 'De diastolische functie verschuift wel de cardiale curve.' },
    ],
    uitleg: 'H7: de cardiale curve verschuift door inotropie, afterload en diastolische functie; de vasculaire door bloedvolume of venomotortonus en arteriolaire tonus.',
  },
  {
    id: 'vasculair-verschuift', niveau: 2, sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen',
    vraag: 'Welke factor verschuift de vasculaire functiecurve NIET?',
    juist: 'De inotropie',
    fouten: [
      { tekst: 'Het bloedvolume', fout: 'Het bloedvolume verschuift de vasculaire curve parallel.' },
      { tekst: 'De venomotortonus', fout: 'De venomotortonus verschuift de vasculaire curve parallel.' },
      { tekst: 'De arteriolaire tonus', fout: 'De arteriolaire tonus doet de vasculaire curve draaien.' },
    ],
    uitleg: 'H7: de vasculaire curve verschuift door bloedvolume of venomotortonus (parallel) en arteriolaire tonus (rotatie). Inotropie hoort bij de cardiale curve.',
  },
  {
    id: 'blijvend', niveau: 2, sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen',
    vraag: 'Hoe kan het snijpunt van de functiecurves blijvend naar een hogere CO verschuiven?',
    juist: 'Alleen door een verschuiving van (een van) de curves',
    fouten: [
      { tekst: 'Door de RAP even te verhogen', fout: 'Een tijdelijk hogere RAP geeft een onevenwicht (CO > VR) en het systeem keert vanzelf terug naar het oude snijpunt.' },
      { tekst: 'Door langs de cardiale curve te bewegen', fout: 'Op één curve bewegen zonder dat een curve verschuift is een tijdelijk onevenwicht.' },
      { tekst: 'Door de CO-sensor te prikkelen', fout: 'Er bestaat geen CO-sensor: het lichaam regelt de CO indirect.' },
    ],
    uitleg: 'H7: een blijvende verandering van CO en VR kan alleen door een verschuiving van (een van) de curves. Examen (M5): het snijpunt schuift alleen naar boven als de CO (= VR) stijgt.',
  },
  {
    id: 'onevenwicht', niveau: 3, sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen',
    vraag: 'De RAP stijgt even van 2 naar 4 mmHg zonder dat een curve verschuift. Wat gebeurt er?',
    juist: 'Het hart pompt meer weg dan er terugkomt (CO > VR): de RAP daalt terug naar het oude snijpunt',
    fouten: [
      { tekst: 'Er komt meer terug dan het hart pompt (VR > CO): de RAP stijgt verder', fout: 'Bij een hogere RAP daalt de VR (kleiner drukverschil CVP − RAP) en stijgt de CO (Frank-Starling).' },
      { tekst: 'Er ontstaat een nieuw, blijvend snijpunt bij 4 mmHg', fout: 'Zonder verschuiving van een curve keert het systeem terug naar punt A.' },
      { tekst: 'De CO daalt en de VR stijgt', fout: 'Omgekeerd: de CO stijgt (Frank-Starling), de VR daalt.' },
    ],
    uitleg: 'H7 (tijdelijk onevenwicht): volgens de cardiale curve stijgt de CO, volgens de vasculaire daalt de veneuze return. Het hart pompt meer weg dan er binnenkomt: de RAP daalt en het systeem keert terug naar A.',
  },
  {
    id: 'starling-longoedeem', niveau: 2, sectie: 'bl2-4-de-uitwisseling-van-water-het-starling-princip',
    vraag: 'Longoedeem bij linkerhartfalen: welke factor van de Starling-formule J_V = L_P[(P_c − P_if) − σ(π_c − π_if)] verandert?',
    juist: 'P_c (capillaire hydrostatische druk) is gestegen',
    fouten: [
      { tekst: 'π_c (oncotische druk van het plasma) is gedaald', fout: 'Een lagere π_c hoort bij hypoproteïnemie (nefrotisch syndroom, leverlijden), niet bij hartfalen.' },
      { tekst: 'L_P (permeabiliteit) is gestegen', fout: 'Een hogere permeabiliteit hoort bij inflammatie (ARDS, brandwonden), niet bij stuwing.' },
      { tekst: 'P_c (capillaire hydrostatische druk) is gedaald', fout: 'Richting omgekeerd: de hoge LA-druk plant zich voort naar de longcapillairen, P_c stijgt.' },
    ],
    uitleg: 'Examen 2024–2026 (open vraag C): bij linkerhartfalen stijgt de druk in het linker atrium en dus de pulmonale capillaire hydrostatische druk P_c: meer filtratie, longoedeem (H2, H9).',
  },
  {
    id: 'behandeling', niveau: 3, sectie: 'bl9-behandeling-van-acuut-hartfalen-het-snijpunt-ver',
    vraag: 'Acuut hartfalen met congestie: wat doen diuretica en venodilatatoren (NO-donoren) met de functiecurves?',
    juist: 'De vasculaire curve schuift naar links (minder volume, minder venomotortonus)',
    fouten: [
      { tekst: 'De cardiale curve gaat omhoog', fout: 'Dat doen inotropica en arteriolaire vasodilatatoren (tegen een low output).' },
      { tekst: 'De vasculaire curve schuift naar rechts', fout: 'Richting omgekeerd: congestie behandel je door de vullingsdruk te verlagen.' },
      { tekst: 'De cardiale curve zakt', fout: 'Diuretica en venodilatatoren werken op het volume en de venen, niet op de contractiliteit.' },
    ],
    uitleg: 'H9: tegen congestie: de vasculaire curve naar links (diuretica, venodilatatoren); tegen low output: de cardiale curve omhoog (inotropica, arteriolaire vasodilatatoren).',
  },
]
