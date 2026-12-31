import { test, expect } from '@playwright/test'
import { catalogue } from '../../scripts/data.mjs'
import { categoryUrl, productUrl } from '../../src/services/catalogue.js'
import { listing } from '../../scripts/storefront.mjs'
import { basketKey } from '../../src/services/basket.js'

const db = catalogue()
test.beforeEach(async ({page})=>{
  await page.route('**/*',route => route.request().url().startsWith('http://127.0.0.1:4260/') ? route.continue() : route.abort())
  await page.addInitScript(()=> {
    try { localStorage.setItem('silktideCookieBanner_InitialChoice','1') } catch { /* browser storage unavailable */ }
  })
})

test('legacy URLs resolve to all products and categories',async ({page})=>{
  test.setTimeout(60000)
  for (const p of db.products.filter(p=>p.model_number)) {
    await page.goto('/product.html?id='+encodeURIComponent(p.model_number))
    await page.waitForURL('**'+productUrl(p))
    await expect(page.locator('#product-name')).toHaveText(p.name)
  }
  for (const c of db.categories) {
    await page.goto('/category.html?name='+c.slug)
    await page.waitForURL('**'+categoryUrl(c))
    await expect(page.locator('main h1')).toHaveText(c.name)
  }
  await page.goto('/product.html?id=unknown')
  await expect(page.locator('main h1')).toHaveText('Page not found')
})

test('search, URL filters and empty result recovery',async ({page})=>{
  await page.goto('/products/')
  await page.getByRole('searchbox').fill('HP10')
  await expect(page.locator('.product-card')).toHaveCount(1)
  await page.locator('select[name=category]').selectOption('burger-boxes')
  await expect(page.locator('#empty')).toBeVisible()
  await page.reload()
  await expect(page.locator('#empty')).toBeVisible()
  await page.getByRole('button',{name:'Clear all'}).click()
  await expect(page.locator('.product-card')).toHaveCount(Math.min(db.products.length,12))
  await page.locator('select[name=sort]').selectOption('za')
  await expect(page).toHaveURL(/sort=za/)
})

test('guest list, quantities, failed submission, retry and explicit clearing',async ({page})=>{
  await page.goto('/products/')
  const buttons = page.locator('[data-add]')
  const selected = await buttons.evaluateAll(nodes => nodes.slice(0,2).map(n => n.dataset.add))
  const skus = selected.map(id => db.products.find(p => p.id === id).sku)
  const first = buttons.first()
  await first.click()
  await first.click()
  await page.locator('[data-add]').nth(1).click()
  await expect(page.locator('[data-count]')).toHaveText('2')
  await page.reload()
  await page.locator('.list-link').click()
  await expect(page.locator('.line')).toHaveCount(2)
  await expect(page.locator('.counter input').first()).toHaveValue('2')
  await page.locator('.counter button').nth(1).click()
  await expect(page.locator('.counter input').first()).toHaveValue('3')
  const msg = new URL(await page.locator('#whatsapp').getAttribute('href')).searchParams.get('text')
  expect(msg).toContain('Quantity 3')
  await page.locator('#full-name').fill('Test customer')
  await page.locator('#email').fill('test@example.org')
  let count=0, data
  await page.route('http://127.0.0.1:4260/',async route=>{
    data = new URLSearchParams(route.request().postData())
    await route.fulfill({status:++count===1 ? 503 : 200,body:'received'})
  })
  await page.locator('[type=submit]').click()
  await expect(page.locator('#form-error')).toContainText('could not confirm')
  await expect(page.locator('.line')).toHaveCount(2)
  expect(data.get('form-name')).toBe('product-enquiry')
  expect(data.get('products')).toContain(skus[0])
  expect(data.get('products')).toContain('Quantity 3')
  expect(data.get('products')).toContain(skus[1])
  expect(await page.evaluate(key=>localStorage.getItem(key),basketKey)).not.toContain('customer')
  await page.locator('[type=submit]').click()
  await page.getByText('Clear submitted products').click()
  await expect(page.locator('[data-count]')).toHaveText('0')
})

test('unavailable lines and session storage preference',async ({page})=>{
  await page.goto('/')
  await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({version:1,items:[{product_id:'missing',quantity:2}]})),basketKey)
  await page.goto('/enquiry.html')
  await expect(page.locator('.line')).toContainText('Excluded')
  await expect(page.locator('#send')).toBeHidden()
  await page.locator('#remember').uncheck()
  expect(await page.evaluate(key=>localStorage.getItem(key),basketKey)).toBeNull()
  await page.reload()
  await expect(page.locator('.line')).toHaveCount(1)
  await page.locator('.line button').click()
  await expect(page.locator('#items')).toContainText('empty')
})

test('blocked storage still allows adding and reviewing items',async ({page})=>{
  await page.addInitScript(()=>{
    for (const name of ['localStorage','sessionStorage']) Object.defineProperty(window,name,{get(){ throw new Error('blocked') }})
  })
  await page.goto('/product/hp10-clamshell/')
  await page.locator('#product-quantity').fill('4')
  await page.locator('.purchase [data-add]').click()
  await page.getByRole('searchbox').fill('HP10')
  await page.getByRole('searchbox').press('Enter')
  await expect(page.locator('#count')).toContainText('1 product')
  await page.locator('.list-link').click()
  await expect(page.locator('.counter input')).toHaveValue('4')
  await expect(page.locator('#storage-note')).toContainText('blocked')
})

test('mobile filtering, contact shortcut and clearing a list',async ({page})=>{
  await page.setViewportSize({width:320,height:690})
  await page.goto('/products/')
  await page.locator('#show-filters').click()
  await page.locator('select[name=category]').selectOption('burger-boxes')
  await page.getByRole('button',{name:'Show results'}).click()
  await expect(page.locator('#filters')).toBeHidden()
  await page.locator('[data-add]').first().click()
  await page.locator('footer a[href="/contact.html"]').click()
  await page.locator('#quote-list a').click()
  await expect(page.locator('.line')).toHaveCount(1)
  expect(await page.evaluate(()=>document.body.scrollWidth)).toBeLessThanOrEqual(320)
  page.on('dialog',dialog=>dialog.accept())
  await page.locator('#clear').click()
  await expect(page.locator('#send')).toBeHidden()
  await expect(page.locator('#items')).toContainText('empty')
})

test('catalogue outage preserves list and long WhatsApp enquiries can be copied',async ({page})=>{
  const p = db.products[0]
  await page.goto('/')
  await page.evaluate(([key,id])=>localStorage.setItem(key,JSON.stringify({version:1,items:[{product_id:id,quantity:2}]})),[basketKey,p.id])
  let requests = 0
  await page.route('**/products.json',route => ++requests === 1 ? route.abort() :
    route.fulfill({json:{products:[{...p,name:'Long product '.repeat(160)}]}}))
  await page.goto('/enquiry.html')
  await page.getByRole('button',{name:'Try again'}).click()
  await expect(page.locator('#copy textarea')).toBeVisible()
  await expect(page.locator('#copy textarea')).toHaveValue(/Quantity 2/)
  await expect(page.locator('#whatsapp')).toHaveAttribute('href','https://wa.me/'+db.site.whatsapp)
})

test('preview rejects local form posts and serves static product details', async ({request}) => {
  for (const url of ['/','/thank-you.html']) {
    const response = await request.post(url)
    expect(response.status()).toBe(405)
  }
  const p = db.products[0]
  const response = await request.get(productUrl(p))
  expect(await response.text()).toContain(p.sku)
})

test('a second department can be filtered and paged without changing the real catalogue',async ({page})=>{
  const sample = {
    ...db,
    departments:[...db.departments,{name:'Grocery',slug:'grocery'}],
    categories:[...db.categories,{name:'Pasta',slug:'pasta',department:'grocery'}],
    products:[...db.products,...Array.from({length:25},(_,i)=>({
      ...db.products[0],id:'demo-'+i,slug:'demo-'+i,sku:'DEMO-'+i,name:'Pasta '+i,
      categories:['pasta'],pack:{quantity:6,size:500,unit:'g',selling_unit:'case'},special_offer:i===0
    }))]
  }
  await page.route('**/products/?*',async route=>{
    const response = await route.fetch()
    const html = await response.text()
    const body = html.replace(/<main id="content">.*?<\/main>/s,()=>'<main id="content">'+listing(sample,{})+'</main>')
    await route.fulfill({response,body})
  })
  await page.goto('/products/?department=grocery')
  await expect(page.locator('#count')).toHaveText('25 products')
  await expect(page.locator('.product-card')).toHaveCount(12)
  await page.getByRole('button',{name:'Next'}).click()
  await page.reload()
  await expect(page.getByRole('button',{name:'Page 2 of 3'})).toBeVisible()
  await page.getByRole('button',{name:'Next'}).click()
  await expect(page.locator('.product-card')).toHaveCount(1)
  await page.locator('input[name=offers]').check()
  await expect(page.locator('.product-card')).toContainText('DEMO-0')
  await expect(page.locator('.product-card')).toContainText('case · 6 × 500 g')
})

test('a saved item with no photos uses the branded placeholder',async ({page})=>{
  const p = {...db.products[0],images:undefined}
  await page.route('**/products.json',route=>route.fulfill({json:{products:[p]}}))
  await page.goto('/')
  await expect(page).toHaveTitle(db.site.name)
  for (const logo of ['header','footer']) {
    await expect(page.locator(logo+' .wordmark img')).toHaveAttribute('alt',db.site.name)
  }
  await page.evaluate(([key,id])=>localStorage.setItem(key,JSON.stringify({version:1,items:[{product_id:id,quantity:1}]})),[basketKey,p.id])
  await page.goto('/enquiry.html')
  const image = page.locator('.line img')
  await expect(image).toHaveAttribute('src','/img/image-placeholder.png')
  await expect(image).toHaveAttribute('alt','Product image coming soon')
  await expect.poll(()=>image.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0)
})
