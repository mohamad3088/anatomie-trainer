import sys, pymupdf
src, out = sys.argv[1], sys.argv[2]
d = pymupdf.open(src)
with open(out, "w", encoding="utf-8") as f:
    for i, p in enumerate(d, 1):
        f.write(f"\n=====PAGINA {i}=====\n")
        f.write(p.get_text())
print(len(d), "pagina's")
