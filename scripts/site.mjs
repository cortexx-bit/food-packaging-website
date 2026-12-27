import { readFileSync } from 'node:fs'
import { productUrl, categoryUrl, visible } from '../src/services/catalogue.js'

export const origin = 'https://kmzpackaging.co.uk'
export const read = file => JSON.parse(readFileSync('public/' + file + '.json', 'utf8'))
export const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll("'", '&#39;')

export function paths() {
  return ['/', '/products.html', '/about.html', '/contact.html', '/privacy.html', '/cookie-policy.html', '/terms-of-use.html',
    ...read('categories').categories.map(categoryUrl), ...read('products').products.filter(visible).map(productUrl)]
}
export function sitemap(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => '  <url><loc>' + escape(origin + url) + '</loc></url>').join('\n')}
</urlset>
`
}
export function siteHead(path, html) {
  const url = origin + (path === '/index.html' ? '/' : path)
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] || 'KMZ Packaging'
  return `<link rel="stylesheet" href="/cookie-banner/silktide-consent-manager.css">
    <script defer src="/cookie-banner/silktide-consent-manager.js"></script>
    <script defer src="/cookie-banner/config.js"></script>
    <meta property="og:title" content="${title}">
    <meta property="og:type" content="website">
    ${['/category.html','/product.html'].includes(path) ? '' : '<link rel="canonical" href="' + escape(url) + '">'}
    ${path === '/thank-you.html' ? '<meta name="robots" content="noindex">' : ''}`
}
