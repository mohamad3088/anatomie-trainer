import json, os, collections
B = r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/anatomie-trainer-morf/'
IN = B + 'src/vakken/morfologie/inhoud/'
PUB = B + 'public/figs-morf/'
FIG = r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/tandheelkunde/Morfologie der tanden/_bron_samenvatting/figuren/'
err = []
def beeld(p, wie):
    if p.startswith('fig/'):
        ok = os.path.exists(FIG + p[4:])
    else:
        ok = os.path.exists(PUB + p)
    if not ok: err.append(f'{wie}: beeld ontbreekt {p}')
def opties(o, wie):
    if not 4 <= len(o) <= 5: err.append(f'{wie}: {len(o)} opties')
    if sum(x['juist'] for x in o) != 1: err.append(f'{wie}: juist != 1')
    t = [x['tekst'].strip().lower() for x in o]
    if len(set(t)) != len(t): err.append(f'{wie}: dubbele opties')
    for x in o:
        if not x['juist'] and not x.get('waarom'): err.append(f'{wie}: waarom ontbreekt bij {x["tekst"]}')
ids = set()
def uid(i):
    if i in ids: err.append('dubbel id ' + i)
    ids.add(i)
V = json.load(open(IN + 'vragen.json', encoding='utf-8'))
SOORT = {'herkennen', 'regels', 'doorbraak', 'theorie'}
for v in V:
    uid(v['id']); opties(v['opties'], v['id'])
    if v['soort'] not in SOORT: err.append(v['id'] + ' soort')
    if v['hoofdstuk'] not in [f'MO{i}' for i in range(7)]: err.append(v['id'] + ' hoofdstuk')
    for k in ('stam', 'uitleg', 'bron'):
        if not v.get(k): err.append(v['id'] + ' mist ' + k)
    if v.get('beeld'): beeld(v['beeld'], v['id'])
    for t in v.get('tanden', []):
        n = int(t[1:])
        if not (11 <= n <= 18 or 41 <= n <= 48 or 51 <= n <= 55 or 81 <= n <= 85): err.append(v['id'] + ' tand ' + t)
O = json.load(open(IN + 'open.json', encoding='utf-8'))
for o in O:
    uid(o['id'])
    s = round(sum(c['gewicht'] for c in o['checklist']), 6)
    if s != 4: err.append(f'{o["id"]}: gewicht {s}')
    if o.get('beeld'): beeld(o['beeld'], o['id'])
T = json.load(open(IN + 'tekenen.json', encoding='utf-8'))
for t in T:
    for a in t['aanzichten']:
        if not 5 <= len(a['checklist']) <= 9: err.append(f'{t["tand"]} {a["aanzicht"]}: {len(a["checklist"])} punten')
        for c in a['checklist']:
            if not c.get('bron'): err.append(t['tand'] + ' bron')
L = json.load(open(IN + 'leeftijd.json', encoding='utf-8'))
for l in L:
    uid(l['id'])
    if l['leeftijdVan'] > l['leeftijdTot']: err.append(l['id'] + ' van>tot')
    if l.get('beeld'): beeld(l['beeld'], l['id'])
    if l.get('opties'): opties(l['opties'], l['id'])
    for n in l['aanwezig']:
        if not (11 <= n % 100 and (n // 10 in range(1, 5) and 1 <= n % 10 <= 8 or n // 10 in range(5, 9) and 1 <= n % 10 <= 5)): err.append(f'{l["id"]}: fdi {n}')
    # melktand en opvolger nooit samen
    for n in l['aanwezig']:
        if n // 10 >= 5 and (n - 40) in l['aanwezig']: err.append(f'{l["id"]}: {n} en {n-40} samen')
pe = sorted(v['proefexamen']['dia'] for v in V if v.get('proefexamen'))
print('fouten:', len(err)); print('\n'.join(err))
print('vragen', len(V), collections.Counter(v['soort'] for v in V))
print('pe-MC dia', pe, len(pe))
print('z2', sorted(v['z2'] for v in V if v.get('z2', '').startswith('C')))
print('teControleren vragen', [v['id'] for v in V if v.get('teControleren')])
print('open', len(O), [o['id'] for o in O]); print('tekenen', len(T)); print('leeftijd', len(L), [l['id'] for l in L if l.get('teControleren')])
