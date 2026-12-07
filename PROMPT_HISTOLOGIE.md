# Opdracht: maak van Histologie een eigen vak in de trainer — de ultieme oefen- en leeromgeving voor het histologie-examen

Je werkt verder aan mijn webapp `anatomie-trainer/` (live: https://mohamad3088.github.io/anatomie-trainer/). Lees eerst `CLAUDE.md`, `PROGRESS.md`, `OVERDRACHT.md`, `EXAMENANALYSE.md` en `EXAMENANALYSE_CELBIOLOGIE.md`, en bekijk hoe `src/vakken/celbiologie/` gebouwd is: dat is het model voor dit vak.

## Waarom
Histologie zit nu als `Hist1, Hist3–Hist9` ín het vak anatomie, met structuurkaarten en zonder één foto. Het echte examen is anders: ±20 meerkeuzevragen met giscorrectie, waarvan ongeveer de helft **fotovragen** ("histologisch preparaat → wat is dit?", "benoem de aangeduide structuur", "waarom is dit wit?", "welk secreet maakt de aangeduide cel?") en de rest **stellingen** ("welke klopt niet", combinaties "enkel 1 en 4", twee stellingen). De foto's op het examen zijn vaak een dia uit de les of een foto die erop *lijkt*. Je moet dus leren **kijken en herkennen**, en **valstrikstellingen doorzien**.

## Bronnen (alleen lezen)
- Samenvatting: `../histologie en anatomie 1/histologie/samenvatting_bron/` (`md/*.md` = volledige tekst met *(les)*, *(werkzitting)*, *!! Let op*, *!! Ezelsbruggetje*, bronnen "Bron: Hx dia N"; `fig/` = gebruikte figuren; zie `LEESMIJ.md`). Zelfde inhoud als `Samenvatting_Histologie.pdf`. **Dit is de hoofdbron.**
- Dia's: `../Toledo/Histologie_ hoorcolleges/Presentaties hoorcollege/*.pptx` (H1, H3–H9; H8 heeft één corrupte afbeelding, image27 op dia 18). Cursustekst in `.../Cursustekst/`.
- Transcripties: `../Lesopnames Toledo/Histologie/Transcripten/Les 1–7 (*.txt)`. Wat in de les gezegd werd is examenstof.
- Werkzitting: `../Toledo/Histologie_ oefenzittingen/` (`Werkzitting opdrachten SmartZoom_oplossingen.docx`, `Annotaties preparaten werkzitting histologie.pdf` met 14 geannoteerde preparaten).
- Oude examens: `bronnen/histologie/drive/` (reconstructies 2023-2024, 2024-2025, 2025-2026 geel/groen, de verzamel-doc `RECONSTRUCTIES ANA1&HISTO`, `OUDE examenvragen histologie` = oud curriculum, oefenvragen). De docx/pdf bevatten ook examenfoto's.

## Harde regels
- Werk alleen in `anatomie-trainer/`. Anatomie, biochemie en celbio mogen niet breken (inhoud, kaart-id's, voortgang). Regressietests blijven slagen.
- **Verzin niets.** Elk feit, elke stelling en elk label komt uit de samenvatting/dia's/les en heeft een `bron` (bv. `"H7 dia 16"` of `"samenvatting H7 Osteoblast"`). Twijfel → `teControleren: true` en opnemen in `TE_CONTROLEREN.md`. Waarheid van stellingen en antwoorden zit in data/code, nooit in een taalmodel op het moment zelf.
- Volg de prof: geen examenstof zijn o.a. hoofdstuk 2, kleine lettertjes in de cursus, de meeste afmetingen, monoklonaal vs polyklonaal, de lagen van de cerebrale cortex, de details van H9 die enkel in de cursus staan, de chemische structuur van hyaluronan. De tegenstrijdigheden die in de samenvatting met *!! Let op* staan, neem je over (niet "oplossen").
- **Oud curriculum** (`OUDE examenvragen histologie`) behandelt ook huid, haar, melanocyten, lumbaalpunctie, organellen: buiten onze leerstof. Neem enkel vragen op die binnen H1, H3–H9 vallen; markeer de rest en sla ze over.
- **Examenfoto's uit de reconstructies gaan nooit online** (alleen lokaal gebruiken voor analyse en om de best gelijkende dia te kiezen). Dia-foto's en werkzittingsbeelden: zet ze pas publiek nadat ik dat expliciet bevestig (vraag het me vóór de eerste push).
- Interface in het Nederlands. Na elke fase: `npm run lint`, `npm test`, `npm run build`, `npm run validate` slagen; bekijk zelf de schermen op computer- en gsm-formaat.

## Architectuur
- Nieuw vak **Histologie** naast Anatomie, Biochemie en Celbio: map `src/vakken/histologie/`, routes `/histo`, wisselaar "Histo", kaart-id's `hs:*`, hoofdstukken `HS1, HS3–HS9`, instellingen in `kv` onder `histo:*`, figuren in `public/figs-histo/`. Zelfde gedeelde kern (Dexie-schema ongewijzigd, FSRS, `VraagRunner`, planning, giscorrectie).
- Haal `Hist*` uit het vak anatomie (Leren, Oefenen, sessie, rapport, examenverdeling). Er zijn nog geen gestarte kaarten, maar migreer eventuele voortgang van `Hist*`-kaarten of documenteer waarom dat niet nodig is.
- **Overlap**: anatomie en histologie worden op hetzelfde examenmoment getoetst (anatomie 2/3, histologie 1/3). Behoud dus een **gecombineerde examensimulatie "Anatomie I + Histologie"** die vanuit beide vakken te starten is: het anatomiedeel uit het anatomievak, het histologiedeel (20 MK met giscorrectie) uit het nieuwe vak. Celbio overlapt inhoudelijk met H3 (juncties, ECM, integrinen, cytoskelet) en H1 (microscopie): dupliceer geen code, maar formuleer histologievragen volgens de histologiesamenvatting en verwijs in de uitleg eventueel naar celbio.

## Fase 0 — Examenanalyse (eerst, kort)
Analyseer alle histologievragen uit `bronnen/histologie/drive/` en schrijf `EXAMENANALYSE_HISTOLOGIE.md`: aantal vragen per zitting, aandeel fotovragen, vraagvormen, onderwerpen per hoofdstuk, **klassiekers** (vragen die meerdere jaren terugkomen, bv. satellietcellen, centrale kern, intercalaire schijven, desmosoom↔filamenten, basale membraan≠basale lamina, osteoïd/osseïne, hydroxyapatiet anorganisch, choroïdplexus vs astrocyten, elastine≠tropocollageen, vriescoupe/fixatie, inkten bij excisie, volgorde fractuurherstel, waarom vet wit is), en de valkuilen. Zet daarna in `PROGRESS.md` het plan en het datamodel en **toon me die voor je inhoud bouwt**.

## Fase 1 — Preparatenbank (de kern)
- Haal alle histologische beelden uit de pptx'en (alle dia's van H1, H3–H9) en de werkzittingsannotaties. Snij bij tot het beeld; dek ingebakken labels/legendes af met `maskers` tot na het antwoord.
- Datamodel (Zod), bv.:
  ```ts
  type Preparaat = {
    id: string; bestand: string; bron: string; hoofdstuk: string;
    weefsel: string;            // id uit de weefseltaxonomie, bv. "ep-overgangsepitheel"
    orgaan?: string; kleuring?: "H&E" | "PAS" | "Masson" | "zilver" | "orceïne" | "toluïdineblauw" | "IHC" | "EM" | string;
    doorsnede?: "dwars" | "overlangs" | "schuin"; vergroting?: "laag" | "middel" | "hoog";
    structuren: { id: string; x: number; y: number; r?: number }[];   // relatief 0–1
    maskers?: { x: number; y: number; w: number; h: number }[];
    labelsGeschat?: boolean; teControleren?: boolean;
  };
  type Weefsel = {
    id: string; naam: string; synoniemen?: string[]; hoofdstuk: string;
    kenmerken: string[];        // waaraan herken je het (incl. les-tips: "kern centraal = hartspier")
    voorkomen?: string[];       // waar in het lichaam
    lijktOp?: string[];         // lookalikes (ids)
    bron: string;
  };
  ```
  Plus structuren (osteoclast, perichondrium, territoriale matrix, myelineschede, kanaal van Havers, slijmbekercel…) met eigen id, en de 14 werkzittingspreparaten met hun opdrachten en oplossingen.
- Labeleditor (`/editor`, dev) uitbreiden zodat ik preparaatlabels en maskers kan plaatsen en nakijken.

## Fase 2 — Vraaggeneratoren (zoals celbio: `(rng, moeilijkheid) => Opgave`, 4 opties, 1 juist, `waarom` per foute optie)
Fotovragen:
1. **Wat is dit?** (weefsel/orgaan/spiertype/kliertype/kraakbeentype/epitheel). Afleiders eerst uit `lijktOp` en uit mijn persoonlijke verwarringen.
2. **Benoem de aangeduide structuur** (pijl/cirkel/nummer op de foto).
3. **Welke combinatie zie je?** ("meerlagig plaveisel + eenlagig kubisch + …", "muceuze acinus en exocriene klier").
4. **Artefact/techniek op de foto**: waarom is dit wit/leeg (xyleen bij klaring), welke kleuring, IHC-patroon nucleair/membranair/cytoplasmatisch, welke microscoop (LM/TEM/SEM).
5. **Functie/secreet van de aangeduide cel**, **waar komt dit voor**, **welk weefsel bevat het meest van deze vezels**.
6. **Lookalike-duel**: twee foto's naast elkaar, welke is welke (sereus/muceus, glad/skelet dwars, hart/skelet, hyalien/fibreus/elastisch, dens geordend/ongeordend/losmazig, urotheel/meerlagig plaveisel, compact/spongieus, wit/bruin vet, grijze/witte stof).
7. **Niet de foto onthouden**: elke fotovraag toont een deterministische variant (seed): willekeurige uitsnede, in-/uitzoomen, rotatie/spiegeling, lichte kleurverschuiving (de examenfoto's zijn soms "gelig"). Optie "detail eerst, dan uitzoomen".
8. **Kijkwijzer/beslisboom**: stap-voor-stap preparaat lezen (epitheel? lagen? vorm bovenste kernen? extraatjes? / matrix? vezels? cellen? / streping? kernpositie?), eerst met hulp, later zonder.
Kennisvragen:
9. **Stellingenmachine**: feiten als atomen met de waarheid in code (`data/feiten/*.ts`), gegroepeerd per onderwerp; vormen "welke klopt niet", "welke klopt", combinaties (I–V, "enkel 1 en 4") en twee stellingen (1/2/beide/geen). Foute stellingen ontstaan door gerichte verwisselingen die op de klassieke valkuilen lijken; elke stelling heeft een `waarom` en `bron`.
10. **Eigenschappentabellen** (`matrix`): spiertypes, kraakbeentypes, gliacellen (waar/functie/oorsprong), celjuncties (vorm/eiwit/filament/functie), klierindelingen, collageentypes, epitheeltypes ↔ voorkomen, botvormingstypes, steroïd- vs proteïnehormooncel. Vraagvormen "welke X hebben Y" (meerdere juist) en "welke combinatie is juist".
11. **Volgordes**: fractuurherstel, zones van de groeischijf, FFPE-traject, histogenese kraakbeen/lang been, myelinisatie, endo/peri/epi (spier en zenuw).
12. **Techniekcasussen H1**: biopsietypes (excisie/incisie/FNAC/CNB), inkten, fixatie (1 mm/u, verhouding), vriescoupe vs paraffine, kleuringen, resolutie/vergroting.

## Fase 3 — Oude-examenbank
Alle histologievragen binnen de leerstof uit de reconstructies (nieuw curriculum eerst, oud curriculum gemarkeerd): in eigen woorden, met juiste antwoord, `waarom` per foute optie, `sectie` naar de samenvatting en `zittingen`. Fotovragen zonder bruikbare foto koppel je aan de best gelijkende dia ("benaderde foto"). Onzekere antwoorden markeren; ontbrekende opties aanvullen en als zodanig markeren. "Klassiekers" krijgen een eigen filter.

## Fase 4 — Leren
- **Lezen**: de samenvatting per hoofdstuk met figuren, zoeken, notities, "Check jezelf" na elke sectie, de markeringen *(les)*/*!! Let op* duidelijk zichtbaar.
- **Atlas**: blader per weefsel/hoofdstuk door de preparaten; labels aan/uit, klik op een structuur voor uitleg; per weefsel de herkenningskenmerken en de lookalikes naast elkaar.
- **Werkzitting**: preparaat 1–14 als begeleide tour (opdracht → zelf zoeken → oplossing met annotatie).
- **De grote lijn** en de kijkwijzers als aparte pagina's.

## Fase 5 — Sessie, oefenen, examen, rapport
- Dagelijkse FSRS-sessie (interleaving: foto + stelling + tabel), Oefenen met filters (hoofdstuk, vaardigheid: herkennen/structuur/stellingen/techniek/volgorde, klassiekers, lookalikes, alleen fotovragen), examenplanning naar mijn examendatum.
- Examensimulatie histologie: 20 MK met giscorrectie (juist +1, fout −1/(n−1), blanco 0), ±50 % fotovragen, verdeling naar hoofdstukgewicht en naar de examenanalyse, aandeel oude vragen instelbaar, geen feedback tijdens het examen, daarna rapport met uitleg en bron. Plus de gecombineerde simulatie "Anatomie I + Histologie".
- Rapport: **verwarringsmatrix per weefselpaar**, kijkfouten vs kennisfouten, valkuilen die je blijft maken, score per hoofdstuk, voorspelling.

## Werkwijze
- Eerst Fase 0 + plan + datamodel en wacht op mijn akkoord. Daarna fases in volgorde; na elke fase een korte samenvatting in het Nederlands en een update van `PROGRESS.md` en `CLAUDE.md` (sectie Histologie, zoals bij celbio).
- Kleine keuzes beslis je zelf (noteren in `PROGRESS.md`); grote keuzes of iets met publicatie vraag je.
- Optioneel, alleen als ik het vraag: extra preparaatbeelden uit SmartZoom (ik log zelf in).
