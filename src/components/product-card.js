import { escape as e, icon } from '../utils/html.js'
import { packLabel, productImages, productUrl, visible } from '../services/catalogue.js'

export const brandName = (p, db) => db.brands.find(b => b.slug === p.brand)?.name || ''
export function addButton(p) {
  return visible(p) ? `<button class="add" data-add="${e(p.id)}" aria-label="Add to list · ${e(p.name)} · ${e(p.sku)}">${icon('plus')} Add to list</button>` : '<span class="unavailable">Unavailable</span>'
}
export function card(p, db) {
  const {grid:image, gallery} = productImages(p)
  const hover = gallery.find(photo => photo.src !== image.src)
  const categories = db.categories.filter(c => p.categories.includes(c.slug))
  const brand = brandName(p, db)
  const keywords = [p.name, p.sku, p.model_number, brand, packLabel(p), ...categories.map(c => c.name)].join(' ')
  const capacity = p.attributes?.find(a => a.name === 'Capacity (ml)')?.value
  const label = packLabel(p) || (capacity && capacity + ' ml')
  return `<article class="product-card" data-keywords="${e(keywords)}" data-name="${e(p.name)}" data-offer="${!!p.special_offer}"
    data-departments="${e(categories.map(c => c.department).join(' '))}" data-categories="${e(p.categories.join(' '))}"
    data-brand="${e(p.brand)}" data-availability="${e(p.availability)}">
    <a href="${productUrl(p)}">
      <div class="photo">${p.special_offer ? '<strong class="badge">Special offer</strong>' : ''}
      <img class="product-card-image" width="400" height="400" loading="lazy" decoding="async"
        src="${e(image.src)}" alt="${e(image.alt)}" ${hover ? `data-hover="${e(hover.src)}" data-hover-alt="${e(hover.alt)}"` : ''}></div>
      <small>${e(p.sku)}</small>
      <h3>${e(p.name)}</h3>
      <span>${e([brand, label, p.availability==='enquire' && 'Check availability'].filter(Boolean).join(' · '))}</span>
    </a>
    ${addButton(p)}
  </article>`
}
