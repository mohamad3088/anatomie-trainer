// De beslisregels voor het individuele zorgplan (H10, aangevuld met H6, H7, H8 en H9).
// Elke regel heeft een `bron` en een `sectie` (id in samenvatting.json). `stelPlanOp` (gen/zorgplan.ts) past ze toe
// en verwijst per onderdeel naar de regels die het resultaat bepalen. Een regel toevoegen = hier een object met
// een nieuw id + de logica in gen/zorgplan.ts + een randgeval in zorgplan.test.ts. Regel-id's nooit hernoemen.
import type { ExtraId, Hoeveelheid, Interdentaal, Kleur, Onderdeel, PastaSoort, Plan, Ppm, RecallId } from '../types'

export type Regel = {
  id: string
  onderdeel: Onderdeel
  /** de voorwaarde, in gewone woorden */
  als: string
  /** wat er dan in het plan komt */
  dan: string
  bron: string
  sectie: string
  /** de samenvatting is hier niet eenduidig: gekozen voor de veiligste lezing */
  teControleren?: string
}

export const REGELS: Regel[] = [
  // ---------- risicoclassificatie (dental traffic light) ----------
  { id: 'kleur-groen', onderdeel: 'kleur', als: 'geen actieve cariëslaesies (alleen inactieve laesies of gave vlakken)', dan: 'groen: cariës inactief of gecontroleerd', bron: 'H10 · De drie rijstroken', sectie: 'pm10-drie-rijstroken' },
  { id: 'kleur-geel', onderdeel: 'kleur', als: 'actieve laesies en de risicofactoren (plaque, fluoride, voeding) zijn aan te pakken', dan: 'geel: cariës actief, risicofactoren beïnvloedbaar', bron: 'H10 · De drie rijstroken', sectie: 'pm10-drie-rijstroken' },
  { id: 'kleur-rood-blijvend', onderdeel: 'kleur', als: 'actieve laesies en een belangrijke risicofactor is niet of moeilijk te wijzigen (droge mond door noodzakelijke medicatie, Sjögren, radiotherapie)', dan: 'rood', bron: 'H10 · De drie rijstroken', sectie: 'pm10-drie-rijstroken' },
  { id: 'kleur-rood-onbekend', onderdeel: 'kleur', als: 'actieve laesies, maar geen duidelijk aanwijsbare risicofactor', dan: 'rood, niet geel', bron: 'H10 · De drie rijstroken (Let op)', sectie: 'pm10-drie-rijstroken' },
  { id: 'kleur-rood-trouw', onderdeel: 'kleur', als: 'actieve laesies en onvoldoende therapietrouw', dan: 'rood', bron: 'H10 · De drie rijstroken', sectie: 'pm10-drie-rijstroken' },
  { id: 'kleur-suikerfrequentie', onderdeel: 'kleur', als: '6 of meer suiker- of zuurmomenten per dag', dan: 'telt als een aanwijsbare, veranderbare risicofactor (frequentie weegt zwaarder dan hoeveelheid)', bron: 'H5 · Hoeveel of hoe vaak? Frequentie wint', sectie: 'pm5-d-hoeveel-of-hoe', teControleren: 'De samenvatting geeft geen grens in aantal momenten; 6 per dag is gekozen omdat de cursus 3 tegenover 8 momenten vergelijkt.' },

  // ---------- tandpasta ----------
  { id: 'tp-tot-2', onderdeel: 'ppm', als: 'vanaf de eerste tand tot 2 jaar', dan: '1000 ppm, een rijstkorrel (0,125 g), 2× per dag', bron: 'H7 · Tandpasta volgens leeftijd (EAPD 2019)', sectie: 'pm7-tandpasta-volgens-leeftijd' },
  { id: 'tp-2-6', onderdeel: 'ppm', als: '2 tot 6 jaar', dan: '1000 ppm, een erwt (0,25 g), 2× per dag', bron: 'H7 · Tandpasta volgens leeftijd (EAPD 2019)', sectie: 'pm7-tandpasta-volgens-leeftijd' },
  { id: 'tp-2-6-risico', onderdeel: 'ppm', als: '2 tot 6 jaar met hoog cariësrisico (actieve laesies)', dan: 'meer dan 1000 ppm (bv. 1450) is ook verdedigbaar, met dezelfde kleine hoeveelheid', bron: 'H7 · Tandpasta volgens leeftijd (EAPD 2019)', sectie: 'pm7-tandpasta-volgens-leeftijd' },
  { id: 'tp-vanaf-6', onderdeel: 'ppm', als: 'vanaf 6 jaar', dan: '1450 ppm, 0,5–1 g (1–2 cm), 2× per dag', bron: 'H7 · Tandpasta volgens leeftijd (EAPD 2019)', sectie: 'pm7-tandpasta-volgens-leeftijd' },
  { id: 'tp-500', onderdeel: 'ppm', als: 'een kindertandpasta van 500 ppm', dan: 'haalt de norm van 1000 ppm niet (het oude advies is veranderd)', bron: 'H10 · De zes casussen (Lucas)', sectie: 'pm10-zes-casussen' },
  { id: 'tp-fluoridevrij', onderdeel: 'ppm', als: 'een ouder wil geen fluoride', dan: 'fluoridevrije tandpasta beschermt niet even goed (Hoge Gezondheidsraad): luisteren, de dosis uitleggen, samen kiezen', bron: 'H10 · De zes casussen (Lucas)', sectie: 'pm10-zes-casussen' },
  { id: 'tp-5000', onderdeel: 'ppm', als: 'droge mond of wortelcariës bij een volwassene', dan: '1450 ppm + extra fluoride via gel en lak; 5000 ppm heeft het beste bewijs, maar is volgens H10 in België niet op de markt', bron: 'H10 · De zes casussen (Maria)', sectie: 'pm10-zes-casussen', teControleren: 'H6 en H7 raden Maria 5000 ppm op voorschrift aan; H10 zegt dat die tandpasta in België niet op de markt is. 5000 ppm wordt daarom ook goed gerekend.' },
  { id: 'tp-spuwen', onderdeel: 'extras', als: 'altijd', dan: 'uitspuwen, niet naspoelen met water', bron: 'H10 · De preventieve gereedschapskist', sectie: 'pm10-preventieve-gereedschapskist' },
  { id: 'soort-droog', onderdeel: 'soort', als: 'droge mond', dan: 'een milde tandpasta zonder SLS (laurylsulfaat), met fluoride', bron: 'H6 · Droge mond: welke tandpasta? (Maria)', sectie: 'pm6-droge-mond-welke-tandpasta' },
  { id: 'soort-melkeiwit', onderdeel: 'soort', als: 'allergie voor koemelkeiwit', dan: 'een fluoridetandpasta zonder melkeiwit (geen caseïne of CPP-ACP)', bron: 'H10 · De zes casussen (Yasmine)', sectie: 'pm10-zes-casussen' },
  { id: 'soort-erosie', onderdeel: 'soort', als: 'erosie', dan: 'tinhoudende tandpasta (SnF₂) van 1450 ppm, weinig schurend, geen houtskool of whitening', bron: 'H10 · De zes casussen (Noor)', sectie: 'pm10-zes-casussen' },
  { id: 'soort-beugel', onderdeel: 'soort', als: 'vaste beugel met bloedend tandvlees', dan: 'bij voorkeur gestabiliseerd tinfluoride (SnF₂), ook tegen gingivitis', bron: 'H10 · De zes casussen (Sam)', sectie: 'pm10-zes-casussen' },
  { id: 'soort-gewoon', onderdeel: 'soort', als: 'geen bijzondere situatie', dan: 'een gewone fluoridetandpasta; whitening maskeert witte vlekken niet (werkt alleen op extrinsieke verkleuring)', bron: 'H6 · Whitening-tandpasta', sectie: 'pm6-whitening-tandpasta' },

  // ---------- interdentaal ----------
  { id: 'id-melkgebit', onderdeel: 'interdentaal', als: 'jong kind met normale ruimtes tussen de melktanden', dan: 'interdentaal reinigen is meestal niet nodig', bron: 'H6 · Instructie en motivatie: maak het haalbaar', sectie: 'pm6-instructie-motivatie-maak-haalbaar' },
  { id: 'id-melkmolaren', onderdeel: 'interdentaal', als: 'jong kind met cariës tussen de melkmolaren', dan: 'floss tussen de melkmolaren, 3 à 4 keer per week vóór het poetsen', bron: 'H6 · Instructie en motivatie: maak het haalbaar', sectie: 'pm6-instructie-motivatie-maak-haalbaar' },
  { id: 'id-smal', onderdeel: 'interdentaal', als: 'smal contact, de papil vult de ruimte (type I)', dan: 'tandzijde of tape', bron: 'H6 · Welk hulpmiddel voor welke ruimte?', sectie: 'pm6-welk-hulpmiddel-voor-welke' },
  { id: 'id-open', onderdeel: 'interdentaal', als: 'open ruimte, recessie of wortelcariës (type II–III)', dan: 'interdentale borsteltjes: de grootste die zonder forceren past', bron: 'H6 · Welk hulpmiddel voor welke ruimte?', sectie: 'pm6-welk-hulpmiddel-voor-welke' },
  { id: 'id-beugel', onderdeel: 'interdentaal', als: 'vaste beugel', dan: 'beugelragers en een eenbundelborstel (of superfloss) rond de brackets', bron: 'H10 · De zes casussen (Sam)', sectie: 'pm10-zes-casussen' },

  // ---------- extra maatregelen ----------
  { id: 'x-lak-actief', onderdeel: 'extras', als: 'cariësactief (geel of rood)', dan: 'fluoridelak 22.600 ppm, 2–4× per jaar (bij rood soms vaker)', bron: 'H10 · De preventieve gereedschapskist', sectie: 'pm10-preventieve-gereedschapskist' },
  { id: 'x-lak-groen', onderdeel: 'extras', als: 'groen', dan: 'geen intensieve professionele interventie; extra fluoride in de praktijk helpt ook weinig tegen erosie', bron: 'H10 · De drie rijstroken', sectie: 'pm10-drie-rijstroken' },
  { id: 'x-gel-kleuter', onderdeel: 'extras', als: 'jonger dan 6 jaar', dan: 'geen fluoridegel en geen fluoridespoeling (EAPD: pas vanaf 6 jaar)', bron: 'H7 · Extra fluoride naargelang het risico (EAPD 2019)', sectie: 'pm7-extra-fluoride-naargelang-risico' },
  { id: 'x-gel-droog', onderdeel: 'extras', als: 'droge mond (rood), vanaf 6 jaar', dan: 'fluoridegel 12.500 ppm 1× per week thuis, bovenop 1450 ppm', bron: 'H10 · De zes casussen (Maria)', sectie: 'pm10-zes-casussen' },
  { id: 'x-mallen', onderdeel: 'extras', als: 'radiotherapie van hoofd en hals (gepland of gehad)', dan: '1% neutrale NaF-gel in individuele mallen, dagelijks 5 minuten, starten vóór de bestraling en levenslang', bron: 'H10 · Bijzondere groepen (droge mond en radiotherapie)', sectie: 'pm10-bijzondere-groepen' },
  { id: 'x-spoeling-beugel', onderdeel: 'extras', als: 'vaste beugel', dan: 'dagelijks een NaF-spoeling 0,05% (226 ppm), op een ander moment dan het poetsen', bron: 'H10 · De zes casussen (Sam)', sectie: 'pm10-zes-casussen' },
  { id: 'x-cppacp-allergie', onderdeel: 'extras', als: 'allergie voor koemelkeiwit', dan: 'geen CPP-ACP (en geen lak met CPP-ACP): caseïne is een melkeiwit', bron: 'H6 · CPP-ACP (Tooth Mousse, MI Paste)', sectie: 'pm6-cpp-acp' },
  { id: 'x-cppacp', onderdeel: 'extras', als: 'witte vlekken of verhoogd risico, geen melkeiwitallergie', dan: 'CPP-ACP als aanvulling op fluoride kan (vervangt de tandpasta niet)', bron: 'H6 · CPP-ACP (Tooth Mousse, MI Paste)', sectie: 'pm6-cpp-acp' },
  { id: 'x-sealing', onderdeel: 'extras', als: 'actieve occlusale laesie die actief blijft ondanks goede instructie', dan: 'sealing (therapeutische sealant)', bron: 'H9 · Wanneer wel, wanneer niet?', sectie: 'pm9-wanneer-wel-wanneer-niet' },
  { id: 'x-sealing-eerst', onderdeel: 'extras', als: 'actieve occlusale laesie, nog geen niet-operatieve poging', dan: 'eerst niet-operatief (instructie, fluoride, voeding); sealing mag, maar is niet verplicht', bron: 'H9 · Wanneer wel, wanneer niet?', sectie: 'pm9-wanneer-wel-wanneer-niet' },
  { id: 'x-infiltratie', onderdeel: 'extras', als: 'actieve, niet-gecaviteerde approximale laesie', dan: 'infiltratie overwegen, bovenop de niet-operatieve aanpak', bron: 'H9 · Een biologische paradox', sectie: 'pm9-biologische-paradox' },
  { id: 'x-ptc-rood', onderdeel: 'extras', als: 'rood, of cariësactief met een vaste beugel', dan: 'professionele tandreiniging (PTC), in het begin om de 2–3 weken', bron: 'H10 · De drie rijstroken en de zes casussen', sectie: 'pm10-drie-rijstroken' },
  { id: 'x-ptc-groen', onderdeel: 'extras', als: 'groen (ook bij erosie)', dan: 'niet vaker professioneel reinigen: erosie ontstaat juist waar weinig biofilm is', bron: 'H6 · Praktisch advies voor Noor', sectie: 'pm6-praktisch-advies-voor-noor' },
  { id: 'x-speeksel', onderdeel: 'extras', als: 'droge mond', dan: 'speekselstimulatie of -vervanging (suikervrije kauwgom, speekselvervangende gel)', bron: 'H10 · Het plan binnen elke kleur', sectie: 'pm10-plan-binnen-elke-kleur' },
  { id: 'x-chx-lang', onderdeel: 'extras', als: 'altijd', dan: 'geen dagelijkse chloorhexidinespoeling op lange termijn (bruine verkleuring); CHX alleen kort, 10 dagen à 2 weken', bron: 'H6 · Chloorhexidine (CHX)', sectie: 'pm6-chloorhexidine' },
  { id: 'x-chx-kort', onderdeel: 'extras', als: 'uitgesproken gingivitis of een ingreep', dan: 'CHX kort (1–2 weken) kan', bron: 'H6 · Welke spoeling voor wie?', sectie: 'pm6-welke-spoeling-voor-wie' },
  { id: 'x-afsluiten', onderdeel: 'extras', als: 'een open, niet-reinigbare caviteit', dan: 'de caviteit eerst tijdelijk afsluiten, zodat de mond reinigbaar wordt', bron: 'H10 · De principes van cariësmanagement', sectie: 'pm10-principes-cariesmanagement' },
  { id: 'x-sanering', onderdeel: 'extras', als: 'radiotherapie gepland en een niet-behoudbare tand', dan: 'sanering vóór de bestraling: de tand nu extraheren (risico op osteoradionecrose)', bron: 'H10 · De zes casussen (Jan)', sectie: 'pm10-zes-casussen' },
  { id: 'x-rookstop', onderdeel: 'extras', als: 'rookt', dan: 'kort rookstopadvies volgens de 5 A\'s', bron: 'H9 · De rol van de tandarts: de 5 A\'s', sectie: 'pm9-rol-tandarts-5-as' },
  { id: 'x-mondbeschermer', onderdeel: 'extras', als: 'beoefent een contact- of collisiesport', dan: 'een mondbeschermer, ook tijdens de training', bron: 'H9 · De rol van de (kinder)tandarts', sectie: 'pm9-rol-tandarts' },
  { id: 'x-dagboek', onderdeel: 'extras', als: 'geel met meerdere actieve laesies', dan: 'het dieet systematisch uitvragen: dieetdagboek van 3–4 dagen', bron: 'H10 · Het plan binnen elke kleur', sectie: 'pm10-plan-binnen-elke-kleur' },
  { id: 'x-elektrisch', onderdeel: 'extras', als: 'beperkte handvaardigheid (artrose, stijve handen)', dan: 'een elektrische borstel of een dik handvat', bron: 'H6 · Voor wie loont elektrisch? (Maria)', sectie: 'pm6-voor-wie-loont-elektrisch' },
  { id: 'x-huisarts', onderdeel: 'extras', als: 'droge mond door medicatie', dan: 'overleg met de huisarts over minder speekselremmende medicatie', bron: 'H10 · De zes casussen (Maria)', sectie: 'pm10-zes-casussen' },
  { id: 'x-orthodontist', onderdeel: 'extras', als: 'cariësactief met een vaste beugel', dan: 'overleg met de orthodontist (blijft de patiënt actief, dan is uitgebreide orthodontie niet verantwoord)', bron: 'H10 · De zes casussen (Sam)', sectie: 'pm10-zes-casussen' },
  { id: 'x-water-nacht', onderdeel: 'extras', als: 'suikerhoudende drank in de fles \'s nachts', dan: '\'s nachts alleen water (en de fles afbouwen)', bron: 'H10 · Bijzondere groepen (ECC)', sectie: 'pm10-bijzondere-groepen' },
  { id: 'x-ouder-poetst', onderdeel: 'extras', als: 'kind jonger dan ± 8 jaar', dan: 'een volwassene poetst (na)', bron: 'H7 · Tandpasta volgens leeftijd (EAPD 2019)', sectie: 'pm7-tandpasta-volgens-leeftijd' },
  { id: 'x-wacht-zuur', onderdeel: 'extras', als: 'erosie', dan: 'niet meteen na iets zuurs poetsen: eerst spoelen met water en ± 30 minuten wachten', bron: 'H6 · Praktisch advies voor Noor', sectie: 'pm6-praktisch-advies-voor-noor' },
  { id: 'x-suiker-maaltijd', onderdeel: 'extras', als: 'frequente suikers, suikerhoudende dranken tussendoor of een nachtfles', dan: 'suiker vooral bij de maaltijden; dranken tussendoor vervangen door water', bron: 'H10 · De preventieve gereedschapskist', sectie: 'pm10-preventieve-gereedschapskist' },
  { id: 'x-geen-nood', onderdeel: 'extras', als: 'de situatie vraagt er niet om', dan: 'niet alles is voor iedereen: kies uit de gereedschapskist wat deze patiënt nodig heeft', bron: 'H10 · Individueel aangepaste strategie', sectie: 'pm10-inleiding' },

  // ---------- recall ----------
  { id: 'rc-groen', onderdeel: 'recall', als: 'groen', dan: 'mondgezondheidscontrole om de 12–24 maanden', bron: 'H10 · Wanneer zie je de patiënt terug?', sectie: 'pm10-wanneer-zie-je-patient' },
  { id: 'rc-geel', onderdeel: 'recall', als: 'geel', dan: 'correctieve fase 2–6 weken, herevaluatie na 6–9 maanden, daarna 12–24 maanden als het groen werd', bron: 'H10 · Wanneer zie je de patiënt terug?', sectie: 'pm10-wanneer-zie-je-patient' },
  { id: 'rc-rood', onderdeel: 'recall', als: 'rood', dan: 'correctieve fase 2–6 weken (PTC om de 2–3 weken), herevaluatie na 3–6 maanden, daarna blijvend korte intervallen', bron: 'H10 · Wanneer zie je de patiënt terug?', sectie: 'pm10-wanneer-zie-je-patient' },
  { id: 'rc-radiotherapie', onderdeel: 'recall', als: 'tijdens radiotherapie van hoofd en hals', dan: 'elke 2–3 weken tijdens de bestraling, daarna om de 6–8 weken', bron: 'H10 · De zes casussen (Jan) en bijzondere situaties', sectie: 'pm10-wanneer-zie-je-patient' },
  { id: 'rc-molaren', onderdeel: 'recall', als: 'kind met doorbrekende molaren', dan: '2–3× per jaar', bron: 'H10 · Wanneer zie je de patiënt terug? (bijzondere situaties)', sectie: 'pm10-wanneer-zie-je-patient' },
  { id: 'rc-kalender', onderdeel: 'recall', als: 'altijd', dan: 'het interval volgt de activiteit, niet de kalender: geen vast 6-maandenschema voor iedereen', bron: 'H10 · Wanneer zie je de patiënt terug? (Let op)', sectie: 'pm10-wanneer-zie-je-patient' },
]

export const REGEL = new Map(REGELS.map((r) => [r.id, r]))
export const regel = (id: string): Regel => {
  const r = REGEL.get(id)
  if (!r) throw new Error(`onbekende regel ${id}`)
  return r
}

// ---------- teksten voor de keuzelijsten ----------
export const KLEUR_TEKST: Record<Kleur, string> = { groen: 'groen', geel: 'geel', rood: 'rood' }
export const PPM_TEKST: Record<Ppm, string> = { 0: 'fluoridevrij', 500: '500 ppm', 1000: '1000 ppm', 1450: '1450 ppm', 5000: '5000 ppm (op voorschrift)' }
export const HOEVEELHEID_TEKST: Record<Hoeveelheid, string> = { rijstkorrel: 'een rijstkorrel', erwt: 'een erwt', borstel: '0,5–1 g (1–2 cm)' }
export const SOORT_TEKST: Record<PastaSoort, string> = {
  gewoon: 'gewone fluoridetandpasta',
  'sls-vrij': 'milde tandpasta zonder SLS',
  tinfluoride: 'tinfluoride (SnF₂)',
  'zonder-melkeiwit': 'zonder melkeiwit',
  whitening: 'whitening of houtskool',
}
export const INTERDENTAAL_TEKST: Record<Interdentaal, string> = {
  geen: 'niet nodig',
  'floss-melkmolaren': 'floss tussen de melkmolaren, 3–4× per week',
  floss: 'tandzijde of tape',
  ragers: 'interdentale borsteltjes (grootste die zonder forceren past)',
  beugel: 'beugelragers en eenbundelborstel',
}
export const RECALL_TEKST: Record<RecallId, string> = {
  groen: 'controle om de 12–24 maanden',
  geel: 'correctieve fase 2–6 weken, herevaluatie na 6–9 maanden',
  rood: 'correctieve fase 2–6 weken, herevaluatie na 3–6 maanden, daarna blijvend kort',
  radiotherapie: 'elke 2–3 weken tijdens de bestraling, daarna om de 6–8 weken',
  molaren: '2–3× per jaar zolang de molaren doorbreken',
  'zes-maanden': 'vast om de 6 maanden, zoals iedereen',
}

export type ExtraInfo = { id: ExtraId; tekst: string; groep: 'praktijk' | 'thuis' | 'advies' }
export const EXTRAS: ExtraInfo[] = [
  { id: 'lak', tekst: 'Fluoridelak 22.600 ppm, 2–4× per jaar', groep: 'praktijk' },
  { id: 'ptc', tekst: 'Professionele tandreiniging (PTC)', groep: 'praktijk' },
  { id: 'afsluiten', tekst: 'Open caviteit tijdelijk afsluiten', groep: 'praktijk' },
  { id: 'sealing', tekst: 'Sealing van de fissuur', groep: 'praktijk' },
  { id: 'infiltratie', tekst: 'Infiltratie van de approximale laesie', groep: 'praktijk' },
  { id: 'sanering', tekst: 'Niet-behoudbare tanden extraheren vóór de bestraling', groep: 'praktijk' },
  { id: 'rookstop', tekst: 'Kort rookstopadvies (5 A\'s)', groep: 'praktijk' },
  { id: 'mondbeschermer', tekst: 'Mondbeschermer voor de sport', groep: 'praktijk' },
  { id: 'huisarts', tekst: 'Overleg met de huisarts over de medicatie', groep: 'praktijk' },
  { id: 'orthodontist', tekst: 'Overleg met de orthodontist', groep: 'praktijk' },
  { id: 'gel', tekst: 'Fluoridegel 12.500 ppm, 1× per week thuis', groep: 'thuis' },
  { id: 'mallen', tekst: '1% NaF-gel in mallen, dagelijks 5 minuten', groep: 'thuis' },
  { id: 'spoeling', tekst: 'NaF-spoeling 0,05% (226 ppm) dagelijks', groep: 'thuis' },
  { id: 'cppacp', tekst: 'Remineraliserende pasta met CPP-ACP', groep: 'thuis' },
  { id: 'speeksel', tekst: 'Speekselstimulatie of speekselvervanger', groep: 'thuis' },
  { id: 'chx-kort', tekst: 'Chloorhexidinespoeling, kort (1–2 weken)', groep: 'thuis' },
  { id: 'chx-lang', tekst: 'Chloorhexidinespoeling dagelijks, op lange termijn', groep: 'thuis' },
  { id: 'elektrisch', tekst: 'Elektrische borstel of dik handvat', groep: 'thuis' },
  { id: 'dagboek', tekst: 'Dieetdagboek van 3–4 dagen', groep: 'advies' },
  { id: 'suiker-maaltijd', tekst: 'Suiker bij de maaltijden, water tussendoor', groep: 'advies' },
  { id: 'water-nacht', tekst: '\'s Nachts alleen water in de fles', groep: 'advies' },
  { id: 'ouder-poetst', tekst: 'Een volwassene poetst (na)', groep: 'advies' },
  { id: 'wacht-zuur', tekst: 'Niet meteen na iets zuurs poetsen', groep: 'advies' },
  { id: 'naspoelen', tekst: 'Na het poetsen naspoelen met water', groep: 'advies' },
]
export const EXTRA = new Map(EXTRAS.map((e) => [e.id, e]))
export const extraTekst = (id: ExtraId) => EXTRA.get(id)!.tekst

/** Het modelantwoord van één onderdeel als tekst. */
export function modelTekst(plan: Plan, o: Onderdeel): string {
  switch (o) {
    case 'kleur': return KLEUR_TEKST[plan.kleur]
    case 'ppm': return PPM_TEKST[plan.ppm] + (plan.ppmOok.length ? ` (ook goed: ${plan.ppmOok.map((p) => PPM_TEKST[p]).join(', ')})` : '')
    case 'hoeveelheid': return HOEVEELHEID_TEKST[plan.hoeveelheid]
    case 'soort': return SOORT_TEKST[plan.soort] + (plan.soortOok.length ? ` (kan ook: ${plan.soortOok.map((s) => SOORT_TEKST[s]).join(', ')})` : '')
    case 'interdentaal': return INTERDENTAAL_TEKST[plan.interdentaal]
    case 'extras': return EXTRAS.filter((e) => plan.extras[e.id] === 'nodig').map((e) => e.tekst).join('; ') || 'geen extra maatregelen'
    case 'recall': return RECALL_TEKST[plan.recall]
  }
}
