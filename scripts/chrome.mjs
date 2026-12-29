// The header and footer of the docs site: the logo, and the way back to culm.dev.
import { C, GH, px, PADX, tx, col, row, img, link } from './lib.mjs'

const SITE = process.env.CULM_SITE_URL ?? 'https://culm.dev'
const LINE = { width: 1, color: C.line }
const hrow = (children, base = {}, x = {}) => row(children, base, { ...x, phone: { direction: 'row', ...(x.phone || {}) } })
const navLink = (label, to) => link(label, to, { size: 15, color: C.mute })
const barRow = (left, links, max) =>
  hrow([left, hrow(links, { align: 'center', gap: 28 }, { props: { as: 'nav' }, phone: { gap: 12, wrap: true } })], { width: 'fill', maxWidth: px(max), align: 'center', justify: 'between', gap: 14, padding: [14, PADX, 14, PADX], borderLeft: LINE, borderRight: LINE }, { slot: { align: 'center' }, phone: { wrap: true } })

export const header = (max = 1200) =>
  col(
    [barRow(img('culm-logo-reverse.svg', 'Culm docs, home', { width: px(162), height: px(47) }, { props: { link: { page: '/' } }, phone: { width: px(90), height: px(26) } }), [navLink('culm.dev', SITE), navLink('Docs', '/'), navLink('Benchmarks', SITE + '/compare'), navLink('GitHub', GH)], max)],
    { width: 'fill', bg: C.bg, color: C.text, align: 'center', borderBottom: LINE },
    { id: 'header', name: 'Header' },
  )

export const footer = (max = 1200) =>
  col(
    [barRow(tx('p', 'Culm docs · MIT licence', { size: 13, color: C.mute }), [navLink('culm.dev', SITE), navLink('Source', GH), navLink('Brand assets', GH + '/tree/main/docs/brand'), navLink('Cookie choice', '#culm-consent')], max)],
    { width: 'fill', bg: C.bg, color: C.text, align: 'center', borderTop: LINE },
    { id: 'footer', name: 'Footer' },
  )
