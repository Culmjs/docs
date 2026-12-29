// After `culm build`: a page at each old address that sends the reader on.
// shortcut: Culm 0.0.1-beta.10 has no `redirects`; use the ones of site.json, and delete this file, from beta.11 on.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const dist = new URL('../dist/', import.meta.url).pathname
const MOVED = {
  'actions-turning-tools-on': 'actions-what-validation-refuses',
  'actions-what-is-not-prevented': 'actions-what-validation-refuses',
  'generative-ui-mcp-apps-view': 'generative-ui-describesurface',
  'overview-package-layout': 'overview-guarantees-and-their-limits',
  'overview-the-site-document': 'overview',
  'packages-the-lock-file-needs-code-review': 'packages-approval',
  'surface-package-limits': 'surface-package-the-page-policy',
  'surfaces-rows': 'surfaces-required-content',
}
for (const [from, to] of Object.entries(MOVED)) {
  assert.ok(!existsSync(dist + from), `/${from} is a page again: take it out of scripts/redirects.mjs`)
  assert.ok(existsSync(`${dist}${to}/index.html`), `/${to} is not a page: scripts/redirects.mjs`)
  mkdirSync(dist + from)
  writeFileSync(`${dist}${from}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="https://docs.culm.dev/${to}/"><meta http-equiv="refresh" content="0;url=/${to}/"><a href="/${to}/">This page has moved.</a></html>\n`)
}
console.log(`Wrote ${Object.keys(MOVED).length} redirects`)
