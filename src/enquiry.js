import { element, picture } from './utils/dom.js'
import { basket, encodeList, resolveList, formatList, validQuantity } from './services/basket.js'
import { packLabel, productImages, productUrl } from './services/catalogue.js'

const byId = id => document.getElementById(id)
const list = basket()
let timer
function notice(message, link = false) {
  const node = byId('toast')
  node.replaceChildren(message)
  if (link) {
    const anchor = element('a','','View list')
    anchor.href = '/enquiry.html'
    node.append(anchor)
  }
  clearTimeout(timer)
  timer = setTimeout(() => node.replaceChildren(),4000)
}

// Carry only IDs and quantities in the fragment if both storage APIs are blocked.
export function listPath(path) {
  if (!list.temporary || !list.items.size) return path
  const url = new URL(path, location.href)
  const fragment = new URLSearchParams({temporaryList:encodeList(list.items)})
  if (url.hash) fragment.set('anchor',url.hash.slice(1))
  return url.pathname + url.search + '#' + fragment
}

list.subscribe(() => {
  document.querySelector('[data-count]').textContent = list.items.size
  if (byId('quote-list')) byId('quote-list').hidden = !list.items.size
})

document.addEventListener('click', event => {
  if (!list.temporary || !list.items.size || event.defaultPrevented) return
  const link = event.target.closest('a[href^="/"]:not([target])')
  if (!link || link.origin !== location.origin || link.pathname.startsWith('/img/')) return
  const href = link.getAttribute('href')
  link.href = listPath(href)
  setTimeout(() => link.setAttribute('href',href), 0)
},true)

document.querySelector('form.search').addEventListener('submit', event => {
  if (!list.temporary || byId('catalogue')) return
  event.preventDefault()
  const params = new URLSearchParams(new FormData(event.currentTarget))
  location.assign(listPath('/products/?'+params))
})

document.addEventListener('click', event => {
  const button = event.target.closest('[data-add]')
  if (!button) return
  const id = button.dataset.add
  const field = button.closest('.purchase')?.querySelector('input')
  if (field && !field.reportValidity()) return
  const quantity = (list.items.get(id) || 0) + (field ? field.valueAsNumber : 1)
  if (list.set(id,quantity)) notice('Added to your list',true)
  else notice('Enter a positive whole quantity.')
})

function line({id,product,quantity,available}) {
  const row = element('article','line')
  row.dataset.item = id
  const image = product && productImages(product).grid
  row.append(image ? picture(image,'') : element('span'))
  const summary = element('div')
  if (product) {
    const link = element('a','',product.name)
    link.href = productUrl(product)
    summary.append(link,element('small','',[product.sku,packLabel(product)].filter(Boolean).join(' · ')))
  } else summary.append(element('strong','',id))
  if (!available) summary.append(element('p','error','Unavailable. Excluded from your enquiry.'))
  const remove = element('button','under','Remove')
  remove.setAttribute('aria-label','Remove '+(product?.name || id))
  remove.onclick = () => {
    list.remove(id)
    document.querySelector('#items button, #items a')?.focus()
  }
  summary.append(remove)
  row.append(summary)
  if (available) {
    const counter = element('div','counter')
    const field = element('input')
    field.type = 'number'
    field.value = quantity
    field.min = '1'
    field.step = '1'
    field.required = true
    field.setAttribute('aria-label','Quantity for '+product.sku)
    field.onchange = () => {
      if (!validQuantity(field.valueAsNumber)) {
        field.value = quantity
        notice('Enter a positive whole quantity.')
        return
      }
      if (field.valueAsNumber !== quantity) list.set(id,field.valueAsNumber)
    }
    const step = n => {
      const button = element('button','',n>0 ? '+' : '−')
      button.setAttribute('aria-label',(n>0?'Increase ':'Decrease ')+product.sku)
      button.disabled = n<0 && quantity===1
      button.onclick = () => list.set(id,quantity+n)
      return button
    }
    counter.append(step(-1),field,step(1))
    row.append(counter)
  }
  return row
}

async function review(container) {
  const items = byId('items')
  const form = byId('contact-form')
  const remember = byId('remember')
  const wa = byId('whatsapp')
  const copy = byId('copy')
  const text = copy.querySelector('textarea')
  const clear = byId('clear')
  items.textContent = 'Loading your list…'
  let products
  try {
    const response = await fetch('/products.json',{cache:'no-cache'})
    if (!response.ok) throw Error()
    products = (await response.json()).products
    if (!Array.isArray(products)) throw Error()
  } catch {
    const retry = element('button','under','Try again')
    retry.onclick = () => review(container)
    items.replaceChildren('Unable to load the catalogue. Your list is safe. ',retry)
    return
  }
  list.subscribe(() => {
    const focus = document.activeElement?.getAttribute('aria-label')
    const rows = resolveList(list.items,products)
    items.replaceChildren(...rows.map(line))
    if (!rows.length) items.append(element('p','panel','Your list is empty. Add products from the catalogue to request a quote.'))
    if (focus) Array.from(items.querySelectorAll('[aria-label]')).find(el=>el.getAttribute('aria-label')===focus)?.focus()
    clear.hidden = !rows.length
    remember.checked = list.remembered
    remember.disabled = !list.persistent
    byId('storage-note').textContent = list.temporary ? 'Storage is blocked. Keep this page open while you prepare your enquiry.' :
      list.remembered ? 'Saved on this browser until you clear the list.' : 'Available only in this browser tab.'
    const details = formatList(rows)
    byId('send').hidden = copy.hidden = !details
    form.elements.products.value = details
    text.value = 'Please quote for the following products:\n\n' + details
    const url = 'https://wa.me/' + container.dataset.whatsapp + '?text=' + encodeURIComponent(text.value)
    const long = url.length > 1800
    wa.hidden = !details
    wa.href = long ? 'https://wa.me/'+container.dataset.whatsapp : url
    wa.textContent = long ? 'Open WhatsApp and paste your list' : 'Send via WhatsApp'
    copy.open = long
  })

  clear.onclick = () => { if (confirm('Remove all products from your list?')) list.clear() }
  remember.onchange = () => list.setRemember(remember.checked)
  copy.querySelector('button').onclick = async () => {
    try { await navigator.clipboard.writeText(text.value); notice('List copied') }
    catch { text.select(); notice('Select Copy to copy this list.') }
  }
  form.onsubmit = async event => {
    event.preventDefault()
    const details = form.elements.products.value
    if (!details || container.inert) return
    const snapshot = encodeList(list.items)
    const error = byId('form-error')
    error.textContent = ''
    const submit = form.querySelector('[type=submit]')
    container.inert = true
    submit.textContent = 'Sending…'
    try {
      const response = await fetch('/',{
        method:'POST',
        body:new URLSearchParams(new FormData(form)),
        signal:AbortSignal.timeout(20000)
      })
      if (!response.ok) throw Error()
      const done = element('section','panel')
      const heading = element('h2','','Thank you for your enquiry')
      heading.tabIndex = -1
      done.append(heading,element('p','','Your list was sent. We’ll contact you about prices and availability.'))
      const browse = element('a','btn primary','Continue shopping')
      browse.href = '/products/'
      done.append(browse)
      if (snapshot === encodeList(list.items)) {
        const reset = element('button','under','Clear submitted products')
        const sent = new Set(resolveList(list.items,products).filter(r=>r.available).map(r=>r.id))
        reset.onclick = () => {
          if (snapshot === encodeList(list.items)) for (const id of sent) list.remove(id)
          reset.remove()
        }
        done.append(reset)
      }
      container.hidden = true
      container.after(done)
      heading.focus()
    } catch {
      error.textContent = 'We could not confirm delivery. Your list is still here. Try again or contact us on WhatsApp.'
    } finally {
      container.inert = false
      submit.textContent = 'Send enquiry'
    }
  }
}
if (byId('enquiry')) review(byId('enquiry'))
