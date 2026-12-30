import { readFileSync } from 'node:fs'
import { defineConfig, transformWithEsbuild } from 'vite'
import { homeMetadata, staticFiles } from './scripts/site.js'

export default defineConfig({
  appType: 'mpa',
  plugins: [
    {
      name: 'mekaya-pages',
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          if (ctx.path === '/MekayaStudio.html') return
          return html.replace('</head>', homeMetadata(html) + '\n</head>')
        },
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url.split('?')[0]
          if (
            !/^\/(karya|catatan|layanan)(\/|$)|^\/(robots\.txt|sitemap\.xml)$/.test(
              path,
            )
          )
            return next()
          const file = path.slice(1).replace(/\/?$/, '/index.html')
          const pages = staticFiles(readFileSync('index.html', 'utf8'))
          const content = pages.get(path.slice(1)) ?? pages.get(file)
          if (!content) return next()
          const type = path.endsWith('.xml')
            ? 'application/xml'
            : path.endsWith('.txt')
              ? 'text/plain'
              : 'text/html'
          res.setHeader('Content-Type', type + '; charset=utf-8')
          res.end(content)
        })
      },
      // Use the final, fingerprinted Vite assets in all the static pages.
      generateBundle: {
        order: 'post',
        async handler(_, bundle) {
          // Static pages load the shared behaviour without the home bundle.
          const { code } = await transformWithEsbuild(
            readFileSync('shell.js', 'utf8'),
            'shell.js',
            { minify: true },
          )
          const shell = this.emitFile({
            type: 'asset',
            name: 'shell.js',
            source: code,
          })
          for (const [fileName, source] of staticFiles(
            bundle['index.html'].source,
            '/' + this.getFileName(shell),
          )) {
            this.emitFile({ type: 'asset', fileName, source })
          }
          for (const font of [
            'GeneralSans',
            'InstrumentSerif',
            'IBMPlexMono',
          ]) {
            const fileName = 'assets/fonts/' + font + '-License.txt'
            this.emitFile({
              type: 'asset',
              fileName,
              source: readFileSync(fileName),
            })
          }
        },
      },
    },
  ],
})
