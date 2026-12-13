import json, os, sys
from PIL import Image, ImageDraw
uit_json, uit_fig = sys.argv[1], sys.argv[2]
g = json.load(open('gekozen.json', encoding='utf-8'))
b = json.load(open('bounds.json', encoding='utf-8-sig'))
maskers, titels = g['maskers'], g['titels']
NAAM = {'inl': 'Inleiding zenuwstelsel (verdieping)', 'cerv': 'Cervicale zenuwen', 'thor': 'Thoracale zenuwen', 'lumb': 'Lumbale, sacrale en coccygeale zenuwen'}
DECKNR = {'inl': 1, 'cerv': 2, 'thor': 3, 'lumb': 4}
SC, PAD = 2, 3
os.makedirs(uit_fig, exist_ok=True)
per_slide = {}
for seg in b:
    deck, si, *_ , txt = maskers[seg['m']]
    per_slide.setdefault((deck, si), []).append(seg)
kaarten = []
for (deck, si), segs in sorted(per_slide.items(), key=lambda x: (DECKNR[x[0][0]], x[0][1])):
    naam = f'{deck}_{si:02d}'
    img = f'rug-{naam}.webp'
    Image.open(f'render/{naam}.png').convert('RGB').save(os.path.join(uit_fig, img), 'WEBP', quality=82)
    v, groep = [], {}
    for sg in segs:
        groep.setdefault(sg['m'], []).append(len(v))
        v.append([round(sg['l'] * SC - PAD, 1), round(sg['t'] * SC - PAD + 2, 1), round(sg['w'] * SC + 2 * PAD, 1), round(sg['h'] * SC + 2 * PAD - 4, 1)])
    kop = titels.get(naam, '') or ''
    for k, (m, idx) in enumerate(sorted(groep.items())):
        kaarten.append({'i': 990000000000 + DECKNR[deck] * 1000000 + si * 1000 + k, 't': 'io', 'h': 'De rug', 's': 'Zenuwen',
                        'kop': kop, 'img': img, 'w': 1920, 'hh': 1080, 'v': v, 'a': idx,
                        'extra': [f'<b>{maskers[m][5]}</b>', f'<i>Bron: slides De rug – {NAAM[deck]}, dia {si}</i>']})
json.dump({'bron': 'Slides Anatomie I, Module 2 De rug, hoofdstuk 6 Zenuwstelsel (Prof. Moke)', 'kaarten': kaarten}, open(uit_json, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(kaarten), 'kaarten,', len(per_slide), 'dia\'s')
# controlebeelden
os.makedirs('controle', exist_ok=True)
for (deck, si), segs in per_slide.items():
    im = Image.open(f'render/{deck}_{si:02d}.png').convert('RGB'); d = ImageDraw.Draw(im)
    for sg in segs: d.rectangle([sg['l']*SC-PAD, sg['t']*SC-PAD+2, (sg['l']+sg['w'])*SC+PAD, (sg['t']+sg['h'])*SC+PAD-2], outline='red', width=3)
    im.resize((960, 540)).save(f'controle/{deck}_{si:02d}.jpg', quality=75)
