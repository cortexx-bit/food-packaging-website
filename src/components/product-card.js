import { element, picture, imagePath } from '../utils/dom.js'
import { productUrl } from '../services/catalogue.js'

export function productCard(product) {
  const link = element('a', 'block p-6 rounded-lg shadow-md hover:shadow-xl border border-gray-200')
  link.href = productUrl(product)
  const { grid_image: grid, gallery_images: gallery } = product.images
  const img = picture(grid, 'product-card-image aspect-square w-full object-cover rounded-lg mb-4')
  img.width = img.height = 400
  if (gallery?.length) {
    for (const [event, data] of [['mouseenter', gallery[0]], ['mouseleave', grid]]) {
      link.addEventListener(event, () => {
        img.src = imagePath(data.src)
        img.alt = data.alt
      })
    }
  }
  link.append(img, element('h2', 'text-xl font-bold', product.name),
    element('p', 'my-3 text-sm', product.short_description),
    element('span', 'text-xs', product.sku), element('span', 'float-right underline', 'Details'))
  return link
}
