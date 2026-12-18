# Examenanalyse Preventieve mondzorg (E0910A)

Eerste versie, 17 december 2026 (stap 1 van §8 in `PROMPT_PREVENTIEVE_MONDZORG.md`). Voor de vragenmaker, voor `klassiekers.ts` en voor de samenstelling van het proefexamen. De definitieve versie volgt in stap 8.

**Bronnen** (alleen gelezen, map `tandheelkunde/Preventieve mondzorg/`):

- **[AP]** `00 Oude examens/apollonia_preventieve_mondzorg.md`: alle oude examenvragen van 2008–2009 tot 2025–2026, door studenten gereconstrueerd (Apollonia Leuven). Het waren allemaal open vragen.
- **[H0]** tot **[H13]**: de samenvatting (`_bron_samenvatting/`). [H0] beschrijft de examenvorm van 2027.
- **[Z2]** `Z2_oefenvragen.md`: modelantwoorden voor alle oude vragen, met hoofdstukverwijzing. **[Z3]** `Z3_nietverwerkt.md`: wat niet (meer) in de leerstof zit en wat zelf aangevuld is.

**Werkwijze.** Elke vraag uit [AP] is een regel in een codeertabel: zittingen, hoofdstuk, sectiekop, onderwerp, gedoceerd of niet, niveau. Alle tellingen hieronder komen uit een script op die tabel, niet uit de hand. Wat ik zelf beoordeeld heb (hoofdstuk, sectie, onderwerp, niveau) staat onderaan bij "Te controleren" als het twijfelachtig is.

**Ids.**
- Vragen: `ex01` tot `ex106`. Dezelfde vraag in meerdere zittingen krijgt één id. Een begrip dat in de begrippenvraag stond (bv. "window of infectivity") en elders als volledige open vraag, krijgt ook één id. In de app worden dat `pm:ex:ex01` enzovoort. **Niet hernummeren**: nieuwe vragen krijgen `ex107` en verder.
- Onderwerpen: een korte slug (bv. `fluoride-tandpasta`). Eén onderwerp bundelt soms meerdere ids.
- Zittingen: `25-26` = academiejaar 2025–2026 (januari), `24-25h` = herexamen, `20-21i` = inhaalexamen, `19-20r3` = reeks 3 van dat jaar zoals [AP] ze opsomt.

**Lees dit eerst**
- De vragen zijn reconstructies: soms enkel een trefwoord ("Pittsberg"), soms ontbreekt een begrip ("…", "een onbekende zoetstof").
- In 2019–2020 en 2015–2016 staan 7 reeksen, in andere jaren 1 tot 4. Jaren met veel reeksen wegen dus zwaarder in de tellingen. Daarom staat bij de klassiekers ook het aantal **verschillende jaren** en het aantal zittingen **sinds 2019–2020**.
- `15-16r7` is een lange lijst van 25 begrippen ("kort bespreken"). Die lijst lijkt de begrippen van alle reeksen van dat jaar te bundelen (te controleren). Ze verhoogt de telling van veel begrippen met 1.
- Het examen van 2027 is **meerkeuze**; de oude vragen zijn open. Ze tonen **wat** gevraagd wordt, niet **hoe**.

## Kort samengevat

- Examen 2027: schriftelijk, **meerkeuze met giscorrectie** (+1 / 0 / −⅓), 22/01/2027 om 8u30. Aantal vragen en duur onbekend: we nemen **20 vragen** aan (te controleren). Vroeger alleen open vragen.
- **106 vragen** (61 open, 45 begrippen) uit **38 zittingen** in **14 academiejaren** (2008–2009 en 2013–2014 tot 2025–2026), samen **300 voorkomens**. **3** vragen gaan over leerstof die niet meer gedoceerd wordt. Ze vallen onder **65 onderwerpen**.
- Top 10 klassiekers (aantal zittingen): `fluoride-tandpasta` (15), `preventieniveaus` (14), `chloorhexidine` (12), `triclosan-gantrez` (10), `ijsberg` (9), `zoetstoffen` (9), `prebiotica-probiotica` (8), `window-of-infectivity` (8), `tabak` (8), `arginine` (7).
- Zwaarste hoofdstukken in de oude examens: **PM6 biofilmcontrole** (bijna een derde), **PM7 fluoride** en **PM4 biofilm en speeksel**. Fluoride is over PM6 en PM7 samen het grootste thema.
- **PM10–PM13** (individuele strategie, maatschappelijke mondzorg, organisatie) komen in de oude examens bijna alleen als begrip voor, maar zijn nu drie van de twaalf lessen: het proefexamen weegt daarom half op de oude examens en half op de lessen.
- Stijl: vooral **mechanisme en verschil uitleggen** (niveau B) en **begrippen met het verband met de mond** (A). De prof wil **concepten, geen lijstjes of jaartallen**.
- Niet meer gedoceerd: pompelmoes, ozon, sanguinaria. Het antwoord op 'CHX-lak of fluoridelak eerst?' is een eigen aanvulling.

---

## 1. Hoe het examen eruitziet

| Onderdeel | Wat de bronnen zeggen | Bron | Zekerheid |
|---|---|---|---|
| Datum | Schriftelijk, op papier, **22 januari 2027 om 8u30**. | [H0] | goed |
| Vorm 2027 | **Meerkeuze met giscorrectie**: juist **+1**, blanco **0**, fout **−⅓** (bij 4 opties). Prof. Duyck "verwacht" voor haar deel (H11–H13) ook meerkeuze. | [H0], [Z3] | goed (prof. EzEldeen); vermoeden (prof. Duyck) |
| Aantal vragen | **Niet gekend.** Het rekenvoorbeeld in [H0] gebruikt 20 vragen; we nemen standaard **20** aan. | [H0] | **te controleren** |
| Duur | **Niet gekend.** Leeg laten. | — | **te controleren** |
| Aantal opties | 4 (afgeleid uit "−⅓ bij 4 opties"). | [H0] | goed |
| Giscorrectie in de praktijk | Blind gokken tussen 4 opties is gemiddeld 0 waard. Kan je 2 opties met zekerheid schrappen, dan loont kiezen. Niet weten = blanco. | [H0] | goed |
| Vroeger (2008–2026) | Alleen **open vragen**: per zitting 3 à 5 open vragen plus één **begrippenvraag** ("max. 3 zinnen, met het verband met de mondgezondheid", 4 tot 9 begrippen). In 2022–2023: "elk antwoord max. 1 pagina". | [AP] | goed |
| Inhaal- en herexamen | Inhaal via de ombudsdienst, herexamen in de zomer. | [H0] | goed |
| Wat de prof wil | "**Geen lijstjes of jaartallen, wel concepten**" (prof. Duyck, laatste les). Jaartallen (H13) en bevoegdheidscodes staan in de samenvatting voor de volledigheid, niet om te leren. | [Z3] | goed |

**Wat dat betekent voor de vragenbank**
- Elke oude open vraag wordt 2 tot 4 MC-conceptvragen (`pm:ex:<id>.mc<n>`, §4.9). De begrippenvraag wordt telkens één MC per begrip.
- Gebruik 4 opties en toon bij het proefexamen de score met giscorrectie.
- Geen vragen naar jaartallen (Grand Rapids 1945, Apollonia 249) of naar het opsommen van lijstjes. Getallen alleen als ze een beslissing sturen (ppm, hoeveelheid tandpasta, kritische pH, mg F/kg, recall-interval).

---

## 2. Alle oude examenvragen

**106 vragen** (61 open, 45 begrippen) uit **38 zittingen** in **14 academiejaren** (2008–2009 en 2013–2014 tot 2025–2026), samen **300 voorkomens**. **3** vragen gaan over leerstof die niet meer gedoceerd wordt. Ze vallen onder **65 onderwerpen**.

Kolommen: **type** = open vraag of begrip (uit de begrippenvraag; als een begrip ook als open vraag kwam, staat het als open). **Hoofdstuk · sectie** = de kop in de samenvatting waar het antwoord staat; een tweede vindplaats staat bij de opmerking. **Gedoceerd** = staat de leerstof in H1–H13 (ja), of alleen als aanvulling in Z2 (nee = niet meer gedoceerd). **Niveau**: zie §5.

| Id | Vraag (eigen woorden) | Type | Zittingen | Hoofdstuk · sectie | Onderwerp | Gedoceerd | Niveau | Opmerking |
|---|---|---|---|---|---|---|---|---|
| `ex01` | Niveaus van preventie, met verschil en een voorbeeld (algemeen en mond) per niveau | open | 25-26, 16-17r2, 13-14r2 | PM1 · De niveaus van preventie | `preventieniveaus` | ja | B |  |
| `ex02` | Primaire preventie: begrip en voorbeelden uit mondzorg en algemene zorg | open | 19-20r1, 18-19r1, 16-17r1, 15-16r6, 14-15r1 | PM1 · De niveaus van preventie | `preventieniveaus` | ja | B | 16-17r1 vroeg het als begrip |
| `ex03` | Primaire primaire (primordiale) preventie met voorbeelden | open | 19-20r2, 18-19r4, 15-16r3, 13-14r3 | PM1 · De niveaus van preventie | `preventieniveaus` | ja | B | 13-14r3 vroeg het als begrip |
| `ex04` | Tertiaire preventie met voorbeeld uit mond- en algemene gezondheid | open | 19-20r5, 18-19r3 | PM1 · De niveaus van preventie | `preventieniveaus` | ja | B |  |
| `ex05` | De drie deelopdrachten (domeinen) van de volksgezondheid, met een voorbeeld uit de mondzorg | open | 23-24, 20-21i | PM11 · Van overleven naar welzijn | `volksgezondheid-domeinen` | ja | B | de drie domeinen staan niet als lijst in H11/H12; antwoord van Z2 volgt de opbouw H11-H13 |
| `ex06` | Polarisatiefenomeen: wat en hoe ontstaat het | open | 19-20r6, 15-16r7, 14-15r2, 13-14r1, 13-14r4 | PM3 · Het polarisatiefenomeen | `polarisatie` | ja | B | 15-16r7 en 13-14r4 als begrip |
| `ex07` | IJsbergfenomeen (Pitts-berg) bij cariës en de gevolgen voor epidemiologie en praktijk | open | 24-25h, 22-23, 20-21, 19-20r3, 18-19r2, 16-17r2, 16-17r3, 15-16r5, 13-14r3 | PM3 · Het ijsbergfenomeen (de Pitts-berg) | `ijsberg` | ja | B | 16-17r2 enkel het woord Pittsberg |
| `ex08` | Invloed van fluoridegebruik en van de veranderde behandeling op de registratie en prevalentie van cariës | open | 19-20r7, 16-17r1, 15-16r6, 14-15r1 | PM3 · Uitdagingen bij het meten van cariës | `cariesmeting` | ja | D |  |
| `ex09` | Fluoridebom (verborgen dentinelaesie) | begrip | 16-17r3, 15-16r7 | PM3 · Uitdagingen bij het meten van cariës | `cariesmeting` | ja | A |  |
| `ex10` | Waarom is betrouwbare epidemiologische informatie moeilijk te verzamelen | open | 18-19r1 | PM3 · Uitdagingen bij het meten van cariës | `cariesmeting` | ja | B |  |
| `ex11` | Observationeel onderzoek: kenmerken, en verschil cohorte tegenover case-control | open | 24-25, 24-25h, 21-22 | PM2 · Observationeel (niet-experimenteel) onderzoek | `studieopzet` | ja | B |  |
| `ex12` | Studieopzetten: prospectief/retrospectief, cross-sectioneel/longitudinaal, descriptief/analytisch | open | 19-20r7 | PM2 · Soorten epidemiologisch onderzoek | `studieopzet` | ja | B |  |
| `ex13` | Prevalentie en incidentie: kunnen ze negatief zijn | open | 15-16r2 | PM2 · Vaak gebruikte maten | `epi-maten` | ja | B |  |
| `ex14` | Criteria van Bradford Hill | open | 15-16r1 | PM2 · Causaliteit en de criteria van Bradford Hill | `causaliteit` | ja | B |  |
| `ex15` | Grand Rapids-studie: wat onderzocht, conclusie, maatregelen | open | 20-21, 19-20r1, 19-20r4, 17-18, 16-17r1, 16-17r2, 15-16r4 | PM2 · De Grand Rapids-studie (1945) | `grand-rapids` | ja | B | 20-21, 19-20r4 en 16-17r2 als begrip |
| `ex16` | Grafiek DMFT in geïndustrialiseerde landen tegenover ontwikkelingslanden | open | 08-09r1 | PM3 · Evoluties | `cariestrends` | ja | D |  |
| `ex17` | Kaartje met de graad van cariësaantasting in Vlaanderen bespreken | open | 08-09r2 | PM3 · Signal Tandmobiel® (1996–2001) | `cariestrends` | ja | D |  |
| `ex18` | Planningscommissie: wat doet ze, en effect op de mondgezondheid | open | 16-17r2 | PM13 · Contingentering en quota | `beroep-erkenning` | ja | B |  |
| `ex19` | Ontstaan van de biofilm in fasen vanaf een schoon tandoppervlak, met de rol van de verworven pellikel | open | 25-26 | PM4 · De fasen van biofilmvorming | `biofilmvorming` | ja | B |  |
| `ex20` | Tandplaque is een biofilm: eigenschappen en implicaties voor de preventie | open | 19-20r1, 17-18 | PM4 · Waarom is biofilm zo moeilijk te verwijderen? | `biofilm-eigenschappen` | ja | B |  |
| `ex21` | Dualistisch karakter (duale rol) van de dentale biofilm | open | 19-20r6, 15-16r2, 15-16r6 | PM4 · Het dualistische karakter van de biofilm | `dualistische-biofilm` | ja | B |  |
| `ex22` | Kolonisatieresistentie en impact op de mondgezondheid | open | 13-14r3 | PM4 · Is de normale mondflora nuttig? Kolonisatieresistentie | `dualistische-biofilm` | ja | B |  |
| `ex23` | Verticale en horizontale transmissie en het verband met preventie | open | 21-22, 19-20r3, 18-19r2, 15-16r5, 13-14r2, 13-14r4 | PM4 · Overdracht: verticaal en horizontaal | `transmissie` | ja | B | 21-22 en 13-14r2 als begrip 'verticale transmissie' |
| `ex24` | Window of infectivity: uitleg, effect op cariësgevoeligheid, link met preventie | open | 24-25, 23-24, 21-22, 20-21i, 19-20r5, 16-17r2, 16-17r3, 13-14r1 | PM4 · Window of infectivity | `window-of-infectivity` | ja | B | 6 van de 8 keer als begrip |
| `ex25` | Rol van het speeksel bij het neutraliseren van zuren | open | 16-17r1 | PM4 · Buffering | `speeksel` | ja | B |  |
| `ex26` | Hoe kan iemand met veel plaque cariësvrij zijn, en iemand met amper plaque (bestraling, geen speeksel) toch cariësgevoelig | open | 13-14r4, 08-09r1, 08-09r2 | PM1 · Cariës is multifactorieel | `multifactorieel` | ja | D | ook H4 'Wat als het speeksel wegvalt?' en H10 'Droge mond en radiotherapie' |
| `ex27` | Ecologische cariësbehandeling, -preventie of -bestrijding | open | 19-20r4, 18-19r2, 15-16r7, 13-14r4 | PM4 · Wanneer kantelt het evenwicht? De ecologische plaquehypothese | `ecologische-cariesbestrijding` | ja | B | 19-20r4: student noteerde 'staat nergens'; ook H6 'We sturen, we steriliseren niet' |
| `ex28` | Climax community | begrip | 20-21i, 19-20r2, 16-17r1, 15-16r7 | PM4 · De climax community | `climax-community` | ja | A |  |
| `ex29` | Streptococcus sanguinis | begrip | 17-18 | PM4 · Kolonisatie vanaf de geboorte | `biofilmvorming` | ja | A |  |
| `ex30` | Alfa-amylase | begrip | 16-17r2, 15-16r7 | PM4 · Smaak en vertering, en de dubbele rol van amylase | `speeksel` | ja | A |  |
| `ex31` | Cariësbalans | begrip | 13-14r3 | PM10 · Risicofactoren: denk als een detective | `multifactorieel` | ja | A | het woord 'cariësbalans' staat niet letterlijk in H1-H13; het idee wel (H1 'Cariës is multifactorieel', H10) |
| `ex32` | Stephan-curve | begrip | 25-26 | PM4 · De Stephan-curve | `stephan-curve` | ja | A |  |
| `ex33` | DMFT-score | begrip | 25-26 | PM3 · Hoe meet je cariës? De DMF-index | `dmf-index` | ja | A |  |
| `ex34` | Gevolgen van voeding voor mond en algemene gezondheid: lokale en andere mechanismen (anorexia, gezondheidsfreaks, sporters) | open | 19-20r6, 19-20r7, 17-18 | PM5 · G. Wie loopt extra risico? | `voeding-mondaandoeningen` | ja | B | ook H5 'B. Wat doet voeding vóór de doorbraak?' |
| `ex35` | Afwijkende gedragingen met gevolgen voor de mondgezondheid | open | 16-17r3 | PM5 · G. Wie loopt extra risico? | `voeding-mondaandoeningen` | ja | B |  |
| `ex36` | Manieren om te testen of voedsel cariogeen is | open | 15-16r1 | PM5 · Acidogeen of cariogeen? | `cariogeniteit` | ja | B |  |
| `ex37` | Waarom hangt erosie af van het soort zuur | open | 15-16r1 | PM5 · Wat maakt een drank erosief? | `erosie` | ja | B |  |
| `ex38` | Suikervervangers tegenover zoetstoffen; suikeralcoholen (sorbitol): groep, voorbeelden, cariogeniteit, (tegen)indicaties | open | 21-22, 15-16r1, 15-16r2 | PM8 · Zoetstoffen en suikervervangers | `zoetstoffen` | ja | B |  |
| `ex39` | Borstvoeding (moedermelk): rol in tandbederf en aanbevelingen | open | 19-20r3, 18-19r3, 15-16r2, 08-09r1 | PM5 · Moedermelk tegenover koemelk | `borstvoeding` | ja | C | 19-20r3 en 18-19r3 als begrip; ook H8 'Zuivel: melk, borstvoeding en plantaardige "melk"' |
| `ex40` | Adviezen aan ouders van een peuter van 2 jaar | open | 08-09r1 | PM7 · Tandpasta volgens leeftijd (EAPD 2019) | `jong-kind` | ja | C | ook H10 'Early childhood caries (ECC)' |
| `ex41` | Sojamelk | begrip | 22-23, 20-21, 19-20r4, 18-19r2, 15-16r7 | PM5 · Welke melk is het minst riskant? | `sojamelk` | ja | A |  |
| `ex42` | Prebiotica en probiotica en de link met mondgezondheid | open | 24-25, 23-24, 22-23, 20-21, 19-20r3, 18-19r3, 17-18, 16-17r1 | PM8 · Sucrosevervangers en "prebiotica" | `prebiotica-probiotica` | ja | B | 6 van de 8 keer enkel 'prebiotica' als begrip; ook H8 'Probiotica' |
| `ex43` | Poets je best voor of na het eten: voor- en nadelen en advies | open | 23-24, 20-21i, 19-20r2, 18-19r4, 16-17r3 | PM7 · Reservoirs en retentie | `poetsen-voor-na-eten` | ja | C | de samenvatting behandelt dit kort (H7 + verwijzing naar H8); de nadelen bij erosie staan bij H6 'Praktisch advies voor Noor' |
| `ex44` | Maltodextrine | begrip | 24-25 | PM8 · Glucosepolymeren (maltodextrine): behandel ze als vrije suiker | `zoetstoffen` | ja | A |  |
| `ex45` | Stevia | begrip | 24-25h, 21-22 | PM8 · Intense zoetstoffen en stevia | `zoetstoffen` | ja | A |  |
| `ex46` | Cyclamaat | begrip | 17-18 | PM8 · Intense zoetstoffen en stevia | `zoetstoffen` | ja | A |  |
| `ex47` | Een (door de student niet onthouden) zoetstof | begrip | 20-21i | PM8 · Zoetstoffen en suikervervangers | `zoetstoffen` | ja | A | welke zoetstof is onbekend |
| `ex48` | Xylitol | begrip | 19-20r1, 15-16r7 | PM8 · Xylitol: de ster | `zoetstoffen` | ja | A |  |
| `ex49` | Caseïne | begrip | 16-17r2 | PM8 · Kaas, caseïne en CPP-ACP | `cpp-acp-caseine` | ja | A |  |
| `ex50` | CPP-ACP | begrip | 21-22, 20-21i, 19-20r3, 18-19r3 | PM6 · CPP-ACP (Tooth Mousse, MI Paste) | `cpp-acp-caseine` | ja | A | ook H8 'Kaas, caseïne en CPP-ACP' |
| `ex51` | MI Paste | begrip | 15-16r7 | PM6 · CPP-ACP (Tooth Mousse, MI Paste) | `cpp-acp-caseine` | ja | A | merknaam: in vragen als 'CPP-ACP-pasta' omschrijven |
| `ex52` | Arginine: wat is het en welk effect heeft het op cariës | open | 24-25, 24-25h, 22-23, 21-22, 20-21, 19-20r5, 19-20r7 | PM6 · Twee strategieën | `arginine` | ja | B | 6 van de 7 keer als begrip; ook H4 'Cariës: een dysbiose, geen klassieke infectie' en H6 'We sturen, we steriliseren niet' |
| `ex53` | Manuele tegenover elektrische tandenborstel (en speciale borstels): voor- en nadelen, welke raad je aan | open | 19-20r1, 18-19r1, 15-16r6, 14-15r1, 14-15r2 | PM6 · Elektrisch of manueel? | `tandenborstel` | ja | C |  |
| `ex54` | Manieren van interdentale reiniging: welke is best | open | 15-16r5 | PM6 · Welk hulpmiddel voor welke ruimte? | `interdentaal` | ja | C |  |
| `ex55` | Waarom poetsen met tandpasta; is tandpasta noodzakelijk | open | 19-20r3, 18-19r4, 15-16r3 | PM6 · Is tandpasta nodig? | `tandpasta-nut` | ja | B |  |
| `ex56` | Fluorideverbindingen in tandpasta (NaF, MFP, AmF, SnF2) en verschillen tussen tandpasta's: eigenschappen, voor- en nadelen | open | 24-25, 22-23, 20-21, 19-20r4, 19-20r5, 18-19r3, 15-16r1, 15-16r4, 14-15r2 | PM6 · Welk fluoridezout? | `fluoride-tandpasta` | ja | B | ook H7 'Tandpasta: chemische compatibiliteit bepaalt het beschikbare fluoride'; bij 22-23, 20-21, 19-20r5, 18-19r3 en 15-16r1 is niet duidelijk of verbinding of concentratie bedoeld was |
| `ex57` | Fluorideconcentratie in tandpasta en cariësremming; welke concentratie wanneer aanraden | open | 13-14r1, 08-09r2 | PM7 · De concentratieladder | `fluoride-tandpasta` | ja | C | ook H7 'Hoeveel cariës voorkomt topisch fluoride?' |
| `ex58` | Verschil tussen kindertandpasta's en klassieke tandpasta's | open | 13-14r2 | PM7 · Tandpasta volgens leeftijd (EAPD 2019) | `fluoride-tandpasta` | ja | C |  |
| `ex59` | Tinfluoride (SnF2) | begrip | 21-22, 20-21i, 19-20r7 | PM6 · Welk fluoridezout? | `fluoride-tandpasta` | ja | A |  |
| `ex60` | Welke tandpasta bij mensen met xerostomie | open | 16-17r1 | PM6 · Droge mond: welke tandpasta? (Maria) | `speciale-monden` | ja | C |  |
| `ex61` | Ingrediënten in tandpasta tegen tandsteen | open | 13-14r3 | PM6 · Anti-tandsteen | `tandpasta-additieven` | ja | A |  |
| `ex62` | Gantrez | begrip | 23-24, 20-21i, 19-20r2, 19-20r7, 15-16r7 | PM6 · Geen CHX of triclosan in tandpasta? | `triclosan-gantrez` | ja | A |  |
| `ex63` | Triclosan | begrip | 19-20r5, 19-20r6, 18-19r1, 15-16r7, 14-15r1, 14-15r2 | PM6 · Geen CHX of triclosan in tandpasta? | `triclosan-gantrez` | ja | A |  |
| `ex64` | Tandpasta (NLS/SLS) en aften: verband en advies | open | 19-20r1, 19-20r5, 18-19r2, 15-16r5, 15-16r7, 13-14r2 | PM6 · Tandpasta en aften | `aften-sls` | ja | C | 19-20r1 en 15-16r7: 'NLS' als begrip |
| `ex65` | Tandpasta en homeopathie | open | 13-14r4 | PM6 · Homeopathie en tandpasta | `homeopathie` | ja | C |  |
| `ex66` | RDA-waarde | begrip | 19-20r2, 19-20r6, 18-19r1, 15-16r7, 14-15r1, 14-15r2, 13-14r1 | PM6 · Abrasiviteit: de RDA | `rda` | ja | A |  |
| `ex67` | Strontiumchloride | begrip | 15-16r7 | PM6 · Twee strategieën | `tandpasta-additieven` | ja | A |  |
| `ex68` | Miswak | begrip | 20-21, 19-20r1, 15-16r7, 13-14r1 | PM6 · Mondhygiëne is van alle tijden | `miswak` | ja | A |  |
| `ex69` | Alcohol in mondspoelmiddel: voor- en nadelen | open | 19-20r4, 18-19r3, 16-17r2, 15-16r4, 13-14r1 | PM6 · Alcohol in mondspoelingen | `alcohol-mondspoeling` | ja | B |  |
| `ex70` | Plaque-inhiberende mondspoeling | open | 15-16r3 | PM6 · Indeling volgens werking | `mondspoelingen` | ja | B |  |
| `ex71` | Chloorhexidine bij (hoog) cariësrisico: werkingsmechanisme, vormen en concentraties, techniek, indicaties en contra-indicaties | open | 24-25, 22-23, 20-21, 19-20r2, 18-19r4, 16-17r3, 15-16r3, 14-15r2, 13-14r2 | PM6 · Chloorhexidine (CHX) | `chloorhexidine` | ja | C |  |
| `ex72` | Chloorhexidinelak en fluoridelak: werking van beide, en welke breng je eerst aan | open | 24-25h, 21-22 | PM6 · Concentraties en vormen | `chx-lak-fluoridelak` | ja | D | de volgorde staat niet in de leerstof; het antwoord in Z2 is een (aanvulling) (Z3). Werking: H6 + H7 'Fluoridelak (vernis) en fluoridegel'. Z2 zegt 3x; in de Apollonia-lijst staat ze 2x |
| `ex73` | Klassieke tandpasta en CHX-spoelmiddel: interferentie en impact | open | 13-14r3 | PM6 · Geen CHX of triclosan in tandpasta? | `chloorhexidine` | ja | B |  |
| `ex74` | Cervitec (CHX-vernis) | begrip | 19-20r5, 13-14r3, 08-09r2 | PM6 · Concentraties en vormen | `chloorhexidine` | ja | A | merknaam: in vragen als 'CHX-vernis' omschrijven |
| `ex75` | Preventief advies bij een patiënt met orthodontie | open | 14-15r2 | PM10 · Orthodontie | `speciale-monden` | ja | C |  |
| `ex76` | Werkingsmechanisme van fluoride op de- en remineralisatie (kritische pH, fluorapatiet, CaF2-reservoir) en gevolgen voor het advies | open | 25-26, 19-20r7, 18-19r3, 15-16r2 | PM7 · Kernprincipe: wat doet fluoride? | `fluoride-werking` | ja | B | ook H7 'Het oplosbaarheidsdiagram: twee drempels' en 'Reservoirs en retentie' |
| `ex77` | Enolase | begrip | 17-18, 15-16r7 | PM7 · Doodt fluoride bacteriën? | `fluoride-werking` | ja | A |  |
| `ex78` | Hoge-concentratie-fluoridetoepassingen: werking, vormen, toepassing, wanneer adviseren | open | 23-24, 20-21i, 19-20r3, 16-17r3 | PM7 · Geconcentreerde topische toepassingen: het CaF₂-reservoir | `hoge-concentratie-fluoride` | ja | C | ook H7 'Fluoridelak (vernis) en fluoridegel' en 'Wanneer is meer fluoride aangewezen?' |
| `ex79` | Bronnen van fluoride(-inname) en advies | open | 19-20r6, 18-19r2, 15-16r5 | PM7 · Waar komt alle fluoride vandaan? | `fluoride-bronnen` | ja | C |  |
| `ex80` | Vichy Célestins / Grande Vichy (fluoriderijk mineraalwater, etiketregel) | begrip | 19-20r2, 15-16r7 | PM7 · Waar komt alle fluoride vandaan? | `fluoride-bronnen` | ja | A | merknaam: in vragen als 'fluoriderijk mineraalwater' omschrijven |
| `ex81` | Weg (metabolisme) van fluoride in het lichaam na inname, gevaren en implicaties voor het advies | open | 19-20r4, 18-19r1, 15-16r6, 14-15r1, 13-14r4 | PM7 · Wat doet ingeslikt fluoride? Van maag tot nier | `fluoride-metabolisme` | ja | B |  |
| `ex82` | Systemische toediening van fluoride; lokaal effect van systemische fluoridesupplementen | open | 16-17r2, 15-16r4 | PM7 · Het effect is lokaal (post-eruptief) | `fluoride-metabolisme` | ja | B | ook H7 'Tabletten, zout en melk?' |
| `ex83` | Chronische toxiciteit van fluoride: gevolgen en advies | open | 19-20r2, 15-16r3, 08-09r1 | PM7 · De bouwwerf: tandfluorose | `fluoride-toxiciteit` | ja | C | ook H7 'Chronische toxiciteit: skeletfluorose' |
| `ex84` | Acute fluoride-intoxicatie: gevolgen en maatregelen | open | 17-18 | PM7 · Acute toxiciteit | `fluoride-toxiciteit` | ja | C | ook H7 'Accidentele inname: reken in mg per kg' |
| `ex85` | Texas teeth | begrip | 20-21i, 19-20r6, 18-19r1, 15-16r7, 14-15r1, 14-15r2, 13-14r4 | PM2 · Een voorbeeld: het fluorideverhaal | `texas-teeth` | ja | A |  |
| `ex86` | Voor- en nadelen van drinkwaterfluoridering | open | 08-09r2 | PM7 · Waterfluoridering | `waterfluoridering` | ja | D |  |
| `ex87` | Sealing tegenover kunstharsinfiltratie | begrip | 25-26 | PM9 · Verzegeling (fissuursealant) | `sealing-infiltratie` | ja | B | ook H9 'Kunstharsinfiltratie (cariësinfiltratie)' |
| `ex88` | Plaqueverklikker | begrip | 25-26 | PM6 · Instructie en motivatie: maak het haalbaar | `plaqueverklikker` | ja | A | ook H10 'Plaquecontrole: de hoeksteen' |
| `ex89` | Motivational interviewing | open | 19-20r4, 18-19r2, 15-16r7, 14-15r1, 13-14r2 | PM10 · Gedragsverandering en motivational interviewing | `motivational-interviewing` | ja | B | 4 van de 5 keer als begrip |
| `ex90` | De 5 A's (korte rookstopinterventie) | begrip | 16-17r1 | PM9 · De rol van de tandarts: de 5 A's | `tabak` | ja | A |  |
| `ex91` | Passief roken / second-hand smoking | begrip | 19-20r3, 19-20r4, 18-19r2, 18-19r3, 15-16r7, 13-14r2 | PM9 · Second- en third-hand smoking | `tabak` | ja | A |  |
| `ex92` | Third-hand smoking | begrip | 21-22, 15-16r7 | PM9 · Second- en third-hand smoking | `tabak` | ja | A |  |
| `ex93` | CAMBRA | begrip | 16-17r3, 15-16r7 | PM10 · Cariësrisicosystemen | `cariesrisico-systemen` | ja | A |  |
| `ex94` | Zuigflescariës | begrip | 13-14r2 | PM5 · De nachtfles: zuigflescariës | `jong-kind` | ja | A | ook H10 'Early childhood caries (ECC)' |
| `ex95` | GERD (gastro-oesofageale reflux) | begrip | 17-18, 15-16r7 | PM5 · Reflux (GORZ) | `voeding-mondaandoeningen` | ja | A |  |
| `ex96` | Pompelmoes | begrip | 19-20r5, 13-14r1 | - · (niet in H1-H13; enkel aanvulling in Z2) | `erosie` | nee | A | niet in de leerstof 2026-2027 (Z3); verwant aan erosie (H5) |
| `ex97` | Ozon | begrip | 13-14r4 | - · (niet in H1-H13; enkel aanvulling in Z2) | `ozon` | nee | A | niet in de leerstof 2026-2027 (Z3) |
| `ex98` | Sanguinaria | begrip | 13-14r3 | - · (niet in H1-H13; enkel aanvulling in Z2) | `sanguinaria` | nee | A | niet in de leerstof 2026-2027 (Z3) |
| `ex99` | Common risk factor approach | begrip | 19-20r6, 18-19r1, 15-16r7, 14-15r1, 14-15r2, 13-14r1 | PM12 · De common risk factor approach | `common-risk-factor` | ja | B | de uitleg in H12 is een (aanvulling) (Z3); H3 en H5 verwijzen er wel naar |
| `ex100` | HIS en HES | begrip | 23-24, 21-22, 20-21i | PM11 · HES en HIS | `his-hes` | ja | A |  |
| `ex101` | RIZIV | begrip | 20-21, 19-20r7 | PM13 · Het RIZIV en de ziekenfondsen | `riziv-verzekering` | ja | A |  |
| `ex102` | NARIC | begrip | 24-25h, 22-23, 20-21, 19-20r1 | PM13 · Wetgeving en erkenning | `beroep-erkenning` | ja | A |  |
| `ex103` | Derdebetalersregeling | begrip | 16-17r1 | PM13 · Fee for service, directe betaling en derdebetalersregeling | `riziv-verzekering` | ja | A |  |
| `ex104` | Fee for service | begrip | 15-16r7 | PM13 · Fee for service, directe betaling en derdebetalersregeling | `riziv-verzekering` | ja | A |  |
| `ex105` | Apollonia | begrip | 16-17r3 | PM13 · Een korte geschiedenis | `beroep-erkenning` | ja | A | historisch weetje; prof Duyck: 'geen jaartallen' |
| `ex106` | Recall bias | begrip | 15-16r7 | PM2 · Case-control onderzoek | `studieopzet` | ja | A |  |

---

## 3. Klassiekers: onderwerpen naar hoe vaak ze terugkomen

**Zittingen** = in hoeveel van de 38 zittingen het onderwerp minstens één keer voorkwam (een zitting telt één keer, ook als er twee vragen over hetzelfde onderwerp in stonden). **Jaren** = in hoeveel verschillende academiejaren. Gesorteerd op zittingen, dan op het laatste jaar.

| # | Onderwerp (slug) | Zittingen | Jaren | Sinds 2019-20 | Laatst | Vragen |
|---|---|---|---|---|---|---|
| 1 | Fluoride in tandpasta: verbindingen en concentraties (`fluoride-tandpasta`) | 15 | 10 | 8 | 2024-2025 | ex56, ex57, ex58, ex59 |
| 2 | Niveaus van preventie (primordiaal, primair, secundair, tertiair) (`preventieniveaus`) | 14 | 7 | 4 | 2025-2026 | ex01, ex02, ex03, ex04 |
| 3 | Chloorhexidine (werking, vormen, indicaties, interacties) (`chloorhexidine`) | 12 | 10 | 5 | 2024-2025 | ex71, ex73, ex74 |
| 4 | Triclosan en Gantrez (`triclosan-gantrez`) | 10 | 6 | 6 | 2023-2024 | ex62, ex63 |
| 5 | IJsbergfenomeen (Pitts-berg) (`ijsberg`) | 9 | 8 | 4 | 2024-2025 | ex07 |
| 6 | Suikervervangers en zoetstoffen (polyolen, xylitol, stevia, maltodextrine) (`zoetstoffen`) | 9 | 6 | 5 | 2024-2025 | ex38, ex44, ex45, ex46, ex47, ex48 |
| 7 | Prebiotica en probiotica (`prebiotica-probiotica`) | 8 | 8 | 5 | 2024-2025 | ex42 |
| 8 | Window of infectivity (`window-of-infectivity`) | 8 | 7 | 5 | 2024-2025 | ex24 |
| 9 | Tabak: passief, second- en third-hand smoking, 5 A's (`tabak`) | 8 | 6 | 3 | 2021-2022 | ex90, ex91, ex92 |
| 10 | Arginine (`arginine`) | 7 | 5 | 7 | 2024-2025 | ex52 |
| 11 | Grand Rapids-studie (`grand-rapids`) | 7 | 5 | 3 | 2020-2021 | ex15 |
| 12 | Texas teeth (`texas-teeth`) | 7 | 6 | 2 | 2020-2021 | ex85 |
| 13 | Cariës meten: fluoridebom, registratie, betrouwbaarheid (`cariesmeting`) | 7 | 5 | 1 | 2019-2020 | ex08, ex09, ex10 |
| 14 | Fluoride in het lichaam en systemische toediening (`fluoride-metabolisme`) | 7 | 6 | 1 | 2019-2020 | ex81, ex82 |
| 15 | RDA-waarde (abrasiviteit) (`rda`) | 7 | 5 | 2 | 2019-2020 | ex66 |
| 16 | Werkingsmechanisme van fluoride (`fluoride-werking`) | 6 | 5 | 2 | 2025-2026 | ex76, ex77 |
| 17 | Beroep en erkenning (NARIC, Planningscommissie, Apollonia) (`beroep-erkenning`) | 6 | 5 | 4 | 2024-2025 | ex18, ex102, ex105 |
| 18 | Caseïne en CPP-ACP (`cpp-acp-caseine`) | 6 | 6 | 3 | 2021-2022 | ex49, ex50, ex51 |
| 19 | Verticale en horizontale transmissie (`transmissie`) | 6 | 5 | 2 | 2021-2022 | ex23 |
| 20 | Tandpasta (NLS/SLS) en aften (`aften-sls`) | 6 | 4 | 2 | 2019-2020 | ex64 |
| 21 | Common risk factor approach (`common-risk-factor`) | 6 | 5 | 1 | 2019-2020 | ex99 |
| 22 | Studieopzetten: observationeel, cohorte, case-control, bias (`studieopzet`) | 5 | 4 | 4 | 2024-2025 | ex11, ex12, ex106 |
| 23 | Poetsen voor of na het eten (`poetsen-voor-na-eten`) | 5 | 5 | 3 | 2023-2024 | ex43 |
| 24 | Sojamelk (`sojamelk`) | 5 | 5 | 3 | 2022-2023 | ex41 |
| 25 | Alcohol in mondspoelmiddel (`alcohol-mondspoeling`) | 5 | 5 | 1 | 2019-2020 | ex69 |
| 26 | Bronnen van fluoride (`fluoride-bronnen`) | 5 | 3 | 2 | 2019-2020 | ex79, ex80 |
| 27 | Motivational interviewing (`motivational-interviewing`) | 5 | 5 | 1 | 2019-2020 | ex89 |
| 28 | Polarisatiefenomeen (`polarisatie`) | 5 | 4 | 1 | 2019-2020 | ex06 |
| 29 | Manuele tegenover elektrische tandenborstel (`tandenborstel`) | 5 | 4 | 1 | 2019-2020 | ex53 |
| 30 | Voeding, gedrag en mondaandoeningen (eetstoornissen, reflux, sporters) (`voeding-mondaandoeningen`) | 5 | 4 | 2 | 2019-2020 | ex34, ex35, ex95 |
| 31 | Hoge-concentratie-fluoride (lak, gel, 5000 ppm) (`hoge-concentratie-fluoride`) | 4 | 4 | 3 | 2023-2024 | ex78 |
| 32 | Climax community (`climax-community`) | 4 | 4 | 2 | 2020-2021 | ex28 |
| 33 | Miswak (`miswak`) | 4 | 4 | 2 | 2020-2021 | ex68 |
| 34 | RIZIV en betaalsystemen (`riziv-verzekering`) | 4 | 4 | 2 | 2020-2021 | ex101, ex103, ex104 |
| 35 | Borstvoeding en moedermelk (`borstvoeding`) | 4 | 4 | 1 | 2019-2020 | ex39 |
| 36 | Dualistische biofilm en kolonisatieresistentie (`dualistische-biofilm`) | 4 | 3 | 1 | 2019-2020 | ex21, ex22 |
| 37 | Ecologische cariësbestrijding (`ecologische-cariesbestrijding`) | 4 | 4 | 1 | 2019-2020 | ex27 |
| 38 | Fluoridetoxiciteit (chronisch en acuut) (`fluoride-toxiciteit`) | 4 | 4 | 1 | 2019-2020 | ex83, ex84 |
| 39 | Cariës is multifactorieel (plaque is niet genoeg) (`multifactorieel`) | 4 | 2 | 0 | 2013-2014 | ex26, ex31 |
| 40 | HIS en HES (`his-hes`) | 3 | 3 | 3 | 2023-2024 | ex100 |
| 41 | Erosie en soort zuur (`erosie`) | 3 | 3 | 1 | 2019-2020 | ex37, ex96 |
| 42 | Waarom tandpasta (`tandpasta-nut`) | 3 | 3 | 1 | 2019-2020 | ex55 |
| 43 | Speeksel (buffer, amylase) (`speeksel`) | 3 | 2 | 0 | 2016-2017 | ex25, ex30 |
| 44 | Biofilmvorming en pellikel (`biofilmvorming`) | 2 | 2 | 1 | 2025-2026 | ex19, ex29 |
| 45 | CHX-lak en fluoridelak: werking en volgorde (`chx-lak-fluoridelak`) | 2 | 2 | 2 | 2024-2025 | ex72 |
| 46 | Drie domeinen van de volksgezondheid (`volksgezondheid-domeinen`) | 2 | 2 | 2 | 2023-2024 | ex05 |
| 47 | Plaque als biofilm: eigenschappen en gevolgen (`biofilm-eigenschappen`) | 2 | 2 | 1 | 2019-2020 | ex20 |
| 48 | Cariësrisicosystemen (CAMBRA) (`cariesrisico-systemen`) | 2 | 2 | 0 | 2016-2017 | ex93 |
| 49 | Speciale monden (xerostomie, orthodontie) (`speciale-monden`) | 2 | 2 | 0 | 2016-2017 | ex60, ex75 |
| 50 | Andere tandpasta-ingrediënten (tandsteen, gevoeligheid) (`tandpasta-additieven`) | 2 | 2 | 0 | 2015-2016 | ex61, ex67 |
| 51 | Jong kind: peuteradvies en zuigflescariës (`jong-kind`) | 2 | 2 | 0 | 2013-2014 | ex40, ex94 |
| 52 | Cariëstrends en -verdeling (grafiek, kaart) (`cariestrends`) | 2 | 1 | 0 | 2008-2009 | ex16, ex17 |
| 53 | DMF-index (`dmf-index`) | 1 | 1 | 1 | 2025-2026 | ex33 |
| 54 | Plaqueverklikker (`plaqueverklikker`) | 1 | 1 | 1 | 2025-2026 | ex88 |
| 55 | Sealing en kunstharsinfiltratie (`sealing-infiltratie`) | 1 | 1 | 1 | 2025-2026 | ex87 |
| 56 | Stephan-curve (`stephan-curve`) | 1 | 1 | 1 | 2025-2026 | ex32 |
| 57 | Cariogeniteit testen (acidogeen tegenover cariogeen) (`cariogeniteit`) | 1 | 1 | 0 | 2015-2016 | ex36 |
| 58 | Causaliteit (Bradford Hill) (`causaliteit`) | 1 | 1 | 0 | 2015-2016 | ex14 |
| 59 | Prevalentie en incidentie (`epi-maten`) | 1 | 1 | 0 | 2015-2016 | ex13 |
| 60 | Interdentale reiniging (`interdentaal`) | 1 | 1 | 0 | 2015-2016 | ex54 |
| 61 | Plaqueremmende mondspoelingen (`mondspoelingen`) | 1 | 1 | 0 | 2015-2016 | ex70 |
| 62 | Tandpasta en homeopathie (`homeopathie`) | 1 | 1 | 0 | 2013-2014 | ex65 |
| 63 | Ozon (`ozon`) *(niet meer gedoceerd)* | 1 | 1 | 0 | 2013-2014 | ex97 |
| 64 | Sanguinaria (`sanguinaria`) *(niet meer gedoceerd)* | 1 | 1 | 0 | 2013-2014 | ex98 |
| 65 | Drinkwaterfluoridering (`waterfluoridering`) | 1 | 1 | 0 | 2008-2009 | ex86 |

**Wat opvalt**
- **Fluoride in tandpasta** is de grootste klassieker: bijna elk jaar een vraag over de verbindingen (NaF, MFP, AmF, SnF₂) of de concentraties. Samen met de werking van fluoride, hoge-concentratietoepassingen, bronnen, metabolisme en toxiciteit is **fluoride** het grootste thema van het vak.
- **Chloorhexidine** (werking, vormen, techniek, indicaties) en de **niveaus van preventie** komen in bijna elk jaar terug, ook in de recente examens.
- De **begrippen** die steeds terugkomen: window of infectivity, prebiotica, arginine, triclosan en Gantrez, RDA, Texas teeth, sojamelk, passief roken, CPP-ACP, climax community, miswak, NARIC.
- **Recente verschuiving** (sinds 2019–2020): arginine, prebiotica, HIS en HES, NARIC, observationeel onderzoek, stevia en maltodextrine komen erbij. Oudere klassiekers (polarisatie, elektrische borstel, alcohol in mondspoeling, weg van fluoride, common risk factor, motivational interviewing) staan sinds 2020–2021 niet meer in de reconstructies.
- Het examen van **2025–2026** vroeg voor het eerst biofilmvorming met pellikel, Stephan-curve, DMFT, sealing tegenover infiltratie en de plaqueverklikker. Dat sluit aan bij de nieuwe samenvatting (H4, H9).

---

## 4. Verdeling per hoofdstuk en gewichten voor het proefexamen

**Voorkomens** = het aantal keer dat een vraag van dat hoofdstuk in een zitting stond (een vraag die in 5 zittingen stond, telt 5 keer). Het hoofdstuk is waar het antwoord in de samenvatting **in de eerste plaats** staat. `-` = niet meer gedoceerd.

| Hoofdstuk | Vragen (ids) | Voorkomens | % voorkomens | Voorkomens sinds 2019-20 | % sinds 2019-20 |
|---|---|---|---|---|---|
| PM0 | 0 | 0 | 0 % | 0 | 0 % |
| PM1 | 5 | 17 | 5.7 % | 4 | 3.3 % |
| PM2 | 7 | 21 | 7.0 % | 9 | 7.4 % |
| PM3 | 8 | 24 | 8.0 % | 7 | 5.7 % |
| PM4 | 12 | 34 | 11.3 % | 14 | 11.5 % |
| PM5 | 8 | 18 | 6.0 % | 6 | 4.9 % |
| PM6 | 24 | 87 | 29.0 % | 41 | 33.6 % |
| PM7 | 14 | 36 | 12.0 % | 12 | 9.8 % |
| PM8 | 8 | 19 | 6.3 % | 11 | 9.0 % |
| PM9 | 4 | 10 | 3.3 % | 4 | 3.3 % |
| PM10 | 4 | 9 | 3.0 % | 1 | 0.8 % |
| PM11 | 2 | 5 | 1.7 % | 5 | 4.1 % |
| PM12 | 1 | 6 | 2.0 % | 1 | 0.8 % |
| PM13 | 6 | 10 | 3.3 % | 6 | 4.9 % |
| - | 3 | 4 | 1.3 % | 1 | 0.8 % |

**Lezing**
- **PM6 biofilmcontrole** (borstels, tandpasta, spoelingen, CHX) levert bijna een derde van alle oude vragen, en sinds 2019–2020 nog meer. **PM7 fluoride** en **PM4 biofilm en speeksel** volgen. Fluoridevragen die over tandpasta gaan, staan onder PM6 (sectie "Welk fluoridezout?"); samen met PM7 is fluoride het grootste thema.
- **PM10 (individuele strategie)** komt in de oude examens bijna niet voor: verkeerslicht, recall en casussen zijn nieuw of anders gedoceerd sinds 2026–2027. Het is wel een volledige les en de kern van de zorgplan-bouwer.
- **PM11–PM13** (prof. Duyck) kwamen vroeger alleen als **begrip** (HIS/HES, NARIC, RIZIV, derdebetalersregeling, fee for service, Apollonia) en in één open vraag (drie domeinen van de volksgezondheid). Sinds 2026–2027 zijn het twee volledige lessen.
- **PM0** (examenvorm) wordt niet gevraagd.

**Voorstel voor het proefexamen (20 vragen).** Alleen op de oude examens afgaan zou PM10–PM13 bijna wegdrukken, terwijl die nu drie van de twaalf lessen zijn. Het voorstel weegt daarom **50 % het aandeel in de oude examens** (alleen leerstof die nog gedoceerd wordt) en **50 % het aandeel in de lessen** (lessentabel in [H0]; een les over twee hoofdstukken telt half voor elk).

| Hoofdstuk | Aandeel oude examens | Aandeel lessen | Gewicht (50/50) | Vragen op 20 |
|---|---|---|---|---|
| PM1 | 5.7 % | 8.3 % | 7.0 % | 1 |
| PM2 | 7.1 % | 4.2 % | 5.6 % | 1 |
| PM3 | 8.1 % | 4.2 % | 6.1 % | 1 |
| PM4 | 11.5 % | 8.3 % | 9.9 % | 2 |
| PM5 | 6.1 % | 8.3 % | 7.2 % | 1 |
| PM6 | 29.4 % | 16.7 % | 23.0 % | 5 |
| PM7 | 12.2 % | 16.7 % | 14.4 % | 3 |
| PM8 | 6.4 % | 4.2 % | 5.3 % | 1 |
| PM9 | 3.4 % | 4.2 % | 3.8 % | 1 |
| PM10 | 3.0 % | 8.3 % | 5.7 % | 1 |
| PM11 | 1.7 % | 4.2 % | 2.9 % | 1 |
| PM12 | 2.0 % | 4.2 % | 3.1 % | 1 |
| PM13 | 3.4 % | 8.3 % | 5.9 % | 1 |

Binnen een hoofdstuk kiest het proefexamen eerst uit de **klassiekers** (de bovenste onderwerpen van §3, met voorkeur voor wat sinds 2019–2020 nog terugkwam), en vult aan met de rest van de sectie. Dit is een voorstel: na het echte examen van januari 2027 bijstellen.

---

## 5. Vraagstijl en niveau

### 5a. Hoe de oude vragen gesteld werden

| Vraagvorm in de oude examens | Voorbeelden (id) | Hoe je er een MC van maakt |
|---|---|---|
| **Werkingsmechanisme + vormen + toepassing + indicaties** ("bespreek X volledig") | CHX `ex71`, hoge-concentratie-fluoride `ex78`, werking fluoride `ex76`, CHX-lak en fluoridelak `ex72` | Een MC per luik: "Waarom bindt CHX aan de tand?" (kationisch, substantiviteit); "Welke stelling over het CaF₂-reservoir klopt niet?"; casus "voor welke patiënt is een 5000 ppm-tandpasta aangewezen?" |
| **Voor- en nadelen** | alcohol in mondspoeling `ex69`, manueel/elektrisch `ex53`, voor/na het eten poetsen `ex43`, fluorideverbindingen `ex56`, drinkwaterfluoridering `ex86` | "Welke is **geen** nadeel van …?", of **twee stellingen** (beide juist / alleen I / alleen II / geen). |
| **Verschil tussen twee begrippen** | cohorte/case-control `ex11`, suikervervanger/zoetstof `ex38`, sealing/infiltratie `ex87`, HIS/HES `ex100`, verticale/horizontale transmissie `ex23` | Koppelvraag in MC-vorm: "Welke eigenschap hoort bij case-control en niet bij cohorte?" (odds ratio, retrospectief, recall bias). |
| **Advies aan een patiënt** | peuter van 2 `ex40`, orthodontie `ex75`, xerostomie `ex60`, aften `ex64`, homeopathie `ex65`, borstvoeding `ex39` | **Casus** met een vaste patiënt (Lucas, Sam, Noor, Maria, Jan, Yasmine): "Wat is het beste advies?" met plausibele maar foute opties. |
| **Paradox / redeneren** | veel plaque toch cariësvrij `ex26`, invloed van fluoride op de cariësregistratie `ex08`, prevalentie negatief? `ex13` | "Welke verklaring past het best?"; dit zijn de beste vragen op niveau D. |
| **Begrip in max. 3 zinnen + verband met mondgezondheid** | arginine `ex52`, prebiotica `ex42`, window of infectivity `ex24`, Gantrez `ex62`, RDA `ex66`, Texas teeth `ex85` | "Welke uitspraak over X klopt?" met het **verband met de mond** als kern, niet de definitie alleen. |
| **Studie of grafiek interpreteren** | Grand Rapids `ex15`, DMFT-grafiek `ex16`, kaartje Vlaanderen `ex17` | **Figuurvraag**: Stephan-curve, ijsberg, oplosbaarheidsdiagram, polarisatiecurve: "Wat toont deze figuur?" of "Wat gebeurt er bij punt B?". |
| **Rekenen** | (niet letterlijk gevraagd; acute toxiciteit `ex84` vraagt maatregelen) | Alleen waar het een beslissing stuurt: mg F/kg na inslikken van tandpasta → melk/observeren of ziekenhuis; ppm × gram. De getallen komen uit H7. |

Voor de MC-vormen in de app (zie de vraag van de gebruiker):
- **"Welke klopt niet?"** past bij de bespreek-vragen (CHX, fluoridevormen, alcohol, elektrische borstel).
- **Twee stellingen** past bij de verschilvragen en bij misvattingen (fluoride werkt systemisch, prebiotica zijn tandvriendelijk, borstvoeding geeft altijd cariës).
- **Casus** past bij de adviesvragen en bij H10 (verkeerslicht, recall), dat in de oude examens ontbreekt.
- **Rekenen**: enkel fluoride (mg/kg, ppm, hoeveelheid tandpasta per leeftijd).
- **Figuur**: Stephan-curve, ijsberg, oplosbaarheidsdiagram, polarisatie, DMFT-trend.

### 5b. Niveau A tot D

- **A** = een begrip kennen of herkennen (de meeste begrippen).
- **B** = een mechanisme of een verschil uitleggen (de meeste open vragen).
- **C** = toepassen: een advies of een keuze voor een patiënt.
- **D** = integreren of kritisch redeneren: een paradox verklaren, een studie of grafiek interpreteren.

Verdeling over de oude vragen (alleen leerstof die nog gedoceerd wordt; gewogen naar voorkomens):

| Niveau | Vragen (ids) | Voorkomens | % |
|---|---|---|---|
| A | 41 | 99 | 33.4 % |
| B | 40 | 137 | 46.3 % |
| C | 16 | 48 | 16.2 % |
| D | 6 | 12 | 4.1 % |

Het zwaartepunt ligt op **B** (mechanisme en verschil). Voor het MC-examen raad ik aan: ± 25 % A, 45 % B, 20 % C, 10 % D. Iets meer C en D dan vroeger, omdat de prof concepten wil en omdat PM10 (casussen) in de oude examens ontbreekt.

### 5c. Wat het belangrijkst is om in MC-vorm te oefenen

In volgorde van belang (frequentie in de oude examens × hoe goed het zich leent tot een conceptvraag):

1. **Fluoride in tandpasta** (`fluoride-tandpasta`): welk zout met welk schuurmiddel (NaF niet met calcium, MFP wel), SnF₂ (antibacterieel, anti-erosie, verkleuring), 1000 ppm als minimum bij kinderen, de hoeveelheid volgens leeftijd. *(PM6, PM7)*
2. **Werking van fluoride** (`fluoride-werking`): kritische pH 5,5 (hydroxyapatiet) tegenover 4,5 (fluorapatiet), lokaal en post-eruptief, het CaF₂-reservoir, "armour" is een mythe. *(PM7)*
3. **Chloorhexidine** (`chloorhexidine`, `chx-lak-fluoridelak`): kationisch, substantiviteit, inactivatie door SLS, bijwerkingen, kortdurend gebruik. *(PM6)*
4. **Preventieniveaus** (`preventieniveaus`): een maatregel bij het juiste niveau plaatsen (casus met meerdere niveaus tegelijk). *(PM1, PM12)*
5. **IJsberg en cariës meten** (`ijsberg`, `cariesmeting`, `dmf-index`): diagnostische drempel D1–D3, fluoridebom, waarom de DMF verandert zonder dat de ziekte verandert. *(PM3)*
6. **Window of infectivity en transmissie** (`window-of-infectivity`, `transmissie`): wanneer, waarom, wat de preventie bij de moeder betekent. *(PM4)*
7. **Zoetstoffen, prebiotica en melk** (`zoetstoffen`, `prebiotica-probiotica`, `sojamelk`, `borstvoeding`, `cpp-acp-caseine`): cariogeen of niet, "suikervrij" is niet altijd tandvriendelijk, acidogeen ≠ cariogeen. *(PM5, PM8)*
8. **Arginine en ecologische cariësbestrijding** (`arginine`, `ecologische-cariesbestrijding`, `dualistische-biofilm`): pH verhogen via ammoniak, sturen in plaats van steriliseren. *(PM4, PM6)*
9. **Tandpasta-ingrediënten** (`triclosan-gantrez`, `rda`, `aften-sls`): substantiviteit, lage RDA bij erosie en blootliggende wortels, SLS-vrij bij aften. *(PM6)*
10. **Hoge concentraties, bronnen en toxiciteit van fluoride** (`hoge-concentratie-fluoride`, `fluoride-bronnen`, `fluoride-metabolisme`, `fluoride-toxiciteit`): wanneer extra fluoride, inventaris van alle bronnen, rekenen in mg/kg, fluorose = hypomineralisatie. *(PM7)*
11. **Poetsen voor of na het eten** (`poetsen-voor-na-eten`): fluoridereservoir tegenover erosie. *(PM7, PM6)*
12. **Studieopzet** (`studieopzet`, `epi-maten`, `grand-rapids`): cohorte → RR, case-control → OR en recall bias; prevalentie tegenover incidentie; de conclusie van Grand Rapids (niet het jaartal). *(PM2)*
13. **Nieuwe leerstof zonder oude vragen**, die het examen van 2027 waarschijnlijk wel bevraagt: het **dental traffic light** en de recall-intervallen (PM10), sealing en infiltratie (PM9), HIS/HES en de determinanten van Lalonde (PM11), beleid en bevoegdheden (PM12), RIZIV en betaalsystemen (PM13).

**Lijstjes en jaartallen vermijden.** Vragen als "noem de 9 criteria van Bradford Hill", "in welk jaar was Grand Rapids", "wie is Apollonia" of "noem de 5 A's" omzetten naar een conceptvraag: "welk criterium is onmisbaar?" (temporaliteit), "wat toonde Grand Rapids en wat weten we nu?" (effect vooral lokaal), "wat is de bedoeling van 'Assess'?". Apollonia (`ex105`) is een weetje: lage prioriteit.

**Merknamen.** Cervitec, MI Paste, Vichy Célestins, Elmex, Gantrez en Listerine komen in oude vragen voor. In de app worden ze omschreven (CHX-vernis, CPP-ACP-pasta, fluoriderijk mineraalwater, copolymeer PVM/MA) volgens regel 7 van de prompt.

### 5d. Valkuilen die de oude vragen blootleggen

Uit de modelantwoorden in [Z2] en de *Let op*-callouts in de samenvatting; goede afleiders voor MC.

| Valkuil | Juist | Waar |
|---|---|---|
| Fluoride werkt door inbouw in het glazuur tijdens de ontwikkeling | Het effect is vooral **lokaal, post-eruptief**, tijdens de zuuraanval | PM7 "Het effect is lokaal (post-eruptief)", "Waarom "armour" een mythe is" |
| Kindertandpasta: 500 ppm volstaat | **1000 ppm** is het minimum; je beperkt de **hoeveelheid** (rijstkorrel, erwt), niet de concentratie | PM7 "Tandpasta volgens leeftijd (EAPD 2019)" |
| Acidogeen = cariogeen | Een pH-daling in de plaque (acidogeen) is niet hetzelfde als cariës veroorzaken | PM5 "Acidogeen of cariogeen?" |
| Prebiotica zijn goed voor de tanden | FOS is fermenteerbaar door plaquebacteriën | PM8 "Sucrosevervangers en "prebiotica"" |
| Sojamelk is een veilig alternatief voor koemelk | Mist caseïne, calcium en fosfaat; vaak toegevoegde suikers | PM5 "Welke melk is het minst riskant?" |
| Borstvoeding geeft cariës | Tot ± 12 maanden geen verhoogd risico; het risico zit in langdurige nachtelijke voeding | PM5 "Moedermelk tegenover koemelk" |
| CHX-spoeling meteen na het poetsen | SLS inactiveert CHX: ± 30 minuten wachten | PM6 "Geen CHX of triclosan in tandpasta?" |
| Altijd meteen na het eten poetsen | Na een **zure** maaltijd of drank eerst wachten | PM6 "Praktisch advies voor Noor", PM7 "Reservoirs en retentie" |
| Fluorose = hypoplasie | Fluorose is **hypomineralisatie** | PM7 "Hypomineralisatie is geen hypoplasie" |
| Cohorte levert een odds ratio | Cohorte → incidentie en **RR**; case-control → **OR** | PM2 "Cohortonderzoek", "Case-control onderzoek" |
| Fluoridegel = 5000 ppm | De gel bevat ± **12.500 ppm**; 5000 ppm is de tandpasta op voorschrift | PM7 "Fluoridelak (vernis) en fluoridegel" (Let op) |

---

## 6. Niet meer gedoceerd en gaten

| Id | Onderwerp | Waarom | Wat de app doet |
|---|---|---|---|
| `ex96` | Pompelmoes | Staat niet in H1–H13; alleen als *(aanvulling)* in Z2 (Z3). Verwant aan erosie (H5). | Tonen met label, niet in sessie of proefexamen |
| `ex97` | Ozon | Idem (Z3) | Idem |
| `ex98` | Sanguinaria | Idem (Z3) | Idem |
| `ex72` | CHX-lak en fluoridelak: **welke eerst** | De werking van beide staat in H6 en H7; de **volgorde** staat niet in de dia's of transcripten. Het antwoord in Z2 (eerst CHX, fluoride in een volgende zitting) is een *(aanvulling)* (Z3). | Gedoceerd, maar de MC over de volgorde `teControleren` |
| `ex99` | Common risk factor approach | Uitleg in H12 is een *(aanvulling)*; H3 en H5 verwijzen er wel naar (Z3). | Gedoceerd, `teControleren` |
| `ex05` | Drie domeinen van de volksgezondheid | Staan niet als lijst in H11–H12; het antwoord in Z2 volgt de opbouw van H11–H13. | Gedoceerd, `teControleren` |
| `ex27` | Ecologische cariësbehandeling | Een student schreef in 2019–2020 "staat nergens"; in de huidige samenvatting staat het wel (H4 ecologische plaquehypothese, H6 "We sturen, we steriliseren niet"). | Gedoceerd |

---

<!-- PMZ-RAPPORT:BEGIN (gegenereerd door scripts/pmz/rapporten.mjs; niet met de hand aanpassen) -->

## 7. Stand van de vragenbank

Gegenereerd uit de code van de site. 1741 kaarten (een kaart is een pool van varianten; een generator telt één keer), waarvan 1260 in aanmerking voor het proefexamen.

### 7a. Verdeling per hoofdstuk en vraagvorm

| Hoofdstuk | Verwarbare begrippen | Meerkeuze | Misvatting | Combinatiestelling | Mechanisme-keten | Sorteren en koppelen | Begrip (flashcard) | Open vraag (Z2) | Oud examen (open) | Etiketlezer | Zorgplan | Rekenen | Patiënt | Totaal | Proefexamen |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| H1 Inleiding: mondgezondheid en preventie | 3 | 37 | 9 | 10 | 4 |  | 19 | 2 | 5 |  |  |  |  | 89 | 61 |
| H2 Epidemiologie: basisprincipes | 4 | 51 | 8 | 8 | 1 |  | 28 | 5 | 7 |  |  | 1 |  | 113 | 72 |
| H3 Epidemiologie van mondaandoeningen | 2 | 41 | 9 | 11 | 1 | 1 | 17 | 7 | 8 |  |  |  |  | 97 | 64 |
| H4 Dentale biofilm en speeksel | 5 | 74 | 12 | 19 | 6 |  | 36 | 9 | 12 |  |  |  | 3 | 176 | 118 |
| H5 Voeding en mondgezondheid | 4 | 49 | 18 | 22 | 3 |  | 25 | 6 | 9 |  |  | 1 | 3 | 140 | 100 |
| H6 Biofilmcontrole | 8 | 109 | 24 | 30 | 3 | 3 | 41 | 15 | 26 | 1 |  |  | 7 | 267 | 182 |
| H7 Fluoride | 5 | 80 | 29 | 45 | 5 | 3 | 31 | 11 | 14 |  |  | 3 | 3 | 229 | 172 |
| H8 Preventieve maatregelen: voeding | 4 | 47 | 20 | 23 | 2 | 1 | 19 | 2 | 8 |  |  |  |  | 126 | 97 |
| H9 Overige preventieve maatregelen | 5 | 38 | 19 | 22 | 3 |  | 16 | 3 | 4 |  |  |  | 2 | 112 | 89 |
| H10 Individueel aangepaste preventieve strategie | 3 | 37 | 20 | 26 | 3 | 1 | 11 | 2 | 4 | 2 | 3 |  | 17 | 129 | 110 |
| H11 Maatschappelijke mondzorg en mondgezondheidsdata | 3 | 18 | 7 | 14 |  |  | 10 | 1 | 2 |  |  |  |  | 55 | 42 |
| H12 Mondgezondheidsbeleid, preventie en gezondheidsbevordering | 5 | 31 | 13 | 17 | 3 | 3 | 20 |  | 1 |  |  |  |  | 93 | 70 |
| H13 Organisatie van de mondzorg: de mondzorgprofessionals en de zorgverzekering | 4 | 44 | 12 | 20 | 3 | 2 | 23 | 1 | 6 |  |  |  |  | 115 | 83 |

### 7b. Dekking per sectie

Een sectie is gedekt als minstens één kaart ernaar verwijst. Secties zonder vraag zijn vaak inleidingen, leerdoelen of samenvattingen.

| Hoofdstuk | Secties | Gedekt | Zonder vraag |
|---|---:|---:|---|
| H1 | 17 | 9 | Inleiding; Waarom hebben we een mond?; De mond staat niet los van het lichaam; Van lichaam naar mond; De belangrijkste mondaandoeningen; Preventie: een historisch perspectief; Een maatschappelijk perspectief; Mogelijke examenvragen volgens de prof |
| H2 | 20 | 18 | Inleiding; Wat is epidemiologie? |
| H3 | 20 | 16 | Inleiding; Mondziekten wereldwijd; Hoe vaak?; Kwetsbare ouderen |
| H4 | 36 | 30 | Inleiding; Demineralisatie en remineralisatie; Speeksel: de onderhoudsdienst van de mond; Samenstelling; Speeksel meten in de praktijk; Take-home messages |
| H5 | 39 | 32 | Inleiding; Ondervoeding en infecties; C. Hoe wordt suiker zuur?; Welke suikers zijn cariogeen?; Welke dranken zijn veilig?; Overgewicht en obesitas; Wat neem je mee? |
| H6 | 55 | 51 | Inleiding; Elektrisch poetsen aanleren; Wie, hoe vaak, wat levert het op?; Doel en plaats |
| H7 | 55 | 47 | Inleiding; Deel 1: de herstelploeg (fluoride in de mond); Waterfluoridering: meer fluoride in de mond, niet "systemisch"; Systematische reviews, efficacy en effectiveness; Samenvatting deel 1; Deel 2: de dosis maakt het gif (fluoride in het lichaam); Gif of medicijn? Het debat; Wat neem je mee uit deel 2? |
| H8 | 18 | 17 | Mogelijke examenvragen |
| H9 | 26 | 23 | Inleiding; Waarom?; Mogelijke examenvragen |
| H10 | 29 | 24 | Inleiding; Wat doe je bij een recall?; Drie pijlers; Take-home; Mogelijke examenvragen |
| H11 | 12 | 11 | Mogelijke examenvragen |
| H12 | 16 | 13 | Inleiding; Organisatie van de mondzorg; Mogelijke examenvragen |
| H13 | 21 | 17 | Inleiding; De opleiding; Take-home; Mogelijke examenvragen |

### 7c. Te controleren

46 kaarten en 2 zorgplanregels staan op "te controleren" (geoefend met label, niet in het proefexamen). De lijst staat in TE_CONTROLEREN.md (`python scripts/te_controleren.py`).

### 7d. Oude examenonderwerpen: frequentie en dekking

Gedekt = aantal kaarten met dit onderwerp of concept (oude examenvragen zelf meegeteld).

| Onderwerp | Zittingen | Jaren | Laatst | Kaarten | Gedekt |
|---|---:|---:|---|---:|---|
| Fluoride in tandpasta: verbindingen en concentraties (`fluoride-tandpasta`) | 15 | 10 | 2024-2025 | 36 | ja |
| Niveaus van preventie (primordiaal, primair, secundair, tertiair) (`preventieniveaus`) | 14 | 7 | 2025-2026 | 35 | ja |
| Chloorhexidine (werking, vormen, indicaties, interacties) (`chloorhexidine`) | 12 | 10 | 2024-2025 | 32 | ja |
| Triclosan en Gantrez (`triclosan-gantrez`) | 10 | 6 | 2023-2024 | 12 | ja |
| IJsbergfenomeen (Pitts-berg) (`ijsberg`) | 9 | 8 | 2024-2025 | 13 | ja |
| Suikervervangers en zoetstoffen (polyolen, xylitol, stevia, maltodextrine) (`zoetstoffen`) | 9 | 6 | 2024-2025 | 41 | ja |
| Prebiotica en probiotica (`prebiotica-probiotica`) | 8 | 8 | 2024-2025 | 14 | ja |
| Window of infectivity (`window-of-infectivity`) | 8 | 7 | 2024-2025 | 10 | ja |
| Tabak: passief, second- en third-hand smoking, 5 A's (`tabak`) | 8 | 6 | 2021-2022 | 23 | ja |
| Arginine (`arginine`) | 7 | 5 | 2024-2025 | 3 | ja |
| Grand Rapids-studie (`grand-rapids`) | 7 | 5 | 2020-2021 | 11 | ja |
| Texas teeth (`texas-teeth`) | 7 | 6 | 2020-2021 | 8 | ja |
| Cariës meten: fluoridebom, registratie, betrouwbaarheid (`cariesmeting`) | 7 | 5 | 2019-2020 | 35 | ja |
| Fluoride in het lichaam en systemische toediening (`fluoride-metabolisme`) | 7 | 6 | 2019-2020 | 14 | ja |
| RDA-waarde (abrasiviteit) (`rda`) | 7 | 5 | 2019-2020 | 11 | ja |
| Werkingsmechanisme van fluoride (`fluoride-werking`) | 6 | 5 | 2025-2026 | 23 | ja |
| Beroep en erkenning (NARIC, Planningscommissie, Apollonia) (`beroep-erkenning`) | 6 | 5 | 2024-2025 | 30 | ja |
| Caseïne en CPP-ACP (`cpp-acp-caseine`) | 6 | 6 | 2021-2022 | 26 | ja |
| Verticale en horizontale transmissie (`transmissie`) | 6 | 5 | 2021-2022 | 15 | ja |
| Tandpasta (NLS/SLS) en aften (`aften-sls`) | 6 | 4 | 2019-2020 | 10 | ja |
| Common risk factor approach (`common-risk-factor`) | 6 | 5 | 2019-2020 | 9 | ja |
| Studieopzetten: observationeel, cohorte, case-control, bias (`studieopzet`) | 5 | 4 | 2024-2025 | 62 | ja |
| Poetsen voor of na het eten (`poetsen-voor-na-eten`) | 5 | 5 | 2023-2024 | 6 | ja |
| Sojamelk (`sojamelk`) | 5 | 5 | 2022-2023 | 10 | ja |
| Alcohol in mondspoelmiddel (`alcohol-mondspoeling`) | 5 | 5 | 2019-2020 | 5 | ja |
| Bronnen van fluoride (`fluoride-bronnen`) | 5 | 3 | 2019-2020 | 19 | ja |
| Motivational interviewing (`motivational-interviewing`) | 5 | 5 | 2019-2020 | 3 | ja |
| Polarisatiefenomeen (`polarisatie`) | 5 | 4 | 2019-2020 | 14 | ja |
| Manuele tegenover elektrische tandenborstel (`tandenborstel`) | 5 | 4 | 2019-2020 | 14 | ja |
| Voeding, gedrag en mondaandoeningen (eetstoornissen, reflux, sporters) (`voeding-mondaandoeningen`) | 5 | 4 | 2019-2020 | 22 | ja |
| Hoge-concentratie-fluoride (lak, gel, 5000 ppm) (`hoge-concentratie-fluoride`) | 4 | 4 | 2023-2024 | 3 | ja |
| Climax community (`climax-community`) | 4 | 4 | 2020-2021 | 6 | ja |
| Miswak (`miswak`) | 4 | 4 | 2020-2021 | 6 | ja |
| RIZIV en betaalsystemen (`riziv-verzekering`) | 4 | 4 | 2020-2021 | 43 | ja |
| Borstvoeding en moedermelk (`borstvoeding`) | 4 | 4 | 2019-2020 | 11 | ja |
| Dualistische biofilm en kolonisatieresistentie (`dualistische-biofilm`) | 4 | 3 | 2019-2020 | 16 | ja |
| Ecologische cariësbestrijding (`ecologische-cariesbestrijding`) | 4 | 4 | 2019-2020 | 20 | ja |
| Fluoridetoxiciteit (chronisch en acuut) (`fluoride-toxiciteit`) | 4 | 4 | 2019-2020 | 27 | ja |
| Cariës is multifactorieel (plaque is niet genoeg) (`multifactorieel`) | 4 | 2 | 2013-2014 | 21 | ja |
| HIS en HES (`his-hes`) | 3 | 3 | 2023-2024 | 23 | ja |
| Erosie en soort zuur (`erosie`) | 3 | 3 | 2019-2020 | 57 | ja |
| Waarom tandpasta (`tandpasta-nut`) | 3 | 3 | 2019-2020 | 9 | ja |
| Speeksel (buffer, amylase) (`speeksel`) | 3 | 2 | 2016-2017 | 43 | ja |
| Biofilmvorming en pellikel (`biofilmvorming`) | 2 | 2 | 2025-2026 | 22 | ja |
| CHX-lak en fluoridelak: werking en volgorde (`chx-lak-fluoridelak`) | 2 | 2 | 2024-2025 | 5 | ja |
| Drie domeinen van de volksgezondheid (`volksgezondheid-domeinen`) | 2 | 2 | 2023-2024 | 3 | ja |
| Plaque als biofilm: eigenschappen en gevolgen (`biofilm-eigenschappen`) | 2 | 2 | 2019-2020 | 16 | ja |
| Cariësrisicosystemen (CAMBRA) (`cariesrisico-systemen`) | 2 | 2 | 2016-2017 | 3 | ja |
| Speciale monden (xerostomie, orthodontie) (`speciale-monden`) | 2 | 2 | 2016-2017 | 21 | ja |
| Andere tandpasta-ingrediënten (tandsteen, gevoeligheid) (`tandpasta-additieven`) | 2 | 2 | 2015-2016 | 17 | ja |
| Jong kind: peuteradvies en zuigflescariës (`jong-kind`) | 2 | 2 | 2013-2014 | 12 | ja |
| Cariëstrends en -verdeling (grafiek, kaart) (`cariestrends`) | 2 | 1 | 2008-2009 | 7 | ja |
| DMF-index (`dmf-index`) | 1 | 1 | 2025-2026 | 15 | ja |
| Plaqueverklikker (`plaqueverklikker`) | 1 | 1 | 2025-2026 | 6 | ja |
| Sealing en kunstharsinfiltratie (`sealing-infiltratie`) | 1 | 1 | 2025-2026 | 8 | ja |
| Stephan-curve (`stephan-curve`) | 1 | 1 | 2025-2026 | 15 | ja |
| Cariogeniteit testen (acidogeen tegenover cariogeen) (`cariogeniteit`) | 1 | 1 | 2015-2016 | 17 | ja |
| Causaliteit (Bradford Hill) (`causaliteit`) | 1 | 1 | 2015-2016 | 11 | ja |
| Prevalentie en incidentie (`epi-maten`) | 1 | 1 | 2015-2016 | 14 | ja |
| Interdentale reiniging (`interdentaal`) | 1 | 1 | 2015-2016 | 20 | ja |
| Plaqueremmende mondspoelingen (`mondspoelingen`) | 1 | 1 | 2015-2016 | 22 | ja |
| Tandpasta en homeopathie (`homeopathie`) | 1 | 1 | 2013-2014 | 5 | ja |
| Ozon (`ozon`) | 1 | 1 | 2013-2014 | 1 | beperkt |
| Sanguinaria (`sanguinaria`) | 1 | 1 | 2013-2014 | 1 | beperkt |
| Drinkwaterfluoridering (`waterfluoridering`) | 1 | 1 | 2008-2009 | 9 | ja |

<!-- PMZ-RAPPORT:EINDE -->

## Te controleren

- **Aantal vragen en duur** van het examen van 22/01/2027: onbekend. Standaard 20 vragen aangenomen (rekenvoorbeeld H0).
- **Prof. Duyck (H11–H13)**: of haar deel ook meerkeuze is, was nog niet beslist ("ik vermoed meerkeuze", Z3).
- **`15-16r7`**: lijst van 25 begrippen; mogelijk de begrippen van alle reeksen van 2015–2016 samen. Als dat zo is, zijn die begrippen in dat jaar dubbel geteld met de reeksen 1–6 (in de reeksen 1–6 staan echter geen begrippen, dus het effect op de tellingen is klein).
- **`24-25h`**: de begrippenvraag eindigt op "…": de overige begrippen zijn onbekend.
- **`ex47`**: "een (onbekende) zoetstof" in 20-21i: welke is niet geweten.
- **`ex56`**: bij 22-23, 20-21, 19-20r5, 18-19r3 en 15-16r1 is niet duidelijk of de verbindingen of de concentraties bedoeld waren; ze staan onder de verbindingen.
- **`ex02`, `ex03`**: de begrippen "primaire preventie" (16-17r1) en "primaire primaire preventie" (13-14r3) zijn bij de open vraag gevoegd.
- **`ex31` cariësbalans**: het woord staat niet letterlijk in H1–H13, het idee wel (H1, H10). Sectiekeuze te controleren.
- **`ex43` voor of na het eten**: de samenvatting behandelt dit kort (H7 "Reservoirs en retentie", met verwijzing naar H8; het erosie-advies staat in H6). Een volledig modelantwoord staat alleen in Z2.
- **Hoofdstuktoewijzing** bij vragen die over twee hoofdstukken gaan (fluoride in tandpasta: PM6 of PM7; CPP-ACP: PM6 of PM8; borstvoeding: PM5 of PM8): telkens het eerste hoofdstuk gekozen, het tweede staat in de opmerking.
- **Z2 noemt andere aantallen** dan deze telling (bv. CHX-lak en fluoridelak "3×", ijsberg "±8×"): Z2 telt "ongeveer"; deze analyse telt per zitting uit [AP].
- **Niveau A–D** is mijn eigen inschatting per vraag.

---

## Machineleesbaar blok

Per vraag: `id`, `kort`, `type` (open/begrip), `zittingen[]`, `hoofdstuk` (`PM0`–`PM13`, `-` = niet meer in de leerstof), `sectieKop` (exacte kop in de samenvatting), `onderwerp` (slug), `nietMeerGedoceerd`, `niveau` (A–D) en waar nodig `teControleren`. Per onderwerp: `slug`, `naam`, `aantal` (zittingen), `aantalJaren`, `laatsteJaar`.

```json
{
 "vragen": [
  {
   "id": "ex01",
   "kort": "Niveaus van preventie, met verschil en een voorbeeld (algemeen en mond) per niveau",
   "type": "open",
   "zittingen": [
    "25-26",
    "16-17r2",
    "13-14r2"
   ],
   "hoofdstuk": "PM1",
   "sectieKop": "De niveaus van preventie",
   "onderwerp": "preventieniveaus",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex02",
   "kort": "Primaire preventie: begrip en voorbeelden uit mondzorg en algemene zorg",
   "type": "open",
   "zittingen": [
    "19-20r1",
    "18-19r1",
    "16-17r1",
    "15-16r6",
    "14-15r1"
   ],
   "hoofdstuk": "PM1",
   "sectieKop": "De niveaus van preventie",
   "onderwerp": "preventieniveaus",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "16-17r1 vroeg het als begrip"
  },
  {
   "id": "ex03",
   "kort": "Primaire primaire (primordiale) preventie met voorbeelden",
   "type": "open",
   "zittingen": [
    "19-20r2",
    "18-19r4",
    "15-16r3",
    "13-14r3"
   ],
   "hoofdstuk": "PM1",
   "sectieKop": "De niveaus van preventie",
   "onderwerp": "preventieniveaus",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "13-14r3 vroeg het als begrip"
  },
  {
   "id": "ex04",
   "kort": "Tertiaire preventie met voorbeeld uit mond- en algemene gezondheid",
   "type": "open",
   "zittingen": [
    "19-20r5",
    "18-19r3"
   ],
   "hoofdstuk": "PM1",
   "sectieKop": "De niveaus van preventie",
   "onderwerp": "preventieniveaus",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex05",
   "kort": "De drie deelopdrachten (domeinen) van de volksgezondheid, met een voorbeeld uit de mondzorg",
   "type": "open",
   "zittingen": [
    "23-24",
    "20-21i"
   ],
   "hoofdstuk": "PM11",
   "sectieKop": "Van overleven naar welzijn",
   "onderwerp": "volksgezondheid-domeinen",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "de drie domeinen staan niet als lijst in H11/H12; antwoord van Z2 volgt de opbouw H11-H13"
  },
  {
   "id": "ex06",
   "kort": "Polarisatiefenomeen: wat en hoe ontstaat het",
   "type": "open",
   "zittingen": [
    "19-20r6",
    "15-16r7",
    "14-15r2",
    "13-14r1",
    "13-14r4"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Het polarisatiefenomeen",
   "onderwerp": "polarisatie",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "15-16r7 en 13-14r4 als begrip"
  },
  {
   "id": "ex07",
   "kort": "IJsbergfenomeen (Pitts-berg) bij cariës en de gevolgen voor epidemiologie en praktijk",
   "type": "open",
   "zittingen": [
    "24-25h",
    "22-23",
    "20-21",
    "19-20r3",
    "18-19r2",
    "16-17r2",
    "16-17r3",
    "15-16r5",
    "13-14r3"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Het ijsbergfenomeen (de Pitts-berg)",
   "onderwerp": "ijsberg",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "16-17r2 enkel het woord Pittsberg"
  },
  {
   "id": "ex08",
   "kort": "Invloed van fluoridegebruik en van de veranderde behandeling op de registratie en prevalentie van cariës",
   "type": "open",
   "zittingen": [
    "19-20r7",
    "16-17r1",
    "15-16r6",
    "14-15r1"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Uitdagingen bij het meten van cariës",
   "onderwerp": "cariesmeting",
   "nietMeerGedoceerd": false,
   "niveau": "D"
  },
  {
   "id": "ex09",
   "kort": "Fluoridebom (verborgen dentinelaesie)",
   "type": "begrip",
   "zittingen": [
    "16-17r3",
    "15-16r7"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Uitdagingen bij het meten van cariës",
   "onderwerp": "cariesmeting",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex10",
   "kort": "Waarom is betrouwbare epidemiologische informatie moeilijk te verzamelen",
   "type": "open",
   "zittingen": [
    "18-19r1"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Uitdagingen bij het meten van cariës",
   "onderwerp": "cariesmeting",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex11",
   "kort": "Observationeel onderzoek: kenmerken, en verschil cohorte tegenover case-control",
   "type": "open",
   "zittingen": [
    "24-25",
    "24-25h",
    "21-22"
   ],
   "hoofdstuk": "PM2",
   "sectieKop": "Observationeel (niet-experimenteel) onderzoek",
   "onderwerp": "studieopzet",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex12",
   "kort": "Studieopzetten: prospectief/retrospectief, cross-sectioneel/longitudinaal, descriptief/analytisch",
   "type": "open",
   "zittingen": [
    "19-20r7"
   ],
   "hoofdstuk": "PM2",
   "sectieKop": "Soorten epidemiologisch onderzoek",
   "onderwerp": "studieopzet",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex13",
   "kort": "Prevalentie en incidentie: kunnen ze negatief zijn",
   "type": "open",
   "zittingen": [
    "15-16r2"
   ],
   "hoofdstuk": "PM2",
   "sectieKop": "Vaak gebruikte maten",
   "onderwerp": "epi-maten",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex14",
   "kort": "Criteria van Bradford Hill",
   "type": "open",
   "zittingen": [
    "15-16r1"
   ],
   "hoofdstuk": "PM2",
   "sectieKop": "Causaliteit en de criteria van Bradford Hill",
   "onderwerp": "causaliteit",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex15",
   "kort": "Grand Rapids-studie: wat onderzocht, conclusie, maatregelen",
   "type": "open",
   "zittingen": [
    "20-21",
    "19-20r1",
    "19-20r4",
    "17-18",
    "16-17r1",
    "16-17r2",
    "15-16r4"
   ],
   "hoofdstuk": "PM2",
   "sectieKop": "De Grand Rapids-studie (1945)",
   "onderwerp": "grand-rapids",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "20-21, 19-20r4 en 16-17r2 als begrip"
  },
  {
   "id": "ex16",
   "kort": "Grafiek DMFT in geïndustrialiseerde landen tegenover ontwikkelingslanden",
   "type": "open",
   "zittingen": [
    "08-09r1"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Evoluties",
   "onderwerp": "cariestrends",
   "nietMeerGedoceerd": false,
   "niveau": "D"
  },
  {
   "id": "ex17",
   "kort": "Kaartje met de graad van cariësaantasting in Vlaanderen bespreken",
   "type": "open",
   "zittingen": [
    "08-09r2"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Signal Tandmobiel® (1996–2001)",
   "onderwerp": "cariestrends",
   "nietMeerGedoceerd": false,
   "niveau": "D"
  },
  {
   "id": "ex18",
   "kort": "Planningscommissie: wat doet ze, en effect op de mondgezondheid",
   "type": "open",
   "zittingen": [
    "16-17r2"
   ],
   "hoofdstuk": "PM13",
   "sectieKop": "Contingentering en quota",
   "onderwerp": "beroep-erkenning",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex19",
   "kort": "Ontstaan van de biofilm in fasen vanaf een schoon tandoppervlak, met de rol van de verworven pellikel",
   "type": "open",
   "zittingen": [
    "25-26"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "De fasen van biofilmvorming",
   "onderwerp": "biofilmvorming",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex20",
   "kort": "Tandplaque is een biofilm: eigenschappen en implicaties voor de preventie",
   "type": "open",
   "zittingen": [
    "19-20r1",
    "17-18"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Waarom is biofilm zo moeilijk te verwijderen?",
   "onderwerp": "biofilm-eigenschappen",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex21",
   "kort": "Dualistisch karakter (duale rol) van de dentale biofilm",
   "type": "open",
   "zittingen": [
    "19-20r6",
    "15-16r2",
    "15-16r6"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Het dualistische karakter van de biofilm",
   "onderwerp": "dualistische-biofilm",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex22",
   "kort": "Kolonisatieresistentie en impact op de mondgezondheid",
   "type": "open",
   "zittingen": [
    "13-14r3"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Is de normale mondflora nuttig? Kolonisatieresistentie",
   "onderwerp": "dualistische-biofilm",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex23",
   "kort": "Verticale en horizontale transmissie en het verband met preventie",
   "type": "open",
   "zittingen": [
    "21-22",
    "19-20r3",
    "18-19r2",
    "15-16r5",
    "13-14r2",
    "13-14r4"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Overdracht: verticaal en horizontaal",
   "onderwerp": "transmissie",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "21-22 en 13-14r2 als begrip 'verticale transmissie'"
  },
  {
   "id": "ex24",
   "kort": "Window of infectivity: uitleg, effect op cariësgevoeligheid, link met preventie",
   "type": "open",
   "zittingen": [
    "24-25",
    "23-24",
    "21-22",
    "20-21i",
    "19-20r5",
    "16-17r2",
    "16-17r3",
    "13-14r1"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Window of infectivity",
   "onderwerp": "window-of-infectivity",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "6 van de 8 keer als begrip"
  },
  {
   "id": "ex25",
   "kort": "Rol van het speeksel bij het neutraliseren van zuren",
   "type": "open",
   "zittingen": [
    "16-17r1"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Buffering",
   "onderwerp": "speeksel",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex26",
   "kort": "Hoe kan iemand met veel plaque cariësvrij zijn, en iemand met amper plaque (bestraling, geen speeksel) toch cariësgevoelig",
   "type": "open",
   "zittingen": [
    "13-14r4",
    "08-09r1",
    "08-09r2"
   ],
   "hoofdstuk": "PM1",
   "sectieKop": "Cariës is multifactorieel",
   "onderwerp": "multifactorieel",
   "nietMeerGedoceerd": false,
   "niveau": "D",
   "teControleren": "ook H4 'Wat als het speeksel wegvalt?' en H10 'Droge mond en radiotherapie'"
  },
  {
   "id": "ex27",
   "kort": "Ecologische cariësbehandeling, -preventie of -bestrijding",
   "type": "open",
   "zittingen": [
    "19-20r4",
    "18-19r2",
    "15-16r7",
    "13-14r4"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Wanneer kantelt het evenwicht? De ecologische plaquehypothese",
   "onderwerp": "ecologische-cariesbestrijding",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "19-20r4: student noteerde 'staat nergens'; ook H6 'We sturen, we steriliseren niet'"
  },
  {
   "id": "ex28",
   "kort": "Climax community",
   "type": "begrip",
   "zittingen": [
    "20-21i",
    "19-20r2",
    "16-17r1",
    "15-16r7"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "De climax community",
   "onderwerp": "climax-community",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex29",
   "kort": "Streptococcus sanguinis",
   "type": "begrip",
   "zittingen": [
    "17-18"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Kolonisatie vanaf de geboorte",
   "onderwerp": "biofilmvorming",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex30",
   "kort": "Alfa-amylase",
   "type": "begrip",
   "zittingen": [
    "16-17r2",
    "15-16r7"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "Smaak en vertering, en de dubbele rol van amylase",
   "onderwerp": "speeksel",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex31",
   "kort": "Cariësbalans",
   "type": "begrip",
   "zittingen": [
    "13-14r3"
   ],
   "hoofdstuk": "PM10",
   "sectieKop": "Risicofactoren: denk als een detective",
   "onderwerp": "multifactorieel",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "het woord 'cariësbalans' staat niet letterlijk in H1-H13; het idee wel (H1 'Cariës is multifactorieel', H10)"
  },
  {
   "id": "ex32",
   "kort": "Stephan-curve",
   "type": "begrip",
   "zittingen": [
    "25-26"
   ],
   "hoofdstuk": "PM4",
   "sectieKop": "De Stephan-curve",
   "onderwerp": "stephan-curve",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex33",
   "kort": "DMFT-score",
   "type": "begrip",
   "zittingen": [
    "25-26"
   ],
   "hoofdstuk": "PM3",
   "sectieKop": "Hoe meet je cariës? De DMF-index",
   "onderwerp": "dmf-index",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex34",
   "kort": "Gevolgen van voeding voor mond en algemene gezondheid: lokale en andere mechanismen (anorexia, gezondheidsfreaks, sporters)",
   "type": "open",
   "zittingen": [
    "19-20r6",
    "19-20r7",
    "17-18"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "G. Wie loopt extra risico?",
   "onderwerp": "voeding-mondaandoeningen",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "ook H5 'B. Wat doet voeding vóór de doorbraak?'"
  },
  {
   "id": "ex35",
   "kort": "Afwijkende gedragingen met gevolgen voor de mondgezondheid",
   "type": "open",
   "zittingen": [
    "16-17r3"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "G. Wie loopt extra risico?",
   "onderwerp": "voeding-mondaandoeningen",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex36",
   "kort": "Manieren om te testen of voedsel cariogeen is",
   "type": "open",
   "zittingen": [
    "15-16r1"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "Acidogeen of cariogeen?",
   "onderwerp": "cariogeniteit",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex37",
   "kort": "Waarom hangt erosie af van het soort zuur",
   "type": "open",
   "zittingen": [
    "15-16r1"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "Wat maakt een drank erosief?",
   "onderwerp": "erosie",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex38",
   "kort": "Suikervervangers tegenover zoetstoffen; suikeralcoholen (sorbitol): groep, voorbeelden, cariogeniteit, (tegen)indicaties",
   "type": "open",
   "zittingen": [
    "21-22",
    "15-16r1",
    "15-16r2"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Zoetstoffen en suikervervangers",
   "onderwerp": "zoetstoffen",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex39",
   "kort": "Borstvoeding (moedermelk): rol in tandbederf en aanbevelingen",
   "type": "open",
   "zittingen": [
    "19-20r3",
    "18-19r3",
    "15-16r2",
    "08-09r1"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "Moedermelk tegenover koemelk",
   "onderwerp": "borstvoeding",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "19-20r3 en 18-19r3 als begrip; ook H8 'Zuivel: melk, borstvoeding en plantaardige \"melk\"'"
  },
  {
   "id": "ex40",
   "kort": "Adviezen aan ouders van een peuter van 2 jaar",
   "type": "open",
   "zittingen": [
    "08-09r1"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Tandpasta volgens leeftijd (EAPD 2019)",
   "onderwerp": "jong-kind",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "ook H10 'Early childhood caries (ECC)'"
  },
  {
   "id": "ex41",
   "kort": "Sojamelk",
   "type": "begrip",
   "zittingen": [
    "22-23",
    "20-21",
    "19-20r4",
    "18-19r2",
    "15-16r7"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "Welke melk is het minst riskant?",
   "onderwerp": "sojamelk",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex42",
   "kort": "Prebiotica en probiotica en de link met mondgezondheid",
   "type": "open",
   "zittingen": [
    "24-25",
    "23-24",
    "22-23",
    "20-21",
    "19-20r3",
    "18-19r3",
    "17-18",
    "16-17r1"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Sucrosevervangers en \"prebiotica\"",
   "onderwerp": "prebiotica-probiotica",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "6 van de 8 keer enkel 'prebiotica' als begrip; ook H8 'Probiotica'"
  },
  {
   "id": "ex43",
   "kort": "Poets je best voor of na het eten: voor- en nadelen en advies",
   "type": "open",
   "zittingen": [
    "23-24",
    "20-21i",
    "19-20r2",
    "18-19r4",
    "16-17r3"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Reservoirs en retentie",
   "onderwerp": "poetsen-voor-na-eten",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "de samenvatting behandelt dit kort (H7 + verwijzing naar H8); de nadelen bij erosie staan bij H6 'Praktisch advies voor Noor'"
  },
  {
   "id": "ex44",
   "kort": "Maltodextrine",
   "type": "begrip",
   "zittingen": [
    "24-25"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Glucosepolymeren (maltodextrine): behandel ze als vrije suiker",
   "onderwerp": "zoetstoffen",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex45",
   "kort": "Stevia",
   "type": "begrip",
   "zittingen": [
    "24-25h",
    "21-22"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Intense zoetstoffen en stevia",
   "onderwerp": "zoetstoffen",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex46",
   "kort": "Cyclamaat",
   "type": "begrip",
   "zittingen": [
    "17-18"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Intense zoetstoffen en stevia",
   "onderwerp": "zoetstoffen",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex47",
   "kort": "Een (door de student niet onthouden) zoetstof",
   "type": "begrip",
   "zittingen": [
    "20-21i"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Zoetstoffen en suikervervangers",
   "onderwerp": "zoetstoffen",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "welke zoetstof is onbekend"
  },
  {
   "id": "ex48",
   "kort": "Xylitol",
   "type": "begrip",
   "zittingen": [
    "19-20r1",
    "15-16r7"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Xylitol: de ster",
   "onderwerp": "zoetstoffen",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex49",
   "kort": "Caseïne",
   "type": "begrip",
   "zittingen": [
    "16-17r2"
   ],
   "hoofdstuk": "PM8",
   "sectieKop": "Kaas, caseïne en CPP-ACP",
   "onderwerp": "cpp-acp-caseine",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex50",
   "kort": "CPP-ACP",
   "type": "begrip",
   "zittingen": [
    "21-22",
    "20-21i",
    "19-20r3",
    "18-19r3"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "CPP-ACP (Tooth Mousse, MI Paste)",
   "onderwerp": "cpp-acp-caseine",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "ook H8 'Kaas, caseïne en CPP-ACP'"
  },
  {
   "id": "ex51",
   "kort": "MI Paste",
   "type": "begrip",
   "zittingen": [
    "15-16r7"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "CPP-ACP (Tooth Mousse, MI Paste)",
   "onderwerp": "cpp-acp-caseine",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "merknaam: in vragen als 'CPP-ACP-pasta' omschrijven"
  },
  {
   "id": "ex52",
   "kort": "Arginine: wat is het en welk effect heeft het op cariës",
   "type": "open",
   "zittingen": [
    "24-25",
    "24-25h",
    "22-23",
    "21-22",
    "20-21",
    "19-20r5",
    "19-20r7"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Twee strategieën",
   "onderwerp": "arginine",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "6 van de 7 keer als begrip; ook H4 'Cariës: een dysbiose, geen klassieke infectie' en H6 'We sturen, we steriliseren niet'"
  },
  {
   "id": "ex53",
   "kort": "Manuele tegenover elektrische tandenborstel (en speciale borstels): voor- en nadelen, welke raad je aan",
   "type": "open",
   "zittingen": [
    "19-20r1",
    "18-19r1",
    "15-16r6",
    "14-15r1",
    "14-15r2"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Elektrisch of manueel?",
   "onderwerp": "tandenborstel",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex54",
   "kort": "Manieren van interdentale reiniging: welke is best",
   "type": "open",
   "zittingen": [
    "15-16r5"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Welk hulpmiddel voor welke ruimte?",
   "onderwerp": "interdentaal",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex55",
   "kort": "Waarom poetsen met tandpasta; is tandpasta noodzakelijk",
   "type": "open",
   "zittingen": [
    "19-20r3",
    "18-19r4",
    "15-16r3"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Is tandpasta nodig?",
   "onderwerp": "tandpasta-nut",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex56",
   "kort": "Fluorideverbindingen in tandpasta (NaF, MFP, AmF, SnF2) en verschillen tussen tandpasta's: eigenschappen, voor- en nadelen",
   "type": "open",
   "zittingen": [
    "24-25",
    "22-23",
    "20-21",
    "19-20r4",
    "19-20r5",
    "18-19r3",
    "15-16r1",
    "15-16r4",
    "14-15r2"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Welk fluoridezout?",
   "onderwerp": "fluoride-tandpasta",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "ook H7 'Tandpasta: chemische compatibiliteit bepaalt het beschikbare fluoride'; bij 22-23, 20-21, 19-20r5, 18-19r3 en 15-16r1 is niet duidelijk of verbinding of concentratie bedoeld was"
  },
  {
   "id": "ex57",
   "kort": "Fluorideconcentratie in tandpasta en cariësremming; welke concentratie wanneer aanraden",
   "type": "open",
   "zittingen": [
    "13-14r1",
    "08-09r2"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "De concentratieladder",
   "onderwerp": "fluoride-tandpasta",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "ook H7 'Hoeveel cariës voorkomt topisch fluoride?'"
  },
  {
   "id": "ex58",
   "kort": "Verschil tussen kindertandpasta's en klassieke tandpasta's",
   "type": "open",
   "zittingen": [
    "13-14r2"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Tandpasta volgens leeftijd (EAPD 2019)",
   "onderwerp": "fluoride-tandpasta",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex59",
   "kort": "Tinfluoride (SnF2)",
   "type": "begrip",
   "zittingen": [
    "21-22",
    "20-21i",
    "19-20r7"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Welk fluoridezout?",
   "onderwerp": "fluoride-tandpasta",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex60",
   "kort": "Welke tandpasta bij mensen met xerostomie",
   "type": "open",
   "zittingen": [
    "16-17r1"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Droge mond: welke tandpasta? (Maria)",
   "onderwerp": "speciale-monden",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex61",
   "kort": "Ingrediënten in tandpasta tegen tandsteen",
   "type": "open",
   "zittingen": [
    "13-14r3"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Anti-tandsteen",
   "onderwerp": "tandpasta-additieven",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex62",
   "kort": "Gantrez",
   "type": "begrip",
   "zittingen": [
    "23-24",
    "20-21i",
    "19-20r2",
    "19-20r7",
    "15-16r7"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Geen CHX of triclosan in tandpasta?",
   "onderwerp": "triclosan-gantrez",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex63",
   "kort": "Triclosan",
   "type": "begrip",
   "zittingen": [
    "19-20r5",
    "19-20r6",
    "18-19r1",
    "15-16r7",
    "14-15r1",
    "14-15r2"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Geen CHX of triclosan in tandpasta?",
   "onderwerp": "triclosan-gantrez",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex64",
   "kort": "Tandpasta (NLS/SLS) en aften: verband en advies",
   "type": "open",
   "zittingen": [
    "19-20r1",
    "19-20r5",
    "18-19r2",
    "15-16r5",
    "15-16r7",
    "13-14r2"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Tandpasta en aften",
   "onderwerp": "aften-sls",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "19-20r1 en 15-16r7: 'NLS' als begrip"
  },
  {
   "id": "ex65",
   "kort": "Tandpasta en homeopathie",
   "type": "open",
   "zittingen": [
    "13-14r4"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Homeopathie en tandpasta",
   "onderwerp": "homeopathie",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex66",
   "kort": "RDA-waarde",
   "type": "begrip",
   "zittingen": [
    "19-20r2",
    "19-20r6",
    "18-19r1",
    "15-16r7",
    "14-15r1",
    "14-15r2",
    "13-14r1"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Abrasiviteit: de RDA",
   "onderwerp": "rda",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex67",
   "kort": "Strontiumchloride",
   "type": "begrip",
   "zittingen": [
    "15-16r7"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Twee strategieën",
   "onderwerp": "tandpasta-additieven",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex68",
   "kort": "Miswak",
   "type": "begrip",
   "zittingen": [
    "20-21",
    "19-20r1",
    "15-16r7",
    "13-14r1"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Mondhygiëne is van alle tijden",
   "onderwerp": "miswak",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex69",
   "kort": "Alcohol in mondspoelmiddel: voor- en nadelen",
   "type": "open",
   "zittingen": [
    "19-20r4",
    "18-19r3",
    "16-17r2",
    "15-16r4",
    "13-14r1"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Alcohol in mondspoelingen",
   "onderwerp": "alcohol-mondspoeling",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex70",
   "kort": "Plaque-inhiberende mondspoeling",
   "type": "open",
   "zittingen": [
    "15-16r3"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Indeling volgens werking",
   "onderwerp": "mondspoelingen",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex71",
   "kort": "Chloorhexidine bij (hoog) cariësrisico: werkingsmechanisme, vormen en concentraties, techniek, indicaties en contra-indicaties",
   "type": "open",
   "zittingen": [
    "24-25",
    "22-23",
    "20-21",
    "19-20r2",
    "18-19r4",
    "16-17r3",
    "15-16r3",
    "14-15r2",
    "13-14r2"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Chloorhexidine (CHX)",
   "onderwerp": "chloorhexidine",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex72",
   "kort": "Chloorhexidinelak en fluoridelak: werking van beide, en welke breng je eerst aan",
   "type": "open",
   "zittingen": [
    "24-25h",
    "21-22"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Concentraties en vormen",
   "onderwerp": "chx-lak-fluoridelak",
   "nietMeerGedoceerd": false,
   "niveau": "D",
   "teControleren": "de volgorde staat niet in de leerstof; het antwoord in Z2 is een (aanvulling) (Z3). Werking: H6 + H7 'Fluoridelak (vernis) en fluoridegel'. Z2 zegt 3x; in de Apollonia-lijst staat ze 2x"
  },
  {
   "id": "ex73",
   "kort": "Klassieke tandpasta en CHX-spoelmiddel: interferentie en impact",
   "type": "open",
   "zittingen": [
    "13-14r3"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Geen CHX of triclosan in tandpasta?",
   "onderwerp": "chloorhexidine",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex74",
   "kort": "Cervitec (CHX-vernis)",
   "type": "begrip",
   "zittingen": [
    "19-20r5",
    "13-14r3",
    "08-09r2"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Concentraties en vormen",
   "onderwerp": "chloorhexidine",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "merknaam: in vragen als 'CHX-vernis' omschrijven"
  },
  {
   "id": "ex75",
   "kort": "Preventief advies bij een patiënt met orthodontie",
   "type": "open",
   "zittingen": [
    "14-15r2"
   ],
   "hoofdstuk": "PM10",
   "sectieKop": "Orthodontie",
   "onderwerp": "speciale-monden",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex76",
   "kort": "Werkingsmechanisme van fluoride op de- en remineralisatie (kritische pH, fluorapatiet, CaF2-reservoir) en gevolgen voor het advies",
   "type": "open",
   "zittingen": [
    "25-26",
    "19-20r7",
    "18-19r3",
    "15-16r2"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Kernprincipe: wat doet fluoride?",
   "onderwerp": "fluoride-werking",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "ook H7 'Het oplosbaarheidsdiagram: twee drempels' en 'Reservoirs en retentie'"
  },
  {
   "id": "ex77",
   "kort": "Enolase",
   "type": "begrip",
   "zittingen": [
    "17-18",
    "15-16r7"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Doodt fluoride bacteriën?",
   "onderwerp": "fluoride-werking",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex78",
   "kort": "Hoge-concentratie-fluoridetoepassingen: werking, vormen, toepassing, wanneer adviseren",
   "type": "open",
   "zittingen": [
    "23-24",
    "20-21i",
    "19-20r3",
    "16-17r3"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Geconcentreerde topische toepassingen: het CaF₂-reservoir",
   "onderwerp": "hoge-concentratie-fluoride",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "ook H7 'Fluoridelak (vernis) en fluoridegel' en 'Wanneer is meer fluoride aangewezen?'"
  },
  {
   "id": "ex79",
   "kort": "Bronnen van fluoride(-inname) en advies",
   "type": "open",
   "zittingen": [
    "19-20r6",
    "18-19r2",
    "15-16r5"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Waar komt alle fluoride vandaan?",
   "onderwerp": "fluoride-bronnen",
   "nietMeerGedoceerd": false,
   "niveau": "C"
  },
  {
   "id": "ex80",
   "kort": "Vichy Célestins / Grande Vichy (fluoriderijk mineraalwater, etiketregel)",
   "type": "begrip",
   "zittingen": [
    "19-20r2",
    "15-16r7"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Waar komt alle fluoride vandaan?",
   "onderwerp": "fluoride-bronnen",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "merknaam: in vragen als 'fluoriderijk mineraalwater' omschrijven"
  },
  {
   "id": "ex81",
   "kort": "Weg (metabolisme) van fluoride in het lichaam na inname, gevaren en implicaties voor het advies",
   "type": "open",
   "zittingen": [
    "19-20r4",
    "18-19r1",
    "15-16r6",
    "14-15r1",
    "13-14r4"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Wat doet ingeslikt fluoride? Van maag tot nier",
   "onderwerp": "fluoride-metabolisme",
   "nietMeerGedoceerd": false,
   "niveau": "B"
  },
  {
   "id": "ex82",
   "kort": "Systemische toediening van fluoride; lokaal effect van systemische fluoridesupplementen",
   "type": "open",
   "zittingen": [
    "16-17r2",
    "15-16r4"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Het effect is lokaal (post-eruptief)",
   "onderwerp": "fluoride-metabolisme",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "ook H7 'Tabletten, zout en melk?'"
  },
  {
   "id": "ex83",
   "kort": "Chronische toxiciteit van fluoride: gevolgen en advies",
   "type": "open",
   "zittingen": [
    "19-20r2",
    "15-16r3",
    "08-09r1"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "De bouwwerf: tandfluorose",
   "onderwerp": "fluoride-toxiciteit",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "ook H7 'Chronische toxiciteit: skeletfluorose'"
  },
  {
   "id": "ex84",
   "kort": "Acute fluoride-intoxicatie: gevolgen en maatregelen",
   "type": "open",
   "zittingen": [
    "17-18"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Acute toxiciteit",
   "onderwerp": "fluoride-toxiciteit",
   "nietMeerGedoceerd": false,
   "niveau": "C",
   "teControleren": "ook H7 'Accidentele inname: reken in mg per kg'"
  },
  {
   "id": "ex85",
   "kort": "Texas teeth",
   "type": "begrip",
   "zittingen": [
    "20-21i",
    "19-20r6",
    "18-19r1",
    "15-16r7",
    "14-15r1",
    "14-15r2",
    "13-14r4"
   ],
   "hoofdstuk": "PM2",
   "sectieKop": "Een voorbeeld: het fluorideverhaal",
   "onderwerp": "texas-teeth",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex86",
   "kort": "Voor- en nadelen van drinkwaterfluoridering",
   "type": "open",
   "zittingen": [
    "08-09r2"
   ],
   "hoofdstuk": "PM7",
   "sectieKop": "Waterfluoridering",
   "onderwerp": "waterfluoridering",
   "nietMeerGedoceerd": false,
   "niveau": "D"
  },
  {
   "id": "ex87",
   "kort": "Sealing tegenover kunstharsinfiltratie",
   "type": "begrip",
   "zittingen": [
    "25-26"
   ],
   "hoofdstuk": "PM9",
   "sectieKop": "Verzegeling (fissuursealant)",
   "onderwerp": "sealing-infiltratie",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "ook H9 'Kunstharsinfiltratie (cariësinfiltratie)'"
  },
  {
   "id": "ex88",
   "kort": "Plaqueverklikker",
   "type": "begrip",
   "zittingen": [
    "25-26"
   ],
   "hoofdstuk": "PM6",
   "sectieKop": "Instructie en motivatie: maak het haalbaar",
   "onderwerp": "plaqueverklikker",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "ook H10 'Plaquecontrole: de hoeksteen'"
  },
  {
   "id": "ex89",
   "kort": "Motivational interviewing",
   "type": "open",
   "zittingen": [
    "19-20r4",
    "18-19r2",
    "15-16r7",
    "14-15r1",
    "13-14r2"
   ],
   "hoofdstuk": "PM10",
   "sectieKop": "Gedragsverandering en motivational interviewing",
   "onderwerp": "motivational-interviewing",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "4 van de 5 keer als begrip"
  },
  {
   "id": "ex90",
   "kort": "De 5 A's (korte rookstopinterventie)",
   "type": "begrip",
   "zittingen": [
    "16-17r1"
   ],
   "hoofdstuk": "PM9",
   "sectieKop": "De rol van de tandarts: de 5 A's",
   "onderwerp": "tabak",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex91",
   "kort": "Passief roken / second-hand smoking",
   "type": "begrip",
   "zittingen": [
    "19-20r3",
    "19-20r4",
    "18-19r2",
    "18-19r3",
    "15-16r7",
    "13-14r2"
   ],
   "hoofdstuk": "PM9",
   "sectieKop": "Second- en third-hand smoking",
   "onderwerp": "tabak",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex92",
   "kort": "Third-hand smoking",
   "type": "begrip",
   "zittingen": [
    "21-22",
    "15-16r7"
   ],
   "hoofdstuk": "PM9",
   "sectieKop": "Second- en third-hand smoking",
   "onderwerp": "tabak",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex93",
   "kort": "CAMBRA",
   "type": "begrip",
   "zittingen": [
    "16-17r3",
    "15-16r7"
   ],
   "hoofdstuk": "PM10",
   "sectieKop": "Cariësrisicosystemen",
   "onderwerp": "cariesrisico-systemen",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex94",
   "kort": "Zuigflescariës",
   "type": "begrip",
   "zittingen": [
    "13-14r2"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "De nachtfles: zuigflescariës",
   "onderwerp": "jong-kind",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "ook H10 'Early childhood caries (ECC)'"
  },
  {
   "id": "ex95",
   "kort": "GERD (gastro-oesofageale reflux)",
   "type": "begrip",
   "zittingen": [
    "17-18",
    "15-16r7"
   ],
   "hoofdstuk": "PM5",
   "sectieKop": "Reflux (GORZ)",
   "onderwerp": "voeding-mondaandoeningen",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex96",
   "kort": "Pompelmoes",
   "type": "begrip",
   "zittingen": [
    "19-20r5",
    "13-14r1"
   ],
   "hoofdstuk": "-",
   "sectieKop": "(niet in H1-H13; enkel aanvulling in Z2)",
   "onderwerp": "erosie",
   "nietMeerGedoceerd": true,
   "niveau": "A",
   "teControleren": "niet in de leerstof 2026-2027 (Z3); verwant aan erosie (H5)"
  },
  {
   "id": "ex97",
   "kort": "Ozon",
   "type": "begrip",
   "zittingen": [
    "13-14r4"
   ],
   "hoofdstuk": "-",
   "sectieKop": "(niet in H1-H13; enkel aanvulling in Z2)",
   "onderwerp": "ozon",
   "nietMeerGedoceerd": true,
   "niveau": "A",
   "teControleren": "niet in de leerstof 2026-2027 (Z3)"
  },
  {
   "id": "ex98",
   "kort": "Sanguinaria",
   "type": "begrip",
   "zittingen": [
    "13-14r3"
   ],
   "hoofdstuk": "-",
   "sectieKop": "(niet in H1-H13; enkel aanvulling in Z2)",
   "onderwerp": "sanguinaria",
   "nietMeerGedoceerd": true,
   "niveau": "A",
   "teControleren": "niet in de leerstof 2026-2027 (Z3)"
  },
  {
   "id": "ex99",
   "kort": "Common risk factor approach",
   "type": "begrip",
   "zittingen": [
    "19-20r6",
    "18-19r1",
    "15-16r7",
    "14-15r1",
    "14-15r2",
    "13-14r1"
   ],
   "hoofdstuk": "PM12",
   "sectieKop": "De common risk factor approach",
   "onderwerp": "common-risk-factor",
   "nietMeerGedoceerd": false,
   "niveau": "B",
   "teControleren": "de uitleg in H12 is een (aanvulling) (Z3); H3 en H5 verwijzen er wel naar"
  },
  {
   "id": "ex100",
   "kort": "HIS en HES",
   "type": "begrip",
   "zittingen": [
    "23-24",
    "21-22",
    "20-21i"
   ],
   "hoofdstuk": "PM11",
   "sectieKop": "HES en HIS",
   "onderwerp": "his-hes",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex101",
   "kort": "RIZIV",
   "type": "begrip",
   "zittingen": [
    "20-21",
    "19-20r7"
   ],
   "hoofdstuk": "PM13",
   "sectieKop": "Het RIZIV en de ziekenfondsen",
   "onderwerp": "riziv-verzekering",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex102",
   "kort": "NARIC",
   "type": "begrip",
   "zittingen": [
    "24-25h",
    "22-23",
    "20-21",
    "19-20r1"
   ],
   "hoofdstuk": "PM13",
   "sectieKop": "Wetgeving en erkenning",
   "onderwerp": "beroep-erkenning",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex103",
   "kort": "Derdebetalersregeling",
   "type": "begrip",
   "zittingen": [
    "16-17r1"
   ],
   "hoofdstuk": "PM13",
   "sectieKop": "Fee for service, directe betaling en derdebetalersregeling",
   "onderwerp": "riziv-verzekering",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex104",
   "kort": "Fee for service",
   "type": "begrip",
   "zittingen": [
    "15-16r7"
   ],
   "hoofdstuk": "PM13",
   "sectieKop": "Fee for service, directe betaling en derdebetalersregeling",
   "onderwerp": "riziv-verzekering",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  },
  {
   "id": "ex105",
   "kort": "Apollonia",
   "type": "begrip",
   "zittingen": [
    "16-17r3"
   ],
   "hoofdstuk": "PM13",
   "sectieKop": "Een korte geschiedenis",
   "onderwerp": "beroep-erkenning",
   "nietMeerGedoceerd": false,
   "niveau": "A",
   "teControleren": "historisch weetje; prof Duyck: 'geen jaartallen'"
  },
  {
   "id": "ex106",
   "kort": "Recall bias",
   "type": "begrip",
   "zittingen": [
    "15-16r7"
   ],
   "hoofdstuk": "PM2",
   "sectieKop": "Case-control onderzoek",
   "onderwerp": "studieopzet",
   "nietMeerGedoceerd": false,
   "niveau": "A"
  }
 ],
 "onderwerpen": [
  {
   "slug": "fluoride-tandpasta",
   "naam": "Fluoride in tandpasta: verbindingen en concentraties",
   "aantal": 15,
   "aantalJaren": 10,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "preventieniveaus",
   "naam": "Niveaus van preventie (primordiaal, primair, secundair, tertiair)",
   "aantal": 14,
   "aantalJaren": 7,
   "laatsteJaar": "2025-2026"
  },
  {
   "slug": "chloorhexidine",
   "naam": "Chloorhexidine (werking, vormen, indicaties, interacties)",
   "aantal": 12,
   "aantalJaren": 10,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "triclosan-gantrez",
   "naam": "Triclosan en Gantrez",
   "aantal": 10,
   "aantalJaren": 6,
   "laatsteJaar": "2023-2024"
  },
  {
   "slug": "ijsberg",
   "naam": "IJsbergfenomeen (Pitts-berg)",
   "aantal": 9,
   "aantalJaren": 8,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "zoetstoffen",
   "naam": "Suikervervangers en zoetstoffen (polyolen, xylitol, stevia, maltodextrine)",
   "aantal": 9,
   "aantalJaren": 6,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "prebiotica-probiotica",
   "naam": "Prebiotica en probiotica",
   "aantal": 8,
   "aantalJaren": 8,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "window-of-infectivity",
   "naam": "Window of infectivity",
   "aantal": 8,
   "aantalJaren": 7,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "tabak",
   "naam": "Tabak: passief, second- en third-hand smoking, 5 A's",
   "aantal": 8,
   "aantalJaren": 6,
   "laatsteJaar": "2021-2022"
  },
  {
   "slug": "arginine",
   "naam": "Arginine",
   "aantal": 7,
   "aantalJaren": 5,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "grand-rapids",
   "naam": "Grand Rapids-studie",
   "aantal": 7,
   "aantalJaren": 5,
   "laatsteJaar": "2020-2021"
  },
  {
   "slug": "texas-teeth",
   "naam": "Texas teeth",
   "aantal": 7,
   "aantalJaren": 6,
   "laatsteJaar": "2020-2021"
  },
  {
   "slug": "cariesmeting",
   "naam": "Cariës meten: fluoridebom, registratie, betrouwbaarheid",
   "aantal": 7,
   "aantalJaren": 5,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "fluoride-metabolisme",
   "naam": "Fluoride in het lichaam en systemische toediening",
   "aantal": 7,
   "aantalJaren": 6,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "rda",
   "naam": "RDA-waarde (abrasiviteit)",
   "aantal": 7,
   "aantalJaren": 5,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "fluoride-werking",
   "naam": "Werkingsmechanisme van fluoride",
   "aantal": 6,
   "aantalJaren": 5,
   "laatsteJaar": "2025-2026"
  },
  {
   "slug": "beroep-erkenning",
   "naam": "Beroep en erkenning (NARIC, Planningscommissie, Apollonia)",
   "aantal": 6,
   "aantalJaren": 5,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "cpp-acp-caseine",
   "naam": "Caseïne en CPP-ACP",
   "aantal": 6,
   "aantalJaren": 6,
   "laatsteJaar": "2021-2022"
  },
  {
   "slug": "transmissie",
   "naam": "Verticale en horizontale transmissie",
   "aantal": 6,
   "aantalJaren": 5,
   "laatsteJaar": "2021-2022"
  },
  {
   "slug": "aften-sls",
   "naam": "Tandpasta (NLS/SLS) en aften",
   "aantal": 6,
   "aantalJaren": 4,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "common-risk-factor",
   "naam": "Common risk factor approach",
   "aantal": 6,
   "aantalJaren": 5,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "studieopzet",
   "naam": "Studieopzetten: observationeel, cohorte, case-control, bias",
   "aantal": 5,
   "aantalJaren": 4,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "poetsen-voor-na-eten",
   "naam": "Poetsen voor of na het eten",
   "aantal": 5,
   "aantalJaren": 5,
   "laatsteJaar": "2023-2024"
  },
  {
   "slug": "sojamelk",
   "naam": "Sojamelk",
   "aantal": 5,
   "aantalJaren": 5,
   "laatsteJaar": "2022-2023"
  },
  {
   "slug": "alcohol-mondspoeling",
   "naam": "Alcohol in mondspoelmiddel",
   "aantal": 5,
   "aantalJaren": 5,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "fluoride-bronnen",
   "naam": "Bronnen van fluoride",
   "aantal": 5,
   "aantalJaren": 3,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "motivational-interviewing",
   "naam": "Motivational interviewing",
   "aantal": 5,
   "aantalJaren": 5,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "polarisatie",
   "naam": "Polarisatiefenomeen",
   "aantal": 5,
   "aantalJaren": 4,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "tandenborstel",
   "naam": "Manuele tegenover elektrische tandenborstel",
   "aantal": 5,
   "aantalJaren": 4,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "voeding-mondaandoeningen",
   "naam": "Voeding, gedrag en mondaandoeningen (eetstoornissen, reflux, sporters)",
   "aantal": 5,
   "aantalJaren": 4,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "hoge-concentratie-fluoride",
   "naam": "Hoge-concentratie-fluoride (lak, gel, 5000 ppm)",
   "aantal": 4,
   "aantalJaren": 4,
   "laatsteJaar": "2023-2024"
  },
  {
   "slug": "climax-community",
   "naam": "Climax community",
   "aantal": 4,
   "aantalJaren": 4,
   "laatsteJaar": "2020-2021"
  },
  {
   "slug": "miswak",
   "naam": "Miswak",
   "aantal": 4,
   "aantalJaren": 4,
   "laatsteJaar": "2020-2021"
  },
  {
   "slug": "riziv-verzekering",
   "naam": "RIZIV en betaalsystemen",
   "aantal": 4,
   "aantalJaren": 4,
   "laatsteJaar": "2020-2021"
  },
  {
   "slug": "borstvoeding",
   "naam": "Borstvoeding en moedermelk",
   "aantal": 4,
   "aantalJaren": 4,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "dualistische-biofilm",
   "naam": "Dualistische biofilm en kolonisatieresistentie",
   "aantal": 4,
   "aantalJaren": 3,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "ecologische-cariesbestrijding",
   "naam": "Ecologische cariësbestrijding",
   "aantal": 4,
   "aantalJaren": 4,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "fluoride-toxiciteit",
   "naam": "Fluoridetoxiciteit (chronisch en acuut)",
   "aantal": 4,
   "aantalJaren": 4,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "multifactorieel",
   "naam": "Cariës is multifactorieel (plaque is niet genoeg)",
   "aantal": 4,
   "aantalJaren": 2,
   "laatsteJaar": "2013-2014"
  },
  {
   "slug": "his-hes",
   "naam": "HIS en HES",
   "aantal": 3,
   "aantalJaren": 3,
   "laatsteJaar": "2023-2024"
  },
  {
   "slug": "erosie",
   "naam": "Erosie en soort zuur",
   "aantal": 3,
   "aantalJaren": 3,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "tandpasta-nut",
   "naam": "Waarom tandpasta",
   "aantal": 3,
   "aantalJaren": 3,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "speeksel",
   "naam": "Speeksel (buffer, amylase)",
   "aantal": 3,
   "aantalJaren": 2,
   "laatsteJaar": "2016-2017"
  },
  {
   "slug": "biofilmvorming",
   "naam": "Biofilmvorming en pellikel",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2025-2026"
  },
  {
   "slug": "chx-lak-fluoridelak",
   "naam": "CHX-lak en fluoridelak: werking en volgorde",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2024-2025"
  },
  {
   "slug": "volksgezondheid-domeinen",
   "naam": "Drie domeinen van de volksgezondheid",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2023-2024"
  },
  {
   "slug": "biofilm-eigenschappen",
   "naam": "Plaque als biofilm: eigenschappen en gevolgen",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2019-2020"
  },
  {
   "slug": "cariesrisico-systemen",
   "naam": "Cariësrisicosystemen (CAMBRA)",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2016-2017"
  },
  {
   "slug": "speciale-monden",
   "naam": "Speciale monden (xerostomie, orthodontie)",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2016-2017"
  },
  {
   "slug": "tandpasta-additieven",
   "naam": "Andere tandpasta-ingrediënten (tandsteen, gevoeligheid)",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2015-2016"
  },
  {
   "slug": "jong-kind",
   "naam": "Jong kind: peuteradvies en zuigflescariës",
   "aantal": 2,
   "aantalJaren": 2,
   "laatsteJaar": "2013-2014"
  },
  {
   "slug": "cariestrends",
   "naam": "Cariëstrends en -verdeling (grafiek, kaart)",
   "aantal": 2,
   "aantalJaren": 1,
   "laatsteJaar": "2008-2009"
  },
  {
   "slug": "dmf-index",
   "naam": "DMF-index",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2025-2026"
  },
  {
   "slug": "plaqueverklikker",
   "naam": "Plaqueverklikker",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2025-2026"
  },
  {
   "slug": "sealing-infiltratie",
   "naam": "Sealing en kunstharsinfiltratie",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2025-2026"
  },
  {
   "slug": "stephan-curve",
   "naam": "Stephan-curve",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2025-2026"
  },
  {
   "slug": "cariogeniteit",
   "naam": "Cariogeniteit testen (acidogeen tegenover cariogeen)",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2015-2016"
  },
  {
   "slug": "causaliteit",
   "naam": "Causaliteit (Bradford Hill)",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2015-2016"
  },
  {
   "slug": "epi-maten",
   "naam": "Prevalentie en incidentie",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2015-2016"
  },
  {
   "slug": "interdentaal",
   "naam": "Interdentale reiniging",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2015-2016"
  },
  {
   "slug": "mondspoelingen",
   "naam": "Plaqueremmende mondspoelingen",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2015-2016"
  },
  {
   "slug": "homeopathie",
   "naam": "Tandpasta en homeopathie",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2013-2014"
  },
  {
   "slug": "ozon",
   "naam": "Ozon",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2013-2014",
   "nietMeerGedoceerd": true
  },
  {
   "slug": "sanguinaria",
   "naam": "Sanguinaria",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2013-2014",
   "nietMeerGedoceerd": true
  },
  {
   "slug": "waterfluoridering",
   "naam": "Drinkwaterfluoridering",
   "aantal": 1,
   "aantalJaren": 1,
   "laatsteJaar": "2008-2009"
  }
 ]
}
```
