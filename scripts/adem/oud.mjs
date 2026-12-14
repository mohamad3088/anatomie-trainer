// Leest OUDE_VRAGEN.md: meerkeuzevragen, open vragen en voorbeeldvragen, woordelijk.
const veld = (blok, naam) => new RegExp(`^\\*\\*${naam}:\\*\\* (.*)$`, 'm').exec(blok)?.[1].trim() ?? ''
const hoofdstukUit = (tekst) => Number(/\bH(\d{1,2})\b/.exec(tekst)?.[1] ?? 0)

export function oudeVragen(md, hoofdstukken) {
  const mc = []
  const open = []
  const voorbeeld = []
  // sectie-id bij "H6 › Kopje › Kopje": het diepste kopje dat bestaat, anders het begin van het hoofdstuk
  const sectieBij = (tekst) => {
    const n = hoofdstukUit(tekst)
    const h = hoofdstukken[n]
    if (!n || !h) return ''
    const delen = tekst.split(/[;(]/)[0].split('›').slice(1).map((x) => x.trim().toLowerCase())
    for (const d of delen.reverse()) {
      const s = h.koppen.find((k) => k.id && d && k.kop.toLowerCase().replace(/^\d+\.\s*/, '').startsWith(d.replace(/^\d+\.\s*/, '').split(':')[0]))
      if (s) return s.id
    }
    return h.secties[0].id
  }
  let deel = 0
  for (const blok of md.split(/^(?=#{2,4} )/m)) {
    const d = /^## Deel (\d+)/.exec(blok)
    if (d) deel = Number(d[1])
    if (deel === 8) {
      for (const m of blok.matchAll(/^- \*\*(OV-VB-\d+)\*\* \(les (\d+)\) (.*)\n\s+Sectie: (.*)$/gm)) {
        const [, id, les, vraag, rest] = m
        const [sectieTekst, zie = ''] = rest.split('Zie ook')
        voorbeeld.push({ id, les: Number(les), vraag: vraag.trim(), sectieTekst: sectieTekst.trim().replace(/\.$/, ''), hoofdstuk: hoofdstukUit(sectieTekst), sectie: sectieBij(sectieTekst), zie: zie.match(/OV-[A-Z]+-\d+/g) ?? [] })
      }
      continue
    }
    const kop = /^#### (OV-(MC|OPEN)-\d+): (.*)$/m.exec(blok)
    if (!kop) continue
    const [, id, soort, titel] = kop
    const meta = /^(?:\*\*klassieker: )?(\d+)× gevraagd.*$/m.exec(blok)
    const keer = meta ? Number(meta[1]) : 1
    const bronnen = /· bron: (.*)$/m.exec(blok)?.[1].trim() ?? ''
    const reeks = deel === 2 || deel === 6 ? 'kulak' : deel === 3 || deel === 7 ? 'oud-curriculum' : 'leuven'
    if (soort === 'OPEN') {
      const i = blok.indexOf('**Wat in een volledig antwoord moet staan**')
      if (i < 0) throw new Error(`${id}: geen puntenlijst`)
      const [eerste, ...regels] = blok.slice(i).split('\n')
      const sectieTekst = /\(sectie: (.*)\):/.exec(eerste)?.[1] ?? ''
      const punten = []
      for (const r of regels) {
        if (r.startsWith('- ')) punten.push(r.slice(2).trim())
        else if (/^\s+- /.test(r)) punten[punten.length - 1] += `\n${r.trim()}`
      }
      if (!punten.length) throw new Error(`${id}: lege puntenlijst`)
      const versies = [...blok.slice(0, i).matchAll(/^- \*(.*?)\*(?: \([^)]*\))?: "(.*)"/gm)].map((m) => ({ bron: m[1], vraag: m[2] }))
      if (!versies.length) throw new Error(`${id}: geen versie`)
      open.push({ id, titel: titel.trim(), keer, bronnen, reeks, versies, punten, sectieTekst, hoofdstuk: hoofdstukUit(sectieTekst), sectie: sectieBij(sectieTekst), onzeker: /\*twijfel\*/.test(blok) })
      continue
    }
    const versies = []
    const stuk = blok.slice(0, blok.indexOf('**Juist antwoord:**'))
    for (const v of stuk.split(/^(?=- \*[^*\n]+\*)/m).slice(1)) {
      const bron = /^- \*([^*]+)\*/.exec(v)[1]
      const vraag = v.split('\n').filter((r) => /^\s*> ?/.test(r)).map((r) => r.replace(/^\s*> ?/, '')).join('\n').trim()
      const opties = [...v.matchAll(/^\s+- ([A-H])\) (.*)$/gm)].map((m) => m[2].trim())
      const antwoord = /Antwoord in deze versie: \*\*(.*?)\*\*/.exec(v)?.[1] ?? ''
      const letter = /^([A-H])\b/.exec(antwoord)?.[1]
      const nota = /^\s*Nota: (.*)$/m.exec(v)?.[1].trim()
      versies.push({ bron, vraag, opties, antwoord, juist: letter ? letter.charCodeAt(0) - 65 : null, ...(nota ? { nota } : {}), ...(/onvolledig gereconstrueerd/.test(v) ? { onvolledig: true } : {}) })
    }
    const sectieTekst = veld(blok, 'Sectie')
    const foutBlok = /\*\*Foute opties:\*\*\n([\s\S]*?)(?:\n\n|$)/.exec(blok)?.[1] ?? ''
    const fout = [...foutBlok.matchAll(/^- (.*)$/gm)].map((m) => m[1].trim())
    const juistTekst = veld(blok, 'Juist antwoord')
    const groep = /^### H(\d+)/m.exec(md.slice(0, md.indexOf(`#### ${id}:`)).split(/^## /m).at(-1).split(/^(?=### )/m).at(-1))?.[1]
    mc.push({ id, titel: titel.trim(), keer, bronnen, reeks, versies, juistTekst, onzeker: /\*twijfel\*/.test(juistTekst), waarom: veld(blok, 'Waarom'), fout, sectieTekst, hoofdstuk: deel === 1 && groep ? Number(groep) : hoofdstukUit(sectieTekst), sectie: sectieBij(sectieTekst) })
  }
  return { mc, open, voorbeeld }
}
