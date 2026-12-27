import { readFileSync } from 'node:fs'

export const read = file => JSON.parse(readFileSync('public/' + file + '.json', 'utf8'))
export function catalogue() {
  return {
    site: read('site'),
    ...read('products'), ...read('categories'), ...read('departments'), ...read('brands')
  }
}
