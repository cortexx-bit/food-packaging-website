import { listPath } from './enquiry.js'
import { searchRows } from './services/catalogue.js'
import { element } from './utils/dom.js'

export function cataloguePage() {
  const form = document.getElementById('filters')
  const grid = document.getElementById('products-grid')
  const rows = Array.from(grid.children, node => ({ ...node.dataset, node }))
  const search = document.querySelector('.search input')
  const pages = document.getElementById('pages')
  const toggle = document.getElementById('show-filters')
  const controls = form.elements
  const pageSize = 12
  const isRoot = location.pathname === '/products/'
  const settings = new URLSearchParams(location.search)
  const segments = location.pathname.split('/').filter(Boolean)
  for (const input of controls) {
    if (!input.name) continue
    if (input.type === 'checkbox') input.checked = settings.get(input.name) === '1'
    else input.value = settings.get(input.name) || ''
  }
  controls.department.value = segments[1] || settings.get('department') || ''
  controls.category.value = segments[2] || settings.get('category') || ''
  search.value = settings.get('q') || ''

  function update(page = 1) {
    for (const option of controls.category.options) {
      option.hidden = !!(controls.department.value && option.value && controls.department.value !== option.dataset.parent)
    }
    const params = new URLSearchParams(new FormData(form))
    for (const key of [...params.keys()]) if (!params.get(key)) params.delete(key)
    if (search.value.trim()) params.set('q',search.value.trim())
    const results = searchRows(rows, Object.fromEntries(params))
    const total = Math.ceil(results.length/pageSize)
    page = Math.min(total, Math.max(1, Math.floor(page) || 1))
    if (page > 1) params.set('page',String(page))
    if (!isRoot) {
      params.delete('department')
      params.delete('category')
    }
    history.replaceState(null,'',location.pathname+(params.size ? '?' + params : ''))
    document.getElementById('count').textContent = results.length + (results.length === 1 ? ' product' : ' products')
    document.getElementById('empty').hidden = !!results.length
    grid.replaceChildren(...results.slice((page-1)*pageSize,page*pageSize).map(row => row.node))
    pages.replaceChildren()
    if (total > 1) {
      for (const n of [page-1,page,page+1]) {
        if (n < 1 || n > total) continue
        const btn = element('button','btn outline',n===page ? 'Page ' + page + ' of ' + total : n < page ? 'Previous' : 'Next')
        btn.disabled = n === page
        btn.onclick = () => { update(n); grid.scrollIntoView({block:'start'}) }
        pages.append(btn)
      }
    }
  }
  const panel = open => {
    form.classList.toggle('expanded',open)
    toggle.setAttribute('aria-expanded',String(open))
  }
  toggle.onclick = () => panel(!form.classList.contains('expanded'))
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && form.classList.contains('expanded')) { panel(false); toggle.focus() }
  })
  form.onsubmit = event => { event.preventDefault(); panel(false); update() }
  form.onreset = event => { event.preventDefault(); location.assign(listPath('/products/')) }
  function change(event) {
    if (event.target.name === 'department') controls.category.value = ''
    if (!isRoot && ['department','category'].includes(event.target.name)) {
      const params = new URLSearchParams(new FormData(form))
      if (search.value) params.set('q',search.value)
      location.assign(listPath('/products/?'+params))
    } else update()
  }
  form.onchange = change
  controls.sort.onchange = change
  search.oninput = () => update()
  search.form.onsubmit = event => { event.preventDefault(); update() }
  update(Number(settings.get('page')))
}
