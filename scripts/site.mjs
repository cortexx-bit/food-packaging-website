import { readFileSync } from 'node:fs'
import { catalogue } from './data.mjs'
import { categoryUrl, departmentUrl, productImages, productUrl } from '../src/services/catalogue.js'
import { escape as e, json } from '../src/utils/html.js'
import { header, footer, visit, phone } from './layout.mjs'
import { home, listing, detail, form } from './storefront.mjs'

export function routes(db) {
  const pages = new Map([
    ['/', {title:db.site.name, render: () => home(db)}],
    ['/products/', {title:'All products', render: () => listing(db,{})}],
    ['/about.html',{title:'About us',render:()=>`<section class="wrap page narrow"><h1>About ${e(db.site.name)}</h1><p class="lead">${e(db.site.about)}</p>
      <a href="/products/" class="btn primary">Browse products</a></section>${visit(db.site)}`}],
    ['/contact.html',{title:'Contact us',render:() => {
      const {site} = db
      const map = db.mapsKey ? 'https://www.google.com/maps/embed/v1/place?key=' + encodeURIComponent(db.mapsKey) + '&q=' + encodeURIComponent(site.coordinates) : ''
      return `<section class="wrap page split"><div><h1>Contact us</h1><p class="lead">Ask about product sizes, availability, quotes or samples.</p>
        <p id="quote-list" hidden><a href="/enquiry.html">Request a quote for the products on my list</a></p>
        <p><a href="mailto:${e(site.email)}">${e(site.email)}</a></p><p><a href="${phone(site)}">${e(site.phone)}</a></p>
        <a class="btn outline" href="https://wa.me/${e(site.whatsapp)}">Chat on WhatsApp</a></div>${form()}</section>${visit(site,map)}`
    }}],
    ['/enquiry.html',{title:'My list',private:true,render: () => `<section class="wrap page"><h1>My list</h1>
      <noscript><p>Your list needs JavaScript. You can <a href="/contact.html">send an enquiry</a> with the products and quantities in your message.</p></noscript>
      <div class="split" id="enquiry" data-whatsapp="${e(db.site.whatsapp)}">
      <section><p>Request a quote for your selection. Our team will confirm prices and availability before you order.</p>
      <div id="items" aria-live="polite"></div><div class="actions"><a href="/products/">Continue shopping</a>
      <button class="under" id="clear" hidden>Clear list</button></div>
      <label class="check"><input type="checkbox" id="remember">Remember my list on this device</label>
      <p id="storage-note"></p><a class="btn outline" id="whatsapp" hidden target="_blank" rel="noopener">Send via WhatsApp</a>
      <details id="copy" hidden><summary>Copy product list</summary><textarea readonly rows="6" aria-label="List to copy"></textarea><button class="under">Copy to clipboard</button></details></section>
      <div id="send" hidden><h2>Request a quote</h2>${form(true)}</div></div></section>`}],
    ['/thank-you.html',{title:'Thank you',private:true,render:()=>`<section class="wrap page narrow"><h1>Thank you for your enquiry</h1><p>We’ll get back to you shortly.</p>
      <div class="actions"><a class="btn primary" href="/products/">View products</a><a href="https://wa.me/${e(db.site.whatsapp)}">WhatsApp</a></div></section>`}],
    ['/404.html',{title:'Page not found',private:true,render:()=>'<section class="wrap page"><h1>Page not found</h1><a href="/products/">Browse all products</a></section>'}]
  ])
  for (const [slug,title] of [['privacy','Privacy policy'],['cookie-policy','Cookie policy'],['terms-of-use','Terms of use']]) {
    pages.set('/'+slug+'.html',{title,render:()=>`<article class="wrap page legal">${readFileSync('templates/'+slug+'.html','utf8').replace(/\{\{(\w+)\}\}/g,(_,key)=>e(db.site[key]))}</article>`})
  }
  for (const department of db.departments) {
    pages.set(departmentUrl(department),{title:department.name,description:department.description,render:()=>listing(db,{department})})
    for (const category of db.categories.filter(c=>c.department===department.slug)) {
      pages.set(categoryUrl(category),{title:category.name,description:category.description,render:()=>listing(db,{department,category})})
    }
  }
  for (const product of db.products) {
    pages.set(productUrl(product),{title:product.name + ' · ' + product.sku,description:product.short_description,product,render:()=>detail(db,product)})
  }

  // Legacy query strings stay resolvable without an additional network request.
  const legacy = (param, links) => ({title:'Catalogue',private:true,render:()=>`<div class="wrap page"><h1>Browse the catalogue</h1>
    <a href="/products/">View all products</a><script id="legacy" type="application/json">${json({param,links})}</script></div>`})
  pages.set('/products.html', legacy('', [['','/products/']]))
  pages.set('/category.html',legacy('name',db.categories.map(c=>[c.slug,categoryUrl(c)])))
  pages.set('/product.html',legacy('id',db.products.filter(p=>p.model_number).map(p=>[p.model_number,productUrl(p)])))
  return pages
}

export const paths = (pages=routes(catalogue())) => [...pages].filter(([,p])=>!p.private).map(([path])=>path)
export const filename = path => path.slice(1) + (path.endsWith('/') ? 'index.html' : '')

export function render(shell, path, page, db) {
  const {site} = db
  const title = path === '/' ? page.title : page.title + ' | ' + site.name
  const url = site.origin + path
  const p = page.product
  const description = page.description || (path === '/' ? site.intro : page.title + ' · ' + site.name + ', ' + site.location)
  const image = site.origin + (p ? productImages(p).grid.src : site.hero)
  const metadata = `<title>${e(title)}</title>
    <meta name="description" content="${e(description)}">
    ${page.private ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${e(url)}">`}
    <meta property="og:site_name" content="${e(site.name)}">
    <meta property="og:title" content="${e(title)}">
    <meta property="og:description" content="${e(description)}">
    <meta property="og:url" content="${e(url)}">
    <meta property="og:type" content="${p ? 'product' : 'website'}">
    <meta property="og:image" content="${e(image)}">
    ${path === '/' ? `<script type="application/ld+json">${json({'@context':'https://schema.org','@type':'Organization',name:site.name,legalName:site.legalName,url,logo:site.logo && site.origin+site.logo})}</script>` : ''}
    ${p ? `<script type="application/ld+json">${json({'@context':'https://schema.org','@type':'Product', name:p.name,sku:p.sku,description,image,url})}</script>` : ''}`
  return shell.replace('<!-- metadata -->',()=>metadata).replace('<!-- storefront -->',()=>
    header(db) + '<main id="content">' + page.render() + '</main>' + footer(site))
}

export function extraFiles(db, pages) {
  const {site} = db
  const icons = [192,512].map(n=>({src:`/favicon/android-chrome-${n}x${n}.png`,sizes:n+'x'+n,type:'image/png'}))
  return {
    '/robots.txt': 'User-agent: *\nAllow: /\nSitemap: '+site.origin+'/sitemap.xml\n',
    '/favicon/site.webmanifest':json({name:site.name,short_name:site.name,icons,display:'standalone',theme_color:'#0b263c'}),
    '/sitemap.xml':`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths(pages).map(path => '<url><loc>' + e(site.origin + path) + '</loc></url>').join('\n')}
</urlset>`
  }
}
