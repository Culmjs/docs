// Writes site.json and pages/*.json for the Culm docs site.   node scripts/build-site.mjs   then: npx culm build
// The pages are generated from the markdown in the core repository (scripts/docs.mjs); CULM_CORE says where that checkout is.
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs'
import { parse } from 'jsonc-parser'
import { C, SANS, withIds, count, depth } from './lib.mjs'
import { header, footer } from './chrome.mjs'
import { docsPages, redirects } from './docs.mjs'

const root = new URL('..', import.meta.url).pathname
const write = (rel, obj) => writeFileSync(root + rel, JSON.stringify(obj, null, 2) + '\n')
const pages = docsPages()

const site = parse(readFileSync(root + 'site.json', 'utf8'))
site.name = 'Culm docs'
site.url = 'https://docs.culm.dev'
site.centreMaxWidth = true
site.look = { id: 'culm', name: 'Culm', family: 'Minimal', brand: C.amber, ink: C.text, bg: C.bg, headingFont: SANS, bodyFont: SANS, corners: 0, dark: 'light', headingWeight: 800 }
const colour = { ink: C.text, canvas: C.bg, brand: C.amber, muted: C.mute, line: C.line }
site.styles.colors = site.styles.colors.map((c) => ({ ...c, value: colour[c.id] ?? c.value }))
site.styles.text = site.styles.text.map((t) => ({ ...t, decl: { ...t.decl, font: SANS } }))
site.fonts = ['sys:sans', 'sys:mono', 'up:archivo']
site.header = withIds(header(1200), 'hd')
site.footer = withIds(footer(1200), 'ft')
site.pages = pages.map((p) => p.file)
site.redirects = redirects
write('site.json', site)

mkdirSync(root + 'pages', { recursive: true })
for (const f of readdirSync(root + 'pages')) if (!site.pages.includes(f)) rmSync(root + 'pages/' + f)
pages.forEach((p, i) => {
  const tree = withIds(p.root, 'p' + i.toString(36) + 'n')
  write('pages/' + p.file, { $schema: '../culm.schema.json', id: 'd' + i.toString(36), title: p.title, slug: p.slug, description: p.description, image: p.image, on: true, inMenu: false, inFooter: false, icon: '', root: tree })
  const n = count(tree), d = depth(tree)
  if (n > 1800 || d > 11) console.warn(`  ${p.file}: ${n} nodes, depth ${d}`)
})
console.log(`Wrote site.json and ${pages.length} pages`)
