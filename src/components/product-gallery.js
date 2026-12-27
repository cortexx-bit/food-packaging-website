import { element, imagePath, picture } from '../utils/dom.js'

export function gallery(product) {
  const images = product.images.gallery_images?.length ? product.images.gallery_images : [product.images.grid_image]
  const preview = document.querySelector('#main-product-image')
  const zoom = document.querySelector('#main-image-link')
  const row = document.querySelector('#thumbnail-container')
  let index = 0

  function select(i) {
    index = i
    const image = images[i]
    zoom.href = preview.src = imagePath(image.src)
    preview.alt = image.alt
    buttons.forEach((button, n) => button.setAttribute('aria-pressed', String(i === n)))
  }
  const buttons = images.map((image, i) => {
    const button = element('button', 'thumbnail')
    button.type = 'button'
    const small = image.thumbnail || image.src.replace(/\/(?!.*\/)/, '/small/')
    const thumb = picture({src: small, alt: image.alt}, 'w-full h-full object-contain')
    thumb.onerror = () => {
      thumb.onerror = null
      thumb.src = imagePath(image.src)
    }
    button.append(thumb)
    button.addEventListener('click', () => select(i))
    return button
  })
  row.replaceChildren(...buttons)
  select(0)
  zoom.onclick = async event => {
    event.preventDefault()
    try {
      const [{ Fancybox }] = await Promise.all([
        import('@fancyapps/ui/dist/fancybox/index.js'),
        import('@fancyapps/ui/dist/fancybox/fancybox.css')
      ])
      Fancybox.show(images.map(image => ({
        src: imagePath(image.src), type: 'image', alt: image.alt
      })), { startIndex: index })
    } catch {
      window.location.assign(zoom.href)
    }
  }
}
