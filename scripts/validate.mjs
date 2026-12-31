import { readFileSync, readdirSync } from 'node:fs'
import { parse } from 'yaml'
import assert from 'node:assert/strict'
import { catalogue } from './data.mjs'
import { placeholder } from '../src/services/catalogue.js'
import { imagePath } from '../src/utils/dom.js'
import { pathToFileURL } from 'node:url'

const text = value => typeof value === 'string' && value.trim() !== ''
const slug = value => text(value) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)
function unique(items, key) {
  const values = items.map(item => item[key]?.trim().toLowerCase())
  assert(values.every(Boolean) && new Set(values).size === values.length, 'Missing or duplicate ' + key)
}

export function validate({products, categories, departments, brands, site}) {
  const files = new Set(readdirSync('public', {recursive:true}).map(f => '/' + f.replaceAll('\\', '/')))
  const checkImage = file => assert(files.has(file) && imagePath(file) === file, 'Invalid image ' + file)
  for (const key of ['name','phone','legalName','registeredAddress','companyNumber','vatNumber','address','location','headline','highlight','intro','hero_alt','about']) assert(text(site[key]), key)
  assert(new URL(site.origin).origin === site.origin && site.origin.startsWith('https://'), 'Site origin')
  assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email) && /^\d{8,15}$/.test(site.whatsapp) && /^[+\d ()-]+$/.test(site.phone), 'Contact details')
  assert(/^-?[\d.]+,-?[\d.]+$/.test(site.coordinates), 'Map coordinates')
  checkImage(placeholder.src)
  checkImage(site.hero)
  if (site.logo) checkImage(site.logo)
  for (const group of [products, categories, departments, brands]) {
    unique(group, 'slug')
    for (const item of group) assert(text(item.name) && slug(item.slug), 'Invalid name or slug ' + item.slug)
  }
  for (const item of [...categories, ...departments]) {
    assert(text(item.description),item.slug)
    if (item.image) checkImage(item.image)
  }
  for (const c of categories) assert(departments.some(d => d.slug === c.department), 'Unknown department ' + c.department)
  unique(products, 'id')
  unique(products, 'sku')
  unique(products.filter(p => p.model_number), 'model_number')
  for (const p of products) {
    assert(slug(p.id) && text(p.short_description) && text(p.full_description), 'Missing product data ' + p.sku)
    assert(['available','unavailable','enquire'].includes(p.availability), 'Availability ' + p.sku)
    assert(!p.brand || brands.some(b => b.slug === p.brand), 'Brand ' + p.sku)
    assert(Array.isArray(p.categories) && p.categories.length && p.categories.every(id => categories.some(c => c.slug === id)), 'Category ' + p.sku)
    for (const flag of ['special_offer','featured','sample_available']) assert(p[flag] == null || typeof p[flag] === 'boolean', flag)
    const grid = p.images?.grid_image
    const gallery = p.images?.gallery_images ?? []
    assert(Array.isArray(gallery), 'Invalid gallery ' + p.sku)
    for (const img of grid?.src ? [grid,...gallery] : gallery) {
      assert(text(img.alt), 'Missing alt ' + p.sku)
      checkImage(img.src)
      if (img.thumbnail) checkImage(img.thumbnail)
    }
    const {quantity,size,unit,selling_unit} = p.pack || {}
    if (quantity != null) assert(Number.isSafeInteger(quantity) && quantity > 0, 'Pack count ' + p.sku)
    if (size != null || unit) assert(Number.isFinite(size) && size > 0 && text(unit), 'Size and unit ' + p.sku)
    if (selling_unit) assert(text(selling_unit), 'Selling unit ' + p.sku)
    for (const a of p.attributes || []) assert(text(a.name) && text(a.value), 'Specification ' + p.sku)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  validate(catalogue())
  const cms = parse(readFileSync('public/admin/config.yml', 'utf8'))
  for (const collection of cms.collections) for (const file of collection.files) JSON.parse(readFileSync(file.file, 'utf8'))
  console.log('Catalogue and CMS files validated')
}
