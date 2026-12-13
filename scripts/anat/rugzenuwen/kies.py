import json, re, sys
d = json.load(open('dump.json', encoding='utf-8-sig'))
OVERSLAAN_TITELS = {'De rug: zenuwen', 'Nervi cervicales', 'Nervi thoracici', 'Nervi lumbales, sacrales, coccygeus', 'Overzicht zenuwstelsel', 'Opbouw schema zenuwstelsel', 'Test jezelf!', 'Overzicht'}
SEG = re.compile(r'^[\]\s]*([CDLS]\d+(-[CDLS]?\d+)?|Co\d|XII|\d+\.?|[a-f]\d?\.?|M|S)$')
def schoon(t): return t.replace('\r', '').replace('\x0b', ' ').replace('\u000b', ' ')
slides = {}
for sh in d:
    slides.setdefault((sh['deck'], sh['slide']), []).append(sh)
gekozen = []  # (deck, slide, path, absStart, len, tekst)
titels = {}
for (deck, si), shapes in slides.items():
    titel = ' '.join(schoon(p['text']).strip() for sh in shapes if sh['title'] for p in sh['paras']).strip()
    titels[(deck, si)] = titel
    alle = ' '.join(schoon(p['text']) for sh in shapes for p in sh['paras'])
    if titel in OVERSLAAN_TITELS or 'Outro' in alle or 'Prof. Dr.' in alle: continue
    for sh in shapes:
        if sh['title']: continue
        segs = []
        for p in sh['paras']:
            raw = p['text'].replace('\r', '')
            pos = 0
            for part in raw.split('\x0b'):
                q = dict(p); q['text'] = part; q['start'] = p['start'] + pos
                q['runs'] = [[max(r[0], q['start']), min(r[0] + r[1], q['start'] + len(part)) - max(r[0], q['start']), r[2], raw[max(r[0], q['start']) - p['start']:min(r[0] + r[1], q['start'] + len(part)) - p['start']]] for r in p['runs'] if r[0] < q['start'] + len(part) and r[0] + r[1] > q['start']]
                segs.append(q); pos += len(part) + 1
        for p in segs:
            t = schoon(p['text']); ts = t.strip()
            if 'Faculteit' in ts or re.match(r'^Niveau L\d$', ts): continue
            if not ts or SEG.match(ts): continue
            runs = [(r[0], r[1], r[2], schoon(r[3])) for r in p['runs']]
            vet = [r for r in runs if r[2] and r[3].strip(' :()0123456789')]
            niet = [r for r in runs if not r[2] and r[3].strip(' :()0123456789.;,')]
            stukken = []
            def bereik(s, e):  # absolute [s,e) zonder randspaties/leestekens
                txt = alltext[s - base:e - base]
                while s < e and txt[0] in ' :;,()\t': s += 1; txt = txt[1:]
                while e > s and txt[-1] in ' :;,(\t.+': e -= 1; txt = txt[:-1]
                m = re.match(r'^([-\u2022\ufffd°\s]+|[MS]\s*(\([^)]*\)\s*)*:\s*)', txt)
                if m and m.end() < len(txt): s += m.end(); txt = txt[m.end():]
                if txt.endswith(')') and '(' not in txt: e -= 1; txt = txt[:-1]
                if txt.strip().lower() in ('gevormd uit', 'innervatio', 'delen'): return
                # "(1)" achteraan weglaten
                m = re.search(r'\s*\(\d+\)$', txt)
                if m: e -= len(m.group(0)); txt = txt[:len(txt) - len(m.group(0))]
                if e > s and len(txt.strip()) > 1: stukken.append((s, e - s, txt))
            base = p['start']; alltext = t
            if vet and niet:
                # aaneengesloten vette stukken samenvoegen
                cur = None
                for r in runs:
                    if r[2]:
                        cur = [cur[0], r[0] + r[1]] if cur else [r[0], r[0] + r[1]]
                    elif cur and r[3].strip() == '':
                        cur[1] = r[0] + r[1]
                    else:
                        if cur: bereik(*cur); cur = None
                if cur: bereik(*cur)
            else:
                m = re.match(r'^([-\s\u2022\ufffd°]*(?:\d+|[a-f]\d?)\s*[.=)]\s*)', t)
                start = len(m.group(1)) if m else 0
                rest = t[start:]
                c = re.search(r'[:=]', rest)
                if c and rest[c.end():].strip(' :'):
                    na = rest[c.end():]
                    if len(na.strip()) <= 130: bereik(base + start + c.end(), base + start + c.end() + len(na))
                elif c: pass  # kop zoals "Innervatio:"
                elif len(rest.strip()) <= 70: bereik(base + start, base + len(t))
            for s, n, txt in stukken: gekozen.append((deck, si, sh['path'], s, n, txt))
json.dump({'maskers': gekozen, 'titels': {f'{k[0]}_{k[1]:02d}': v for k, v in titels.items()}}, open('gekozen.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
cur = None
for g in gekozen:
    if (g[0], g[1]) != cur: cur = (g[0], g[1]); print(f'\n## {g[0]}_{g[1]:02d} {titels[cur]}')
    print('   -', g[5])
print(len(gekozen))

# regels opsplitsen voor pass 2
lijnen = {}
vol = {}
for sh in d:
    vol[(sh['deck'], sh['slide'], sh['path'])] = ''.join(p['text'] for p in sh['paras'])
    for p in sh['paras']:
        for l in p['lines']: lijnen.setdefault((sh['deck'], sh['slide'], sh['path']), []).append((l[0], l[1]))
segs = []
for mi, (deck, si, path, s0, n, txt) in enumerate(gekozen):
    e0 = s0 + n
    for (ls, ln) in lijnen[(deck, si, path)]:
        a, b = max(s0, ls), min(e0, ls + ln)
        sub = None
        # tekst van de shape om witruimte aan de randen van elk lijnstuk weg te laten
        txtall = vol[(deck, si, path)]
        while b > a and txtall[a - 1] in ' \t\u2022\ufffd\x0b\r': a += 1
        while b > a and txtall[b - 2] in ' \t\x0b\r:': b -= 1
        if b > a: segs.append({'m': mi, 'deck': deck, 'slide': si, 'path': path, 's': a, 'n': b - a})
json.dump(segs, open('segs.json', 'w', encoding='utf-8'))
print('segs', len(segs))
