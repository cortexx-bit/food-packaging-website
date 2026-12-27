import { readFileSync, readdirSync } from 'node:fs'
import { parse } from 'yaml'
import assert from 'node:assert/strict'
import { read } from './site.mjs'
import { imagePath } from '../src/utils/dom.js'
import { pathToFileURL } from 'node:url'

export function unique(items, key) {
  const values = items.map(item => item[key]?.trim().toLowerCase())
  assert(values.every(Boolean) && new Set(values).size === values.length, 'Missing or duplicate ' + key)
}

export function validate(products, categories) {
  unique(products, 'sku')
  unique(products, 'model_number')
  unique(categories, 'slug')
  const files = new Set(readdirSync('public', { recursive:true }).map(f => '/' + f.replaceAll('\\', '/')))
  for (const c of categories) assert(c.name && c.description && /^[a-z0-9-]+$/.test(c.slug), c.slug)
  for (const p of products) {
    assert(p.name && p.short_description && p.full_description && typeof p.in_stock === 'boolean', p.sku)
    assert(p.categories.length && p.categories.every(id => categories.some(c => c.slug === id)), 'Invalid category for ' + p.sku)
    for (const k of ['capacity_ml', 'weight_g']) assert(Number.isFinite(p.specifications[k]), k)
    for (const img of [p.images.grid_image, ...p.images.gallery_images]) {
      assert(img.alt?.trim() && files.has(img.src) && imagePath(img.src) === img.src, 'Invalid image for ' + p.sku)
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  validate(read('products').products, read('categories').categories)
  const cms = parse(readFileSync('public/admin/config.yml', 'utf8'))
  for (const collection of cms.collections) for (const file of collection.files) JSON.parse(readFileSync(file.file, 'utf8'))
  console.log('Catalogue and CMS files validated')
}
