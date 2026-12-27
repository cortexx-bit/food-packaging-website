import './style.css'
import { categoryUrl, getCategories } from './services/catalogue.js'
import { element } from './utils/dom.js'

for (const id of ['mobile-menu', 'mobile-products-dropdown', 'products-dropdown']) {
  const panel = document.getElementById(id)
  const button = document.querySelector(`[aria-controls="${id}"]`)
  if (!panel || !button) continue
  const close = () => {
    panel.classList.add('hidden')
    button.setAttribute('aria-expanded', 'false')
  }
  button.addEventListener('click', () => {
    button.setAttribute('aria-expanded', String(!panel.classList.toggle('hidden')))
  })
  document.addEventListener('click', e => {
    if (!panel.contains(e.target) && !button.contains(e.target)) close()
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.classList.contains('hidden')) {
      close()
      if (id !== 'mobile-products-dropdown') button.focus()
    }
  })
}

getCategories().then(categories => {
  for (const menu of document.querySelectorAll('[data-categories]')) {
    for (const category of categories) {
      const link = element('a', 'block px-4 py-2 hover:underline', category.name)
      link.href = categoryUrl(category)
      menu.append(link)
    }
  }
}).catch(() => { /* The static View All link remains available. */ })
