# Controle Medische praktijkvoering (MPV), 18/12/2026

Controleur: alleen gelezen, gemeten en in de browser bekeken. Er is niets gewijzigd aan code of inhoud. Er is geen controle van de samenvatting tegen de slides gedaan (zo gevraagd).

## Wat is gecontroleerd

| Onderdeel | Gecontroleerd | Van |
|---|---|---|
| Vignettes (steekproef, 3 per hoofdstuk H1–H14) | 42 | 554 |
| Oude vragen, inhoudelijk tegen Z2 | 128 (alle) | 128 |
| Z2 deel B aanwezig in OUD.json | 120 rijen geteld | 120 |
| Structuur alle vignettes en oude vragen (juist-index, aantal `waarom`, dubbele opties en id's, positie van het juiste antwoord, langste optie) | 682 (alle) | 682 |
| Open vragen in detail (VIEWS-MRI, visgraat-thyreostatica, kaders-valrisico, ars-Janssens, Bengaalse man) | 5 | 48 |
| Open vragen: weggevers in Opbouw en junk-trefwoorden (script) | 48 (alle) | 48 |
| Rekengeneratoren (LR+, UK, klasse, nakans, PPW/NPW, log-odds, testveld, outcome-indicator, indicatortype, aandachtspunt, cirkels, deelcontacten) | formules en tabellen tegen H4, H5, H10, H13 | |
| Browser computer (1024 px) en gsm (375 px) | Start, Lezen H7 (2 figuren), Oefenen (een, rangschik met slepen, sorteer), Open (Blurten, Skelet, Opbouw met sleepbord), proefexamen tot uitslag, Rapport, Flashcards, Trainers | |
| Gedeelde bestanden (`git diff`) | 15 bestanden | |
| `npm run lint`, `npm test`, `npm run build`, `npm run validate` | alle vier | |

**Uitslag checks:** lint zonder fouten; build geslaagd; validate geslaagd (`mpv: 18 delen, 219 secties, 11 figuren; bank: vignettes 554, oud 128, open 48, flashcards 165, modelkaarten 31`). `npm test`: 2 à 3 time-outs, telkens in **andere** vakken (`src/vakken/biologie-thk/bank.test.ts`, `src/vakken/morfologie/gen/gen.test.ts` "stellingen per variant", 5000 ms); alle MPV-tests slagen. Geen console-fouten in de browser. Geen horizontale overloop op 375 px.

**Telling Z2 deel B:** communicatie 22, SDM 3, klinisch redeneren 22, individu en omgeving 17, diversiteit 9, EMD 13, patiëntveiligheid 10, palliatief 13, kwaliteit 11 = 120. OUD.json heeft precies 120 vragen deel B met dezelfde verdeling per thema, plus 8 van deel C. Elke vraag uit Z2 deel B is aanwezig.

**Rekenen:** de formules in `src/vakken/mpv/gen/redeneren.ts` kloppen met H5 (LR+ = sens/(1 − spec), UK = spec/(1 − sens), nakans via odds, PPW/NPW). De klasse-grenzen kloppen met de tabel in H4 › "De woordscores: van buiten te kennen" (eerst afronden; 1 niet bruikbaar, 2–5 zwak, 6–16 goed, 17–57 sterk, ≥ 58 zeer sterk; stappen 0, ½, 1, 1½, 2). Nagerekend: OUD kr-11 (1,96), kr-12 (44, sterk), kr-13 (1,4, niet bruikbaar), kr-14 (3,0 / 5,2 / 11,7: goed), kr-15 (2,1, zwak), kr-16 (nakans ±0,1 %), kr-18 (PPW 43 %): alles juist. De indicatortrainers (`gen/kwaliteit.ts`) volgen de tabel in H13 › Meten: indicatoren en H13 › Een audit: de formule. De aandachtspunt- en cirkeltrainers volgen de tabellen in H4 letterlijk.

**Steekproef inhoud:** in de 42 vignettes en de 128 oude vragen vond ik **geen fout juist antwoord** tegenover H0–H14 of Z2. Nagekeken tegen de bron onder meer: H1 Ménière-zin (H1 r. 142), H11 vermijdbare en niet-vermijdbare schade (H11 r. 50–55), H11 visgraatstappen (H11 r. 186–191), H12 spiritueel proces en dhr. A (H12 r. 166–173, 203), H13 richtlijnontwikkeling en Sackett (H13 r. 117–119), H14 Jylhä-factoren (H14 r. 21), H7 ecologisch model (H7 r. 31), H4 woordscores. Verzonnen leerstof heb ik in de steekproef niet gevonden.

## Bevindingen, op ernst

### Ernstig

Geen. Ik vond geen fout juist antwoord, geen rekenfout en geen kapotte schermen.

### Matig

1. **Oude vragen: het juiste antwoord is te vaak de langste optie** (OUD.json, vorm `een`).
   - **Wat is fout:** bij 68 van de 110 éénkeuzevragen (62 %) is het juiste antwoord de langste optie. Bij toeval zou dat ongeveer 17 % zijn; bij de vignettes is het 15 % (67/458). Vaak bevat het juiste antwoord ook nog de uitleg, en dat verklapt het. Voorbeelden: `mp-oud-b-klinisch-redeneren-21` ("Fout: transmissiegevaar is een drempelverlager; weinig besmettelijk verlaagt niets"), `mp-oud-b-emd-12` (de hele uitzonderingenlijst), `mp-oud-b-palliatief-10`, `mp-oud-b-individu-omgeving-07` ("…, geen vermijdbare sterfte"), `mp-oud-b-individu-omgeving-05` ("…, geen aandachtsprobleem"), `mp-oud-b-klinisch-redeneren-19` ("(en dus de uitsluitende kracht)"), `mp-oud-b-diversiteit-02/03`, `mp-oud-c-oud-curriculum-06`.
   - **Wat is juist:** de afleiders even lang en even gedetailleerd maken, en de uitleg naar `uitleg` verplaatsen.
   - **Bron:** telling met een script op OUD.json.
   - **Zekerheid:** hoog.

2. **Opbouw-oefening bij open vragen: de optie verklapt het onderdeel** (OPEN.json, `keuzes`; scherm `/mpv/open/:id` › Opbouw).
   - **Wat is fout:** bij "Welke uitwerking hoort bij 'Dilemma'?" begint het juiste antwoord met "Dilemma: …", en geen enkele andere optie begint zo. Dat geldt voor 61 van de 63 keuzes bij kaders, 60 van de 70 bij ars moriendi en 30 van de 120 bij de visgraat ("Kop: …", "Mens: …"). VIEWS heeft er geen (0 van de 60). In de browser gezien bij `mp-ov-kaders-valrisico`.
   - **Wat is juist:** het label vooraan in de bouwsteentekst weglaten (ook in het modelantwoord, dat nu dubbel staat: "**Kop.** Kop: …").
   - **Bron:** script op OPEN.json en een schermafdruk van Opbouw.
   - **Zekerheid:** hoog.

3. **Rooster: de trefwoorden vinken te makkelijk alles voor** (Open › Blurten en het nakijken van het proefexamen).
   - **Wat is fout:** bij `mp-ov-visgraat-schildklier` gaf het antwoord "kop probleem, betrokken, vertrouwen, beurt, discussie, mens, methode, organisatie, materiaal, verbeter, patient" (11 losse woorden, niets over de casus) **10/10 voorgevinkt**. De trefwoorden van de graten zijn alleen de graatnamen (`['mens']`, `['methode', 'protocol', …]`). Ook een algemeen VIEWS-antwoord van 30 woorden kreeg in het proefexamen 10/10. De tekst zegt wel "controleer zelf", maar de voorgevinkte score gaat zo de eindscore in.
   - **Wat is juist:** per graat ook een casusgebonden trefwoord eisen (bv. "merknam", "ontslaggesprek", "onderbezet"), of niets voorvinken.
   - **Bron:** in de browser getest.
   - **Zekerheid:** hoog.

4. **De Bengaalse man staat als type "kaders" en kan zo in het proefexamen terechtkomen** (`mp-ov-kaders-bengaals`).
   - **Wat is fout:** (a) de vraag gebruikt het model van Gastmans en Denier (H8), niet de vier ethische kaders. `kiesOpen` (`src/vakken/mpv/examen.ts`) kiest één vraag per type uit alle 11 kadersvragen, dus het proefexamen kan als "Ethisch dilemma met de vier kaders" deze vraag geven. (b) Z2 A3 en Z3 noemen het een aanvulling: "mogelijk niet meer in de leerstof" (TE_CONTROLEREN_B over mp-h8-036/039). (c) De trefwoorden zijn gewoon de eerste woorden van de zin: `['exploreerde','onderaan','irritatie','betekende']`, `['vervolg','vroeg','onderzoek','betekende']`, `['betere','aanpak','mannelijke','collega']`. "vervolg" en "betere aanpak" zijn geen leerstof. (d) Twee bouwstenen heten "Fout 1 (vervolg)" en "Betere aanpak" en zijn zo kunstmatig opgesplitst.
   - **Wat is juist:** een eigen type of label (H8, Gastmans en Denier) en uit de kaders-pool van het proefexamen halen; trefwoorden zoals "betekenis"/"perspectief"/"alternatief"/"mannelijke collega"/"chaperon".
   - **Bron:** Z2 deel A › A3, laatste rij; H0 r. 62 (de vier types).
   - **Zekerheid:** hoog voor (a) en (c), matig voor (b).

5. **De app leert over longkanker twee tegengestelde dingen.**
   - **Wat is fout:** `mp-h4-024` (staat in het proefexamen; ik kreeg hem als vraag 3) leert dat een gemetastaseerd longcarcinoom in de **binnencirkel** hoort. `mp-oud-b-klinisch-redeneren-06` (sorteer) zet "longkanker (bij een hoestvraag)" in de **buitencirkel**. Alleen de tweede vraag heeft het label te controleren. Een student die beide maakt, krijgt één van de twee fout.
   - **Wat is juist:** H4 › Fase 1 (binnencirkel = ernstig én behandelbaar, "behandelbaar = actie nodig, ook palliatief") tegenover Z2 deel B › Klinisch redeneren r. 114 ("longkanker … buitencirkel in die vraag"). Kies er één, of geef in kr-06 de uitleg uitdrukkelijk mee en laat de optie uit de sorteervraag weg.
   - **Bron:** H4, Z2 r. 114.
   - **Zekerheid:** hoog dat het tegenstrijdig is; welk antwoord het examen wil, is onzeker.

### Klein

6. **Alle 48 open vragen hebben `teControleren: true`** (OPEN.json). Daardoor staat bij elke open vraag de badge "Te controleren" en zegt het label niets meer. Het proefexamen filtert open vragen daar niet op (alleen gesloten), dus dat werkt wel. *Zekerheid: hoog.*

7. **Een vraagstam verwijst naar een intern bestand:** `mp-oud-b-individu-omgeving-13` vraagt "Wat beïnvloedt **volgens Z2** de gezondheid van het gezin het meest?". De student kent "Z2" niet. Bovendien noemt Z2 de vraag zelf "vaag". *Zekerheid: hoog.*

8. **Deelcontacten en episodes met twee verdedigbare opties:** `mp-oud-b-emd-02` (juist 4, maar 3 staat ook tussen de opties) en `mp-oud-b-emd-03` (juist 3, maar 2 staat ook tussen de opties). Z2 r. 177–178 noemt beide twijfelachtig. Beide zijn als te controleren gelabeld, dus ze komen niet in het proefexamen, wel in Oefenen als je "onzekere" aanzet. *Zekerheid: hoog.*

9. **Het bijschrift van de figuren in H7 klopt niet met de opmaak:** in `/mpv/lezen/mp7-sterfte-levensverwachting-gezonde-levensjaren` staan OMG_p017 (België) en OMG_p018 (Portugal) onder elkaar. Toch heeft elk van de twee hetzelfde bijschrift "België (links) en Portugal (rechts)". De figuren zelf kloppen met de tekst (België 10,3 / 6,9 / 4,4; Portugal 1,7 en 11,4). Beter: "België" en "Portugal" als apart bijschrift. *Zekerheid: hoog.*

10. **Het proefexamen waarschuwt niet bij onbeantwoorde vragen:** met 49 van de 50 gesloten vragen leeg ging "Indienen" meteen naar het nakijken. De score klopt wel: 0,75 × 2 % + 0,25 × 25 % = 1,6/20, zoals getoond. *Zekerheid: hoog.*

11. **Een commentaar in de code belooft iets wat de code niet doet:** `kiesOpen` in `src/vakken/mpv/examen.ts` zegt "liefst een examencasus", maar sorteert alleen op hoe vaak je een vraag al zag. Bij mijn eerste proefexamen kwam een eigen casus (Roger) in plaats van een examencasus. Het gedrag is niet fout, alleen het commentaar of de bedoeling. *Zekerheid: hoog.*

12. **`npm test` is niet groen:** er zijn time-outs in biologie-thk en morfologie. Dat heeft niets met MPV te maken, maar de testsuite faalt zo wel als geheel (wellicht door de belasting: de dev-server draaide tegelijk). *Zekerheid: matig over de oorzaak.*

## Raakt de wijziging andere vakken?

De `git diff` op de gedeelde bestanden (App.tsx, index.css, questions.ts, vakken.ts, zoek.ts, RapportPage.tsx, VakkenPage.tsx, register.ts, videos.ts, validate.ts, tests) voegt alleen toe:
- een route en een kleur;
- `"mpv"` in de unions;
- `MPV_PREFIX = "mp:"`, dat als eerste wordt nagekeken in `vakVan`. Geen ander vak gebruikt id's die met `mp:` beginnen (nagezocht);
- `isMpvExamen` in de uitsluitlijst van het anatomierapport;
- het import van de samenvatting in de globale zoekfunctie, op dezelfde manier als de andere vakken.

Ik zag geen wijziging aan het gedrag van andere vakken. *Zekerheid: hoog.*

## Niet gecontroleerd

- 512 van de 554 vignettes, 43 van de 48 open vragen in detail, de 165 flashcards en de 31 modelkaarten (behalve wat het script vond).
- De samenvatting tegen de slides (bewust niet).
- Video's (`inhoud/videos.json`, 5 video's): niet geopend.
- Modelkaarten, Grote lijn, Diagnostisch diagram en Oude examens (`/mpv/oud`): niet in de browser bekeken.
- De verdeling van het proefexamen over hoofdstukken en vaardigheden tegen EXAMENANALYSE_MPV.md.
