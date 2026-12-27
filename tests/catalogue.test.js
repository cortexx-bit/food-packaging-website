import { test } from 'node:test'
import assert from 'node:assert/strict'
import { read } from '../scripts/site.mjs'
import { validate } from '../scripts/validate.mjs'
import { productUrl, contactUrl } from '../src/services/catalogue.js'
import { imagePath } from '../src/utils/dom.js'
const { products } = read('products')
const { categories } = read('categories')

test('catalogue, URLs and enquiry links', () => {
  validate(products, categories)
  for (const p of products) {
    assert.equal(new URL(productUrl(p), 'https://example.org').searchParams.get('id'), p.model_number)
    for (const sample of [true, false]) {
      const params = new URL(contactUrl(p, sample), 'https://example.org').searchParams
      assert.equal(params.get('sku'), p.sku)
      assert.equal(params.has('sample'), sample)
    }
  }
})
test('bad records fail validation', () => {
  for (const changes of [{sku:products[1].sku},{categories:['invalid']},{in_stock:'false'}]) {
    assert.throws(() => validate([{...products[0], ...changes}, ...products.slice(1)], categories))
  }
  assert.equal(imagePath('https://example.org/pic.jpg'), '/img/box.png')
  assert.equal(imagePath('/img/../file.png'), '/img/box.png')
})
