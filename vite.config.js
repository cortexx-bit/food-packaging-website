import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { catalogue } from './scripts/data.mjs'
import { routes, render, filename, extraFiles } from './scripts/site.mjs'

// A static Vite server cannot deliver Netlify Forms submissions.
function localForms(server) {
  server.middlewares.use((req,res,next) => {
    if (req.method !== 'POST') return next()
    const path = new URL(req.url,'http://localhost').pathname
    if (!['/', '/thank-you.html'].includes(path)) return next()
    res.writeHead(405, { 'Content-Type':'text/plain; charset=utf-8' })
    res.end('This local preview cannot send enquiries. No message was sent.')
  })
}

export default defineConfig(({mode}) => {
  const mapsKey = loadEnv(mode,process.cwd()).VITE_MAPS_EMBED_KEY
  const data = () => ({...catalogue(), mapsKey})
  return {
    appType:'mpa',
    plugins:[tailwindcss(), {
      name:'wholesale-pages',
      enforce:'post',
      configurePreviewServer: localForms,
      configureServer(server) {
        localForms(server)
        server.middlewares.use(async (req,res,next) => {
          try {
            const url = new URL(req.url,'http://localhost')
            const path = url.pathname.replace(/\/index\.html$/, '/')
            const resource = ['/robots.txt','/favicon/site.webmanifest','/sitemap.xml'].includes(path)
            const document = path === '/' || path.endsWith('.html') || /^\/(products|product)(\/|$)/.test(path)
            if (path.startsWith('/admin') || (!resource && !document && !req.headers.accept?.includes('text/html'))) return next()
            const db = data()
            const pages = routes(db)
            if (resource) {
              res.setHeader('Content-Type',path.endsWith('xml')?'application/xml':path.endsWith('txt')?'text/plain':'application/manifest+json')
              return res.end(extraFiles(db,pages)[path])
            }
            if (!path.endsWith('/') && pages.has(path+'/')) {
              res.writeHead(301,{Location:path+'/'+url.search})
              return res.end()
            }
            const page = pages.get(path) || pages.get('/404.html')
            const shell = await server.transformIndexHtml('/index.html',readFileSync('index.html','utf8'))
            res.writeHead(pages.has(path)?200:404,{'Content-Type':'text/html; charset=utf-8'})
            res.end(render(shell,path,page,db))
          } catch (error) { next(error) }
        })
      },
      generateBundle(_,bundle) {
        const db = data()
        const pages = routes(db)
        const shell = bundle['index.html'].source
        for (const [path,page] of pages) {
          const source = render(shell,path,page,db)
          if (path === '/') bundle['index.html'].source = source
          else this.emitFile({type:'asset',fileName:filename(path),source})
        }
        for (const [path,source] of Object.entries(extraFiles(db,pages))) {
          this.emitFile({type:'asset',fileName:filename(path),source})
        }
      }
    }]
  }
})
