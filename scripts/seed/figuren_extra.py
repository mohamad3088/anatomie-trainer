import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from figpatch import voeg_toe
voeg_toe("H7", [("fig-h7-lieskanaal-lig", "f7_5.jpg", "Ligamenten van de aponeurose van de m. obliquus externus", "H7 Gray's fig. 4.28", [
  ("m-obliquus-externus", .47, .16), ("begrip-aponeurose", .59, .21), ("lig-inguinale", .35, .33), ("lig-lacunare", .59, .51)],
  [(.21,.04,.18,.06),(.42,.0,.16,.03),(.55,.04,.17,.06),(.26,.77,.18,.03),(.51,.77,.18,.03),(.61,.82,.15,.03),(.29,.84,.24,.03)])])
voeg_toe("H6", [("fig-h6-intercostaalruimte", "f6_6.jpg", "Intercostale ruimte en intercostaalbundel", "H6 Gray's fig. 3.26B", [
  ("m-intercostales-externi", .46, .36), ("m-intercostales-interni", .52, .44), ("m-intercostales-intimi", .60, .52), ("begrip-bundel", .61, .40)],
  [(.04,.20,.22,.03),(.01,.35,.25,.03),(.02,.43,.25,.03),(.0,.50,.26,.03),(.81,.14,.07,.03),(.81,.20,.13,.03),(.81,.25,.12,.03),(.81,.30,.12,.03),(.81,.40,.17,.15),(.81,.60,.18,.03),(.81,.78,.17,.03),(.10,.67,.16,.03),(.10,.61,.08,.03)])])
