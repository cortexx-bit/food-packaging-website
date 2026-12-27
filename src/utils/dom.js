export function element(tag, className = '', text = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}

export function imagePath(path) {
  return typeof path === 'string' && /^\/img\/(?:[\w -]+\/)*[\w .()-]+\.(?:jpe?g|webp|png|avif)$/i.test(path) ? path : '/img/box.png'
}

export function picture(data, className, lazy = true) {
  const img = element('img', className)
  img.alt = data.alt
  img.decoding = 'async'
  img.loading = lazy ? 'lazy' : 'eager'
  img.addEventListener('error', () => { img.src = '/img/box.png' }, { once: true })
  img.src = imagePath(data.src)
  return img
}

export function failed(container, retry) {
  const message = element('p', '', 'The catalogue could not be loaded. ')
  const button = element('button', 'underline', 'Try again')
  button.addEventListener('click', retry)
  message.append(button)
  container.replaceChildren(message)
}
