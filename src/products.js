import { visible, getProducts, getCategories } from './services/catalogue.js'
import { element, failed } from './utils/dom.js'
import { productCard } from './components/product-card.js'

const grid = document.getElementById('products-grid') || document.getElementById('category-products-grid')
const isCategory = grid.id === 'category-products-grid'

async function load() {
  const loading = document.getElementById('category-loading')
  try {
    const slug = new URLSearchParams(location.search).get('name')
    const [products, categories] = await Promise.all([getProducts(), isCategory ? getCategories() : []])
    const category = categories.find(c => c.slug === slug)
    if (isCategory) {
      loading.classList.add('hidden')
      if (!category) {
        document.getElementById('category-not-found').classList.remove('hidden')
        return
      }
      document.getElementById('category-content').classList.remove('hidden')
      document.getElementById('category-title').textContent = category.name
      document.getElementById('category-description').textContent = category.description
      document.title = category.name + ' | KMZ Packaging'
    }
    const items = products.filter(p => visible(p) && (!category || p.categories.includes(slug)))
    document.querySelector('meta[name="description"]').content = category?.description || 'Explore our range of food packaging and request a quote or sample.'
    grid.replaceChildren(...items.map(productCard))
    if (!items.length) grid.append(element('p', '', 'No products available.'))
  } catch {
    failed(loading || grid, load)
  }
}
load()
