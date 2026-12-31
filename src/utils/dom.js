import { placeholder } from '../services/catalogue.js'

export function element(tag, className = '', text = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}

export function imagePath(path) {
  return typeof path === 'string' && /^\/img\/(?:[\w -]+\/)*[\w .()-]+\.(?:jpe?g|webp|png|avif)$/i.test(path) ? path : placeholder.src
}

export function picture(data, className) {
  const img = element('img', className)
  img.alt = data.alt
  img.decoding = 'async'
  img.loading = 'lazy'
  img.src = imagePath(data.src)
  return img
}
