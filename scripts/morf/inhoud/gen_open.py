import json
OUT = r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/anatomie-trainer-morf/src/vakken/morfologie/inhoud/'
O = []
VLMO = ["V", "L", "M", "O"]

def ck(items):
    # items: list of (tekst, aanzicht) -> gelijke gewichten tot 4
    n = len(items)
    w = round(4 / n, 4)
    out = [{"tekst": t, "gewicht": w, "aanzicht": a} for t, a in items]
    diff = round(4 - sum(c["gewicht"] for c in out), 4)
    out[-1]["gewicht"] = round(out[-1]["gewicht"] + diff, 4)
    return out

def op(id, vraag, tanden, model, checklist, bron, teken=None, pe=None, tc=False):
    d = {"id": id, "vraag": vraag, "tanden": tanden}
    if teken: d["teken"] = teken
    d["model"] = model
    d["checklist"] = checklist
    d["bron"] = bron
    if pe: d["proefexamen"] = {"dia": pe}
    if pe == 43: d["beeld"] = "proef/d43.png"
    if tc: d["teControleren"] = True
    O.append(d)

# ------------------------------------------------------------ proefexamen (Z2 deel B, letterlijk)
op("pe-27",
   "Beschrijf a.h.v. tekeningen de voornaamste morfologische kenmerken van de linker centrale bovensnijtand en geef de voornaamste verschillen met de laterale bovensnijtand. Teken op het vestibulair en mesiaal vlak de pulpaholte.",
   ["t11", "t12"],
   """Teken **21** (linkerkant: in het V-aanzicht ligt **mesiaal nu links**, distaal rechts; de prof tekent 11, dus spiegel de tekening) in de vier kaders: V, L, M, incisaal.

- **Vestibulair**: vierkante, brede kroon (de breedste snijtand); maximale M-D contour in het incisaal derde; **mesiaal vlak recht, distaal convex**; **M-I hoek ±90°, D-I hoek afgerond**; mesiaal contactpunt in het incisaal derde, distaal iets meer cervicaal; snijrand loopt lichtjes op naar distaal; cervixlijn convex naar apicaal; **wortel vrij recht** en relatief kort (kleinste wortel/kroon-verhouding).
- **Linguaal**: cingulum **iets naar distaal**; mesiale marginale kam **langer** dan de distale; brede, ondiepe linguale fossa.
- **Mesiaal**: wigvorm; maximale contour V en L in het cervicaal derde; **S-vormig** linguaal profiel (cingulum + concave fossa); snijrand iets **vestibulair** van de lengteas; cervixlijn concaaf naar incisaal met **grote curvatuur** (mesiaal de grootste van alle tanden).
- **Incisaal**: rechthoekig, **M-D duidelijk > V-L**; vestibulair vlak **draait distaal om naar linguaal**; proximale vlakken convergeren naar linguaal; cingulum iets naar distaal.
- **Pulpaholte** *(aanvulling: de vorm volgt de tekening van de prof)*: V-aanzicht: brede pulpakamer onder de snijrand met (bij een jonge tand) **drie pulpahoorntjes** onder de mamelons, versmallend tot één wortelkanaal naar de apex. M-aanzicht: smalle, spits naar incisaal toelopende pulpakamer in het midden van de kroon, overgaand in één wortelkanaal tot aan het foramen apicale (zie de rode pulpa in de tekening van de prof, H2).
- **Verschillen met 22**: 22 is **smaller**, meer **uitgerokken**; **beide incisale hoeken afgerond**; snijrand **schuiner**; distaal contact meer naar het middenderde; wortelpunt **buigt naar distaal**; cingulum **centraal** met vaak een **diepe linguale put**; incisaal **ronder/vierkant** en symmetrisch.""",
   ck([("21 getekend in 4 kaders (V, L, M, incisaal) met mesiaal links in het V-kader (spiegelbeeld van de tekening van 11)", "algemeen"),
       ("V: brede, vierkante kroon; mesiaal recht, distaal convex; M-I hoek ±90°, D-I hoek afgerond; mesiaal contact incisaal derde, distaal iets cervicaler", "V"),
       ("V: cervixlijn convex naar apicaal; wortel vrij recht en relatief kort", "V"),
       ("L: cingulum iets naar distaal, mesiale marginale kam langer, brede ondiepe fossa", "L"),
       ("M: wigvorm, max. contour V en L cervicaal derde, S-vormig linguaal profiel, snijrand iets vestibulair van de as, grote mesiale cervixcurvatuur", "M"),
       ("Incisaal: rechthoekig (M-D > V-L), vestibulair vlak draait distaal om naar linguaal", "O"),
       ("Pulpaholte getekend in V (brede kamer, eventueel 3 hoorntjes, 1 kanaal) en M (spits naar incisaal, 1 kanaal tot het foramen apicale)", "algemeen"),
       ("Verschillen met 22: smaller, beide hoeken afgerond, schuinere snijrand, wortel buigt distaal, cingulum centraal met linguale put, incisaal ronder", "algemeen")]),
   "Z2 B1; H2 › 2.3; TOL_11", teken=[{"tand": "t11", "aanzichten": VLMO}, {"tand": "t12", "aanzichten": ["V", "L"]}], pe=27)

op("pe-29",
   "Vergelijk a.h.v. tekeningen de morfologie van de eerste boven- en onderpremolaar. Beschrijf de kenmerken die U toelaten te differentiëren.",
   ["t14", "t44"],
   """Teken 14 en 44 (H4) in hun kaders.

| | 14 | 44 |
|---|---|---|
| V-aanzicht | vijfhoek, **scherpe cuspide 105°**, cuspidetop **distaal** van de middellijn (**mesiale arm langer**), prominente vestibulaire kam, 2 wortels zichtbaar | vijfhoek, cuspide 110°, top **mesiaal** (mesiale arm korter), **mesiaal contactpunt lager** dan distaal |
| M-aanzicht | **trapezium**, kroon **recht**; V-cuspide iets hoger dan P-cuspide; **2 wortels** (V en P, P korter) met furcatie; **mesiale concaviteit** cervicaal; **mesiale marginale groeve** | **parallellogram**, kroon **naar linguaal gekipt**; **zeer kleine, niet-functionele L-cuspide**; **mesiale marginale kam schuin (45°)** en lager dan distaal; **mesiolinguale groeve**; 1 wortel |
| occlusaal | **rechthoekig, uitgerokken V-L**, asymmetrisch (V-top distaal, P-top mesiaal); **lange centrale groeve**; transversale kam | **diamant (ruit)** met **mesiolinguale indeuking**; **prominente transversale kam**; geen echte centrale groeve; **twee putjes ("slangenogen")** |
| L-aanzicht | P-cuspide korter dan V; kroon versmalt naar palataal | groot deel van het occlusaal vlak zichtbaar; L-cuspide heel klein |""",
   ck([("14 en 44 elk in hun kaders getekend (V, L, M, occlusaal)", "algemeen"),
       ("V 14: vijfhoek, 105°, top distaal van de middellijn (mesiale arm langer), prominente V-kam", "V"),
       ("V 44: 110°, top mesiaal, mesiaal contactpunt lager dan distaal", "V"),
       ("M 14: trapezium, kroon recht, V iets hoger dan P, 2 wortels met furcatie (P korter)", "M"),
       ("M 14: mesiale concaviteit cervicaal en mesiale marginale groeve", "M"),
       ("M 44: parallellogram, kroon naar linguaal gekipt, zeer kleine niet-functionele L-cuspide, mesiale marginale kam 45° en lager, mesiolinguale groeve, 1 wortel", "M"),
       ("O 14: rechthoekig uitgerokken V-L, asymmetrisch, lange centrale groeve, transversale kam", "O"),
       ("O 44: diamant met mesiolinguale indeuking, prominente transversale kam, twee putjes ('slangenogen'), geen echte centrale groeve", "O")]),
   "Z2 B2; H4 › 4.3–4.5; TOL_14; TOL_44", teken=[{"tand": "t14", "aanzichten": VLMO}, {"tand": "t44", "aanzichten": VLMO}], pe=29)

op("pe-30",
   "Beschrijf a.h.v. tekeningen de voornaamste morfologische kenmerken van de 1ste ondermolaar en geef de voornaamste gelijkenissen en verschillen met de 2de ondermolaar.",
   ["t46", "t47"],
   """Teken 46 en 47 (H5).

- **Gelijkenissen**: breder M-D dan V-L en breder dan hoog; kroon **naar linguaal gekipt**; **twee wortels** (mesiaal langer en breder dan distaal); **linguale cuspides hoger** dan de vestibulaire (ML de hoogste); mesiaal hoger dan distaal (bij distaal aanzicht zie je meer occlusaal vlak); 3 fossae (centraal, mesiaal, distaal); contactpunten vestibulair van de V-L middellijn; **3 kanalen** (MV, ML, D); vrij vlakke cervixlijn.
- **Verschillen**: 46 heeft **5 cuspides** (MV, mid-V, D, ML, DL), **2 vestibulaire groeven** (MV-groeve met cariësgevoelige **vestibulaire put**), **W-vormige** groeve, **vijfhoekige** outline, **meer convex distaal vlak**, **divergerende** wortels met **furcatie dicht bij de cervixlijn**. 47 heeft **4 cuspides**, **1 vestibulaire groeve**, **kruisvormige** groeve met rechte centrale groeve, **rechthoekige** outline, meer **parallelle, vaak versmolten** wortels met lagere furcatie.
- Hoogte van de cuspides: 46: ML > DL > MV > mid-V > D; 47: ML > DL > MV > DV.""",
   ck([("46 (en 47) in hun kaders getekend, 4 aanzichten", "algemeen"),
       ("Gelijk: breder M-D dan V-L en dan hoog; kroon naar linguaal gekipt; vrij vlakke cervixlijn", "M"),
       ("Gelijk: 2 wortels (mesiaal langer en breder); 3 kanalen MV, ML, D getekend", "M"),
       ("Gelijk: linguale cuspides hoger dan vestibulaire, ML de hoogste; mesiaal hoger dan distaal", "L"),
       ("46: 5 cuspides (MV, mid-V, D, ML, DL), hoogte ML > DL > MV > mid-V > D", "V"),
       ("46: 2 vestibulaire groeven met vestibulaire put; distaal vlak meer convex; divergerende wortels, furcatie dicht bij de cervixlijn", "V"),
       ("46 occlusaal: vijfhoek met W-groeve, 3 fossae, contacten vestibulair van het midden", "O"),
       ("47: 4 cuspides, 1 V-groeve, kruisvormige groeve, rechthoek, parallelle/versmolten wortels", "O")]),
   "Z2 B3; H5 › 5.4; TOL_46; TOL_47", teken=[{"tand": "t46", "aanzichten": VLMO}, {"tand": "t47", "aanzichten": VLMO}], pe=30)

op("pe-43",
   "Welke tand herkent u op dit beeld? Argumenteer je antwoord a.h.v. 3 redenen.",
   ["t84"],
   """*Werkwijze (Z2 B4).* (1) Groep: aantal wortels en cuspides, vorm van het occlusaal vlak. (2) Melk of definitief: cervicale bolling, divergente dunne wortels, kleine kroon. (3) Mesiaal/distaal: mesiaal hoger en rechter, distaal meer convex, wortelpunt buigt naar distaal, mesiale wortel langer. (4) Kwadrant via het kruis (H3). Geef **drie** argumenten uit die stappen.

*Toegepast (eigen uitwerking, niet in Z2):* **eerste ondermelkmolaar, vermoedelijk 84.**
1. **Twee** dunne, sterk divergerende wortels (M en D) met de furcatie vlak tegen de kroon en een uitgesproken cervicale bolling → **ondermelkmolaar** (bovenmelkmolaren hebben 3 wortels).
2. In het V- en L-aanzicht maar **twee cuspides** per zijde, occlusaal een langwerpige outline (**liggende 8**) met een **sterk ontwikkelde mesiale marginale kam** → **eerste** ondermelkmolaar (de tweede heeft 5 cuspides en een W, zoals 46).
3. **Zeer prominente mesiovestibulaire cervicale kam**, waar de cervixlijn naar apicaal duikt: in het V-aanzicht rechts → mesiaal rechts in een V-aanzicht van een ondertand → **vierde kwadrant: 84**.""",
   ck([("Ondermelkmolaar: 2 dunne, sterk divergerende wortels met furcatie vlak tegen de kroon", "algemeen"),
       ("Melktand: uitgesproken cervicale bolling, kleine kroon", "algemeen"),
       ("Eerste (niet tweede): 4 cuspides (2 per zijde), geen 5 cuspides met W-groeve", "V"),
       ("Occlusaal: liggende 8, breder V-L in de distale helft", "O"),
       ("Sterk ontwikkelde mesiale marginale kam (lijkt op een 5de knobbel)", "M"),
       ("Zeer prominente mesiovestibulaire cervicale kam; cervixlijn duikt mesiaal naar apicaal", "V"),
       ("Mesiaal bepaald (MV-bolling, mesiaal hoger) en kwadrant via het kruis", "algemeen"),
       ("Antwoord met nummer en drie argumenten (eerste ondermelkmolaar, 84)", "algemeen")]),
   "Z2 B4 (werkwijze); H6 › 6.5 eerste ondermelkmolaar", pe=43, tc=True)

# ------------------------------------------------------------ vergelijkingsparen
def paar(id, x, y, vraag, model, items, bron):
    op(id, vraag, [x, y], model, ck(items), bron,
       teken=[{"tand": x, "aanzichten": VLMO}, {"tand": y, "aanzichten": VLMO}])

paar("open-11-12", "t11", "t12",
 "Beschrijf a.h.v. tekeningen de kenmerken van de centrale bovensnijtand (11) en de verschillen met de laterale bovensnijtand (12). Teken de pulpaholte.",
 """Teken 11 en 12 in hun kaders (V: distaal links, mesiaal rechts; kroon onderaan).

| Kenmerk | 11 | 12 |
|---|---|---|
| grootte | **breedste snijtand**, breder cervicaal | smaller en kleiner |
| vorm (V) | C-I > M-D maar **meer vierkant** | **meer uitgerokken** |
| incisale hoeken | M-I bijna 90°, D-I afgerond | **beide meer afgerond** |
| snijrand | loopt **lichtjes** op naar distaal | loopt **schuiner** op naar distaal |
| distaal contact | dichter bij de incisale rand | meer naar het **middenderde** |
| wortel | vrij **recht**, ronder; kleinste wortel/kroon-verhouding | wortelpunt **buigt naar distaal**; relatief langere wortel |
| cingulum | iets **naar distaal** | **centraal** |
| marginale kammen | mesiale langer (door het distale cingulum) | mesiale langer (door de schuine snijrand) |
| linguale fossa/put | breder, ondiep, zelden een put | dieper, **vaak een linguale put** |
| incisaal | **rechthoekig**, vestibulair vlak **draait distaal om naar linguaal** | **vierkant/rond**, vestibulaire contour **symmetrisch** |

Gemeenschappelijk (snijtand): mesiaal recht, distaal convex; max. contour V-aanzicht incisaal derde, proximaal cervicaal derde; wigvorm met S-vormig linguaal profiel; snijrand iets vestibulair van de as; cervixlijn V convex, M concaaf naar apicaal, mesiaal dieper.

**Pulpaholte**: één wortelkanaal; brede kamer onder de snijrand in het V-aanzicht (bij een jonge tand hoorntjes onder de mamelons), spits naar incisaal in het M-aanzicht (zie modelantwoord Z2 B1, *aanvulling*).""",
 [("Beide tanden in 4 kaders, juiste oriëntatie (kroon onderaan, V-kader mesiaal rechts)", "algemeen"),
  ("11: breed, vierkant; M-I ±90°, D-I afgerond; snijrand lichtjes oplopend", "V"),
  ("12: smaller, uitgerokken, beide hoeken afgerond, snijrand schuiner, distaal contact meer middenderde", "V"),
  ("Wortel: 11 vrij recht en rond, 12 buigt naar distaal", "V"),
  ("L: cingulum 11 iets distaal, 12 centraal met (vaak) linguale put; mesiale marginale kam bij beide langer", "L"),
  ("M: wigvorm, S-vormig linguaal profiel, snijrand iets vestibulair, cervixlijn concaaf met grote mesiale curvatuur", "M"),
  ("Incisaal: 11 rechthoekig met vestibulair vlak dat distaal naar linguaal draait; 12 ronder en symmetrisch", "O"),
  ("Pulpaholte: één kanaal, kamer onder de snijrand (V), spits naar incisaal (M)", "algemeen")],
 "H2 › 2.2–2.3; Z2 B1; TOL_11; TOL_12")

paar("open-41-42", "t41", "t42",
 "Beschrijf a.h.v. tekeningen de kenmerken van de centrale ondersnijtand (41) en de verschillen met de laterale ondersnijtand (42). Teken de pulpaholte.",
 """Teken 41 en 42 in hun kaders (ondertanden: kroon bovenaan).

| Kenmerk | 41 | 42 |
|---|---|---|
| grootte | **smalste tand van de tandenboog** | iets **breder**, langere wortel |
| symmetrie | **volledig symmetrisch**: mesiaal even recht als distaal | **distaal vlak meer gebogen**; kroon lijkt naar distaal gekanteld |
| incisale hoeken | M-I en D-I **gelijk** (beide recht) | D-I **meer afgerond** |
| contactpunten | M en D **op dezelfde hoogte**, vrij incisaal | distaal **meer naar apicaal** |
| cingulum | **centraal** → marginale kammen even lang | iets **naar distaal** → mesiale marginale kam langer |
| snijrand (incisaal) | **recht**, symmetrisch | buigt distaal om naar linguaal: **distolinguale twist** |
| mesiaal/distaal herkennen | enkel via de lichte distale buiging van de wortelpunt | gebogen distaal vlak, afgeronde D-I hoek, twist |

Gemeenschappelijk (ondersnijtanden): glad linguaal vlak met zachte kammen en cingulum; wortel afgeplat (M-D smal, V-L breed); snijrand iets **linguaal** van de wortelas; slijtfacet vestibulair; contactpunten meer naar incisaal dan bij bovensnijtanden.

**Pulpaholte**: één wortelkanaal in een afgeplatte wortel (de samenvatting geeft geen verdere details; algemeen formuleren).""",
 [("Beide tanden in 4 kaders, kroon bovenaan", "algemeen"),
  ("41: perfect symmetrisch, M-I en D-I hoek beide recht", "V"),
  ("41: contactpunten mesiaal en distaal even hoog (uitzondering op de regel)", "V"),
  ("42: distaal vlak meer gebogen, D-I hoek afgerond, distaal contact lager", "V"),
  ("L: 41 cingulum centraal, kammen even lang; 42 cingulum iets distaal, mesiale kam langer", "L"),
  ("M: wigvorm, snijrand iets linguaal van de as, wortel afgeplat (V-L breed)", "M"),
  ("Incisaal: 41 rechte snijrand; 42 distolinguale twist", "O"),
  ("Pulpaholte met één kanaal getekend", "algemeen")],
 "H2 › 2.4–2.5; TOL_41; TOL_42")

paar("open-13-43", "t13", "t43",
 "Beschrijf a.h.v. tekeningen de kenmerken van de bovenhoektand (13) en de verschillen met de onderhoektand (43). Teken de pulpaholte.",
 """Teken 13 en 43 in hun kaders.

| Kenmerk | 13 | 43 |
|---|---|---|
| breedte | breder M-D | **smaller**, slanker |
| mesiale krooncontour (V) | iets convex; duidelijke **knik** tussen kroon en wortel | **recht**: kroon loopt bijna in het verlengde van de wortel |
| cuspidehoek | **±105°**, scherp | **±120°**, stomp |
| mesiale cuspidearm | schuiner | meer horizontaal |
| vestibulaire kam | **duidelijk** | minder uitgesproken |
| contactpunten | meer cervicaal | meer incisaal |
| wortelpunt | scherper, buigt naar distaal | stomper, vaker recht |
| palataal vlak | uitgesproken cingulum, marginale kammen en **driehoekige kam** | vlakker, driehoekige kam weinig zichtbaar |
| cingulum | breed en centraal | vaak iets naar distaal |
| cuspidetop (proximaal) | iets **vestibulair** van de as | iets **linguaal** van de as |
| incisaal | rechte rand; **deuk distovestibulair** | rand buigt distaal iets naar linguaal; symmetrisch afgerond |
| slijtfacet | linguaal | vestibulair |

Gemeenschappelijk: vijfhoek, één cuspide met kortere mesiale arm (top iets mesiaal), wortel veel langer dan de kroon en breder V-L dan M-D, wigvorm proximaal, cervixlijn V convex en M concaaf naar apicaal (mesiaal dieper). 13 is de langste tand, 43 heeft de langste kroon.

**Pulpaholte**: één wortelkanaal in een lange wortel (de samenvatting geeft geen verdere details; algemeen formuleren).""",
 [("Beide tanden in 4 kaders, juiste oriëntatie", "algemeen"),
  ("13: 105°, duidelijke V-kam, knik tussen kroon en wortel mesiaal", "V"),
  ("43: 120°, smaller, mesiaal loopt de kroon recht over in de wortel", "V"),
  ("Kortere mesiale cuspidearm bij beide; wortel 13 buigt distaal, 43 vaker recht", "V"),
  ("L: 13 uitgesproken cingulum, marginale kammen en driehoekige kam; 43 vlakker", "L"),
  ("M: cuspidetop 13 vestibulair, 43 linguaal van de as; wigvorm", "M"),
  ("Incisaal: 13 deuk distovestibulair; 43 symmetrisch, rand distaal naar linguaal", "O"),
  ("Pulpaholte: één kanaal in de lange wortel", "algemeen")],
 "H3 › 3.2–3.3; TOL_13; TOL_43")

paar("open-14-15", "t14", "t15",
 "Beschrijf a.h.v. tekeningen de kenmerken van de eerste bovenpremolaar (14) en de verschillen met de tweede bovenpremolaar (15). Teken de pulpaholte.",
 """Teken 14 en 15 in hun kaders.

| Kenmerk | 14 | 15 |
|---|---|---|
| top V-cuspide | **distaal** van de middellijn → **mesiale arm langer** (enige PM) | mesiaal → mesiale arm korter |
| cuspidehoek | **±105°** | **±120°** |
| vestibulaire kam | **prominent** | minder uitgesproken |
| wortels | gewoonlijk **2** (V en P, P korter) met furcatie | gewoonlijk **1** |
| V t.o.v. P | V duidelijk hoger | bijna even hoog |
| mesiale concaviteit | in de kroon cervicaal + indeuking wortel | geen concaviteit in de kroon |
| mesiale marginale groeve | bijna altijd | weinig of niet |
| centrale groeve | **lang** | **kort** (±1/3 M-D) |
| occlusale outline | **asymmetrisch** (V-top distaal, P-top mesiaal) | **symmetrisch** |
| indeuking V-vlak | mesiaal van de V-kam | distaal van de V-kam |

Gemeenschappelijk (bovenpremolaren): vijfhoek vestibulair; proximaal **trapezium**, kroon recht; occlusaal rechthoekig, uitgerokken V-L; transversale kam; marginale kammen horizontaal; contacten op de overgang midden-vestibulair derde; max. contour V cervicaal derde, L middenderde.

**Pulpaholte**: 14 twee wortels met elk een pulpakanaal (notitie bij de tekening van de prof); 15 één wortel.""",
 [("Beide tanden in 4 kaders, kroon onderaan", "algemeen"),
  ("14: top V-cuspide distaal (mesiale arm langer), 105°, prominente V-kam", "V"),
  ("15: top mesiaal, 120°, minder uitgesproken V-kam", "V"),
  ("M: trapezium, kroon recht; 14 V duidelijk hoger dan P, 15 bijna even hoog", "M"),
  ("M: 14 mesiale concaviteit en mesiale marginale groeve, 2 wortels met furcatie; 15 één wortel", "M"),
  ("O: 14 asymmetrisch met lange centrale groeve; 15 symmetrisch met korte centrale groeve", "O"),
  ("O: rechthoekig uitgerokken V-L met transversale kam, contacten midden-vestibulair derde", "O"),
  ("Pulpaholte: 14 twee kanalen, 15 één kanaal", "algemeen")],
 "H4 › 4.2–4.4; TOL_14; TOL_15")

paar("open-44-45", "t44", "t45",
 "Beschrijf a.h.v. tekeningen de kenmerken van de eerste onderpremolaar (44) en de verschillen met de tweede onderpremolaar (45). Teken de pulpaholte.",
 """Teken 44 en 45 in hun kaders.

| Kenmerk | 44 | 45 |
|---|---|---|
| cuspidehoek | **±110°** | **±130°** |
| kroon (V) | langer, meer taper; V-kam prominent | korter, minder taper |
| contactpunt en marginale kam mesiaal | **lager** dan distaal (uitzondering) | hoger (algemene regel) |
| linguale cuspide | **zeer klein, niet functioneel** | groter, **functioneel**; vaak **2 L-cuspides** (ML > DL) |
| hoogteverschil V-L | zeer groot: schuin occlusaal vlak | kleiner, meer horizontaal |
| mesiale marginale kam | **schuin ±45°** | meer horizontaal |
| mesiolinguale groeve | ja | nee |
| kanteling naar linguaal | sterk | minder |
| occlusaal | **diamant** met mesiolinguale indeuking | **vierkant** |
| kammen, groeven | prominente transversale kam; geen echte centrale groeve; **slangenogen** | 3 cuspides: **Y-groeve** met centrale fossa; 2 cuspides: U of H |

Gemeenschappelijk (onderpremolaren): proximaal **parallellogram**, kroon **naar linguaal gekipt**; vestibulaire cuspide = steuncuspide; één wortel, apicaal derde iets naar distaal; cervixlijn V convex, M concaaf.

**Pulpaholte**: één wortel (de samenvatting geeft geen details over kanalen; algemeen formuleren).""",
 [("Beide tanden in 4 kaders, kroon bovenaan", "algemeen"),
  ("44: 110°, mesiaal contact lager dan distaal", "V"),
  ("45: 130°, mesiaal contact hoger dan distaal", "V"),
  ("M: parallellogram, kroon naar linguaal gekipt; 44 zeer kleine L-cuspide en schuin occlusaal vlak", "M"),
  ("M: 44 mesiale marginale kam 45° en mesiolinguale groeve", "M"),
  ("L: 45 functionele L-cuspide(s), vaak ML > DL", "L"),
  ("O: 44 diamant, transversale kam, slangenogen; 45 vierkant met Y-groeve en centrale fossa (of U/H)", "O"),
  ("Pulpaholte: één wortel met kanaal", "algemeen")],
 "H4 › 4.5; TOL_44; TOL_45")

paar("open-16-17", "t16", "t17",
 "Beschrijf a.h.v. tekeningen de kenmerken van de eerste bovenmolaar (16) en de verschillen met de tweede bovenmolaar (17). Teken de pulpaholte.",
 """Teken 16 en 17 in hun kaders.

| Kenmerk | 16 | 17 |
|---|---|---|
| grootte | groter (breedste tand V-L) | kleiner |
| cuspides | **MP > MV > DV > DP** + vaak **Carabelli** | DP **duidelijk kleiner**, soms afwezig (3 cuspides) |
| knobbel van Carabelli | op de MP, ±70% | **nooit** |
| vestibulaire cuspides | MV en DV bijna even groot | DV duidelijk kleiner dan MV |
| versmalling V → L | gering | duidelijk |
| occlusale outline | **parallellogram** | **meer getwist parallellogram**, scherpere MV- en DL-hoek; zonder DP **hartvormig** |
| schuine kam | aanwezig | aanwezig |
| wortels | divergerend, furcatie dicht bij de cervixlijn | meer parallel, vaak versmolten, furcatie lager |

Gemeenschappelijk (bovenmolaren): breder V-L dan M-D; kroon recht; **3 wortels**: palataal (langste, banaanvormig), MV (breder en langer dan DV), DV (kortste); van mesiaal zie je maar 2 wortels; schuine kam DV → MP; MP de hoogste en grootste; palatale groeve dieper met put (cariësgevoelig); 4 fossae (16); mesiale marginale kam hoger; vrij vlakke cervixlijn; contacten vestibulair van het midden.

**Pulpaholte**: drie wortels (P, MV, DV), met een kanaal per wortel (algemeen geformuleerd: de samenvatting noemt het aantal kanalen van de definitieve bovenmolaren niet).""",
 [("Beide tanden in 4 kaders, kroon onderaan", "algemeen"),
  ("V: MV breder en hoger dan DV; MP-top steekt erachter door; 16 MV ≈ DV, 17 DV duidelijk kleiner", "V"),
  ("V/M: 3 wortels, P langste (banaanvormig), DV kortste; mesiaal maar 2 wortels zichtbaar", "M"),
  ("Wortels: 16 divergerend met hoge furcatie; 17 parallel/versmolten", "V"),
  ("L: MP hoogste en grootste; 16 grote DP en Carabelli; 17 kleine DP, nooit Carabelli", "L"),
  ("O: schuine kam DV → MP bij beide", "O"),
  ("O: 16 parallellogram; 17 meer getwist (of hartvormig zonder DP)", "O"),
  ("Pulpaholte met 3 wortelkanalen", "algemeen")],
 "H5 › 5.2–5.5; TOL_16; TOL_17")

paar("open-46-47", "t46", "t47",
 "Beschrijf a.h.v. tekeningen de kenmerken van de eerste ondermolaar (46) en de verschillen met de tweede ondermolaar (47). Teken de pulpaholte.",
 """Zie ook Z2 B3 (proefexamen).

| Kenmerk | 46 | 47 |
|---|---|---|
| grootte | groter (breedste tand M-D) | kleiner |
| cuspides | **5**: MV, mid-V, D, ML, DL | **4**: MV, DV, ML, DL |
| hoogte | ML > DL > MV > mid-V > D | ML > DL > MV > DV |
| vestibulaire groeven | **2** (MV-groeve met vestibulaire put) | **1** |
| occlusale groeve | **W** | **kruis**, rechte centrale groeve |
| outline | **vijfhoek** | **rechthoek** |
| distaal vlak (V) | meer convex (5de cuspide) | minder convex |
| V cervicale kam | meest uitgesproken in het midden | meest uitgesproken mesiaal |
| wortels | divergerend, furcatie dicht bij de cervixlijn | parallel, vaak versmolten |
| taper naar linguaal | meer | minder |

Gemeenschappelijk: breder M-D dan V-L, kroon naar linguaal gekipt, 2 wortels (mesiaal langer en breder), linguale cuspides hoger, 3 fossae, contacten vestibulair van het midden, vrij vlakke cervixlijn.

**Pulpaholte**: **3 kanalen**: MV en ML in de mesiale wortel, één in de distale wortel.""",
 [("Beide tanden in 4 kaders, kroon bovenaan", "algemeen"),
  ("V: 46 drie V-cuspides met 2 V-groeven, distaal convexer; 47 twee V-cuspides met 1 groeve", "V"),
  ("V: 46 divergerende wortels met hoge furcatie; 47 parallel of versmolten", "V"),
  ("L: linguale cuspides hoger dan vestibulaire; ML de hoogste", "L"),
  ("M: kroon naar linguaal gekipt; mesiale wortel met 2 kanalen", "M"),
  ("O: 46 vijfhoek met W-groeve", "O"),
  ("O: 47 rechthoek met kruisvormige groeve", "O"),
  ("Pulpaholte met 3 kanalen (MV, ML, D)", "algemeen")],
 "H5 › 5.4; Z2 B3; TOL_46; TOL_47")

paar("open-14-44", "t14", "t44",
 "Beschrijf a.h.v. tekeningen de kenmerken van de eerste bovenpremolaar (14) en de verschillen met de eerste onderpremolaar (44). Teken de pulpaholte.",
 """Zie Z2 B2 (proefexamen, open vraag 2) voor de volledige vergelijkingstabel.

- **V**: 14 vijfhoek, 105°, top **distaal** (mesiale arm langer), prominente V-kam, 2 wortels zichtbaar; 44 110°, top mesiaal, **mesiaal contactpunt lager** dan distaal.
- **M**: 14 **trapezium**, kroon recht, V iets hoger dan P, 2 wortels (P korter), mesiale concaviteit en mesiale marginale groeve; 44 **parallellogram**, kroon naar linguaal gekipt, zeer kleine niet-functionele L-cuspide, mesiale marginale kam 45° en lager, mesiolinguale groeve, 1 wortel.
- **O**: 14 rechthoekig, uitgerokken V-L, asymmetrisch, lange centrale groeve, transversale kam; 44 diamant met mesiolinguale indeuking, prominente transversale kam, slangenogen.
- **L**: 14 P-cuspide korter dan V, kroon versmalt naar palataal; 44 groot deel van het occlusaal vlak zichtbaar.

**Pulpaholte**: 14 twee wortels met pulpakanalen (notitie prof); 44 één wortel.""",
 [("Beide tanden in 4 kaders, boven kroon onderaan, onder kroon bovenaan", "algemeen"),
  ("V 14: 105°, top distaal (mesiale arm langer)", "V"),
  ("V 44: 110°, mesiaal contactpunt lager", "V"),
  ("M: 14 trapezium, kroon recht; 44 parallellogram, naar linguaal gekipt", "M"),
  ("M: 14 twee wortels, mesiale concaviteit, mesiale marginale groeve", "M"),
  ("M: 44 zeer kleine L-cuspide, schuin occlusaal vlak, 45°-marginale kam", "M"),
  ("O: 14 rechthoekig asymmetrisch met lange centrale groeve; 44 diamant met slangenogen", "O"),
  ("Pulpaholte: 14 twee kanalen, 44 één", "algemeen")],
 "Z2 B2; H4 › 4.3–4.5")

paar("open-15-45", "t15", "t45",
 "Beschrijf a.h.v. tekeningen de kenmerken van de tweede bovenpremolaar (15) en de verschillen met de tweede onderpremolaar (45). Teken de pulpaholte.",
 """| Kenmerk | 15 | 45 |
|---|---|---|
| cuspidehoek | ±120° | ±130° |
| cuspides | 2 (V en P), **bijna even hoog** | vaak **3** (1 V + 2 L, ML > DL), of 2 |
| proximaal | **trapezium**, kroon recht | **parallellogram**, kroon naar linguaal gekipt |
| occlusaal | **rechthoekig, uitgerokken V-L**, symmetrisch | **vierkant**; bij 3 cuspides L-helft soms breder |
| groeven | **korte centrale groeve** (±1/3 M-D), transversale kam | 3 cuspides: **Y-groeve** met centrale fossa, 3 driehoekige kammen niet verbonden; 2 cuspides: U of H, transversale kam |
| fossae | 2 (mesiaal en distaal) | 3 bij 3 cuspides (enige PM met centrale fossa) |
| steuncuspide | palatale | vestibulaire |
| wortel | gewoonlijk 1 | 1 |

Beide volgen de algemene regels: top V-cuspide mesiaal (mesiale arm korter), mesiaal contactpunt hoger dan distaal, marginale kammen horizontaal.

**Pulpaholte**: één wortel met kanaal (algemeen geformuleerd).""",
 [("Beide tanden in 4 kaders, juiste oriëntatie", "algemeen"),
  ("V: 15 120°, 45 130°; bij beide top mesiaal en mesiaal contact hoger", "V"),
  ("M: 15 trapezium, kroon recht, V en P bijna even hoog", "M"),
  ("M: 45 parallellogram, naar linguaal gekipt", "M"),
  ("L: 45 twee linguale cuspides, ML > DL", "L"),
  ("O: 15 rechthoekig, symmetrisch, korte centrale groeve", "O"),
  ("O: 45 vierkant met Y-groeve en centrale fossa (of U/H)", "O"),
  ("Pulpaholte: één kanaal", "algemeen")],
 "H4 › 4.3–4.5; TOL_15; TOL_45")

paar("open-16-46", "t16", "t46",
 "Beschrijf a.h.v. tekeningen de kenmerken van de eerste bovenmolaar (16) en de verschillen met de eerste ondermolaar (46). Teken de pulpaholte.",
 """| Kenmerk | 16 | 46 |
|---|---|---|
| afmeting (occlusaal) | **breder V-L dan M-D** (breedste tand V-L) | **breder M-D dan V-L** (breedste tand M-D) |
| outline | **parallellogram** | **vijfhoek** |
| cuspides | 4 (MP > MV > DV > DP) + vaak Carabelli | 5 (ML > DL > MV > mid-V > D in hoogte) |
| kroon (proximaal) | **recht** | **naar linguaal gekipt** |
| wortels | **3**: P (langste, banaan), MV, DV (kortste) | **2**: M (langer, breder) en D |
| typische kam | **schuine kam** DV → MP | geen schuine kam (driehoekige kammen naar de centrale fossa) |
| groeven | palatale groeve met put (cariësgevoelig) | W-groeve; MV-groeve met vestibulaire put (cariësgevoelig) |
| fossae | 4 | 3 |
| steuncuspides | palatale (afgerond), vestibulaire scherp | vestibulaire (afgerond), linguale scherp |

Klasse I: de MV-cuspide van 16 past in de MV-groeve van 46.

**Pulpaholte**: 16 drie wortels met een kanaal per wortel (algemeen geformuleerd); 46 drie kanalen (MV, ML, D).""",
 [("Beide tanden in 4 kaders, juiste oriëntatie", "algemeen"),
  ("O: 16 parallellogram, breder V-L; 46 vijfhoek, breder M-D", "O"),
  ("O: 16 schuine kam DV → MP; 46 W-groeve", "O"),
  ("M: 16 kroon recht; 46 naar linguaal gekipt", "M"),
  ("Wortels: 16 drie (P langste); 46 twee (M langer)", "V"),
  ("Cuspides: 16 MP grootst + Carabelli; 46 vijf, ML hoogst", "L"),
  ("Afgeronde steuncuspides: 16 palataal, 46 vestibulair", "V"),
  ("Pulpaholte: 16 drie wortelkanalen; 46 MV, ML, D", "algemeen")],
 "H5 › 5.3–5.5; H1 › 1.8")

paar("open-12-42", "t12", "t42",
 "Beschrijf a.h.v. tekeningen de kenmerken van de laterale bovensnijtand (12) en de verschillen met de laterale ondersnijtand (42). Teken de pulpaholte.",
 """| Kenmerk | 12 | 42 |
|---|---|---|
| linguale anatomie | uitgesproken cingulum (**centraal**), marginale kammen, diepe fossa, **vaak een linguale put** | **glad**, zachte kammen; cingulum iets naar distaal |
| incisale hoeken | **beide afgerond** | D-I meer afgerond dan M-I |
| snijrand | loopt schuin op naar distaal | **distolinguale twist** |
| wortel (doorsnede) | breder V-L dan M-D, wortelpunt buigt distaal | **afgeplat** (M-D smal, V-L breed) |
| snijrand t.o.v. de as (proximaal) | iets **vestibulair** | iets **linguaal** |
| verhouding M-D / kroonlengte | breder | **smal**, uitgerokken |
| contactpunten | iets meer cervicaal; distaal naar het middenderde | meer naar incisaal; distaal meer apicaal dan mesiaal |
| slijtfacet | **linguaal** | **vestibulair** |
| incisaal | rond/vierkant, symmetrische V-contour | twist distaal naar linguaal |

**Pulpaholte**: één wortelkanaal (algemeen geformuleerd).""",
 [("Beide tanden in 4 kaders, 12 kroon onderaan, 42 kroon bovenaan", "algemeen"),
  ("V: 12 beide hoeken afgerond, schuine snijrand; 42 D-I afgerond, distaal vlak gebogen", "V"),
  ("V: wortelpunt buigt bij beide naar distaal; 42 wortel langer en afgeplat", "V"),
  ("L: 12 uitgesproken cingulum centraal met linguale put; 42 glad, cingulum iets distaal", "L"),
  ("M: snijrand 12 vestibulair, 42 linguaal van de as", "M"),
  ("M: slijtfacet 12 linguaal, 42 vestibulair", "M"),
  ("Incisaal: 12 rond en symmetrisch; 42 distolinguale twist", "O"),
  ("Pulpaholte: één kanaal", "algemeen")],
 "H2 › 2.3–2.5; TOL_12; TOL_42")

paar("open-11-41", "t11", "t41",
 "Beschrijf a.h.v. tekeningen de kenmerken van de centrale bovensnijtand (11) en de verschillen met de centrale ondersnijtand (41). Teken de pulpaholte.",
 """| Kenmerk | 11 | 41 |
|---|---|---|
| grootte | **breedste snijtand** | **smalste tand** van de boog |
| symmetrie | mesiaal recht, distaal convex | **volledig symmetrisch** |
| incisale hoeken | M-I ±90°, D-I afgerond | **beide recht** |
| contactpunten | mesiaal incisaal derde, distaal iets cervicaler | **even hoog**, vrij incisaal |
| cingulum | iets naar distaal, uitgesproken | **centraal**, zacht |
| linguaal vlak | uitgesproken cingulum, marginale kammen, linguale fossa | **glad** |
| wortel | vrij recht, **rond** in doorsnede, relatief kort | afgeplat (M-D smal, V-L breed); punt buigt licht distaal |
| snijrand t.o.v. de as | iets vestibulair | iets linguaal |
| incisaal | rechthoekig, V-vlak draait distaal naar linguaal | recht, symmetrisch, geen twist |
| slijtfacet | linguaal | vestibulair |

**Pulpaholte**: één wortelkanaal; 11 zie Z2 B1 (brede kamer, eventueel 3 hoorntjes onder de mamelons, *aanvulling*).""",
 [("Beide tanden in 4 kaders, juiste oriëntatie", "algemeen"),
  ("V: 11 breed, mesiaal recht, distaal bol, M-I recht en D-I afgerond", "V"),
  ("V: 41 smal, perfect symmetrisch, beide hoeken recht, contactpunten even hoog", "V"),
  ("Wortel: 11 recht en rond; 41 afgeplat", "V"),
  ("L: 11 uitgesproken cingulum iets distaal; 41 glad, cingulum centraal", "L"),
  ("M: snijrand 11 vestibulair, 41 linguaal van de as; grote mesiale cervixcurvatuur bij 11", "M"),
  ("Incisaal: 11 rechthoekig met distale draai naar linguaal; 41 recht en symmetrisch", "O"),
  ("Pulpaholte: één kanaal", "algemeen")],
 "H2 › 2.2–2.5; TOL_11; TOL_41")

# ------------------------------------------------------------ Z2 C14, C15, C19, C20
def kort(id, vraag, tanden, model, items, bron):
    op(id, vraag, tanden, model, ck(items), bron)

kort("z2-c14", "Waarom buigen de wortels van melkfronttanden in het apicaal derde naar vestibulair?", ["t51", "t53"],
 "Omdat de **kroon van de definitieve opvolger linguaal (palatinaal) achter de wortelpunt** klaarzit (H6).",
 [("De wortelpunt buigt naar vestibulair (labiaal)", "algemeen"),
  ("De definitieve opvolger ontwikkelt zich linguaal/palatinaal", "algemeen"),
  ("Die kroon zit achter de wortelpunt van de melktand", "algemeen"),
  ("De wortel buigt dus van de opvolger weg", "algemeen")],
 "Z2 C14; H6 › 6.4 melkfronttanden")

kort("z2-c15", "Waarom divergeren de wortels van melkmolaren zo sterk?", ["t54", "t84"],
 "De **kroon van de premolaar** (de opvolger) ontwikkelt zich **tussen** de wortels; bij de doorbraak resorbeert hij die wortels.",
 [("De opvolger is een premolaar", "algemeen"),
  ("De kroon van de premolaar ontwikkelt zich tussen de wortels van de melkmolaar", "algemeen"),
  ("Hij moet erdoor kunnen doorbreken", "algemeen"),
  ("Bij de doorbraak resorbeert hij de wortels van de melkmolaar", "algemeen")],
 "Z2 C15; H6 › 6.4 melkmolaren")

kort("z2-c19", "Wat is een klasse I-occlusie (Angle)?", ["t16", "t46"],
 "De **mesiovestibulaire cuspide van de eerste bovenmolaar** past in de **mesiovestibulaire groeve van de eerste ondermolaar**; middellijnen vallen samen, de boventanden staan vestibulair van de ondertanden en de bovensnijtanden overlappen de ondersnijtanden verticaal (H1).",
 [("MV-cuspide van de eerste bovenmolaar in de MV-groeve van de eerste ondermolaar", "algemeen"),
  ("Middellijnen van boven- en onderboog vallen samen", "algemeen"),
  ("Boventanden staan vestibulair van de ondertanden", "algemeen"),
  ("Bovensnijtanden overlappen de ondersnijtanden verticaal", "algemeen")],
 "Z2 C19; H1 › 1.8")

kort("z2-c20", "Waarom is de cervicale bolling (maximale contour in het cervicaal derde bij proximaal aanzicht) belangrijk bij een restauratie?", [],
 "Ze buigt het voedsel over de tandvleesrand af en beschermt zo de **gingiva**; te plat → voedsel schuift tussen tand en tandvlees (ontsteking), te bol → voedsel en plaque blijven eronder hangen (H1).",
 [("Ze buigt het voedsel over de tandvleesrand af", "algemeen"),
  ("Zo beschermt ze de gingiva", "algemeen"),
  ("Te plat: voedsel schuift tussen tand en tandvlees → ontstoken tandvlees", "algemeen"),
  ("Te bol: voedsel en plaque blijven eronder hangen", "algemeen")],
 "Z2 C20; H1 › 1.5 waarom die cervicale bolling")

json.dump(O, open(OUT + 'open.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(O))
