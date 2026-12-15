"""Fase 0: telt de examenbare elementen in de samenvatting (alleen lezen) en schrijft bronnen/oncologie/dekking.md.
Element = vet gedrukte term, tabelrij, Let op, Ezelsbruggetje. Nog geen vragen gekoppeld (fase 1)."""
import re, sys, pathlib
BRON = pathlib.Path(sys.argv[1])
UIT = pathlib.Path(sys.argv[2])
DOC = {1:"Schöffski",2:"Schöffski",3:"Smeets",4:"Pirenne",5:"Pirenne",6:"Smeets",7:"Lambrecht",8:"Clement",9:"Smeets"}
rij = lambda s: s.strip().startswith('|')
kop = re.compile(r'^(#{2,4})\s+(.*)')
tot = []; secs_all = {}; letops = {}
for h in range(1,10):
    tekst = (BRON/f"H{h}.md").read_text(encoding='utf-8')
    secs=[]; cur=None; incode=False
    for l in tekst.splitlines():
        if l.startswith('```'): incode = not incode
        m = kop.match(l) if not incode else None
        if m and len(m.group(1))>=3:
            cur={'titel':m.group(2).strip(),'bold':set(),'rijen':0,'letop':[],'ezel':0,'les':0,'dia':0,'aanv':0,'fig':0,'formule':0}; secs.append(cur); continue
        if cur is None:
            cur={'titel':'(inleiding)','bold':set(),'rijen':0,'letop':[],'ezel':0,'les':0,'dia':0,'aanv':0,'fig':0,'formule':0}; secs.append(cur)
        if incode: 
            if l.startswith('```') : cur['formule']+=1
            continue
        if rij(l) and not re.match(r'^\|[\s:|-]+\|?$', l.strip()): cur['rijen']+=1
        for b in re.findall(r'\*\*([^*]{2,80})\*\*', l):
            if not b.startswith('!!'): cur['bold'].add(b.strip(' :.'))
        if '!! Let op' in l: cur['letop'].append(re.sub(r'\*','',l.split('Let op:',1)[-1]).strip()[:200])
        if '!! Ezel' in l: cur['ezel']+=1
        cur['les']+=l.count('*(les)*'); cur['dia']+=l.count('*(dia)*'); cur['aanv']+=l.count('*(aanvulling)*')
        cur['fig']+=len(re.findall(r'!\[',l))
    secs_all[h]=secs
out=["# Dekkingsmatrix Oncologie (fase 0: elementen geteld, nog geen vragen gekoppeld)\n",
"Element = vet gedrukte term, tabelrij, Let op of Ezelsbruggetje in `H1–H9.md`. Kolom *vragen* wordt in fase 1–2 ingevuld door de bouwer; een element zonder vragen is dan een fout en een test faalt.\n",
"| Hoofdstuk | Docent | Secties | Vette termen | Tabelrijen | Let op | Ezelsbrug | (les) | (aanvulling) | Figuren | Elementen totaal |","|---|---|---|---|---|---|---|---|---|---|---|"]
for h,secs in secs_all.items():
    b=sum(len(s['bold']) for s in secs); r=sum(s['rijen'] for s in secs); lo=sum(len(s['letop']) for s in secs)
    e=sum(s['ezel'] for s in secs); le=sum(s['les'] for s in secs); a=sum(s['aanv'] for s in secs); f=sum(s['fig'] for s in secs)
    out.append(f"| ON{h} | {DOC[h]} | {len(secs)} | {b} | {r} | {lo} | {e} | {le} | {a} | {f} | {b+r+lo+e} |")
    tot.append((b,r,lo,e))
out.append(f"| **Totaal** | | | {sum(t[0] for t in tot)} | {sum(t[1] for t in tot)} | {sum(t[2] for t in tot)} | {sum(t[3] for t in tot)} | | | | {sum(sum(t) for t in tot)} |\n")
for h,secs in secs_all.items():
    out.append(f"\n## ON{h} ({DOC[h]})\n\n| Sectie | Vette termen | Tabelrijen | Let op | Vragen | Types |\n|---|---|---|---|---|---|")
    for s in secs:
        out.append(f"| {s['titel'][:70]} | {len(s['bold'])} | {s['rijen']} | {len(s['letop'])} | 0 | – |")
    lo=[(s['titel'],t) for s in secs for t in s['letop']]
    if lo:
        out.append("\nLet op's (elk wordt een contrastvraag):\n")
        for i,(t,x) in enumerate(lo,1): out.append(f"{i}. [{t[:40]}] {x}")
UIT.write_text("\n".join(out),encoding='utf-8')
print("\n".join(out[:16]))
