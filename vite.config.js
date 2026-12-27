import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import blog from './tools/blog/vite-plugin-blog.js'
import { SECURITY_HEADERS } from './tools/security-headers.js'

/**
 * index.html helpers:
 * - fills %SITE_URL% (absolute og:image / og:url: crawlers ignore relative URLs);
 * - on build, preloads the Latin Archivo file. It is referenced only from CSS,
 *   so without this the browser finds it after the stylesheet has downloaded
 *   and parsed. Its hashed name exists only in the bundle, hence a plugin.
 */
function htmlHead(siteUrl) {
  return [
    {
      name: 'html-site-url',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE_URL%', siteUrl) },
    },
    {
      name: 'html-font-preload',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          const font = Object.keys(ctx.bundle ?? {}).find((f) => /archivo-latin-wdth-normal-[\w-]+\.woff2$/.test(f))
          if (!font) return html
          return [{
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${font}`, crossorigin: '' },
            injectTo: 'head',
          }]
        },
      },
    },
  ]
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Absolute origin used for canonical URLs, sitemap, RSS and share links.
  const siteUrl = (env.SITE_URL || 'https://harshshah.onrender.com').replace(/\/+$/, '')

  return {
    plugins: [react(), htmlHead(siteUrl), blog({ contentDir: 'content/blog', siteUrl })],
    build: {
      // Never inline fonts as data: URIs; the CSP allows font-src 'self' only.
      assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
    },
    server:{
      port: 3000,
    },
    // Same headers as production (Render), so `npm run preview` can be used
    // to check the CSP before it is enforced. The dev server is unaffected.
    preview: {
      headers: SECURITY_HEADERS,
    },
  }
})
