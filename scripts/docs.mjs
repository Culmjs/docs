// The documentation pages, generated from the markdown that ships with the packages in ../core.
import MarkdownIt from 'markdown-it'
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'
import { C, MONO, GH, px, PADX_PHONE, tx, col, row, box, link, toLink, frame, code, rtable } from './lib.mjs'

const CORE = process.env.CULM_CORE ?? new URL('../../core/', import.meta.url).pathname
const read = (p) => readFileSync(CORE + p, 'utf8')
const NPM = 'npx culmjs init my-site'
const npmfix = (s) => s.replaceAll('npx @culmjs/tools init my-site', NPM).replaceAll('npx @culmjs/tools init', 'npx culmjs init')

/** A document split at its `## ` headings: the text before the first, then each section by title. */
const splitH2 = (text) => {
  const parts = text.split(/^(?=## )/m)
  const secs = {}
  for (const s of parts.slice(1)) secs[s.split('\n', 1)[0].slice(3).trim()] = s
  return [parts[0], secs]
}
/** Lift a section one level: its `## ` becomes the page title. */
const demote = (s) => {
  let fence = false
  return s
    .split('\n')
    .map((ln) => {
      if (ln.startsWith('```')) fence = !fence
      return !fence && /^#{2,5} /.test(ln) ? ln.slice(1) : ln
    })
    .join('\n')
}
const stripH1 = (pre) => pre.replace(/^# .*\n/m, '').trim()
const merge = (title, secs, names) => '# ' + title + '\n\n' + names.map((n) => secs[n]).join('\n')

// The pages are made from whole markdown files, cut at their `## ` headings into pages of about 14,000 characters, so a change to a document
// shows up after `npm run gen` without anyone editing a list of section names.
export const FILES = [
  // [source file, nav group, nav title for the first page]
  ['README.md', 'Get started', 'Introduction'],
  ['docs/not-supported.md', 'Get started', 'What Culm does and does not'],
  ['docs/nodes.md', 'Guides', 'Nodes at a glance'],
  ['docs/states.md', 'Guides', 'States, tabs and dialogs'],
  ['docs/forms.md', 'Guides', 'Forms'],
  ['docs/lists.md', 'Guides', 'Lists and rows'],
  ['docs/motion.md', 'Guides', 'Motion'],
  ['docs/shapes.md', 'Guides', 'Charts and shapes'],
  ['docs/plug-ins.md', 'Guides', 'Write a plug-in'],
  ['docs/overview.md', 'Concepts', 'Overview'],
  ['docs/folder-sites.md', 'Folder sites', 'The folder'],
  ['docs/mcp.md', 'Agents', 'The MCP server'],
  ['docs/hosting-mcp.md', 'Agents', 'Hosting the MCP server'],
  ['docs/app/actions.md', 'Apps', 'Declared tools'],
  ['docs/app/islands.md', 'Apps', 'Islands and trust'],
  ['docs/app/live-data.md', 'Apps', 'Live data'],
  ['docs/app/policy.md', 'Apps', 'The site policy'],
  ['docs/app/packages.md', 'Apps', 'Packages'],
  ['docs/app/reading.md', 'Reading and surfaces', 'Reading: Markdown twins'],
  ['docs/app/surfaces.md', 'Reading and surfaces', 'Surfaces'],
  ['docs/app/surface-in-a-page.md', 'Reading and surfaces', 'A surface in a page'],
  ['docs/app/generative-ui.md', 'Reading and surfaces', 'Generative UI'],
  ['docs/gpu/exit.md', 'Effects', 'GPU and WebAssembly'],
  ['packages/tools/README.md', 'Packages', 'The culm command'],
  ['packages/surface/README.md', 'Packages', 'The surface package'],
  ['packages/webmcp/README.md', 'Packages', 'The WebMCP package'],
]
const CHUNK = 14000
// addresses the site had until 0.0.1-beta.11, online (built on 2026-12-12) or in the pages of this repository, each with its section: `redirects` leads to the page that has it now
const OLD = {
  '/generative-ui-describesurface': 'docs/app/generative-ui.md#describesurface',
  '/overview-package-layout': 'docs/overview.md#package-layout',
  '/overview-the-site-document': 'docs/overview.md#the-site-document',
  '/packages-the-lock-file-needs-code-review': 'docs/app/packages.md#the-lock-file-needs-code-review',
  '/surface-package-limits': 'packages/surface/README.md#limits',
  '/surfaces-rows': 'docs/app/surfaces.md#rows',
  '/actions-what-is-not-prevented': 'docs/app/actions.md#what-is-not-prevented',
  '/folder-what-is-kept-when-culm-writes': 'docs/folder-sites.md#what-is-kept-when-culm-writes',
  '/generative-ui-mcp-apps-view': 'docs/app/generative-ui.md#mcp-apps-view',
  '/overview-guarantees-and-their-limits': 'docs/overview.md#guarantees-and-their-limits',
  '/packages-what-an-agent-may-do': 'docs/app/packages.md#what-an-agent-may-do',
  '/surfaces-the-patch': 'docs/app/surfaces.md#the-patch',
  '/actions-turning-tools-on': 'docs/app/actions.md#turning-tools-on',
  '/live-data-bytes': 'docs/app/live-data.md#bytes',
  '/surface-package-the-page-policy': 'packages/surface/README.md#the-page-policy',
  '/surfaces-required-content': 'docs/app/surfaces.md#required-content',
}
export const redirects = {}
const SLUG = { 'README.md': '', 'docs/overview.md': 'overview', 'docs/folder-sites.md': 'folder', 'docs/mcp.md': 'mcp-server', 'docs/hosting-mcp.md': 'hosting-mcp', 'docs/gpu/exit.md': 'gpu', 'packages/tools/README.md': 'cli', 'packages/surface/README.md': 'surface-package', 'packages/webmcp/README.md': 'webmcp-package' }
// The marketing site, which the docs link back to; each site is served from the root of its own domain.
const SITE = process.env.CULM_SITE_URL ?? 'https://culm.dev'
const sources = () => {
  const pages = []
  for (const [src, group, title] of FILES) {
    const text = read(src).replace(/<h1[\s\S]*?<\/h1>\s*/, '').replace(/^<a id="[^"]*"><\/a>\n+/gm, '').replace(/^# .*\n/m, '').trimStart()
    const [pre, secs] = splitH2(text)
    const names = Object.keys(secs)
    const base = SLUG[src] ?? posix.basename(src, '.md')
    // chunks of whole sections; the first chunk also holds the text before the first heading
    const chunks = []
    let cur = { names: [], size: pre.length }
    for (const n of names) {
      if (cur.size > 0 && cur.size + secs[n].length > CHUNK && cur.names.length) { chunks.push(cur); cur = { names: [], size: 0 } }
      cur.names.push(n)
      cur.size += secs[n].length
    }
    chunks.push(cur)
    chunks.forEach((c, i) => {
      const body = c.names.map((n) => secs[n]).join('\n')
      const first = i === 0
      const t = first ? title : c.names[0].replace(/`/g, '')
      const md = first ? '# ' + title + '\n\n' + pre.trim() + '\n\n' + body : demote(body.replace(/^## .*\n/, '## ' + t + '\n'))
      const tail = slugOf(c.names[0] ?? '').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 36).replace(/-$/, '')
      const slug = first ? '/' + base : '/' + (base || 'introduction') + '-' + (tail || i)
      pages.push({ slug, title: t, group, src, text: md })
    })
  }
  return pages
}

// as GitHub does: a tag is dropped, but `<name>` in code is text
// The start of a page, for search results and share cards: its first paragraph up to about 200 characters. One that is short or leads into a list says little alone, so the title stands in.
const describe = (p) => {
  if (p.slug === '/') return 'The documentation of Culm, the JavaScript framework for websites that an agent builds: sites as JSON, agents over MCP, motion, forms, live data and surfaces.'
  const i = p.tokens.findIndex((t) => t.type === 'paragraph_open' && !t.level)
  const text = i < 0 ? '' : p.tokens[i + 1].children.map((t) => (t.type === 'softbreak' ? ' ' : t.type === 'html_inline' ? '' : t.content)).join('').trim()
  let out = ''
  for (const s of text.split(/(?<=[.?!]) (?=[A-Z])/)) if (!s.endsWith(':') && (out + s).length < 200) out += (out && ' ') + s; else break
  return out.length >= 60 ? out : `${p.title}, in the documentation of Culm, the JavaScript framework for websites that an agent builds.`
}
/** The share picture of a source file, in assets/; the pages cut from it share the picture (scripts/social.mjs). */
export const picture = (src) => 'social/' + ((SLUG[src] ?? posix.basename(src, '.md')) || 'introduction') + '.jpg'
const slugOf = (t) => t.replace(/(`[^`]*`)|<[^>]+>/g, '$1').replace(/`/g, '').trim().toLowerCase().replace(/[^\w\- ]/g, '').replaceAll(' ', '-')
const md = new MarkdownIt('commonmark').enable('table')

// ---------------------------------------------------------------- text styles, shared so each compiles to one class
const S = {
  p: { size: 16, lineHeight: 1.7, color: C.doc },
  h1: { size: 46, weight: 800, lineHeight: 1.04, letterSpacing: -0.03, balance: true },
  h1Phone: { size: 30 },
  h2: { size: 27, weight: 700, lineHeight: 1.2, balance: true, padding: [28, 0, 0, 0], borderTop: { width: 1, color: C.line }, width: 'fill' },
  h3: { size: 20, weight: 700, lineHeight: 1.3, padding: [10, 0, 0, 0] },
  h4: { size: 17, weight: 700 },
  cell: { size: 15, lineHeight: 1.5, color: C.doc },
  th: { size: 13, weight: 600, color: C.mute },
  code: { font: MONO, size: 14, bg: C.chip, nowrap: true },
  codeWrap: { font: MONO, size: 14, bg: C.chip },
  codeHead: { font: MONO },
  group: { size: 12, weight: 700, color: C.mute, upper: true, letterSpacing: 0.06 },
  small: { size: 13, color: C.mute },
}

export const docsPages = () => {
  const pages = sources()
  // where each heading of each source file ended up, so links between documents can follow
  const firstOf = {}, anchorOf = {}
  for (const p of pages) {
    firstOf[p.src] ??= p.slug
    p.tokens = md.parse(p.text, {})
    p.tokens.forEach((t, i) => t.type === 'heading_open' && (anchorOf[p.src + '#' + slugOf(p.tokens[i + 1].content)] ??= p.slug))
  }

  for (const [old, section] of Object.entries(OLD)) if (!pages.some((p) => p.slug === old)) redirects[old] = anchorOf[section]

  const resolve = (href, p) => {
    if (/^(https?:|mailto:)/.test(href)) return toLink(href)
    const [path, frag] = href.split('#')
    const target = path ? posix.normalize(posix.join(posix.dirname(p.src), path)) : p.src
    if (firstOf[target]) {
      const dest = (frag && anchorOf[target + '#' + frag]) || firstOf[target]
      return dest === p.slug ? null : { page: dest }
    }
    if (target.startsWith('docs/comparison')) return { url: SITE + '/compare' }
    return { url: GH + (posix.extname(target) ? '/blob/main/' : '/tree/main/') + target + (frag ? '#' + frag : '') }
  }

  // Culm never splits a word across lines, so a word must fit the narrowest column: about 36 mono characters on a phone.
  // Inline code is kept whole per word (`nowrap`); a code span holding a longer word moves into a code block of its own.
  const LONGEST = 36
  const words = (s) => s.split(/[\s]+/).filter(Boolean)
  /** Inline tokens to runs. A `{ block }` entry is code that has to stand alone. */
  const runsOf = (inline, p, limit = LONGEST) => {
    const runs = []
    let bold = 0, italic = 0, href = null
    // Culm's probe skips a run that is only white space and would then read the words on either side as one.
    // So a lone space joins the text beside it: the next run when that one can wrap, else the run before.
    let pending = ''
    const push = (text, extra = {}) => {
      if (!text) return
      if (!text.trim()) {
        const last = runs[runs.length - 1]
        if (last && last.text !== undefined && !last.style?.nowrap) last.text += text
        else pending += text
        return
      }
      if (pending) {
        const last = runs[runs.length - 1]
        if (extra.style?.nowrap && last && last.text !== undefined) last.text += pending
        else text = pending + text
        pending = ''
      }
      const style = { ...(bold ? { weight: 700, color: C.text } : {}), ...(italic ? { italic: true } : {}), ...(extra.style || {}) }
      const run = { text, ...(href ? { link: href } : {}), ...(Object.keys(style).length ? { style } : {}) }
      const last = runs[runs.length - 1]
      if (last && !last.br && !last.block && !extra.keep && JSON.stringify({ ...last, text: '' }) === JSON.stringify({ ...run, text: '' })) last.text += text
      else runs.push(run)
    }
    const pushCode = (text) => {
      // in a heading, code keeps the heading's size: Culm's probe reads a smaller run beside larger text as a second line
      if (limit === Infinity) return push(text, { style: S.codeHead, keep: true })
      if (words(text).some((w) => w.length > limit)) return runs.push({ block: text })
      // one word, or a short phrase, stays on one line
      if (!/\s/.test(text) || text.length <= 24) return push(text, { style: S.code, keep: true })
      // a longer phrase wraps at its spaces; a browser may also break after "/" or "|", so a phrase with those stands alone
      if (/[/|\\]\S/.test(text)) return runs.push({ block: text })
      push(text, { style: S.codeWrap, keep: true })
    }
    // A browser may wrap between an unbreakable code run and the bracket or comma touching it, which splits what reads as one word.
    // A word joiner (U+2060, no width) on the touching side keeps them on one line.
    const WJ = '\u2060'
    let afterCode = false
    for (const t of inline.children || []) {
      if (t.type === 'text') {
        push((afterCode && /^\S/.test(t.content) ? WJ : '') + t.content)
        afterCode = false
      } else if (t.type === 'code_inline') {
        const last = runs[runs.length - 1]
        if (last && last.text && !last.block && /\S$/.test(last.text) && !last.style?.font) last.text += WJ
        pushCode(t.content)
        afterCode = !runs[runs.length - 1].block
      }
      else if (t.type === 'softbreak') push(' ')
      else if (t.type === 'hardbreak') runs.push({ br: true })
      else if (t.type === 'strong_open') bold++
      else if (t.type === 'strong_close') bold--
      else if (t.type === 'em_open') italic++
      else if (t.type === 'em_close') italic--
      else if (t.type === 'link_open') href = resolve(t.attrGet('href') || '', p)
      else if (t.type === 'link_close') href = null
      else if (t.type === 'html_inline') push(t.content)
      else if (t.content) push(t.content)
    }
    return runs.length ? runs : [{ text: ' ' }]
  }
  /** Text nodes for a list of runs: a new node at each stand-alone code block, and wherever one text would pass its 50-run ceiling. */
  const texts = (level, runs, style, x) => {
    const out = []
    let cur = []
    const flush = () => {
      while (cur.length && !cur[0].br && !cur[0].text.trim()) cur.shift()
      while (cur.length && !cur.at(-1).br && !cur.at(-1).text.trim()) cur.pop()
      if (cur.length) {
        cur[0] = cur[0].br ? cur[0] : { ...cur[0], text: cur[0].text.trimStart() }
        for (let i = 0; i < cur.length; i += 48) out.push(tx(level, cur.slice(i, i + 48), style, x))
      }
      cur = []
    }
    for (const r of runs) {
      if (r.block) {
        flush()
        out.push(code(r.block))
      } else cur.push(r)
    }
    flush()
    return out.length ? out : [tx(level, ' ', style)]
  }
  const longestWord = (runs) => Math.max(0, ...runs.flatMap((r) => (r.block || r.br ? [] : r.style?.nowrap ? [r.text.length * 8.6 + 8] : words(r.text).map((w) => w.length * 8))))

  /** Block tokens from `i` up to the token of type `end` to nodes. Returns [nodes, next index]. */
  const blocks = (toks, i, end, p, lists = 0) => {
    const out = []
    while (i < toks.length && toks[i].type !== end) {
      const t = toks[i]
      if (t.type === 'heading_open') {
        out.push(...texts(t.tag, runsOf(toks[i + 1], p, Infinity), S[t.tag] || S.h4, t.tag === 'h1' ? { phone: S.h1Phone } : undefined))
        i += 3
      } else if (t.type === 'paragraph_open') {
        // each list around it takes 22 px of the column, about three characters
        out.push(...texts('p', runsOf(toks[i + 1], p, LONGEST - 3 * Math.max(0, lists - 1)), S.p))
        i += 3
      } else if (t.type === 'fence' && t.info === 'mermaid') {
        i++ // GitHub draws the diagram; here it would be its source
      } else if (t.type === 'fence' || t.type === 'code_block') {
        out.push(code(t.content))
        i++
      } else if (t.type === 'bullet_list_open' || t.type === 'ordered_list_open') {
        const close = t.type.replace('_open', '_close')
        const items = []
        i++
        while (toks[i].type !== close) {
          const [kids, next] = blocks(toks, i + 1, 'list_item_close', p, lists + 1)
          items.push(col(kids, { gap: 12 }))
          i = next + 1
        }
        out.push({ kind: 'list', props: { marker: t.type.startsWith('ordered') ? 'decimal' : 'disc' }, style: { base: { gap: 10, padding: [0, 0, 0, 22], color: C.doc, width: 'fill' } }, children: items })
        i++
      } else if (t.type === 'blockquote_open') {
        const [kids, next] = blocks(toks, i + 1, 'blockquote_close', p)
        out.push(col(kids, { gap: 12, padding: [0, 0, 0, 18], borderLeft: { width: 2, color: C.amber } }))
        i = next + 1
      } else if (t.type === 'table_open') {
        let head = [], inHead = false
        const body = []
        i++
        while (toks[i].type !== 'table_close') {
          const tk = toks[i]
          if (tk.type === 'thead_open') inHead = true
          if (tk.type === 'thead_close') inHead = false
          if (tk.type === 'tr_open') {
            const cells = []
            i++
            while (toks[i].type !== 'tr_close') {
              if (toks[i].type === 'th_open' || toks[i].type === 'td_open') {
                cells.push(inHead ? toks[i + 1].content.replace(/[`*]/g, '') : runsOf(toks[i + 1], p))
                i += 3
              } else i++
            }
            if (inHead) head = cells
            else body.push(cells)
          }
          i++
        }
        // Each column is at least as wide as its longest word; the room left over is shared by how much text a column holds.
        const n = head.length
        const room = 698 - 28 - 16 * (n - 1)
        const need = head.map((h, c) => Math.max(40, h.length * 8, ...body.map((r) => longestWord(r[c] || []))))
        const chars = head.map((_, c) => body.reduce((a, r) => a + (r[c] || []).reduce((x, y) => x + (y.text || y.block || '').length, 0), 1))
        const spare = room - need.reduce((a, b) => a + b, 0)
        const total = chars.reduce((a, b) => a + b, 0)
        const widths = need.map((w, c) => Math.max(1, Math.round(((w + Math.max(0, spare) * (chars[c] / total)) / room) * 100)))
        out.push(rtable(head, body.map((r) => r.map((runs) => texts('p', runs, S.cell))), { widths, stack: spare < 0 }))
        i++
      } else if (t.type === 'hr') {
        out.push({ kind: 'divider' })
        i++
      } else if (t.type === 'html_block') {
        i++
      } else i++
    }
    return [out, i]
  }

  // sidebar: one group per section, the current page marked
  const groups = []
  for (const p of pages) {
    if (groups.at(-1)?.name !== p.group) groups.push({ name: p.group, items: [] })
    groups.at(-1).items.push(p)
  }
  const sideLink = (p, cur) => (p.slug === cur ? tx('p', [{ text: '■  ', style: { color: C.amber, size: 11 } }, { text: p.title, style: { weight: 700 } }], { size: 15 }) : link(p.title, p.slug, { size: 15, color: C.mute }, { plain: true }))
  const sidebar = (cur) =>
    col(
      [...groups.map((g) => col([tx('p', g.name, S.group), ...g.items.map((p) => sideLink(p, cur))], { gap: 10 })), col([tx('p', 'More', S.group), link('Benchmarks', SITE + '/compare', { size: 15, color: C.mute })], { gap: 10 })],
      { width: px(264), padding: [40, 28, 48, 40], gap: 28, borderRight: { width: 1, color: C.line } },
      { props: { as: 'aside' }, tablet: { width: 'fill', order: 2, padding: [28, PADX_PHONE, 28, PADX_PHONE], borderRight: { width: 0, color: C.line }, borderTop: { width: 1, color: C.line } } },
    )

  return pages.map((p, n) => {
    // The page heading is the navigation title; the markdown's own first heading is dropped.
    const first = p.tokens.findIndex((t) => t.type === 'heading_open' && t.tag === 'h1')
    const [body] = blocks(first >= 0 ? p.tokens.filter((_, k) => k < first || k > first + 2) : p.tokens, 0, '__end__', p)
    const prev = pages[n - 1], next = pages[n + 1]
    const step = (label, q) => col([tx('p', label, S.small), link(q.title, q.slug, { size: 17, weight: 700 })], { gap: 4 })
    const article = col(
      [
        tx('p', p.group, S.small),
        tx('h1', p.title, S.h1, { phone: S.h1Phone }),
        ...body,
        row([prev ? step('Previous', prev) : box([]), next ? step('Next', next) : box([])], { justify: 'between', gap: 28, wrap: true, width: 'fill', padding: [28, 0, 0, 0], borderTop: { width: 1, color: C.line } }),
        link('Edit this page on GitHub', GH + '/blob/main/' + p.src, { size: 13, color: C.mute }),
      ],
      { gap: 18, maxWidth: px(800), width: 'fill', padding: [40, PADX_PHONE, 72, PADX_PHONE] },
      { props: { as: 'article' }, slot: { grow: 1, align: 'start' } },
    )
    return {
      file: (p.slug === '/' ? 'index' : p.slug.slice(1).replaceAll('/', '-')) + '.json',
      id: p.slug === '/' ? 'docs' : 'docs' + p.slug.slice(1).replace(/[^a-z0-9]/g, ''),
      title: p.title + ' · Culm docs',
      slug: p.slug,
      description: describe(p),
      image: picture(p.src),
      root: frame([row([sidebar(p.slug), article], { width: 'fill', align: 'stretch' }, { tablet: { direction: 'column' } })]),
    }
  })
}
