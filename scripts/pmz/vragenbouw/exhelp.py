from common import E, m  # noqa: F401
from z2 import T


def Et(exid, sectie, conc, vraag, key, mcs, tc=None):
    t = T[key]
    return E(exid, sectie, conc, vraag, t[0], t[1], mcs, tc or (t[2] if len(t) > 2 else None))
