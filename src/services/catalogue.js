const requests = new Map()

function collection(name) {
  if (!requests.has(name)) {
    const request = fetch(`/${name}.json`)
      .then(async response => {
        if (!response.ok) throw new Error('Catalogue request failed')
        const data = await response.json()
        if (!Array.isArray(data[name])) throw new Error('Invalid catalogue')
        return data[name]
      })
      .catch(error => {
        requests.delete(name)
        throw error
      })
    requests.set(name, request)
  }
  return requests.get(name)
}

export const getProducts = () => collection('products')
export const getCategories = () => collection('categories')
export const visible = product => product.in_stock === true && Boolean(product.model_number?.trim())
export const productUrl = product => '/product.html?id=' + encodeURIComponent(product.model_number)
export const categoryUrl = category => '/category.html?name=' + encodeURIComponent(category.slug)
export function contactUrl(product, sample = false) {
  const params = new URLSearchParams({ sku: product.sku })
  if (sample) params.set('sample', 'true')
  return '/contact.html?' + params
}
