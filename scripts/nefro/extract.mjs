// Zet de bronnen van "MFP nier en urinewegen" om naar de inhoud van de site. Leest alleen; wijzigt geen woord.
//   node scripts/nefro/extract.mjs
// Bronnen: ../2e bachelor/MFP nier en urinewegen/{_bron_samenvatting,vragen} en ../voorstellen/videos_nier-urinewegen.json
// Uit: src/vakken/nefro/inhoud/{samenvatting,vragen,videos}.json en public/figs-nefro/
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const vak = path.resolve(root, '../2e bachelor/MFP nier en urinewegen')
const bron = path.join(vak, '_bron_samenvatting')
const uit = path.join(root, 'src/vakken/nefro/inhoud')
const figUit = path.join(root, 'public/figs-nefro')

const lees = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n')
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/⁺|⁻|₂|₃/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '')
const kaal = (s) => s.replace(/\*\*/g, '').replace(/(^|\s|\()\*(?=\S)|(?<=\S)\*(?=$|\s|\)|[.,:;])/g, '$1').trim()

const ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/

/** Markdown van één sectie → blokken in hetzelfde formaat als de andere vakken (+ formule). */
function blokken(regels) {
  const b = []
  let i = 0
  while (i < regels.length) {
    const r = regels[i]
    if (!r.trim() || /^---+$/.test(r.trim())) { i++; continue }
    if (r.startsWith('```')) {
      const tex = []
      for (i++; i < regels.length && !regels[i].startsWith('```'); i++) tex.push(regels[i])
      i++
      b.push({ t: 'formule', tekst: tex.join('\n').trim() })
      continue
    }
    if (r.startsWith('|')) {
      const rijen = []
      for (; i < regels.length && regels[i].startsWith('|'); i++) {
        if (/^\|[\s:|-]+\|$/.test(regels[i].trim())) continue
        rijen.push(regels[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
      }
      b.push({ t: 'tabel', rijen })
      continue
    }
    const fig = /^!\[[^\]]*\]\(figuren\/([^)]+)\)\s*$/.exec(r)
    if (fig) {
      const vorig = b.at(-1)
      let bijschrift = ''
      if (vorig?.t === 'p' && /^\*\*[^*]+\*\*$/.test(vorig.tekst)) { bijschrift = kaal(vorig.tekst); b.pop() }
      let j = i + 1
      while (j < regels.length && !regels[j].trim()) j++
      let bronTekst = ''
      if (/^\*Bron:.*\*$/.test(regels[j]?.trim() ?? '')) { bronTekst = regels[j].trim().slice(1, -1); i = j }
      b.push({ t: 'figuur', bestand: fig[1], bijschrift, bron: bronTekst })
      i++
      continue
    }
    const item = ITEM.exec(r)
    if (item) {
      const genummerd = /\d/.test(item[2])
      const blok = { t: genummerd ? 'ol' : 'ul', items: [], ...(genummerd && parseInt(item[2]) > 1 ? { start: parseInt(item[2]) } : {}) }
      const inspring = [0]
      while (i < regels.length) {
        const x = regels[i]
        const m = ITEM.exec(x)
        if (m) {
          const n = m[1].length
          if (n === 0 && /\d/.test(m[2]) !== genummerd) break
          while (inspring.length > 1 && n < inspring.at(-1)) inspring.pop()
          if (n > inspring.at(-1)) inspring.push(n)
          const diep = inspring.length - 1
          blok.items.push('↳ '.repeat(diep) + (diep && /\d/.test(m[2]) ? `${m[2]} ` : '') + m[3].trim())
          i++
        } else if (!x.trim()) {
          // een witregel binnen de lijst: alleen doorgaan als er nog een punt of een ingesprongen regel volgt
          let j = i + 1
          while (j < regels.length && !regels[j].trim()) j++
          const volgende = regels[j] ?? ''
          const m2 = ITEM.exec(volgende)
          if ((m2 && (m2[1].length > 0 || /\d/.test(m2[2]) === genummerd)) || /^\s+\S/.test(volgende)) i = j
          else break
        } else if (/^\s+\S/.test(x) && !x.trim().startsWith('```') && !x.trim().startsWith('|')) {
          blok.items[blok.items.length - 1] += `\n${x.trim()}`
          i++
        } else break
      }
      b.push(blok)
      continue
    }
    const tekst = r.trim()
    const callout = /^\*!! (Let op|Ezelsbruggetje)/.exec(tekst)
    b.push(callout ? { t: 'callout', soort: callout[1] === 'Let op' ? 'letop' : 'ezelsbruggetje', tekst } : { t: 'p', tekst })
    i++
  }
  return b
}

/** Eén bestand → hoofdstuk. `koppen` = de ###/####-koppen in volgorde (voor de video's op hoofdstuk + nr). */
function hoofdstuk(bestand, code, voorvoegsel) {
  const regels = lees(path.join(bron, bestand)).split('\n')
  let titel = ''
  const delen = [{ kop: null, diep: 0, regels: [] }]
  let fence = false
  for (const r of regels) {
    if (r.startsWith('```')) fence = !fence
    const k = !fence && /^(#{1,4}) (.*)$/.exec(r)
    if (k && k[1].length <= 2) { titel = k[2].replace(/^Hoofdstuk \d+:\s*/, '').trim(); continue }
    if (k) delen.push({ kop: k[2].trim(), diep: k[1].length, regels: [] })
    else delen.at(-1).regels.push(r)
  }
  const tel = new Map()
  for (const d of delen) if (d.kop) tel.set(d.kop, (tel.get(d.kop) ?? 0) + 1)
  const secties = []
  const koppen = []
  const gebruikt = new Set()
  let ouder = ''
  let wachtend = []
  for (const d of delen) {
    if (d.diep === 3) ouder = d.kop
    const bl = blokken(d.regels)
    let t = d.kop ?? (voorvoegsel === 'nu13' || voorvoegsel === 'nu-grotelijn' ? titel : 'Over dit hoofdstuk')
    if (d.kop && tel.get(d.kop) > 1 && d.diep === 4) t = `${d.kop} · ${ouder.replace(/^\d+\.\s*|^Deel \d+:\s*/, '')}`
    let id = `${voorvoegsel}-${slug(d.kop ?? 'over')}`
    for (let n = 2; gebruikt.has(id); n++) id = `${voorvoegsel}-${slug(d.kop ?? 'over')}-${n}`
    if (d.kop) koppen.push({ kop: d.kop, id: bl.length ? id : null })
    if (!bl.length) {
      // een tussenkop zonder eigen tekst: hoort als context bij de volgende sectie
      if (d.kop) wachtend.push(d.kop)
      continue
    }
    gebruikt.add(id)
    secties.push({ id, titel: t, ...(wachtend.length ? { groep: wachtend.join(' · ') } : {}), blokken: bl })
    wachtend = []
  }
  // een kop zonder tekst wijst naar de eerstvolgende sectie (voor video's)
  for (let i = koppen.length - 1, volgende = null; i >= 0; i--) volgende = koppen[i].id = koppen[i].id ?? volgende
  return { id: code, titel, secties, koppen }
}

// ---------- samenvatting ----------
const gewoon = Array.from({ length: 13 }, (_, n) => hoofdstuk(`H${n}.md`, `NU${n}`, `nu${n}`))
gewoon[0].titel = gewoon[0].titel || 'Inleiding'
const oefen = hoofdstuk('Z2_oefenvragen.md', 'NU13', 'nu13')
const rest = hoofdstuk('Z3_nietverwerkt.md', 'NU14', 'nu14')
if (rest.secties.length === 1) rest.secties[0].titel = rest.titel
const grotelijn = hoofdstuk('Z1_grotelijn.md', 'NUGL', 'nu-grotelijn')
const hoofdstukken = [...gewoon, oefen, rest]
const zonderKoppen = ({ koppen: _k, ...h }) => h
fs.mkdirSync(uit, { recursive: true })
fs.writeFileSync(path.join(uit, 'samenvatting.json'), JSON.stringify({ hoofdstukken: hoofdstukken.map(zonderKoppen), grotelijn: zonderKoppen(grotelijn) }, null, 1) + '\n')

// ---------- figuren ----------
fs.mkdirSync(figUit, { recursive: true })
for (const f of fs.readdirSync(path.join(bron, 'figuren'))) fs.copyFileSync(path.join(bron, 'figuren', f), path.join(figUit, f))
// eigen uitsneden uit de dia's (waar die in de bron afgesneden zijn) gaan voor
const eigen = path.join(import.meta.dirname, 'figuren')
for (const f of fs.readdirSync(eigen)) fs.copyFileSync(path.join(eigen, f), path.join(figUit, f))

// ---------- vragen ----------
const vragen = []
for (let n = 1; n <= 12; n++) {
  const secties = gewoon[n].koppen
  let vorige = 0
  for (const q of JSON.parse(lees(path.join(vak, 'vragen', `H${n}.json`)))) {
    const kandidaten = secties.map((s, i) => [s, i]).filter(([s]) => s.kop === q.sectie)
    if (!kandidaten.length) throw new Error(`${q.id}: onbekende sectie "${q.sectie}"`)
    // dubbele kopnaam: de eerste die niet vóór de sectie van de vorige vraag ligt
    const [s, i] = kandidaten.find(([, i]) => i >= vorige) ?? kandidaten.at(-1)
    vorige = i
    const { sectie: kop, ...rest } = q
    vragen.push({ ...rest, hoofdstuk: n, sectie: s.id, kop })
  }
}
fs.writeFileSync(path.join(uit, 'vragen.json'), JSON.stringify(vragen, null, 1) + '\n')

// ---------- video's ----------
const videos = {}
for (const lijst of Object.values(JSON.parse(lees(path.resolve(root, '../voorstellen/videos_nier-urinewegen.json'))))) {
  for (const { hoofdstuk: h, nr, kop, ...v } of lijst) {
    const s = gewoon[Number(h.slice(1))].koppen[nr - 1]
    if (!s || s.kop !== kop) throw new Error(`video ${h} nr ${nr}: kop "${kop}" klopt niet met "${s?.kop}"`)
    if (!['Ninja Nerd', 'Kenhub', 'Professor Dave Explains'].includes(v.kanaal)) throw new Error(`niet goedgekeurd kanaal: ${v.kanaal}`)
    ;(videos[s.id] ??= []).push(v)
  }
}
fs.writeFileSync(path.join(uit, 'videos.json'), JSON.stringify(videos, null, 1) + '\n')

// ---------- controle: is elk woord van de bron overgenomen? ----------
const woorden = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/```(latex)?/g, ' ').replace(/^\s*\|[\s:|-]+\|\s*$/gm, ' ').replace(/^#{1,4} (Hoofdstuk \d+:)?/gm, ' ').replace(/^\s*([-*]|\d+\.)\s+/gm, ' ').replace(/[*|↳]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w) && !/^\d+\.$/.test(w))
const tel = (l) => l.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map())
const bestanden = [...Array.from({ length: 13 }, (_, n) => `H${n}.md`), 'Z1_grotelijn.md', 'Z2_oefenvragen.md', 'Z3_nietverwerkt.md']
const inBron = tel(bestanden.flatMap((f) => woorden(lees(path.join(bron, f)))))
const tekstVan = (b) => ('items' in b ? b.items.join('\n') : 'rijen' in b ? b.rijen.map((r) => r.join(' ')).join('\n') : b.t === 'figuur' ? `${b.bijschrift}\n${b.bron}` : b.tekst)
const inSite = tel([...hoofdstukken, grotelijn].flatMap((h) => woorden([h.titel, ...h.secties.flatMap((s) => [s.titel, s.groep ?? '', ...s.blokken.map(tekstVan)])].join('\n'))))
const kwijt = [...inBron].filter(([w, n]) => (inSite.get(w) ?? 0) < n).map(([w, n]) => `${w} (${n - (inSite.get(w) ?? 0)})`)
console.log(`${hoofdstukken.length} hoofdstukken, ${hoofdstukken.reduce((n, h) => n + h.secties.length, 0)} secties, ${vragen.length} vragen, ${Object.keys(videos).length} secties met video, ${Object.values(videos).flat().length} video-fragmenten`)
console.log(kwijt.length ? `Niet teruggevonden woorden (${kwijt.length}): ${kwijt.slice(0, 80).join(', ')}` : 'Alle woorden van de samenvatting zitten in de site.')
