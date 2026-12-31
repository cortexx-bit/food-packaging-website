import { icon, escape as e } from '../src/utils/html.js'
import { categoryUrl, departmentUrl } from '../src/services/catalogue.js'

export const phone = site => 'tel:' + site.phone.replace(/[ ()-]/g, '')
export const directions = site => 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(site.coordinates)
const logo = site => `<a class="wordmark" href="/">${site.logo
  ? `<img src="${e(site.logo)}" alt="${e(site.name)}" ${site.logo === '/img/atlas-logo.jpg' ? 'srcset="/favicon/android-chrome-192x192.png 1x, /favicon/android-chrome-512x512.png 2x"' : ''}>`
  : `<b>${e(site.name)}</b>`}<i class="sr-only"> home</i></a>`

export function header({site, departments, categories}) {
  const links = departments.map(d => `<section><a href="${departmentUrl(d)}">${e(d.name)}</a>
    ${categories.filter(c => c.department === d.slug).map(c => `<a href="${categoryUrl(c)}">${e(c.name)}</a>`).join('')}</section>`).join('')
  return `<header class="mast">
    <div class="utility"><div class="wrap row"><a href="/contact.html#visit">${icon('pin')} ${e(site.location)} warehouse</a>
    <span>${e(site.announcement || site.hours)}</span><a href="${phone(site)}">${icon('phone')} ${e(site.phone)}</a>
    <a class="chat" href="https://wa.me/${e(site.whatsapp)}">${icon('chat')} WhatsApp</a></div></div>
    <div class="wrap bar">${logo(site)}
      <form role="search" class="search" action="/products/">
        <input name="q" type="search" aria-label="Search products" placeholder="Product, brand or SKU">
        <button aria-label="Search">${icon('search')}</button>
      </form>
      <button class="mobile" id="mobile-menu-button" aria-label="Menu" aria-expanded="false" aria-controls="mobile-menu">${icon('menu')}</button>
      <nav id="mobile-menu" aria-label="Main">
        <div class="browse">
          <button id="products-dropdown-button" aria-controls="products-dropdown" aria-expanded="false">Products ${icon('down')}</button>
          <div id="products-dropdown" hidden><a href="/products/">View all products ${icon('arrow')}</a>${links}</div>
        </div>
        <a href="/about.html">About</a><a href="/contact.html">Contact</a>
      </nav>
      <a href="/enquiry.html" class="list-link">${icon('bag')} My list <b data-count>0</b></a>
    </div>
  </header>`
}

export function visit(site, embed = false) {
  return `<section class="wrap visit" id="visit">
    <div><span class="kicker">Visit us</span><h2>${e(site.location)} warehouse</h2>
    <p>${e(site.address)}</p>
    <p>${site.hours ? e(site.hours) : 'Please call to confirm opening hours before travelling.'}</p>
    <div class="actions"><a class="btn primary" id="directions" href="${directions(site)}" rel="noopener" target="_blank">Get directions ${icon('arrow')}</a>
    <a href="${phone(site)}">${icon('phone')} ${e(site.phone)}</a></div></div>
    <img width="480" height="320" loading="lazy" src="/img/about-us-unloading-640.webp" alt="Unloading packaging at the warehouse">
    ${embed ? `<iframe id="google-map" hidden loading="lazy" title="Warehouse location" referrerpolicy="strict-origin-when-cross-origin" data-embed="${e(embed)}"></iframe>` : ''}
  </section>`
}

export function footer(site) {
  return `<footer class="bottom"><div class="wrap">
    <section>${logo(site)}<p>${e(site.address)}</p></section>
    <nav aria-label="Footer"><a href="/products/">All products</a><a href="/about.html">About us</a><a href="/contact.html">Contact us</a><a href="/enquiry.html">My list</a></nav>
    <section><a href="mailto:${e(site.email)}">${e(site.email)}</a><a href="${phone(site)}">${e(site.phone)}</a><a href="https://wa.me/${e(site.whatsapp)}">Chat on WhatsApp</a><button data-preferences>Privacy preferences</button></section>
    <div class="legal-links"><small>© ${new Date().getFullYear()} ${e(site.name)} · ${e(site.legalName)} · Company ${e(site.companyNumber)} · VAT ${e(site.vatNumber)}</small>
    <a href="/privacy.html">Privacy</a><a href="/cookie-policy.html">Cookies</a><a href="/terms-of-use.html">Terms</a></div>
    </div></footer><div id="toast" role="status"></div>`
}
