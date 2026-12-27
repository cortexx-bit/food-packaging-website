import assert from 'node:assert/strict'
import { parse } from 'parse5'
import { readFileSync, readdirSync } from 'node:fs'
import { paths } from './site.mjs'
import { read as readData } from './data.mjs'
const {origin} = readData('site')

const files = new Set(readdirSync('dist', {recursive:true}).map(f => f.replaceAll('\\', '/')))
const read = file => readFileSync('dist/' + file, 'utf8')
function check(link, file) {
  if (!link || link.startsWith('#')) return
  const url = new URL(link, origin + '/' + file)
  if (url.origin !== origin) return
  const dest = decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '')
  assert(files.has(dest), `Missing ${dest} linked from ${file}`)
}
function visit(node, file) {
  for (const attr of node.attrs ?? []) {
    if (attr.name === 'srcset') for (const src of attr.value.split(',')) check(src.trim().split(/\s+/)[0], file)
    if (['href', 'src', 'action'].includes(attr.name)) check(attr.value, file)
  }
  for (const child of node.childNodes ?? []) visit(child, file)
}
for (const file of files) {
  if (file.endsWith('.html')) visit(parse(read(file)), file)
  assert(!file.endsWith('.zip'), 'Unexpected published archive')
}
const urls = Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), m => m[1].replaceAll('&amp;', '&'))
assert.deepEqual(urls, paths().map(path => origin + path))
for (const url of urls) check(url, 'sitemap.xml')
for (const icon of JSON.parse(read('favicon/site.webmanifest')).icons) check(icon.src, 'favicon/site.webmanifest')
console.log('Checked internal links and', urls.length, 'sitemap URLs')
