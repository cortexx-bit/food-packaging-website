import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from '../scripts/data.mjs'
import { validate } from '../scripts/validate.mjs'
import { productUrl, contactUrl, searchRows, packLabel } from '../src/services/catalogue.js'
import { imagePath } from '../src/utils/dom.js'
import { card } from '../src/components/product-card.js'
import { decodeList, encodeList, resolveList, formatList } from '../src/services/basket.js'
import { routes, render } from '../scripts/site.mjs'
import { parseFragment } from 'parse5'
const db = catalogue()
const {products} = db

test('catalogue, routes, static metadata and enquiry links', () => {
  validate(db)
  const pages = routes(db)
  for (const p of products) {
    const path = productUrl(p)
    const html = render('<!-- metadata --><!-- storefront -->',path,pages.get(path),db)
    assert(html.includes(db.site.origin+path))
    assert(html.includes('application/ld+json'))
    for (const sample of [true, false]) {
      const params = new URL(contactUrl(p, sample), 'https://example.org').searchParams
      assert.equal(params.get('sku'), p.sku)
      assert.equal(params.has('sample'), sample)
    }
  }
})

test('confirmed packaging specifications remain consistent', () => {
  const field = (sku, label) => products.find(p => p.sku === sku).attributes.find(a => a.name === label).value
  assert.equal(field('KMZ-TC-HP10-TY','Material'),'Bagasse')
  assert.equal(field('KMZ-TC-FC-MED','Capacity (ml)'),'900')
})

test('bad records fail validation', () => {
  for (const changes of [{sku:products[1].sku},{categories:['invalid']},{availability:'false'},{pack:{quantity:0}},{brand:'unknown'},{id:products[1].id}]) {
    assert.throws(() => validate({...db,products:[{...products[0], ...changes}, ...products.slice(1)]}))
  }
  assert.equal(imagePath('https://example.org/pic.jpg'), '/img/image-placeholder.png')
  assert.equal(imagePath('/img/../file.png'), '/img/image-placeholder.png')
})

test('encoding survives quotation marks and markup', () => {
  const p = {...products[0], name:'6" <b>burger</b> & box'}
  const [node] = parseFragment(card(p,db)).childNodes
  assert.equal(node.attrs.find(a=>a.name==='data-name').value,p.name)
  assert(card(p,db).includes('&lt;b&gt;burger&lt;/b&gt;'))
})

test('pack sizes, search filters and sorting work across departments', () => {
  assert.equal(packLabel({pack:{quantity:24,size:330,unit:'ml',selling_unit:'case'}}),'case · 24 × 330 ml')
  const rows = ['Cola 10','Cola 2'].map(name=>({name, keywords:name+' DX',brand:'cola',categories:'drinks',departments:'food',offer:'true',availability:'available'}))
  assert.equal(searchRows(rows,{sort:'az',q:'DX cola',offers:'1',brand:'cola',department:'food',category:'drinks',available:'1'})[0].name,'Cola 2')
  assert.deepEqual(searchRows(rows,{brand:'other'}),[])
})

test('list storage rejects bad data, persists IDs only and omits unavailable lines', () => {
  const p = products[0]
  const items = new Map([[p.id,3],['gone',1],[products[1].id,2]])
  assert.deepEqual(decodeList(encodeList(items)),items)
  assert.equal(decodeList('broken').size,0)
  assert.equal(decodeList(encodeList(new Map([['bad',-1],['other',0.5]]))).size,0)
  assert(!encodeList(items).includes(p.name))
  const lines = resolveList(items,[p,{...products[1],availability:'unavailable'}])
  assert.equal(lines.filter(r=>r.available).length,1)
  assert.equal(formatList(lines),p.sku+' | '+p.name+' | '+(packLabel(p) || 'Pack size to confirm')+' | Quantity 3')
})

test('products without photos use the placeholder across the storefront', () => {
  for (const images of [undefined, null, {}, {grid_image:{src:''}, gallery_images:[]}]) {
    const p = {...products[0], images, featured:true}
    const sample = {...db, products:[p]}
    validate(sample)
    const pages = routes(sample)
    for (const path of ['/', '/products/', productUrl(p)]) {
      const html = render('<!-- metadata --><!-- storefront -->',path,pages.get(path),sample)
      assert(html.includes('src="/img/image-placeholder.png"'))
      if (path === productUrl(p)) {
        assert(html.includes('content="'+db.site.origin+'/img/image-placeholder.png"'))
        assert(!html.includes('id="main-image-link"'))
      }
    }
  }
})

test('gallery-only products use their first photo and real images still require alt text', () => {
  const img = {src:'/img/takeaway.webp',alt:'Takeaway box'}
  const p = {...products[0],images:{gallery_images:[img]}}
  validate({...db,products:[p]})
  assert(card(p,db).includes('src="'+img.src+'"'))
  const broken = {...p,images:{grid_image:{src:img.src}}}
  assert.throws(()=>validate({...db,products:[broken]}), /Missing alt/)
})
