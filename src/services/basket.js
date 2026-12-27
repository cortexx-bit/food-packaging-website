import { visible, packLabel } from './catalogue.js'

export const basketKey = 'wholesale.list.v1'
const preference = 'wholesale.sessionOnly'
const validId = value => typeof value === 'string' && /^[a-z0-9-]+$/.test(value)
export const validQuantity = quantity => Number.isSafeInteger(quantity) && quantity > 0

export function decodeList(value) {
  const items = new Map()
  try {
    const data = JSON.parse(value)
    if (data?.version === 1 && Array.isArray(data.items)) {
      for (const item of data.items) {
        if (validId(item?.product_id) && validQuantity(item.quantity)) items.set(item.product_id,item.quantity)
      }
    }
  } catch { /* Invalid browser data must not break browsing. */ }
  return items
}

export function encodeList(items) {
  return JSON.stringify({version:1,items:[...items].map(([product_id,quantity])=>({product_id,quantity}))})
}

function storage(name) {
  try {
    const store = window[name]
    const key = basketKey+'.probe'
    store.setItem(key,'1')
    store.removeItem(key)
    return store
  } catch { return null }
}

export function basket() {
  const local = storage('localStorage')
  const session = storage('sessionStorage')
  let remember = !!local && !local.getItem(preference) && !session?.getItem(preference)
  let current = remember ? local : session
  const fragment = new URLSearchParams(location.hash.slice(1))
  const transferred = fragment.get('temporaryList')
  if (transferred) {
    const anchor = fragment.get('anchor')
    history.replaceState(null,'',location.pathname+location.search+(anchor ? '#'+encodeURIComponent(anchor) : ''))
    if (anchor) document.getElementById(anchor)?.scrollIntoView()
  }
  const items = decodeList(current ? current.getItem(basketKey) : transferred)
  const listeners = new Set()
  function notify() {
    listeners.forEach(listener => listener())
  }
  function save() {
    try {
      if (items.size) current?.setItem(basketKey,encodeList(items))
      else current?.removeItem(basketKey)
    } catch {
      current = null
      remember = false
    }
    notify()
  }
  function reload() {
    if (!current) return
    remember = !!local && !local.getItem(preference) && !session?.getItem(preference)
    current = remember ? local : session
    const stored = decodeList(current?.getItem(basketKey))
    items.clear()
    stored.forEach((value,id)=>items.set(id,value))
    notify()
  }
  window.addEventListener('storage', event => {
    if ([null, basketKey,preference].includes(event.key)) reload()
  })
  window.addEventListener('pageshow',event => { if (event.persisted) reload() })
  return {
    items,
    subscribe(listener) { listeners.add(listener); listener() },
    get remembered() { return remember },
    get persistent() { return !!local },
    get temporary() { return !current },
    setRemember(value) {
      remember = value && !!local
      current = remember ? local : session
      for (const store of [local,session]) {
        if (remember) store?.removeItem(preference)
        else store?.setItem(preference,'1')
        if (store !== current) store?.removeItem(basketKey)
      }
      save()
    },
    set(id, quantity) {
      if (!validId(id) || !validQuantity(quantity)) return false
      items.set(id,quantity)
      save()
      return true
    },
    remove(id) { items.delete(id); save() },
    clear() { items.clear(); save() }
  }
}

export function resolveList(items, products) {
  const lookup = new Map(products.map(p => [p.id,p]))
  return Array.from(items, ([id, quantity]) => {
    const product = lookup.get(id)
    const available = !!product && visible(product)
    return {id,quantity,product,available}
  })
}

export function formatList(rows) {
  return rows.filter(r => r.available).map(({product:p,quantity}) =>
    [p.sku, p.name, packLabel(p) || 'Pack size to confirm', 'Quantity ' + quantity].join(' | ')
  ).join('\n')
}
