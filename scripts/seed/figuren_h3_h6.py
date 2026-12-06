import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from figpatch import voeg_toe
b = lambda *a: [("botdeel-" + n, x, y) for n, x, y in a]
voeg_toe("H3", [("fig-h3-coxae-binnen", "f3_5.png", "Os coxae, mediaal aanzicht", "H3 dia (os coxae)", b(
 ("fossa-iliaca", .49, .24), ("linea-arcuata", .50, .44), ("facies-auricularis", .38, .32), ("sias", .65, .32), ("siai", .61, .44),
 ("sips", .28, .38), ("sipi", .33, .45), ("incisura-ischiadica-major", .37, .53), ("spina-ischiadica", .38, .63),
 ("incisura-ischiadica-minor", .39, .68), ("pecten", .64, .61), ("facies-symphysialis", .66, .71), ("foramen-obturatum", .53, .75),
 ("tuber-ischiadicum", .44, .89)),
 [(.62,.08,.12,.04),(.66,.19,.14,.04),(.04,.31,.17,.04),(.10,.35,.17,.07),(.76,.28,.17,.07),(.73,.41,.15,.07),(.15,.43,.17,.07),
  (.06,.53,.24,.04),(.68,.51,.18,.04),(.68,.57,.27,.07),(.11,.61,.16,.04),(.06,.66,.24,.04),(.73,.69,.20,.04),(.16,.78,.19,.04),
  (.70,.77,.20,.04),(.60,.86,.26,.04),(.20,.88,.18,.04)])])
voeg_toe("H6", [
 ("fig-h6-rib", "f6_2.jpg", "Typische rib, voorzijde", "H6 Gray's fig. 3.21A", b(
  ("caput-costae", .31, .11), ("collum-costae", .36, .19), ("tuberculum-costae", .40, .06), ("angulus-costae", .61, .13),
  ("corpus-costae", .60, .67), ("sulcus-costae", .73, .33)),
  [(.20,.06,.10,.12),(.38,.0,.10,.04),(.59,.05,.07,.04),(.35,.26,.06,.04),(.44,.29,.16,.04),(.59,.38,.08,.08),(.65,.74,.17,.04)]),
 ("fig-h6-sternum", "f6_4.jpg", "Sternum, voorzijde", "H6 sternum", b(
  ("incisura-jugularis", .48, .03), ("incisura-clavicularis", .09, .09), ("manubrium", .48, .13), ("angulus-sterni", .48, .26),
  ("corpus-sterni", .48, .51), ("xiphoideus", .45, .93)), [])])
