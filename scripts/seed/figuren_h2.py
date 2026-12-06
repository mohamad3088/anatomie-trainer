import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from figpatch import voeg_toe
d = lambda n: n
F = []
F.append(("fig-h2-c4-boven", "f2_6.png", "Cervicale wervel C4, craniaal aanzicht", "H2 figuur 3.10", [
 ("bd-proc-spinosus", .53, .20), ("bd-arcus-vertebrae", .69, .32), ("bd-proc-articularis-superior", .22, .49),
 ("bd-foramen-vertebrale", .52, .41), ("bd-tub-posterius-cerv", .88, .60), ("bd-foramen-transversarium", .27, .68),
 ("bd-proc-transversus", .18, .64), ("bd-corpus-vertebrae", .53, .67), ("bd-sulcus-n-spinalis", .82, .65), ("bd-tub-anterius-cerv", .81, .71)],
 [(.44,.05,.19,.06),(.67,.21,.15,.05),(.11,.29,.28,.05),(.76,.34,.21,.05),(.43,.44,.19,.05),(.07,.69,.16,.09),(.11,.78,.22,.05),
  (.24,.84,.16,.05),(.66,.84,.16,.05),(.44,.85,.17,.05),(.83,.68,.11,.08),(.74,.79,.20,.05)]))
F.append(("fig-h2-atlas", "f2_7.png", "Atlas (C1), craniaal aanzicht", "H2 figuur atlas", [
 ("bd-tub-anterius-cerv", .52, .23), ("bd-fovea-dentis", .51, .28), ("bd-massa-lateralis", .37, .39), ("bd-foramen-vertebrale", .51, .53),
 ("bd-proc-transversus", .24, .50), ("bd-foramen-transversarium", .75, .47), ("bd-tub-posterius-cerv", .53, .85)],
 [(.43,.05,.18,.08),(.10,.17,.19,.07),(.71,.17,.21,.07),(.47,.31,.12,.07),(.44,.48,.13,.07),(.12,.68,.18,.07),(.73,.68,.20,.07),(.43,.88,.18,.07)]))
F.append(("fig-h2-axis", "f2_8.png", "Axis (C2), schuin aanzicht", "H2 figuur axis", [
 ("bd-dens", .33, .20), ("bd-proc-articularis-superior", .45, .60), ("bd-foramen-vertebrale", .56, .50),
 ("bd-foramen-transversarium", .51, .80), ("bd-proc-transversus", .53, .90), ("bd-corpus-vertebrae", .26, .76), ("bd-arcus-vertebrae", .49, .40)],
 [(.23,.08,.11,.04),(.43,.09,.08,.04),(.04,.17,.22,.04),(.48,.20,.23,.04),(.71,.29,.17,.04),(.73,.42,.11,.11),(.66,.75,.21,.04),(.59,.92,.18,.04),(.22,.78,.15,.09),(.43,.37,.15,.08)]))
F.append(("fig-h2-l3-boven", "f2_11.png", "Lumbale wervel L3, craniaal aanzicht", "H2 figuur 3.22", [
 ("bd-corpus-vertebrae", .47, .27), ("bd-pediculus", .32, .45), ("bd-foramen-vertebrale", .51, .43), ("bd-lamina", .54, .54),
 ("bd-proc-costalis", .20, .54), ("bd-proc-accessorius", .34, .59), ("bd-proc-articularis-superior", .35, .62),
 ("bd-proc-articularis-inferior", .61, .66), ("bd-proc-mamillaris", .67, .62), ("bd-proc-spinosus", .51, .72)],
 [(.43,.03,.19,.06),(.42,.15,.20,.04),(.22,.28,.09,.15),(.10,.40,.14,.06),(.72,.39,.23,.04),(.42,.44,.18,.03),(.43,.48,.20,.07),
  (.14,.50,.16,.06),(.71,.50,.16,.07),(.09,.63,.20,.03),(.07,.71,.40,.03),(.54,.75,.41,.03),(.68,.70,.20,.03),(.29,.83,.17,.03)]))
voeg_toe("H2", [(a,b,c,e,[(x.replace("bd-","botdeel-") if x.startswith("bd-") else x,u,v) for x,u,v in l],m) for a,b,c,e,l,m in F])
