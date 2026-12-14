// Zet de bronnen van "MFP ademhalingsstelsel" om naar de inhoud van de site. Leest alleen; wijzigt geen woord.
//   node scripts/adem/extract.mjs
//   node scripts/adem/extract.mjs --zonder-vragen   (laat vragen.json staan en leest de H*.json niet)
// Bronnen: ../2e bachelor/MFP ademhalingsstelsel/{_bron_samenvatting,vragen,OUDE_VRAGEN.md} en ../voorstellen/videos_mfp-ademhaling.json
// Uit: src/vakken/adem/inhoud/*.json en public/figs-adem/
import fs from 'node:fs'
import path from 'node:path'
import { oudeVragen } from './oud.mjs'
import { KEUZE, OPEN_KEUZE } from './oudkeuze.mjs'

const root = path.resolve(import.meta.dirname, '../..')
const vak = path.resolve(root, '../2e bachelor/MFP ademhalingsstelsel')
const bron = path.join(vak, '_bron_samenvatting')
const uit = path.join(root, 'src/vakken/adem/inhoud')
const figUit = path.join(root, 'public/figs-adem')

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
    let t = d.kop ?? (voorvoegsel === 'ad16' || voorvoegsel === 'ad-grotelijn' ? titel : 'Over dit hoofdstuk')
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
const gewoon = Array.from({ length: 16 }, (_, n) => hoofdstuk(`H${n}.md`, `AD${n}`, `ad${n}`))
gewoon[0].titel = 'Inleiding'
const oefen = hoofdstuk('Z2_oefenvragen.md', 'AD16', 'ad16')
const rest = hoofdstuk('Z3_nietverwerkt.md', 'AD17', 'ad17')
if (rest.secties.length === 1) rest.secties[0].titel = rest.titel
const grotelijn = hoofdstuk('Z1_grotelijn.md', 'ADGL', 'ad-grotelijn')
const hoofdstukken = [...gewoon, oefen, rest]
const zonderKoppen = ({ koppen: _k, ...h }) => h
fs.mkdirSync(uit, { recursive: true })
const schrijf = (naam, data) => fs.writeFileSync(path.join(uit, naam), JSON.stringify(data, null, 1) + '\n')
schrijf('samenvatting.json', { hoofdstukken: hoofdstukken.map(zonderKoppen), grotelijn: zonderKoppen(grotelijn) })

// ---------- figuren ----------
fs.mkdirSync(figUit, { recursive: true })
for (const f of fs.readdirSync(path.join(bron, 'figuren'))) fs.copyFileSync(path.join(bron, 'figuren', f), path.join(figUit, f))

// ---------- vragen ----------
const json = (f) => JSON.parse(lees(path.join(vak, 'vragen', f)))
const figNaam = (f) => {
  const naam = path.basename(f)
  if (!fs.existsSync(path.join(figUit, naam))) throw new Error(`figuur ontbreekt: ${f}`)
  return naam
}
const zonderVragen = process.argv.includes('--zonder-vragen')
const vragen = []
for (let n = 0; n <= 15 && !zonderVragen; n++) {
  const secties = gewoon[n].koppen
  let vorige = 0
  for (const q of json(`H${n}.json`)) {
    let s, i
    if (n === 0 && q.sectie === 'Inleiding') { s = { id: gewoon[0].secties[0].id }; i = 0 }
    else {
      const kandidaten = secties.map((x, j) => [x, j]).filter(([x]) => x.kop === q.sectie)
      if (!kandidaten.length) throw new Error(`${q.id}: onbekende sectie "${q.sectie}"`)
      ;[s, i] = kandidaten.find(([, j]) => j >= vorige) ?? kandidaten.at(-1)
    }
    vorige = i
    const { sectie: kop, figuur, ...r } = q
    vragen.push({ ...r, ...(figuur ? { figuur: figNaam(figuur) } : {}), hoofdstuk: n, sectie: s.id, kop })
  }
}
if (!zonderVragen) schrijf('vragen.json', vragen)

/** sectie-id bij een kopnaam, liefst in het hoofdstuk uit het id */
function sectieVan(kop, n) {
  for (const h of [n, ...gewoon.keys()]) {
    if (h === null) continue
    const s = gewoon[h]?.koppen.find((x) => x.kop === kop)
    if (s) return { sectie: s.id, hoofdstuk: h, kop }
  }
  if (kop === 'Inleiding') return { sectie: gewoon[0].secties[0].id, hoofdstuk: 0, kop }
  throw new Error(`onbekende sectie "${kop}"`)
}
const nrUit = (id) => { const m = /-h(\d+)-/.exec(id); return m ? Number(m[1]) : null }
const open = ['OPEN_H1-H4.json', 'OPEN_H5-H9.json', 'OPEN_H10-H15.json'].flatMap(json).map((q) => ({
  ...q, figuur: [q.figuur].flat().filter(Boolean).map(figNaam), bronOud: [q.bronOud].flat().filter(Boolean), ...sectieVan(q.sectie, nrUit(q.id)),
}))
schrijf('open.json', open)
schrijf('misvattingen.json', ['MISVATTINGEN_H0-H4.json', 'MISVATTINGEN_H5-H9.json', 'MISVATTINGEN_H10-H15.json'].flatMap(json).map((q) => ({ ...q, ...sectieVan(q.sectie, nrUit(q.id)) })))
schrijf('oefeningen.json', json('OEFENINGEN_H1-H4.json').map((q) => ({ ...q, ...sectieVan(q.sectie, null) })))

// ---------- oude examenvragen ----------
const oud = oudeVragen(lees(path.join(vak, 'OUDE_VRAGEN.md')), gewoon)
for (const q of oud.mc) {
  const k = KEUZE[q.id]
  if (!k) continue
  const [i, uitleg] = k
  const v = q.versies[i]
  // opties die in de reconstructie ontbreken ("...") doen niet mee
  const opties = v.opties.map((tekst, j) => ({ tekst, juist: j === v.juist, waarom: j === v.juist ? q.waarom : typeof uitleg[j] === 'number' ? q.fout[uitleg[j]] : uitleg[j] ?? '' })).filter((o) => !/^(\.\.\.|\(niet gereconstrueerd\)|\(onbekend\))$/.test(o.tekst))
  const n = v.opties.filter((t) => !/^(\.\.\.)$/.test(t)).length
  if (uitleg.length < n) throw new Error(`${q.id}: uitleg voor ${uitleg.length} opties, ${n} nodig`)
  if (v.juist === null || opties.filter((o) => o.juist).length !== 1 || uitleg[v.juist] !== null || uitleg.some((u) => typeof u === 'number' && q.fout[u] === undefined)) throw new Error(`${q.id}: keuze klopt niet met versie ${i} (juist ${v.juist})`)
  q.kaart = { versie: i, bron: v.bron, vraag: v.vraag, opties }
}
for (const [id, k] of Object.entries(OPEN_KEUZE)) {
  const q = oud.open.find((x) => x.id === id)
  if (!q) throw new Error(`${id}: onbekende open vraag`)
  if (!k) { q.geenKaart = true; continue }
  const versie = k.versie ? q.versies.findIndex((v) => v.bron.includes(k.versie)) : undefined
  if (versie === -1) throw new Error(`${id}: versie "${k.versie}" niet gevonden`)
  for (const f of k.buiten) if (!q.punten.some((p) => p.includes(f))) throw new Error(`${id}: punt "${f}" niet gevonden`)
  const isBuiten = (p) => k.buiten.some((f) => p.includes(f))
  q.kaart = { ...(versie === undefined ? {} : { versie }), punten: q.punten.filter((p) => !isBuiten(p)), buiten: q.punten.filter(isBuiten) }
  if (!q.kaart.punten.length) throw new Error(`${id}: geen afvinkbaar punt over`)
}
schrijf('oud.json', oud)

// ---------- video's ----------
const videos = {}
for (const lijst of Object.values(JSON.parse(lees(path.resolve(root, '../voorstellen/videos_mfp-ademhaling.json'))))) {
  for (const { hoofdstuk: h, nr, kop, ...v } of lijst) {
    const s = gewoon[Number(h.slice(1))].koppen[nr - 1]
    if (!s || s.kop !== kop) throw new Error(`video ${h} nr ${nr}: kop "${kop}" klopt niet met "${s?.kop}"`)
    if (!['Ninja Nerd', 'Kenhub', 'Professor Dave Explains'].includes(v.kanaal)) throw new Error(`niet goedgekeurd kanaal: ${v.kanaal}`)
    let sectie = s.id
    // `bij` kan de naam van een tussenkop (####) zijn: die is hier een eigen sectie
    const eigen = v.bij && gewoon[Number(h.slice(1))].secties.find((x) => x.titel === v.bij)
    if (eigen) { sectie = eigen.id; delete v.bij }
    ;(videos[sectie] ??= []).push(v)
  }
}
schrijf('videos.json', videos)

// ---------- controle: is elk woord van de bron overgenomen? ----------
const woorden = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/```(latex)?/g, ' ').replace(/^\s*\|[\s:|-]+\|\s*$/gm, ' ').replace(/^#{1,4} (Hoofdstuk \d+:)?/gm, ' ').replace(/^\s*([-*]|\d+\.)\s+/gm, ' ').replace(/[*|↳]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w) && !/^\d+\.$/.test(w))
const tel = (l) => l.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map())
const bestanden = [...Array.from({ length: 16 }, (_, n) => `H${n}.md`), 'Z1_grotelijn.md', 'Z2_oefenvragen.md', 'Z3_nietverwerkt.md']
const inBron = tel(bestanden.flatMap((f) => woorden(lees(path.join(bron, f)))))
const tekstVan = (b) => ('items' in b ? b.items.join('\n') : 'rijen' in b ? b.rijen.map((r) => r.join(' ')).join('\n') : b.t === 'figuur' ? `${b.bijschrift}\n${b.bron}` : b.tekst)
const inSite = tel([...hoofdstukken, grotelijn].flatMap((h) => woorden([h.titel, ...h.secties.flatMap((s) => [s.titel, s.groep ?? '', ...s.blokken.map(tekstVan)])].join('\n'))))
const kwijt = [...inBron].filter(([w, n]) => (inSite.get(w) ?? 0) < n).map(([w, n]) => `${w} (${n - (inSite.get(w) ?? 0)})`)
console.log(`${hoofdstukken.length} hoofdstukken, ${hoofdstukken.reduce((n, h) => n + h.secties.length, 0)} secties, ${zonderVragen ? 'vragen overgeslagen,' : `${vragen.length} vragen,`} ${open.length} open, ${oud.mc.length} oude MC, ${oud.open.length} oude open, ${oud.voorbeeld.length} voorbeeldvragen, ${Object.keys(videos).length} secties met video, ${Object.values(videos).flat().length} video-fragmenten`)
console.log(kwijt.length ? `Niet teruggevonden woorden (${kwijt.length}): ${kwijt.slice(0, 80).join(', ')}` : 'Alle woorden van de samenvatting zitten in de site.')
