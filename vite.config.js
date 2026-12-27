import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { readdirSync, readFileSync } from 'node:fs'
import { siteHead, sitemap, paths } from './scripts/site.mjs'

export default defineConfig(({mode}) => {
  const key = loadEnv(mode, process.cwd()).VITE_MAPS_EMBED_KEY
  return {
    appType: 'mpa',
    plugins: [tailwindcss(), {
      name: 'site-pages',
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          const partial = name => readFileSync('public/partials/_' + name + '.html', 'utf8')
          if (key) html = html.replace('id="google-map"', `id="google-map" data-embed="https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&amp;q=53.18075193492606,-2.9348225701289197"`)
          return html.replace('<!-- header -->', () => partial('header'))
            .replace('<!-- footer -->', () => partial('footer'))
            .replace('<!-- site-head -->', () => siteHead(context.path, html))
        }
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(paths()) })
      }
    }],
    build: { rollupOptions: { input: readdirSync('.').filter(file => file.endsWith('.html')) } }
  }
})
