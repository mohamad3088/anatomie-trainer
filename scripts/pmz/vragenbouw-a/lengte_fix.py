import glob
R=[
("Bij deze ene patiënt pas je primaire, secundaire en tertiaire preventie tegelijk toe.","Bij één patiënt pas je primaire, secundaire en tertiaire preventie tegelijk toe."),
("Erosie is in een vroeg stadium omkeerbaar, cariës niet.","Erosie is in een vroeg stadium volledig omkeerbaar, cariës in geen enkel stadium."),
("Bij parodontitis spelen vooral grampositieve zuurvormers een rol.","Bij parodontitis spelen vooral grampositieve zuurvormers een rol, net zoals bij cariës in de fissuren."),
("Alleen de prevalentie kan negatief zijn, want ze is een momentopname.","Alleen de prevalentie kan negatief zijn, want ze is een momentopname van de groep."),
("Te hard poetsen met een harde borstel","Te hard poetsen met een harde tandenborstel"),
("Een maat die je één keer bepaalt en nooit meer herbekijkt","Een maat die je bij de start één keer bepaalt en nooit meer herbekijkt"),
("In plaats van de fluoridetandpasta, omdat het beter remineraliseert.","In plaats van de fluoridetandpasta, omdat calciumfosfaat beter remineraliseert dan fluoride."),
("Het wordt traag gefermenteerd, zodat de pH boven de kritische waarde blijft.","Het wordt traag gefermenteerd, zodat de pH tijdens het kauwen boven de kritische waarde blijft."),
("Xylitolkauwgom vanaf de eerste tand, bij baby's","Xylitolkauwgom vanaf de eerste doorgebroken tand, al bij baby's"),
("In de databanken van het ministerie van Onderwijs","In de opleidingsdatabanken van het ministerie van Onderwijs"),
("De adviezen van de FDI zijn juridisch bindend, die van de WHO niet.","De adviezen van de FDI zijn juridisch bindend voor de lidstaten, die van de WHO niet."),
("De federale minister van Volksgezondheid\"","De federale minister van Volksgezondheid, via de FOD Volksgezondheid\""),
("(\"Advies van de Raad van State\", \"Dat hoort bij beide.\")","(\"Een advies van de Raad van State over het ontwerp vóór de goedkeuring\", \"Dat hoort bij beide.\")"),
("(\"De Raad voor Tandheelkunde\", \"Die adviseert over de uitoefening van het beroep.\")","(\"De Raad voor Tandheelkunde bij de federale minister\", \"Die adviseert over de uitoefening van het beroep.\")"),
("(\"De Hoge Gezondheidsraad\", \"De HGR is enkel adviserend.\")","(\"De Hoge Gezondheidsraad, als belangrijkste wetenschappelijk adviesorgaan\", \"De HGR is enkel adviserend.\")"),
("Ze is rood, want erosie is niet veranderbaar.","Ze is rood, want erosie is een niet-veranderbare risicofactor voor cariës."),
("Hoeveel tanden met cariës de gemiddelde 35-jarige heeft","Hoeveel tanden met cariës, vullingen of extracties de gemiddelde 35-jarige heeft"),
("Gezondheid is de afwezigheid van ziekte of gebrek","Gezondheid is in de eerste plaats de afwezigheid van ziekte of gebrek"),
("De pulpa raakt ontstoken door bacteriën in de tubuli.","De pulpa raakt telkens kort ontstoken door bacteriën in de open tubuli."),
("(\"Topisch fluoride aanbrengen\",","(\"Meteen topisch fluoride of fluoridelak aanbrengen op de actieve laesies\","),
("De patiënt duidelijk zeggen dat zijn gedrag fout is en wat hij moet doen","De patiënt duidelijk zeggen dat zijn gedrag fout is en wat hij moet doen, zodat er geen misverstand is"),
("Een whitening-tandpasta met hoge RDA om de verkleurde wortels te reinigen","Een whitening-tandpasta met hoge RDA om de verkleurde wortels te reinigen en op te frissen"),
("5000 ppm op voorschrift, want extra fluoride beschermt sterk tegen erosie","5000 ppm op voorschrift, want extra fluoride beschermt het sterkst tegen erosie"),
("Natriumlaurylsulfaat en cocamidopropylbetaïne","Natriumlaurylsulfaat (SLS) en cocamidopropylbetaïne als schuimers"),
("Bij een lage fluorideconcentratie die vaak herhaald wordt","Bij een lage fluorideconcentratie die vaak per dag herhaald wordt, zoals in tandpasta"),
("Wachten met extracties tot na de bestraling, als de mond hersteld is","Wachten met extracties tot na de bestraling, als de mond en het tandvlees hersteld zijn"),
("Beide worden standaard op alle fissuren van alle kinderen geplaatst.","Beide worden standaard op alle fissuren van alle kinderen geplaatst, ongeacht het cariësrisico."),
("Vanaf de eerste levensweek, omdat moedermelk meer lactose bevat dan koemelk","Vanaf de eerste levensweek, omdat moedermelk meer lactose bevat dan koemelk en dus cariogener is"),
("Het tweede kind heeft minder risico, want kleine porties geven kleinere pH-dalingen.","Het tweede kind heeft minder risico, want kleine porties geven kleinere pH-dalingen dan één grote maaltijd."),
("Volwassenen houden meer fluoride vast dan zuigelingen, dus zij lopen meer risico.","Volwassenen houden meer fluoride vast dan zuigelingen, dus zij lopen meer risico op fluorose dan jonge kinderen."),
("Bestraling maakt het glazuur zelf zachter zodat het oplost bij neutrale pH.","Bestraling maakt het glazuur zelf zachter, zodat het ook bij een neutrale pH oplost en er geen zuur meer nodig is."),
("Het glazuur krijgt een volledig fluorapatietharnas dat niet meer oplost.","Het glazuur krijgt een volledig fluorapatietharnas dat bij geen enkele pH nog oplost, zelfs niet bij erosie."),
]
files={f:open(f,encoding='utf-8').read() for f in glob.glob('h*.py')}
for o,n in R:
    hits=[f for f,s in files.items() if s.count(o)]
    tot=sum(files[f].count(o) for f in hits)
    if tot!=1: print('NIET UNIEK/GEVONDEN',tot,o[:50]); continue
    files[hits[0]]=files[hits[0]].replace(o,n)
for f,s in files.items(): open(f,'w',encoding='utf-8').write(s)
