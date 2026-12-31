import { placeholder } from './services/catalogue.js'
import './style.css'
import { gallery } from './components/product-gallery.js'
import { cataloguePage } from './products.js'
import { imagePath } from './utils/dom.js'
import './contact.js'
import { listPath } from './enquiry.js'

const legacy = document.querySelector('#legacy')
if (legacy) {
  const { param,links } = JSON.parse(legacy.textContent)
  const params = new URLSearchParams(location.search)
  const path = new Map(links).get(param ? params.get(param) : '')
  if (param) params.delete(param)
  location.replace(listPath((path || '/404.html') + (params.size ? '?' + params : '')))
}

const panel = document.getElementById('products-dropdown')
const menu = document.getElementById('mobile-menu')
const hamburger = document.getElementById('mobile-menu-button')
const dropdown = document.getElementById('products-dropdown-button')
function showProducts(open) {
  panel.hidden = !open
  dropdown.setAttribute('aria-expanded',String(open))
}
function showMenu(open) {
  menu.classList.toggle('expanded',open)
  hamburger.setAttribute('aria-expanded',String(open))
  if (!open) showProducts(false)
}
dropdown.onclick = () => showProducts(panel.hidden)
hamburger.onclick = () => showMenu(!menu.classList.contains('expanded'))
document.addEventListener('click',event=>{
  if (!event.target.closest('.browse')) showProducts(false)
  if (!event.target.closest('#mobile-menu,#mobile-menu-button')) showMenu(false)
})
document.addEventListener('keydown',event=>{
  if (event.key !== 'Escape') return
  if (!panel.hidden) { showProducts(false); dropdown.focus() }
  else if (menu.classList.contains('expanded')) { showMenu(false); hamburger.focus() }
})

document.querySelector('[data-preferences]').onclick = () => {
  const icon = document.getElementById('silktide-cookie-icon')
  if (icon) icon.click()
  else location.assign('/cookie-policy.html')
}

document.addEventListener('error',event=>{
  const image = event.target
  if (!(image instanceof HTMLImageElement) || image.src.endsWith(placeholder.src)) return
  image.src = placeholder.src
  image.alt = placeholder.alt
},true)

if (document.getElementById('catalogue')) cataloguePage()
const photos = document.getElementById('gallery-data')
if (photos) gallery(JSON.parse(photos.textContent))
for (const img of document.querySelectorAll('img[data-hover]')) {
  const { src,alt } = img
  const link = img.closest('a')
  link.onmouseenter = () => {
    if (matchMedia('(hover:hover)').matches) {
      img.src = imagePath(img.dataset.hover)
      img.alt = img.dataset.hoverAlt
    }
  }
  link.onmouseleave = () => { img.src = src; img.alt = alt }
}
