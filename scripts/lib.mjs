// Small helpers for writing Culm nodes as data.
export const C = {
  bg: '#262626',
  inset: '#1D1D1C',
  line: '#3F3E39',
  text: '#FFF9DF',
  doc: '#E9E3CB',
  mute: '#ADA897',
  amber: '#FF9400',
  base: '#65635A',
  chip: '#33322E',
  edge: '#77746A',
}
export const px = (n) => ({ n, unit: 'px' })
export const pct = (n) => ({ n, unit: '%' })
export const SANS = 'up:archivo'
export const MONO = 'sys:mono'
export const GH = 'https://github.com/Culmjs/core'
// Side padding is a share of the page width, so one rule serves desktop and phone alike.
export const PADX = pct(4)
export const PADX_PHONE = pct(4)

const styleOf = (base, x) => {
  const s = {}
  if (base && Object.keys(base).length) s.base = base
  for (const k of ['phone', 'tablet', 'hover', 'when']) if (x[k]) s[k] = x[k]
  return Object.keys(s).length ? s : undefined
}
const node = (kind, base, x = {}, children) => {
  const n = { kind }
  for (const k of ['id', 'name', 'slot', 'props', 'state', 'on', 'hide', 'placement']) if (x[k] !== undefined) n[k] = x[k]
  const s = styleOf(base, x)
  if (s) n.style = s
  if (children) n.children = children.filter(Boolean)
  return n
}
export const runsOf = (c) => (typeof c === 'string' ? [{ text: c }] : c)
// Text inherits the page's font and cream colour, so those are dropped here: fewer distinct rules, less CSS per page.
const lean = (base, x) => {
  const b = { ...base }
  if (b.font === SANS) delete b.font
  if (b.color === C.text && !x.keepColor) delete b.color
  return b
}
export const tx = (level, content, base = {}, x = {}) => node('text', lean(base, x), { ...x, props: { level, runs: runsOf(content), ...(x.props || {}) } })
export const col = (children, base = {}, x = {}) => node('column', base, x, children)
export const row = (children, base = {}, x = {}) => node('row', base, x, children)
export const box = (children, base = {}, x = {}) => node('box', base, x, children)
export const grid = (children, cols, base = {}, x = {}) => node('grid', base, { ...x, props: { cols, tabletCols: x.tabletCols ?? cols, phoneCols: x.phoneCols ?? 1, ...(x.props || {}) } }, children)
export const img = (assetId, alt, base = {}, x = {}) => node('image', base, { ...x, props: { assetId, alt, ...(x.props || {}) } })
export const link = (label, to, base = {}, x = {}) => {
  const { color = C.text, weight, ...rest } = base
  return tx('p', [{ text: label, link: toLink(to), style: { color, ...(weight ? { weight } : {}), ...(x.plain ? { underline: false } : {}) } }], rest, x)
}
export const toLink = (to) => (typeof to !== 'string' ? to : /^(https?:|#)/.test(to) ? { url: to } : to.startsWith('mailto:') ? { email: to.slice(7) } : { page: to })
export const btn = (label, to, primary = false, x = {}) =>
  node(
    'button',
    primary
      ? { bg: C.amber, color: C.bg, radius: 0, padding: [14, 22, 14, 22], weight: 700, size: 16 }
      : { bg: C.bg, color: C.text, radius: 0, padding: [13, 22, 13, 22], weight: 600, size: 16, border: { width: 1, color: C.edge } },
    { ...x, props: { label, link: toLink(to), ...(x.props || {}) } },
  )
export const h1 = (t, max = 64, min = 40, x = {}) =>
  tx('h1', t, { size: max, weight: 800, lineHeight: 0.98, letterSpacing: -0.035, balance: true, fluidSize: { min, max } }, x)
export const h2 = (t, x = {}) =>
  tx('h2', t, { size: 50, weight: 800, lineHeight: 1.02, letterSpacing: -0.03, balance: true, fluidSize: { min: 32, max: 50 } }, x)
// With centreMaxWidth on, a block with a max width centres unless its slot says where it sits.
export const lead = (t, maxW = 560, x = {}) => tx('p', t, { size: 18, lineHeight: 1.5, color: C.mute, maxWidth: px(maxW) }, { ...x, slot: { align: 'start', ...(x.slot || {}) } })
export const mono = (t, base = {}, x = {}) => tx('p', t, { font: MONO, size: 13, color: C.mute, ...base }, x)

/** A full-width band inside the page frame, closed by a hairline. */
export const section = (children, base = {}, x = {}) =>
  col(children, { width: 'fill', padding: [72, PADX, 72, PADX], borderBottom: { width: 1, color: C.line }, gap: 40, ...base }, { ...x, props: { as: 'section', ...(x.props || {}) } })

/** The page: charcoal ground with a framed column of the given width. */
// 1200 wide, so on a 1280 window no section paints to the window's edge (Culm's bleed-gutter check).
export const frame = (children, max = 1200) =>
  col([col(children, { width: 'fill', maxWidth: px(max), borderLeft: { width: 1, color: C.line }, borderRight: { width: 1, color: C.line } }, { slot: { align: 'center' } })], { width: 'fill', bg: C.bg, color: C.text, align: 'center' })

/** A code block: mono text in an inset box that scrolls sideways. */
export const code = (text, x = {}) => {
  const lines = text.replace(/\n+$/, '').split('\n')
  const runs = []
  lines.forEach((ln, i) => {
    if (i) runs.push({ br: true })
    const lead = ln.match(/^ */)[0].length
    const body = ' '.repeat(lead) + ln.slice(lead)
    if (body) runs.push(...(x.paint ? x.paint(body) : [{ text: body }]))
  })
  const chunks = []
  for (let i = 0; i < runs.length; i += 48) chunks.push(runs.slice(i, i + 48))
  return box(
    chunks.map((r) => tx('code', r[0]?.br ? r.slice(1) : r, { font: MONO, size: x.size ?? 13.5, lineHeight: 1.7, nowrap: true, margin: [0, 0, 0, 0] })),
    { bg: C.inset, border: { width: 1, color: C.line }, padding: [18, 20, 18, 20], overflow: 'scroll-x', width: 'fill', ...(x.base || {}) },
  )
}

/**
 * A table that passes Culm's layout checks at every width: rows of cells side by side on desktop and tablet,
 * and on a phone each row stacks, with the column's heading shown above every cell.
 * `head` is a list of strings; a row is a list of cells; a cell is a list of nodes. `widths` are shares that sum to 100.
 * `stack: true` stacks at every width, for a table whose longest words cannot share one line.
 */
export const rtable = (head, rows, o = {}) => {
  const n = head.length
  const widths = o.widths ?? head.map(() => Math.round(100 / n))
  const layer = { direction: 'column', gap: 10 }
  const rowBase = { gap: 16, padding: o.pad ?? [12, 14, 12, 14], width: 'fill', align: 'start', ...(o.stack ? layer : {}) }
  const label = (i) => tx('p', head[i], { size: 12, weight: 700, color: C.mute }, o.stack ? {} : { hide: { desktop: true, tablet: true } })
  const cell = (kids, i, withLabel) => col([withLabel && head[i] ? label(i) : null, ...kids], { gap: 6 }, { slot: { basis: pct(widths[i]) } })
  const out = []
  if (!o.stack) out.push(row(head.map((h, i) => cell([tx('p', h || ' ', { size: 13, weight: 600, color: C.mute })], i, false)), { ...rowBase, bg: o.headBg ?? C.inset }, { hide: { phone: true } }))
  for (const r of rows)
    out.push(
      r.length === 1
        ? row([col(r[0], { gap: 6 }, { slot: { grow: 1 } })], { ...rowBase, borderTop: { width: 1, color: C.line } })
        : row(r.map((kids, i) => cell(kids, i, true)), { ...rowBase, borderTop: { width: 1, color: C.line } }, o.stack ? {} : { phone: layer }),
    )
  return col(out, { width: 'fill', ...(o.frame === false ? {} : { border: { width: 1, color: C.line } }) })
}

/** Give every node without an id a stable one, unique across the site. */
export const withIds = (root, prefix) => {
  let i = 0
  const walk = (n) => {
    if (!n.id) n.id = prefix + (i++).toString(36)
    for (const c of n.children || []) walk(c)
  }
  walk(root)
  return root
}
export const count = (n) => 1 + (n.children || []).reduce((a, c) => a + count(c), 0)
export const depth = (n) => 1 + Math.max(0, ...(n.children || []).map(depth))
