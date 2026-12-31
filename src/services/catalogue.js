export const placeholder = { src:'/img/image-placeholder.png', alt:'Product image coming soon' }

// Decap can omit the images object or save an empty catalogue image.
export function productImages(product) {
  const images = product.images
  const gallery = images?.gallery_images || []
  const grid = images?.grid_image?.src ? images.grid_image : gallery[0] || placeholder
  return { grid, gallery }
}

export const visible = product => product.availability !== 'unavailable'
export const productUrl = product => '/product/' + product.slug + '/'
export const departmentUrl = department => '/products/' + department.slug + '/'
export const categoryUrl = category => '/products/' + category.department + '/' + category.slug + '/'
export function contactUrl(product, sample = false) {
  const params = new URLSearchParams({ sku: product.sku })
  if (sample) params.set('sample', 'true')
  return '/contact.html?' + params
}

export function packLabel(product) {
  const { quantity, size, unit, selling_unit } = product.pack || {}
  const measurement = size && unit ? size + ' ' + unit : ''
  const contents = [quantity, measurement].filter(Boolean).join(' × ')
  return [selling_unit, contents].filter(Boolean).join(' · ')
}

export function searchRows(rows, filter) {
  const words = (filter.q || '').trim().toLowerCase().split(/\s+/)
  const matches = rows.filter(row =>
    words.every(word => row.keywords.toLowerCase().includes(word)) &&
    (!filter.department || row.departments.split(' ').includes(filter.department)) &&
    (!filter.category || row.categories.split(' ').includes(filter.category)) &&
    (!filter.brand || filter.brand === row.brand) &&
    (!filter.available || row.availability === 'available') &&
    (!filter.offers || row.offer === 'true'))
  if (['az','za'].includes(filter.sort)) {
    const direction = filter.sort === 'az' ? 1 : -1
    matches.sort((a,b) => direction * a.name.localeCompare(b.name, 'en-GB', {numeric:true}))
  }
  return matches
}
