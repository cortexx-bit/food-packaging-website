import { getProducts, getCategories, visible, categoryUrl, contactUrl } from './services/catalogue.js'
import { failed, element } from './utils/dom.js'
import { gallery } from './components/product-gallery.js'

const byId = id => document.getElementById(id)

async function load() {
  let products
  try {
    products = await getProducts()
  } catch {
    failed(byId('product-loading'), load)
    return
  }
  const id = new URLSearchParams(location.search).get('id')
  const product = products.find(p => p.model_number === id && visible(p))
  byId('product-loading').classList.add('hidden')
  if (!product) {
    byId('product-not-found').classList.remove('hidden')
    return
  }
  document.title = product.name + ' | KMZ Packaging'
  document.querySelector('meta[name="description"]').content = product.short_description
  byId('product-detail').classList.remove('hidden')
  byId('breadcrumb').classList.remove('hidden')
  byId('breadcrumb-product-name').textContent = byId('product-name').textContent = product.name
  byId('product-sku').textContent = product.sku
  byId('product-description').textContent = product.full_description
  byId('request-quote-btn').href = contactUrl(product)
  byId('request-sample-btn').href = contactUrl(product, true)
  gallery(product)
  const table = element('table', 'w-full')
  const labels = {raw_material: 'Material', capacity_ml: 'Capacity (ml)', weight_g: 'Weight (g)', open_size_mm: 'Open size (mm)', fold_size_mm: 'Fold size (mm)'}
  for (const [key, label] of Object.entries(labels)) {
    const value = product.specifications[key]
    if (value === '/') continue
    const tr = table.insertRow()
    tr.append(element('th', 'text-left border p-3', label), element('td', 'border p-3', value))
  }
  byId('detailed-info').replaceChildren(table)
  const categories = await getCategories().catch(() => [])
  const list = byId('product-categories')
  for (const c of categories.filter(c => product.categories.includes(c.slug))) {
    const link = element('a', 'category-link mr-2', c.name)
    link.href = categoryUrl(c)
    list.append(link)
  }
  if (list.children.length) byId('product-categories-container').style.display = 'block'
}
load()
