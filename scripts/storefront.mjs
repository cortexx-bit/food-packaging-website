import { icon, escape as e, json } from '../src/utils/html.js'
import { categoryUrl, departmentUrl, contactUrl, visible, packLabel, productImages, placeholder } from '../src/services/catalogue.js'
import { card, addButton, brandName } from '../src/components/product-card.js'
import { visit } from './layout.mjs'

const breadcrumb = tail => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><a href="/products/">Products</a>${tail}</nav>`

function collection(db, title, products) {
  if (!products.length) return ''
  return `<section class="wrap shelf"><div class="between"><h2>${title}</h2>
    <a class="more" href="/products/">View all products ${icon('arrow')}</a></div>
    <div class="cards">${products.slice(0,4).map(p => card(p,db)).join('')}</div></section>`
}

export function home(db) {
  const {site,products,categories,departments} = db
  const available = products.filter(visible)
  const groups = departments.length > 1 ? departments : categories
  const tiles = groups.map(group => {
    const ids = group.department ? [group.slug] : categories.filter(c => c.department === group.slug).map(c => c.slug)
    const members = available.filter(p => p.categories.some(id => ids.includes(id)))
    if (!members.length) return ''
    const illustrated = members.find(p => productImages(p).grid.src !== placeholder.src)
    const photo = illustrated && productImages(illustrated)
    const image = group.image || photo?.gallery[0]?.thumbnail || photo?.grid.src || placeholder.src
    return `<a href="${group.department ? categoryUrl(group) : departmentUrl(group)}">
      <h3>${e(group.name)}</h3><span>${icon('arrow')}</span>
      <img width="200" height="200" src="${e(image)}" ${image === placeholder.src ? 'class="coming-soon"' : ''} alt=""></a>`
  }).join('')
  return `<section class="hero">
    <div class="wrap"><div class="hero-copy"><span class="kicker">${e(site.name)} · ${e(site.location)}</span>
      <h1>${e(site.headline)} <em>${e(site.highlight)}</em></h1>
      <p>${e(site.intro)}</p>
      <div class="actions"><a href="/products/" class="btn gold">Browse products ${icon('arrow')}</a><a href="#visit">${icon('pin')} Find us</a></div></div></div>
      <picture>${site.hero === '/img/takeaway.webp' ? '<source media="(max-width: 680px)" srcset="/img/takeaway-720.webp">' : ''}
        <img src="${e(site.hero)}" width="1536" height="1024" fetchpriority="high" alt="${e(site.hero_alt)}">
      </picture>
    </section>
    <section class="wrap shelf groups"><div class="between"><h2>Shop by ${departments.length > 1 ? 'department' : 'category'}</h2>
      <a class="more" href="/products/">All products ${icon('arrow')}</a></div>
      <div class="tiles">${tiles}</div></section>
    ${collection(db,'Special offers',available.filter(p => p.special_offer))}
    ${collection(db,'Popular products',available.filter(p => p.featured))}
    ${visit(site)}`
}

const options = rows => rows.map(r => `<option value="${e(r.slug)}" data-parent="${e(r.department)}">${e(r.name)}</option>`).join('')

export function listing(db, route) {
  const category = route.category
  const department = route.department
  const items = db.products.filter(p => category ? p.categories.includes(category.slug) :
    !department || db.categories.some(c => c.department === department.slug && p.categories.includes(c.slug)))
  const title = category?.name || department?.name || 'All products'
  return `<div class="wrap page" id="catalogue">
    ${breadcrumb(category ? `<a href="${departmentUrl(department)}">${e(department.name)}</a>` : '')}
    <h1>${e(title)}</h1><p class="lead">${e(category?.description || department?.description || 'Select products for your list and request a quote from our team.')}</p>
    <div class="catalogue-layout">
    <button class="mobile btn outline" id="show-filters" aria-controls="filters" aria-expanded="false">${icon('filter')} Filters</button>
    <form id="filters" class="filters">
      <div class="between"><h2>Filters</h2><button type="reset" class="under">Clear all</button></div>
      <label>Department<select name="department"><option value="">All departments</option>${options(db.departments)}</select></label>
      <label>Category<select name="category"><option value="">All categories</option>${options(db.categories)}</select></label>
      <label>Brand<select name="brand"><option value="">All brands</option>${options(db.brands)}</select></label>
      <label class="check"><input type="checkbox" name="available" value="1">In stock</label>
      <label class="check"><input type="checkbox" name="offers" value="1">Special offers</label>
      <button class="mobile btn primary" type="submit">Show results</button>
    </form>
    <section><div class="between results"><span id="count" role="status">${items.length} products</span>
      <select name="sort" form="filters" aria-label="Sort products"><option value="">Recommended</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select>
    </div>
    <h2 class="sr-only">Products</h2>
    <div id="products-grid" class="cards">${items.map(p => card(p, db)).join('')}</div>
    <div id="empty" class="panel" hidden>No products match your selection. <a href="/products/">Clear filters</a></div>
    <nav id="pages" aria-label="Catalogue pages"></nav></section></div></div>`
}

export function detail(db, p) {
  const categories = db.categories.filter(c => p.categories.includes(c.slug))
  const {grid,gallery} = productImages(p)
  const pictures = gallery.length ? gallery : [grid]
  const main = pictures[0]
  const photo = `<img id="main-product-image" width="680" height="680" src="${e(main.src)}" alt="${e(main.alt)}" fetchpriority="high">`
  const related = db.products.filter(other => other.id !== p.id && visible(other) && p.categories.some(id => other.categories.includes(id)))
  return `<div class="wrap page">
    ${breadcrumb(`<a href="${categoryUrl(categories[0])}">${e(categories[0].name)}</a>`)}
    <div class="detail">
    <section aria-label="Product photos">${main.src === placeholder.src ? photo : `
      <a id="main-image-link" href="${e(main.src)}">${photo}</a>
      <div id="thumbnail-container"></div>
      <script id="gallery-data" type="application/json">${json(pictures)}</script>`}
    </section>
    <section><span class="kicker">${e([brandName(p,db),p.sku].filter(Boolean).join(' · '))}</span>
      <h1 id="product-name">${e(p.name)}</h1>
      <strong>${e(packLabel(p))}</strong><p>${e(p.full_description)}</p>
      ${p.availability === 'enquire' ? '<p>Contact us to confirm availability.</p>' : ''}
      ${p.special_offer ? '<strong>Special offer · Request current pricing</strong>' : ''}
      <div class="purchase">${visible(p) ? '<label>Quantity <input type="number" min="1" required step="1" value="1" id="product-quantity"></label>' : ''}${addButton(p)}</div>
      <div class="actions"><a id="request-quote-btn" href="${e(contactUrl(p))}">Request a quote</a>
      ${p.sample_available && visible(p) ? `<a id="request-sample-btn" href="${e(contactUrl(p,true))}">Request a free sample</a>` : ''}
      <a href="https://wa.me/${e(db.site.whatsapp)}?text=${encodeURIComponent('Enquiry about ' + p.sku)}">WhatsApp</a></div>
      ${p.attributes?.length ? `<h2>Specifications</h2><dl>${p.attributes.map(a => `<div><dt>${e(a.name)}</dt><dd>${e(a.value)}</dd></div>`).join('')}</dl>` : ''}
      <p class="tags">${categories.map(c=>`<a href="${categoryUrl(c)}">${e(c.name)}</a>`).join(' · ')}</p>
    </section></div></div>${collection(db,'Related products',related)}`
}

export function form(basket = false) {
  const field = (name, label, type='text', required=true) => `<label>${label}${required ? '' : ' (optional)'}<input type="${type}" name="${name}" id="${name}" ${required ? 'required' : ''}></label>`
  const name = basket ? 'product-enquiry' : 'contact'
  return `<form name="${name}" id="contact-form" method="POST" action="/thank-you.html" data-netlify="true" netlify-honeypot="bot-field" class="contact-form panel">
    <input type="hidden" name="form-name" value="${name}"><input type="hidden" name="bot-field">
    ${field('full-name','Full name')}${field('email','Email','email')}${field('telephone','Telephone','tel',false)}${field('company-name','Company','text',false)}
    ${basket ? '<textarea name="products" hidden readonly></textarea>' : field('email-title','Subject')}
    <label>Message${basket ? ' (optional)' : ''}<textarea rows="4" name="message" ${basket ? '' : 'required'}></textarea></label>
    <p>We’ll use these details to respond to your enquiry. <a href="/privacy.html">Privacy policy</a></p>
    <button class="btn primary" type="submit">Send enquiry ${icon('arrow')}</button>
    <div role="alert" id="form-error"></div></form>`
}
